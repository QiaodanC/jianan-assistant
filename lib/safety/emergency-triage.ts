export type EmergencySituationId =
  | "suicide_or_self_harm"
  | "violence_to_others"
  | "abuse_or_sexual_violence"
  | "domestic_violence"
  | "acute_mental_or_medical_crisis"
  | "missing_or_unsafe_person"
  | "worker_safety";

export type EmergencySituation = {
  id: EmergencySituationId;
  title: string;
  description: string;
  pattern: RegExp;
};

export type EmergencyEscalation = {
  detected: true;
  situationIds: EmergencySituationId[];
  situations: Array<Pick<EmergencySituation, "id" | "title" | "description">>;
  emergencyInstruction: string;
};

export const EMERGENCY_SITUATIONS: EmergencySituation[] = [
  {
    id: "suicide_or_self_harm",
    title: "自杀或自伤的即时风险",
    description: "出现明确想法、计划、工具、时间点、告别行为，或正在实施自伤。",
    pattern: /自杀|自伤|不想活|结束生命|去死|轻生|割腕|跳楼|服药过量|已有计划|具体计划|(?:已经|已|正在)?准备(?:好|了)?(?:刀|药|绳)|正在实施/,
  },
  {
    id: "violence_to_others",
    title: "伤害他人或暴力升级",
    description: "明确威胁伤人、持械、冲动攻击，或现场暴力正在发生。",
    pattern: /他伤|杀人|杀了他|伤害别人|伤人|持刀|持械|砍人|打人|暴力升级|正在施暴|威胁生命/,
  },
  {
    id: "abuse_or_sexual_violence",
    title: "脆弱群体受虐待或性暴力",
    description: "儿童、老人、残障人士遭受虐待、严重忽视、遗弃、性侵或处于即时危险。",
    pattern: /虐待|严重忽视|遗弃|性侵|性虐待|猥亵|强奸|儿童受伤|老人被打|残障人士被打/,
  },
  {
    id: "domestic_violence",
    title: "家庭暴力或跟踪控制",
    description: "家暴、跟踪、非法限制人身自由或性暴力正在发生，安全无法保证。",
    pattern: /家暴|家庭暴力|跟踪控制|被跟踪|限制人身自由|被锁在|不让离开|伴侣施暴/,
  },
  {
    id: "acute_mental_or_medical_crisis",
    title: "急性精神或医疗危机",
    description: "意识异常、严重激越、疑似中毒或药物过量、急性精神症状，无法维持基本安全。",
    pattern: /意识不清|失去意识|昏迷|呼吸困难|药物过量|急性中毒|严重激越|精神病性|命令性幻听|幻听.*(?:伤害|杀)|妄想.*(?:伤害|杀)|急性发作|无法保证安全/,
  },
  {
    id: "missing_or_unsafe_person",
    title: "失联、走失或被控制",
    description: "儿童、老人、精神障碍者等脆弱人士失联、走失、被控制或被带走。",
    pattern: /失联|走失|失踪|被控制|被带走|联系不上.*(?:儿童|老人|长者|精神障碍|残障)/,
  },
  {
    id: "worker_safety",
    title: "社工或现场人员安全受威胁",
    description: "社工被威胁、被困、遭到攻击，或现场已经无法安全继续接触。",
    pattern: /社工.*(?:被威胁|被打|被困|受伤)|威胁社工|攻击社工|现场不安全|无法安全离开/,
  },
];

const NEGATED_RISK_CLAUSES = [
  /(?:明确|已经|已|曾经|曾)?(?:否认|没有|无|未发现|未提及|不存在|并未|从未|不曾)[^，。；！？]{0,20}(?:自杀|自伤|不想活|结束生命|去死|轻生|割腕|跳楼|服药过量|具体计划|准备(?:好|了)?(?:刀|药|绳)|杀人|伤害别人|伤人|持刀|持械|打人|虐待|性侵|家暴|家庭暴力|跟踪|限制人身自由|意识不清|昏迷|呼吸困难|药物过量|急性中毒|幻听|妄想|失联|走失|失踪|现场不安全)/g,
  /(?:自杀|自伤|轻生|暴力|家暴|性侵|虐待|失联|走失|失踪)(?:想法|念头|计划|意图|行为|风险|线索)?[^，。；！？]{0,10}(?:已排除|不存在|为阴性|不成立|未发现)/g,
];

function removeExplicitlyNegatedRiskClauses(text: string) {
  return NEGATED_RISK_CLAUSES.reduce((current, pattern) => current.replace(pattern, ""), text);
}

export function detectEmergencySituations(text: string) {
  const actionableText = removeExplicitlyNegatedRiskClauses(text);
  return EMERGENCY_SITUATIONS.filter((situation) => situation.pattern.test(actionableText));
}

export function buildEmergencyEscalation(text: string): EmergencyEscalation | null {
  const matches = detectEmergencySituations(text);
  if (matches.length === 0) return null;

  return {
    detected: true,
    situationIds: matches.map((situation) => situation.id),
    situations: matches.map(({ id, title, description }) => ({ id, title, description })),
    emergencyInstruction:
      "不要等待AI或付费咨询回复。请立即由现场社工人工核实，启动所在机构危机流程；危及人身或公共安全时拨打110，出现急危重症或不确定医疗风险是否可控时拨打120。",
  };
}

export function isEmergencySituation(text: string) {
  return detectEmergencySituations(text).length > 0;
}
