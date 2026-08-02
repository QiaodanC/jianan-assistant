import { buildCatalogDemoAnswer, isHighRiskQuestion, RagSource, searchCatalog } from "@/lib/rag/catalog";
import { getRagConfig } from "@/lib/rag/config";
import {
  buildLocalRetrievalAnswer,
  formatRetrievedContext,
  localVectorStatus,
  searchLocalKnowledge,
  sourcesFromLocalResults,
} from "@/lib/rag/local-vector-store";
import { SUPERVISION_SYSTEM_PROMPT } from "@/lib/rag/prompt";

export const dynamic = "force-dynamic";

type HistoryItem = {
  role?: "assistant" | "user";
  text?: string;
};

type QueryBody = {
  question?: string;
  history?: HistoryItem[];
};

type DeepSeekResponse = {
  choices?: Array<{
    message?: {
      content?: string | null;
    };
  }>;
  error?: { message?: string };
};

type StructuredAnswer = {
  answer?: string;
  used_source_ids?: string[];
};

function catalogDemo(question: string, note?: string) {
  const sources = searchCatalog(question);
  return Response.json({
    answer: buildCatalogDemoAnswer(question, sources),
    note:
      note ??
      "本地向量索引不可用；本次只进行资料目录匹配，不会把目录摘要冒充为全文依据。",
    sources,
    mode: "catalog_demo",
    provider: "none",
    highRisk: isHighRiskQuestion(question),
  });
}

function localRetrievalFallback(question: string, note?: string) {
  const results = searchLocalKnowledge(question);
  if (results.length === 0) {
    return catalogDemo(question, note ?? "本地向量库没有检索到足够相关的知识片段。");
  }

  return Response.json({
    answer: buildLocalRetrievalAnswer(question, results, note),
    note:
      note ??
      "本次已完成本地向量检索，但未调用DeepSeek生成回答；最终判断仍由社会工作者作出。",
    sources: sourcesFromLocalResults(results),
    mode: "local_retrieval",
    provider: "local",
    highRisk: isHighRiskQuestion(question),
  });
}

function parseStructuredAnswer(content: string): StructuredAnswer | null {
  const normalized = content
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");

  try {
    return JSON.parse(normalized) as StructuredAnswer;
  } catch {
    return null;
  }
}

function selectUsedSources(requestedIds: string[], sources: RagSource[]) {
  const requested = new Set(requestedIds);
  const selected = sources.filter((source) => requested.has(source.id));
  return selected.length > 0 ? selected : sources.slice(0, 3);
}

function appendVerifiedSources(answer: string, sources: RagSource[]) {
  const sourceLines = sources.map(
    (source) =>
      `- [${source.id}] ${source.citation}${source.url ? `\n  官方链接：${source.url}` : ""}`,
  );

  return `${answer.trim()}\n\n本次检索来源（系统核验）\n${sourceLines.join("\n")}`;
}

export async function POST(request: Request) {
  let body: QueryBody;

  try {
    body = (await request.json()) as QueryBody;
  } catch {
    return Response.json({ error: "请求内容不是有效的JSON。" }, { status: 400 });
  }

  const question = body.question?.trim() ?? "";
  if (!question) {
    return Response.json({ error: "请先输入需要督导的问题。" }, { status: 400 });
  }
  if (question.length > 4000) {
    return Response.json({ error: "问题过长，请将情境控制在4000字以内。" }, { status: 400 });
  }
  if (!localVectorStatus.isReady) return catalogDemo(question);

  const results = searchLocalKnowledge(question);
  if (results.length === 0) {
    return catalogDemo(question, "本地向量库没有检索到足够相关的知识片段。请补充情境或扩充资料库。");
  }

  const config = await getRagConfig();
  if (!config.isConfigured || !config.apiKey) return localRetrievalFallback(question);

  const history = (body.history ?? [])
    .filter((item) => item.role && item.text?.trim())
    .slice(-6)
    .map((item) => `${item.role === "user" ? "社工" : "AI督导"}：${item.text!.trim()}`)
    .join("\n");
  const context = formatRetrievedContext(results);
  const allowedSourceIds = [...new Set(results.map((result) => result.sourceId))];
  const userPrompt = `请根据下列“本次本地检索片段”回答社工的问题。

只允许使用这些资料ID：${allowedSourceIds.join("、")}。
如果片段内容等级是catalog_summary，只能用于资料定位，不能据此编造具体条款。
如果资料不足，必须明确说明“当前知识库没有足够依据支持确定建议”。

最近对话：
${history || "无"}

本次问题：
${question}

本次本地检索片段：
${context}

请只输出一个JSON对象，不要使用Markdown代码块。格式必须是：
{"answer":"使用规定结构写成的中文回答","used_source_ids":["实际使用的资料ID"]}`;

  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          { role: "system", content: SUPERVISION_SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
        thinking: { type: "disabled" },
        response_format: { type: "json_object" },
        temperature: 0.2,
        max_tokens: 1800,
        stream: false,
      }),
      signal: AbortSignal.timeout(45_000),
    });

    const payload = (await response.json()) as DeepSeekResponse;
    if (!response.ok) {
      console.error("DeepSeek RAG response failed", response.status, payload.error?.message);
      return localRetrievalFallback(
        question,
        "DeepSeek回答服务暂时不可用，已安全退回本地向量检索结果。",
      );
    }

    const content = payload.choices?.[0]?.message?.content?.trim();
    const structured = content ? parseStructuredAnswer(content) : null;
    if (!structured?.answer?.trim()) {
      return localRetrievalFallback(
        question,
        "DeepSeek没有返回可验证的结构化回答，已安全退回本地向量检索结果。",
      );
    }

    const retrievedSources = sourcesFromLocalResults(results, 6);
    const requestedIds = (structured.used_source_ids ?? []).filter((id) =>
      allowedSourceIds.includes(id),
    );
    const sources = selectUsedSources(requestedIds, retrievedSources);

    return Response.json({
      answer: appendVerifiedSources(structured.answer, sources),
      note: isHighRiskQuestion(question)
        ? "已识别到潜在高风险词语：必须由社工立即人工复核，并遵循机构危机处置流程。"
        : "回答由DeepSeek基于本地检索片段生成；最终判断仍由社会工作者作出。",
      sources,
      mode: "rag",
      provider: "deepseek",
      highRisk: isHighRiskQuestion(question),
    });
  } catch (error) {
    console.error("DeepSeek RAG request error", error);
    return localRetrievalFallback(
      question,
      "DeepSeek回答服务暂时不可用，已安全退回本地向量检索结果。",
    );
  }
}
