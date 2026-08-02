import { getRagConfig } from "@/lib/rag/config";
import { assessInterviewAgainstConfirmedScales } from "@/lib/scales/confirmed-demo-scales";

export const dynamic = "force-dynamic";

type OrganizeBody = {
  fileName?: string;
  interviewText?: string;
};

type DeepSeekResponse = {
  choices?: Array<{ message?: { content?: string | null } }>;
  error?: { message?: string };
};

type RecordDraft = {
  caseTitle?: string;
  interviewSummary?: string;
  clientStatements?: unknown;
  socialWorkerObservations?: unknown;
  needs?: unknown;
  strengthsResources?: unknown;
  actionsTaken?: unknown;
  nextPlan?: unknown;
  itemsToVerify?: unknown;
  riskReviewRequired?: boolean;
};

function parseJson(content: string) {
  const normalized = content.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  try {
    return JSON.parse(normalized) as RecordDraft;
  } catch {
    return null;
  }
}

function textList(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && Boolean(item.trim())).map((item) => item.trim()).slice(0, 12);
}

export async function POST(request: Request) {
  let body: OrganizeBody;
  try {
    body = (await request.json()) as OrganizeBody;
  } catch {
    return Response.json({ error: "请求内容不是有效的JSON。" }, { status: 400 });
  }

  const fileName = body.fileName?.trim() || "未命名访谈记录";
  const interviewText = body.interviewText?.trim() ?? "";
  if (interviewText.length < 30) return Response.json({ error: "访谈文字太少，暂时无法整理。" }, { status: 400 });
  if (interviewText.length > 30_000) return Response.json({ error: "访谈文字超过3万字，请拆分后重试。" }, { status: 400 });

  const config = await getRagConfig();
  if (!config.isConfigured || !config.apiKey) {
    return Response.json({ error: "AI整理服务尚未连接，请稍后再试。" }, { status: 503 });
  }

  const systemPrompt = `你是“记案助手”的结构化记录助手，只处理完全虚构的社会工作教学案例。
你的任务是把访谈原文整理为可供社工核对的草稿，不是诊断、风险裁决或专业决定。
严格遵守：
1. 只整理原文明确出现的事实；不得补写姓名、年龄、诊断、动机或事件结果。
2. 服务对象原话、社工观察和AI推断必须分开。没有明确的社工观察时输出空数组。
3. 无法确定的信息放入itemsToVerify，并用“待核实”表述。
4. 只整理风险相关原文，不得根据访谈文字生成量表分数、诊断或风险等级。
5. 输出简体中文JSON，不要Markdown。`;

  const userPrompt = `来源文件：${fileName}

访谈原文：
${interviewText}

请严格输出下列JSON结构：
{"caseTitle":"不含真实姓名的简短个案标题","interviewSummary":"客观摘要","clientStatements":["服务对象明确陈述"],"socialWorkerObservations":["社工原文中的观察"],"needs":["需要或问题"],"strengthsResources":["优势或资源"],"actionsTaken":["已经采取的行动"],"nextPlan":["原文支持的后续计划"],"itemsToVerify":["待核实事项"],"riskReviewRequired":false}`;

  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: config.model,
        messages: [{ role: "system", content: systemPrompt }, { role: "user", content: userPrompt }],
        thinking: { type: "disabled" },
        response_format: { type: "json_object" },
        temperature: 0.1,
        max_tokens: 2200,
        stream: false,
      }),
      signal: AbortSignal.timeout(45_000),
    });

    const payload = (await response.json()) as DeepSeekResponse;
    if (!response.ok) {
      console.error("DeepSeek record organization failed", response.status, payload.error?.message);
      return Response.json({ error: "AI整理服务暂时不可用，请稍后再试。" }, { status: 502 });
    }

    const parsed = payload.choices?.[0]?.message?.content ? parseJson(payload.choices[0].message.content) : null;
    if (!parsed?.caseTitle?.trim() || !parsed.interviewSummary?.trim()) {
      return Response.json({ error: "AI没有返回可验证的结构化草稿，请重新尝试。" }, { status: 502 });
    }

    const riskAssessment = assessInterviewAgainstConfirmedScales(interviewText);

    return Response.json({
      draft: {
        caseTitle: parsed.caseTitle.trim(),
        interviewSummary: parsed.interviewSummary.trim(),
        clientStatements: textList(parsed.clientStatements),
        socialWorkerObservations: textList(parsed.socialWorkerObservations),
        needs: textList(parsed.needs),
        strengthsResources: textList(parsed.strengthsResources),
        actionsTaken: textList(parsed.actionsTaken),
        nextPlan: textList(parsed.nextPlan),
        itemsToVerify: textList(parsed.itemsToVerify),
        riskReviewRequired: Boolean(parsed.riskReviewRequired) || riskAssessment.status === "human_review_required",
        riskAssessment,
      },
      mode: "ai_draft",
      provider: "deepseek",
      note: "AI草稿及量表建议必须由社会工作者对照原始访谈逐项核对后才能使用。",
    });
  } catch (error) {
    console.error("DeepSeek record organization error", error);
    return Response.json({ error: "AI整理服务暂时无法连接，请稍后再试。" }, { status: 502 });
  }
}
