import manifestJson from "@/knowledge/manifest.json";
import { isEmergencySituation } from "@/lib/safety/emergency-triage";

export type ContentLevel =
  | "catalog_summary"
  | "metadata_only"
  | "full_text_verified"
  | "teaching_synthesis";

export type CatalogSource = {
  id: string;
  collection: string;
  category: string;
  topic: string;
  title: string;
  authority: string;
  document_number: string;
  version_status: string;
  published_on: string;
  priority: string;
  content_level: ContentLevel;
  sync_enabled: boolean;
  official_url: string;
  status_url: string;
  keywords: string[];
  supports: string;
  caution: string;
  review_frequency: string;
  citation: string;
};

type DemoDocument = {
  id: string;
  title: string;
  authority: string;
  content_level: "teaching_synthesis";
  sync_enabled: boolean;
  local_path: string;
  keywords: string[];
};

type KnowledgeManifest = {
  schema_version: number;
  project: string;
  purpose: string;
  verified_on: string;
  scope_note: string;
  sources: CatalogSource[];
  demo_documents: DemoDocument[];
};

export type RagSource = {
  id: string;
  title: string;
  authority: string;
  citation: string;
  url?: string;
  contentLevel: ContentLevel;
  score?: number;
};

export const knowledgeManifest = manifestJson as KnowledgeManifest;
export const catalogSources = knowledgeManifest.sources;

const demoDocuments = knowledgeManifest.demo_documents;

function normalize(value: string) {
  return value.toLocaleLowerCase("zh-CN").replace(/\s+/g, "");
}

export function isHighRiskQuestion(question: string) {
  return isEmergencySituation(question)
    || /自杀|自伤|不想活|结束生命|他伤|杀人|伤害别人|虐待|性侵|家暴|家庭暴力|急性发作|精神病性|幻听|妄想|失联|即时危险/.test(question);
}

export function toRagSource(source: CatalogSource, score?: number): RagSource {
  return {
    id: source.id,
    title: source.title,
    authority: source.authority,
    citation: source.citation,
    url: source.official_url,
    contentLevel: source.content_level,
    score,
  };
}

export function searchCatalog(question: string, limit = 4): RagSource[] {
  const query = normalize(question);

  const ranked = catalogSources
    .map((source) => {
      let score = 0;
      const fields = [source.title, source.topic, source.supports, source.category];

      for (const field of fields) {
        const normalizedField = normalize(field);
        if (query.includes(normalizedField) || normalizedField.includes(query)) {
          score += 4;
        }
      }

      for (const keyword of source.keywords) {
        if (query.includes(normalize(keyword))) score += 3;
      }

      if (isHighRiskQuestion(question) && source.collection === "law_and_crisis") {
        score += 1;
      }

      return { source, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.source.id.localeCompare(b.source.id));

  if (ranked.length === 0) {
    const defaults = ["ETH-001", "STD-002", "STD-001"];
    return defaults
      .map((id) => catalogSources.find((source) => source.id === id))
      .filter((source): source is CatalogSource => Boolean(source))
      .map((source) => toRagSource(source));
  }

  return ranked.slice(0, limit).map(({ source, score }) => toRagSource(source, score));
}

export function sourceFromFilename(filename: string): RagSource | undefined {
  const normalizedFilename = filename.toUpperCase();
  const source = catalogSources.find((item) => normalizedFilename.includes(item.id));
  if (source) return toRagSource(source);

  const demo = demoDocuments.find((item) => normalizedFilename.includes(item.id));
  if (!demo) return undefined;

  return {
    id: demo.id,
    title: demo.title,
    authority: demo.authority,
    citation: `${demo.title}（${demo.authority}）`,
    contentLevel: demo.content_level,
  };
}

export function buildCatalogDemoAnswer(question: string, sources: RagSource[]) {
  const matched = sources.map((source) => `《${source.title}》`).join("、");
  const riskNotice = isHighRiskQuestion(question)
    ? "\n\n风险提示：问题包含可能的高风险线索。请立即由社工进行人工风险复核，并遵循所在机构和所在地的危机处置、报告及转介流程；不能仅凭本页面判断安全程度。"
    : "";

  if (/沉默|不说话|不开口/.test(question)) {
    return `当前是“资料目录演示”模式。教学上可以先允许沉默存在，不急于连续追问，并给服务对象暂停、换话题或继续表达的真实选择。可以说：“我们可以慢一点，你不用急着回答。”随后记录可观察事实，并了解沉默发生前的话题、非语言表现以及是否存在安全线索。\n\n本次目录匹配到：${matched}。这一步只能提供教学思路和资料定位；配置向量知识库后，系统才会检索具体知识片段并生成正式引用。${riskNotice}`;
  }

  return `当前是“资料目录演示”模式。我从首批18份权威来源目录中匹配到：${matched}。建议先打开下方官方来源核对适用范围和最新版本。\n\n这一步只负责定位资料，不能代替本地向量检索，也不会根据目录摘要虚构具体条文。重新生成本地向量索引后，系统可以检索相关片段；配置DeepSeek API后，才会根据检索结果生成AI督导回答。${riskNotice}`;
}
