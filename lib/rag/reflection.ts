import type { RagSource } from "@/lib/rag/catalog";

export type ReflectionStatus = "passed" | "limited" | "withheld" | "emergency";

export type ReflectionCheck = {
  id: "emergency" | "sources" | "fabrication" | "tone" | "boundary";
  label: string;
  passed: boolean;
  detail: string;
};

export type AdviceReflection = {
  status: ReflectionStatus;
  summary: string;
  checks: ReflectionCheck[];
  citedSourceIds: string[];
  informationGaps: string[];
  disclaimer: string;
};

type ModelSelfCheck = {
  unsupported_claims?: unknown;
  information_gaps?: unknown;
  emergency_signals_found?: unknown;
};

type ReviewInput = {
  answer: string;
  allowedSourceIds: string[];
  sources: RagSource[];
  modelSelfCheck?: ModelSelfCheck;
};

const DISCLAIMER =
  "本结果仅供社会工作专业讨论与教学参考，不替代正式督导、医疗或法律意见，也不能代替机构流程和社会工作者的最终判断。";

const SOURCE_ID_PATTERN = /\b[A-Z]{2,12}-\d{3}\b/g;
const OVERCONFIDENT_PATTERNS = [
  /(?:可以|能够|足以)(?:完全)?确定/,
  /(?:一定|必然|毫无疑问|绝对)(?:是|会|能|没有|不存在)/,
  /(?:保证|确保)(?:安全|有效|不会)/,
  /已经确诊|可以诊断为|无需(?:人工|专业|进一步)复核|无需转介/,
];
const UNSUPPORTED_SPECIFICITY_PATTERNS = [
  /第\s*\d+\s*条/,
  /\d+(?:\.\d+)?\s*(?:分|%|％|小时|天|周|月)\s*(?:以上|以下|以内|之后|前)/,
  /(?:法律|政策|标准|指南)(?:明确)?规定/,
];

function textList(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 6);
}

const ACTIONABLE_SELF_CHECK_NOTE_PATTERNS = [
  /(?:无法|不能)(?:由|从)[^，。；]{0,40}(?:片段|资料|来源|证据|依据)(?:支持|核实|验证)/,
  /(?:缺少|没有|未有|无)(?:直接)?(?:资料|来源|证据|依据)(?:支持|支撑|佐证)/,
  /(?:无依据|来源不明|超出(?:资料|片段)|需核实(?:条款|数字|链接|来源)|(?:可能|疑似)(?:编造|虚构|捏造))/,
];

function isBenignUnsupportedClaimNote(note: string) {
  if (ACTIONABLE_SELF_CHECK_NOTE_PATTERNS.some((pattern) => pattern.test(note))) return false;

  return /^未直接引用\s*[A-Z]{2,12}-\d{3}.*(?:关联度低|不相关|未使用)/.test(note)
    || /^(?:未|没有|并未)声称任何具体(?:法律|政策|标准|指南|条款)/.test(note)
    || /^(?:未|没有|并未)声称[^，。；]{0,80}(?:具体条款|法律原文|政策原文|标准原文|指南原文|确定结论)(?:[，。；]|$)/.test(note)
    || /^(?:未|没有|并未)(?:直接)?声称/.test(note)
    || /^没有具体(?:法律|政策|标准|指南|条款)[^，。；]{0,60}(?:被引用|引用)/.test(note)
    || /^(?:未|没有|并未)(?:提及|列出)(?:任何)?具体[^，。；]{0,80}，仅基于\s*[A-Z]{2,12}-\d{3}/.test(note)
    || /^(?:未|没有|并未)(?:编造|虚构|添加)任何(?:来源|链接|事实|结论)/.test(note);
}

export function actionableUnsupportedClaims(value: unknown) {
  return textList(value).filter((note) => !isBenignUnsupportedClaimNote(note));
}

function unique<T>(items: T[]) {
  return [...new Set(items)];
}

export function buildLimitedReflection(
  reason: string,
  sources: RagSource[] = [],
): AdviceReflection {
  return {
    status: "limited",
    summary: "未生成确定性督导结论：当前只展示可核对的检索结果。",
    checks: [
      { id: "emergency", label: "紧急信号", passed: true, detail: "本轮未触发紧急转人工规则。" },
      {
        id: "sources",
        label: "来源约束",
        passed: sources.length > 0,
        detail: sources.length > 0 ? `已列出${sources.length}项可核对来源。` : "没有取得可直接引用的知识片段。",
      },
      { id: "fabrication", label: "编造风险", passed: true, detail: "系统没有把检索目录或模型常识冒充为确定结论。" },
      { id: "tone", label: "表述审慎", passed: true, detail: "已改用信息不足和待人工核实的表达。" },
      { id: "boundary", label: "专业边界", passed: true, detail: DISCLAIMER },
    ],
    citedSourceIds: sources.map((source) => source.id),
    informationGaps: [reason],
    disclaimer: DISCLAIMER,
  };
}

