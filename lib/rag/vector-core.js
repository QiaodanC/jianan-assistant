const DEFAULT_DIMENSIONS = 512;

const STOP_CHARACTERS = new Set(
  "的一了是在和与及或把被将为对等中有无这那也都很更最于从到由所其个各本可应需会能并而就让给请我你他她它们者人时后前".split(""),
);

function normalizeText(value) {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase("zh-CN")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hashToken(token) {
  let hash = 2166136261;
  for (let index = 0; index < token.length; index += 1) {
    hash ^= token.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function tokenizeForVector(value) {
  const normalized = normalizeText(value);
  const tokens = [];

  for (const word of normalized.match(/[a-z0-9][a-z0-9_-]{1,}/g) ?? []) {
    tokens.push(`w:${word}`);
  }

  for (const segment of normalized.match(/[\u3400-\u9fff]+/g) ?? []) {
    const characters = [...segment];

    for (const character of characters) {
      if (!STOP_CHARACTERS.has(character)) tokens.push(`c:${character}`);
    }

    for (let index = 0; index < characters.length - 1; index += 1) {
      tokens.push(`b:${characters[index]}${characters[index + 1]}`);
    }

    for (let index = 0; index < characters.length - 2; index += 1) {
      tokens.push(`t:${characters[index]}${characters[index + 1]}${characters[index + 2]}`);
    }
  }

  return tokens;
}

function tokenWeights(value, dimensions = DEFAULT_DIMENSIONS) {
  const weights = new Float64Array(dimensions);

  for (const token of tokenizeForVector(value)) {
    const bucket = hashToken(token) % dimensions;
    const prefix = token.slice(0, 2);
    const weight = prefix === "t:" ? 1.35 : prefix === "b:" ? 1.1 : prefix === "w:" ? 1.2 : 0.42;
    weights[bucket] += weight;
  }

  return weights;
}

export function computeInverseDocumentFrequency(texts, dimensions = DEFAULT_DIMENSIONS) {
  const documentFrequency = new Uint32Array(dimensions);

  for (const text of texts) {
    const weights = tokenWeights(text, dimensions);
    for (let index = 0; index < dimensions; index += 1) {
      if (weights[index] > 0) documentFrequency[index] += 1;
    }
  }

  return Array.from(documentFrequency, (frequency) =>
    Number((Math.log((texts.length + 1) / (frequency + 1)) + 1).toFixed(6)),
  );
}

export function vectorizeText(value, dimensions = DEFAULT_DIMENSIONS, idf = []) {
  const weights = tokenWeights(value, dimensions);
  let magnitude = 0;

  for (let index = 0; index < dimensions; index += 1) {
    if (weights[index] === 0) continue;
    weights[index] = (1 + Math.log(weights[index])) * (idf[index] ?? 1);
    magnitude += weights[index] ** 2;
  }

  if (magnitude === 0) return Array(dimensions).fill(0);

  const denominator = Math.sqrt(magnitude);
  return Array.from(weights, (weight) => Number((weight / denominator).toFixed(6)));
}

export function cosineSimilarity(left, right) {
  const length = Math.min(left.length, right.length);
  let score = 0;
  for (let index = 0; index < length; index += 1) score += left[index] * right[index];
  return score;
}

function splitLongParagraph(paragraph, maxCharacters, overlapCharacters) {
  const chunks = [];
  const step = Math.max(1, maxCharacters - overlapCharacters);
  for (let start = 0; start < paragraph.length; start += step) {
    chunks.push(paragraph.slice(start, start + maxCharacters));
    if (start + maxCharacters >= paragraph.length) break;
  }
  return chunks;
}

export function chunkText(value, maxCharacters = 1100, overlapCharacters = 160) {
  const paragraphs = value
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .flatMap((paragraph) =>
      paragraph.length > maxCharacters
        ? splitLongParagraph(paragraph, maxCharacters, overlapCharacters)
        : [paragraph],
    );

  const chunks = [];
  let current = "";

  for (const paragraph of paragraphs) {
    const candidate = current ? `${current}\n\n${paragraph}` : paragraph;
    if (candidate.length <= maxCharacters) {
      current = candidate;
      continue;
    }

    if (current) chunks.push(current);
    const overlap = current.slice(-overlapCharacters);
    current = overlap ? `${overlap}\n\n${paragraph}` : paragraph;
  }

  if (current) chunks.push(current);
  return chunks;
}

export const VECTOR_DIMENSIONS = DEFAULT_DIMENSIONS;
