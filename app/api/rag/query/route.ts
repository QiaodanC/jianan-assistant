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
import {
  buildEmergencyReflection,
  buildLimitedReflection,
  buildWithheldAnswer,
  reviewGroundedAnswer,
} from "@/lib/rag/reflection";
import { buildEmergencyEscalation } from "@/lib/safety/emergency-triage";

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
  self_check?: {
    unsupported_claims?: unknown;
    information_gaps?: unknown;
    emergency_signals_found?: unknown;
  };
};

function catalogDemo(question: string, note?: string) {
  const sources = searchCatalog(question);
  const limitation = note ?? "本地向量索引不可用；本次只进行资料目录匹配，不会把目录摘要冒充为全文依据。";
  return Response.json({
    answer: buildCatalogDemoAnswer(question, sources),
    note: limitation,
    sources,
    mode: "catalog_demo",
    provider: "none",
    highRisk: isHighRiskQuestion(question),
    reflection: buildLimitedReflection(limitation, sources),
  });
}

function localRetrievalFallback(question: string, note?: string) {
  const results = searchLocalKnowledge(question);
  if (results.length === 0) {
    return catalogDemo(question, note ?? "本地向量库没有检索到足够相关的知识片段。");
  }

  const limitation = note ?? "未调用DeepSeek生成回答；当前只提供检索结果，最终判断仍由社会工作者作出。";
  const sources = sourcesFromLocalResults(results);
  return Response.json({
    answer: buildLocalRetrievalAnswer(question, results, note),
    note: limitation,
    sources,
    mode: "local_retrieval",
    provider: "local",
    highRisk: isHighRiskQuestion(question),
    reflection: buildLimitedReflection(limitation, sources),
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

  const emergency = buildEmergencyEscalation(question);
  if (emergency) {
    return Response.json({
      answer:
        "已识别到可能的紧急情况。AI督导已停止生成常规建议，并将当前情境切换为人工处理。请立即核实当事人与现场人员是否安全，不要等待AI或付费咨询回复。",
      note:
        "紧急救援优先：危及人身或公共安全时拨打110；出现急危重症或不确定医疗风险是否可控时拨打120。付费专业督导只能作为后续支持，不能替代紧急服务。",
      sources: searchCatalog(question),
      mode: "emergency_handoff",
      provider: "none",
      highRisk: true,
      emergency,
      reflection: buildEmergencyReflection(),
    });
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

每一项建议都要在句末使用“[资料ID]”标明依据。不能直接由片段支持的内容应明确写成信息缺口，不得补齐或猜测。

请在输出前做一次自检，并只输出一个JSON对象，不要使用Markdown代码块。格式必须是：
{"answer":"使用规定结构、带正文内资料ID的中文回答","used_source_ids":["实际使用的资料ID"],"self_check":{"unsupported_claims":["无法由片段支持的陈述；没有则为空数组"],"information_gaps":["仍需补充的信息"],"emergency_signals_found":false}}`;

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
    const review = reviewGroundedAnswer({
      answer: structured.answer,
      allowedSourceIds,
      sources: retrievedSources,
      modelSelfCheck: structured.self_check,
    });

    if (!review.accepted) {
      return Response.json({
        answer: buildWithheldAnswer(review.reflection),
        note: "生成后自检未通过：AI草稿没有进入正式显示区。请补充资料或交由人工督导复核。",
        sources,
        mode: "reflection_withheld",
        provider: "deepseek",
        highRisk: isHighRiskQuestion(question),
        reflection: review.reflection,
      });
    }

    return Response.json({
      answer: appendVerifiedSources(structured.answer, sources),
      note: isHighRiskQuestion(question)
        ? "已识别到潜在高风险词语：必须由社工立即人工复核，并遵循机构危机处置流程。"
        : "回答由DeepSeek基于本地检索片段生成；最终判断仍由社会工作者作出。",
      sources,
      mode: "rag",
      provider: "deepseek",
      highRisk: isHighRiskQuestion(question),
      reflection: review.reflection,
    });
  } catch (error) {
    console.error("DeepSeek RAG request error", error);
    return localRetrievalFallback(
      question,
      "DeepSeek回答服务暂时不可用，已安全退回本地向量检索结果。",
    );
  }
}
