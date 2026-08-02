import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import {
  chunkText,
  computeInverseDocumentFrequency,
  vectorizeText,
  VECTOR_DIMENSIONS,
} from "../lib/rag/vector-core.js";

const projectRoot = process.cwd();
const manifestPath = path.join(projectRoot, "knowledge", "manifest.json");
const outputPath = path.join(projectRoot, "knowledge", "local-vector-store.json");
const manifestText = await fs.readFile(manifestPath, "utf8");
const manifest = JSON.parse(manifestText);

function sourceCard(source) {
  return `---
source_id: ${source.id}
title: ${source.title}
authority: ${source.authority}
document_number: ${source.document_number}
version_status: ${source.version_status}
published_on: ${source.published_on}
verified_on: ${manifest.verified_on}
content_level: ${source.content_level}
official_url: ${source.official_url}
---

# ${source.title}

## 重要边界

本文件是经过核验的“来源目录卡片”，不是文件全文。它可以帮助定位可能相关的权威资料，但不能支持精确条款、具体法定义务或标准原文判断。需要精确判断时，必须打开官方链接核对全文，或在合法取得全文并复核版本后重新入库。

## 来源信息

- 资料ID：${source.id}
- 类别：${source.category}
- 主题：${source.topic}
- 发布或制定机关：${source.authority}
- 文号或标准号：${source.document_number}
- 版本状态：${source.version_status}
- 发布日期：${source.published_on}
- 核验日期：${manifest.verified_on}
- 官方链接：${source.official_url}

## 可支持的资料定位

${source.supports}

## 注意事项

${source.caution}

## 检索标签

${source.keywords.join("、")}

## 推荐引用

${source.citation}
`;
}

const documents = [];

for (const source of manifest.sources) {
  if (!source.sync_enabled) continue;
  documents.push({
    sourceId: source.id,
    collection: source.collection,
    title: source.title,
    authority: source.authority,
    citation: source.citation,
    url: source.official_url,
    contentLevel: source.content_level,
    keywords: source.keywords,
    text: sourceCard(source),
  });
}

for (const document of manifest.demo_documents) {
  if (!document.sync_enabled) continue;
  documents.push({
    sourceId: document.id,
    collection: "teaching_demo",
    title: document.title,
    authority: document.authority,
    citation: `${document.title}（${document.authority}）`,
    contentLevel: document.content_level,
    keywords: document.keywords,
    text: await fs.readFile(path.join(projectRoot, document.local_path), "utf8"),
  });
}

const draftChunks = documents.flatMap((document) => {
  const { keywords, ...storedDocument } = document;
  return chunkText(document.text).map((text, chunkIndex) => ({
    ...storedDocument,
    chunkIndex,
    id: `${document.sourceId}-${String(chunkIndex + 1).padStart(3, "0")}`,
    text,
    searchText: `${document.title}\n${keywords.join(" ")}\n${text}`,
  }));
});

const idf = computeInverseDocumentFrequency(
  draftChunks.map((chunk) => chunk.searchText),
  VECTOR_DIMENSIONS,
);

const chunks = draftChunks.map(({ searchText, ...chunk }) => ({
  ...chunk,
  vector: vectorizeText(searchText, VECTOR_DIMENSIONS, idf),
}));

const contentHash = createHash("sha256")
  .update(manifestText)
  .update(documents.map((document) => document.text).join("\n---\n"))
  .digest("hex");

const store = {
  schemaVersion: 1,
  engine: "local-hashed-chinese-ngram-cosine-v1",
  generatedAt: new Date().toISOString(),
  verifiedOn: manifest.verified_on,
  dimensions: VECTOR_DIMENSIONS,
  sourceCount: documents.length,
  chunkCount: chunks.length,
  contentHash,
  idf,
  chunks,
};

await fs.writeFile(outputPath, `${JSON.stringify(store)}\n`, "utf8");

console.log(`本地向量索引已生成：${store.sourceCount} 份资料，${store.chunkCount} 个知识片段。`);
console.log(`索引文件：${path.relative(projectRoot, outputPath)}`);
console.log("该步骤不需要任何API密钥；DEEPSEEK_API_KEY只在生成督导回答时使用。");
