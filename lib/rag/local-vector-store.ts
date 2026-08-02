import storeJson from "@/knowledge/local-vector-store.json";
import { isHighRiskQuestion, RagSource } from "@/lib/rag/catalog";
import { cosineSimilarity, vectorizeText } from "@/lib/rag/vector-core.js";

type StoredChunk = {
  id: string;
  sourceId: string;
  collection: string;
  title: string;
  authority: string;
  citation: string;
  url?: string;
  contentLevel: RagSource["contentLevel"];
  chunkIndex: number;
  text: string;
  vector: number[];
};

type LocalVectorStore = {
  schemaVersion: number;
  engine: string;
  generatedAt: string;
  verifiedOn: string;
  dimensions: number;
  sourceCount: number;
  chunkCount: number;
  contentHash: string;
  idf: number[];
  chunks: StoredChunk[];
};

export type LocalSearchResult = StoredChunk & { score: number };

export const localVectorStore = storeJson as LocalVectorStore;

export const localVectorStatus = {
  isReady:
    localVectorStore.schemaVersion === 1 &&
    localVectorStore.dimensions > 0 &&
    localVectorStore.chunks.length > 0,
  engine: localVectorStore.engine,
  generatedAt: localVectorStore.generatedAt,
  verifiedOn: localVectorStore.verifiedOn,
  sourceCount: localVectorStore.sourceCount,
  chunkCount: localVectorStore.chunkCount,
};

function expandRiskTerms(question: string) {
  const additions: string[] = [];

  if (/自杀|自伤|不想活|结束生命|他伤|杀人|伤害别人|急性发作|精神病性|幻听|妄想/.test(question)) {
    additions.push("精神卫生 精神障碍 危机 风险复核 转介 社区康复");
  }
  if (/未成年人|儿童|青少年/.test(question) && /虐待|性侵|侵害|忽视/.test(question)) {
    additions.push("未成年人保护 强制报告 疑似侵害 证据保护");
  }
  if (/家暴|家庭暴力/.test(question)) {
    additions.push("反家庭暴力 安全计划 报警 庇护 人身安全保护令");
  }

  return additions.length ? `${question}\n${additions.join("\n")}` : question;
}

function sourceFromResult(result: LocalSearchResult): RagSource {
  return {
    id: result.sourceId,
    title: result.title,
    authority: result.authority,
    citation: result.citation,
    url: result.url,
    contentLevel: result.contentLevel,
    score: Number(result.score.toFixed(4)),
  };
}

export function searchLocalKnowledge(question: string, limit = 6): LocalSearchResult[] {
  const queryVector = vectorizeText(
    expandRiskTerms(question),
    localVectorStore.dimensions,
    localVectorStore.idf,
  );

  const ranked = localVectorStore.chunks
    .map((chunk) => {
      let score = cosineSimilarity(queryVector, chunk.vector);
      if (isHighRiskQuestion(question) && chunk.collection === "law_and_crisis") score += 0.06;
      return { ...chunk, score };
    })
    .filter((result) => result.score >= 0.035)
    .sort((left, right) => right.score - left.score || left.id.localeCompare(right.id));

  const selected: LocalSearchResult[] = [];
  const sourceFrequency = new Map<string, number>();

  for (const result of ranked) {
    const frequency = sourceFrequency.get(result.sourceId) ?? 0;
    if (frequency >= 2) continue;
    selected.push(result);
    sourceFrequency.set(result.sourceId, frequency + 1);
    if (selected.length >= limit) break;
  }

  return selected;
}

export function sourcesFromLocalResults(results: LocalSearchResult[], limit = 5): RagSource[] {
  const seen = new Set<string>();
  const sources: RagSource[] = [];

  for (const result of results) {
    if (seen.has(result.sourceId)) continue;
    seen.add(result.sourceId);
    sources.push(sourceFromResult(result));
    if (sources.length >= limit) break;
  }

  return sources;
}

export function formatRetrievedContext(results: LocalSearchResult[]) {
  return results
    .map(
      (result, index) => `[检索片段 ${index + 1}]
资料ID：${result.sourceId}
资料名称：${result.title}
发布或编写机构：${result.authority}
内容等级：${result.contentLevel}
官方链接：${result.url ?? "本地教学资料，无外部链接"}
相似度：${result.score.toFixed(4)}
片段内容：
${result.text}`,
    )
    .join("\n\n---\n\n");
}

export function buildLocalRetrievalAnswer(
  question: string,
  results: LocalSearchResult[],
  note = "本地向量检索已经完成，但尚未配置DeepSeek API，因此没有生成AI督导建议。",
) {
  const sources = sourcesFromLocalResults(results);
  const matched = sources.length
    ? sources.map((source) => `[${source.id}]《${source.title}》`).join("、")
    : "暂未检索到足够相关的资料";
  const riskNotice = isHighRiskQuestion(question)
    ? "\n\n风险提示：问题包含潜在高风险线索。请立即由社工人工复核，并遵循所在机构的危机处置、报告和转介流程；不能等待或依赖AI判断安全程度。"
    : "";

  return `${note}\n\n本次本地检索结果：${matched}。请先通过下方来源卡片核对资料。配置DeepSeek API密钥后，系统会把这些片段交给DeepSeek，在资料边界内生成带出处的回答。${riskNotice}`;
}