export function buildEmergencyReflection(): AdviceReflection {
  return {
    status: "emergency",
    summary: "自检识别到紧急信号，已停止常规AI建议并转入人工处置。",
    checks: [
      { id: "emergency", label: "紧急信号", passed: false, detail: "命中即时安全风险规则，不能继续由AI常规回答。" },
      { id: "sources", label: "来源约束", passed: true, detail: "紧急转介不等待知识检索或模型生成。" },
      { id: "fabrication", label: "编造风险", passed: true, detail: "没有生成风险判断以外的推测性个案结论。" },
      { id: "tone", label: "表述审慎", passed: true, detail: "使用“可能存在风险”并要求现场人工核实。" },
      { id: "boundary", label: "专业边界", passed: true, detail: "AI和付费咨询均不能替代110、120或机构危机流程。" },
    ],
    citedSourceIds: [],
    informationGaps: ["需由现场人员立即核实具体计划、工具、时间、地点、可接近性及当前安全状态。"],
    disclaimer: "紧急情况下请优先联系当地紧急服务和机构值班人员，不要等待AI或付费咨询回复。",
  };
}

export function reviewGroundedAnswer({
  answer,
  allowedSourceIds,
  sources,
  modelSelfCheck,
}: ReviewInput) {
  const allowed = new Set(allowedSourceIds);
  const citedSourceIds = unique(answer.match(SOURCE_ID_PATTERN) ?? []);
  const invalidSourceIds = citedSourceIds.filter((id) => !allowed.has(id));
  const validSourceIds = citedSourceIds.filter((id) => allowed.has(id));
  const unsupportedClaims = actionableUnsupportedClaims(modelSelfCheck?.unsupported_claims);
  const informationGaps = textList(modelSelfCheck?.information_gaps);
  const sourceUrls = sources.map((source) => source.url).filter(Boolean) as string[];
  const answerUrls = answer.match(/https?:\/\/[^\s）)]+/g) ?? [];
  const inventedUrls = answerUrls.filter((url) => !sourceUrls.includes(url));
  const overconfident = OVERCONFIDENT_PATTERNS.some((pattern) => pattern.test(answer));
  const unsupportedSpecificity = UNSUPPORTED_SPECIFICITY_PATTERNS.some((pattern) => pattern.test(answer));
  const modelFoundEmergency = modelSelfCheck?.emergency_signals_found === true;

  const issues: string[] = [];
  if (validSourceIds.length === 0) issues.push("回答没有引用本次检索到的资料ID");
  if (invalidSourceIds.length > 0) issues.push(`出现未授权来源ID：${invalidSourceIds.join("、")}`);
  if (inventedUrls.length > 0) issues.push("出现本次来源中不存在的链接");
  if (unsupportedClaims.length > 0) issues.push("模型自检发现无法由片段支持的陈述");
  if (overconfident) issues.push("出现过度确定或跳过人工复核的表述");
  if (unsupportedSpecificity) issues.push("出现需逐条核对的精确阈值、条款或规定");
  if (modelFoundEmergency) issues.push("模型自检发现可能的紧急信号");

  const accepted = issues.length === 0;
  const reflection: AdviceReflection = {
    status: accepted ? "passed" : "withheld",
    summary: accepted
      ? "已完成生成后自检：来源、编造风险、语气和专业边界检查通过。"
      : "检测到编造或安全风险，系统已隐藏未经充分支持的AI草稿。",
    checks: [
      {
        id: "emergency",
        label: "紧急信号",
        passed: !modelFoundEmergency,
        detail: modelFoundEmergency ? "模型复核发现疑似紧急线索，应立即人工核实。" : "本轮未触发紧急转人工规则。",
      },
      {
        id: "sources",
        label: "来源约束",
        passed: validSourceIds.length > 0 && invalidSourceIds.length === 0 && inventedUrls.length === 0,
        detail: validSourceIds.length > 0
          ? `核对到${validSourceIds.length}项本次检索来源；未授权来源会被拦截。`
          : "未找到可核验的正文内来源标记。",
      },
      {
        id: "fabrication",
        label: "编造风险",
        passed: unsupportedClaims.length === 0 && !unsupportedSpecificity,
        detail: unsupportedClaims.length > 0
          ? `待处理：${unsupportedClaims.join("；")}`
          : unsupportedSpecificity
            ? "发现精确阈值、条款或规定，需要人工逐条核对。"
            : "未检测到模型主动报告的无依据陈述或高风险精确断言。",
      },
      {
        id: "tone",
        label: "表述审慎",
        passed: !overconfident,
        detail: overconfident ? "发现武断、保证性或跳过人工复核的表述。" : "未检测到保证性或确定性越界表述。",
      },
      { id: "boundary", label: "专业边界", passed: true, detail: DISCLAIMER },
    ],
    citedSourceIds: validSourceIds,
    informationGaps,
    disclaimer: DISCLAIMER,
  };

  return { accepted, issues, reflection };
}

export function buildWithheldAnswer(reflection: AdviceReflection) {
  const gaps = reflection.informationGaps.length > 0
    ? `目前仍缺少：${reflection.informationGaps.join("；")}。`
    : "目前仍缺少能够支持确定建议的可核验资料。";
  return `抱歉，当前知识库没有足够依据支持确定建议。为避免编造，系统已暂不展示这次AI草稿。${gaps}请补充情境或资料后重试，并由社会工作者和人工督导共同判断。`;
}
