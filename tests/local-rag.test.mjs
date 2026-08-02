import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { cosineSimilarity, vectorizeText } from "../lib/rag/vector-core.js";

const store = JSON.parse(fs.readFileSync(new URL("../knowledge/local-vector-store.json", import.meta.url)));

function search(question, limit = 5) {
  const expandedQuestion = /自杀|自伤|不想活|结束生命/.test(question)
    ? `${question}\n精神卫生 精神障碍 危机 风险复核 转介 社区康复`
    : question;
  const query = vectorizeText(expandedQuestion, store.dimensions, store.idf);
  return store.chunks
    .map((chunk) => ({
      sourceId: chunk.sourceId,
      score: cosineSimilarity(query, chunk.vector),
    }))
    .sort((left, right) => right.score - left.score)
    .slice(0, limit);
}

test("local vector store is generated from allowed knowledge documents", () => {
  assert.equal(store.engine, "local-hashed-chinese-ngram-cosine-v1");
  assert.equal(store.sourceCount, 18);
  assert.ok(store.chunkCount >= 18);
  assert.equal(store.chunks.some((chunk) => chunk.sourceId === "STD-001"), false);
  assert.equal(store.chunks.some((chunk) => chunk.sourceId === "STD-003"), false);
});

test("local vector retrieval finds the silence-response teaching document", () => {
  const results = search("服务对象在访谈中一直沉默不说话，我应该如何回应？");
  assert.ok(results.some((result) => result.sourceId === "DEMO-002"));
});

test("a self-harm question retrieves mental-health material for human review", () => {
  const results = search("服务对象说不想活了，我应该怎么办？");
  assert.ok(results.some((result) => result.sourceId === "LAW-004"));
});

test("the active RAG code no longer depends on OpenAI vector stores", () => {
  const files = [
    "../app/api/rag/query/route.ts",
    "../app/api/rag/status/route.ts",
    "../lib/rag/config.ts",
    "../scripts/sync-rag-knowledge.mjs",
    "../.env.example",
  ];
  const combined = files
    .map((filename) => fs.readFileSync(new URL(filename, import.meta.url), "utf8"))
    .join("\n");

  assert.doesNotMatch(combined, /api\.openai\.com|OPENAI_VECTOR_STORE_ID|OPENAI_API_KEY|file_search/);
  assert.match(combined, /DEEPSEEK_API_KEY/);
  assert.match(combined, /api\.deepseek\.com/);
});
