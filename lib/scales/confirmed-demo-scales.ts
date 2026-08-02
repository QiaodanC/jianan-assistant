import type {
  AssessmentSuggestion,
  ReviewPriority,
  RiskAssessment,
  RiskIndicator,
} from "@/lib/records/types";

type ScaleCatalogEntry = Omit<AssessmentSuggestion, "reason">;

export const SCALE_CATALOG_NAME = "记案助手_确定可用标准化评估量表清单";
export const SCALE_CATALOG_VERIFIED_ON = "2026-07-30";

export const confirmedDemoScales: Record<string, ScaleCatalogEntry> = {
  C02: {
    scaleId: "C02",
    name: "青少年患者健康问卷",
    abbreviation: "PHQ-A",
    population: "儿童/青少年",
    domain: "情绪与心理健康",
    administration: "青少年自评，约5分钟；由专业人员复核。",
    aiBoundary: "AI可辅助求和；第9题任何非0回答必须由人工完成危机复核，不能自动诊断。",
    localization: "完整中文PHQ-A及中国青少年特定版本仍需逐版本核验。",
    officialUrl: "https://www.nimh.nih.gov/research/research-conducted-at-nimh/asq-toolkit-materials/asq-tool/phq-9-modified-for-adolescents-phq-a",
  },
  C03: {
    scaleId: "C03",
    name: "情绪与感受问卷",
    abbreviation: "MFQ",
    population: "儿童/青少年",
    domain: "情绪与心理健康",
    administration: "儿童自评或家长评，约5—10分钟。",
    aiBoundary: "AI可辅助求和；官方没有统一临界值，解释与转介必须由人工完成。",
    localization: "官方中文版本及中国本土验证暂未确认。",
    officialUrl: "https://psychiatry.duke.edu/research/research-programs-areas/assessment-intervention/developmental-epidemiology-instruments-0",
  },
  C05: {
    scaleId: "C05",
    name: "儿童症状清单17项",
    abbreviation: "PSC-17",
    population: "儿童/青少年",
    domain: "行为问题",
    administration: "家长评为主，约5分钟。",
    aiBoundary: "AI可辅助总分及分量表求和；筛查阳性不是诊断，中文版阈值解释需人工复核。",
    localization: "官网提供简体中文；中国大陆常模仍需进一步核验。",
    officialUrl: "https://healthcare.mgb.org/psc/",
  },
  C07: {
    scaleId: "C07",
    name: "询问自杀筛查问题工具包",
    abbreviation: "ASQ",
    population: "儿童/青少年；成人",
    domain: "自杀与自伤风险",
    administration: "由专业人员按流程询问；筛查约20秒，阳性后评估需要更久。",
    aiBoundary: "AI只能提示并锁定人工复核；任何阳性都必须由受训人员完成BSSA，不得自动判定安全。",
    localization: "NIMH提供中文翻译；中国特定场景信效度仍需注明。",
    officialUrl: "https://www.nimh.nih.gov/research/research-conducted-at-nimh/asq-toolkit-materials",
  },
  C10: {
    scaleId: "C10",
    name: "儿童创伤筛查",
    abbreviation: "CTS",
    population: "儿童/青少年",
    domain: "创伤及不良经历",
    administration: "儿童自评、访谈或照顾者评，约5—10分钟；使用者需具备简短创伤筛查培训。",
    aiBoundary: "AI可辅助求和；创伤披露和安全问题必须人工处理，不能据分数诊断PTSD。",
    localization: "官方列有中文版本；中国目标人群本土验证暂未确认。",
    officialUrl: "https://istss.org/clinical-resources/child-adolescent-trauma-assessments/child-and-adolescent-trauma-screen/child-trauma-screen/",
  },
  C11: {
    scaleId: "C11",
    name: "儿童与青少年创伤筛查",
    abbreviation: "CATS",
    population: "儿童/青少年",
    domain: "创伤及不良经历",
    administration: "自评、照顾者评或访谈，约15分钟。",
    aiBoundary: "AI可辅助求和；创伤和危机内容必须人工复核，不得作为独立诊断。",
    localization: "正式中文版本及中国本土验证暂未确认。",
    officialUrl: "https://istss.org/clinical-resources/child-adolescent-trauma-assessments/child-and-adolescent-trauma-screen/",
  },
  C14: {
    scaleId: "C14",
    name: "幼儿健康调查",
    abbreviation: "SWYC",
    population: "0—5岁儿童",
    domain: "儿童发展",
    administration: "家长填报，15分钟内；必须选择正确月龄表。",
    aiBoundary: "AI可按月龄算法辅助评分；家庭暴力、照顾者抑郁等回答必须进入人工安全流程。",
    localization: "官方中文版本及中国大陆验证暂未确认。",
    officialUrl: "https://www.tuftsmedicine.org/about-us/research-clinical-trials/survey-well-being-young-children",
  },
  C16: {
    scaleId: "C16",
    name: "学生投入量表",
    abbreviation: "SEI",
    population: "3—12年级学生",
    domain: "学校适应与同伴关系",
    administration: "学生自评，约10—15分钟。",
    aiBoundary: "AI可辅助计算分量表；解释需结合学业和出勤资料，不得标签化学生。",
    localization: "正式中文版本及中国本土验证暂未确认。",
    officialUrl: "https://checkandconnect.umn.edu/explore/sei",
  },
  C22: {
    scaleId: "C22",
    name: "儿童青少年健康相关生活质量问卷",
    abbreviation: "KIDSCREEN-27",
    population: "8—18岁儿童/青少年",
    domain: "社会支持与生活质量",
    administration: "儿童自评或家长代理评，约10—15分钟。",
    aiBoundary: "AI可辅助计分；自评与代理评不可混用，低分不能用于诊断心理疾病。",
    localization: "有普通话版本，并有中国大陆11—17岁样本验证。",
    officialUrl: "https://www.kidscreen.org/english/",
  },
  O04: {
    scaleId: "O04",
    name: "老年抑郁量表15项",
    abbreviation: "GDS-15",
    population: "老年人",
    domain: "抑郁、焦虑与心理健康",
    administration: "老年人自评或访谈，约5—7分钟。",
    aiBoundary: "AI可辅助求和；阳性只触发进一步访谈，不能自动诊断。",
    localization: "官网提供中文表，且有中文老年人临床验证研究。",
    officialUrl: "https://web.stanford.edu/~yesavage/GDS.html",
  },
  O11: {
    scaleId: "O11",
    name: "计时起立行走测试",
    abbreviation: "TUG",
    population: "老年人",
    domain: "衰弱、跌倒与身体功能",
    administration: "专业人员现场观察计时，约3分钟，并提供防跌倒保护。",
    aiBoundary: "AI只能记录时间和提示参考阈值；真实施测的安全监护与判断必须由人工完成。",
    localization: "任务语言依赖低；中国人群阈值需结合本地证据。",
    officialUrl: "https://www.cdc.gov/steadi/hcp/clinical-resources/index.html",
  },
  O12: {
    scaleId: "O12",
    name: "30秒椅子起立测试",
    abbreviation: "30s-CST",
    population: "老年人",
    domain: "衰弱、跌倒与身体功能",
    administration: "专业人员现场观察计数，约2分钟；先评估禁忌并确保椅子安全。",
    aiBoundary: "AI只能辅助对照参考值；不能让高风险老人远程或无人监督施测。",
    localization: "中国年龄/性别参考值仍需按具体人群核验。",
    officialUrl: "https://www.cdc.gov/steadi/hcp/clinical-resources/index.html",
  },
  M04: {
    scaleId: "M04",
    name: "患者健康问卷9项",
    abbreviation: "PHQ-9",
    population: "老年人；精神障碍患者（成人）",
    domain: "抑郁与情绪状态",
    administration: "自评或访谈，约5分钟。",
    aiBoundary: "AI可辅助求和；第9题任何非0回答必须立即人工复核，不能单独诊断抑郁症。",
    localization: "有中文版本，并有中国一般及临床人群验证。",
    officialUrl: "https://www.phqscreeners.com/",
  },
  M05: {
    scaleId: "M05",
    name: "广泛性焦虑量表7项",
    abbreviation: "GAD-7",
    population: "老年人；精神障碍患者（成人）",
    domain: "焦虑与情绪状态",
    administration: "自评或访谈，约3—5分钟。",
    aiBoundary: "AI可辅助求和；分数必须结合访谈、躯体状况和药物因素，由人工解释。",
    localization: "有中文版本及中国多类人群研究。",
    officialUrl: "https://www.phqscreeners.com/",
  },
  M15: {
    scaleId: "M15",
    name: "复元支持量表",
    abbreviation: "INSPIRE",
    population: "精神障碍患者（成人）",
    domain: "康复与个人复元",
    administration: "服务使用者自评，约5—10分钟。",
    aiBoundary: "AI可按官方规则辅助计算；结果评估的是服务支持体验，必须与服务使用者讨论。",
    localization: "官方中文版本及中国本土验证暂未确认。",
    officialUrl: "https://www.researchintorecovery.com/measures/inspire/",
  },
};

type Population = "young_child" | "youth" | "older" | "adult" | "mental_health";

function inferPopulation(text: string): Population {
  const age = Number(text.match(/(?:年[龄纪]\s*[:：]?\s*)?(\d{1,3})\s*岁/)?.[1] ?? NaN);
  if (Number.isFinite(age)) {
    if (age <= 5) return "young_child";
    if (age <= 18) return "youth";
    if (age >= 60) return "older";
  }
  if (/婴幼儿|幼儿|学龄前/.test(text)) return "young_child";
  if (/儿童|青少年|学生|返校|家长评/.test(text)) return "youth";
  if (/长者|老人|老年|高龄|退休/.test(text)) return "older";
  if (/精神障碍|精神分裂|双相|精神病|复元|康复服务/.test(text)) return "mental_health";
  return "adult";
}

function evidenceText(text: string) {
  const lines = text.split(/\n+/);
  const hasDialogueRoles = lines.some((line) => /^\s*(?:社工|服务对象)\s*[：:]/.test(line));
  if (!hasDialogueRoles) return text;

  let role: "worker" | "client" | "neutral" = "neutral";
  const accepted: string[] = [];
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const worker = line.match(/^社工\s*[：:]\s*(.*)$/);
    if (worker) {
      role = "worker";
      continue;
    }
    const client = line.match(/^服务对象\s*[：:]\s*(.*)$/);
    if (client) {
      role = "client";
      if (client[1]) accepted.push(client[1]);
      continue;
    }
    if (/^(?:访谈结束时的补充记录|现场状态|已获同意|需优先复核|下次安排)\s*[：:]?/.test(line)) {
      role = "neutral";
      accepted.push(line);
      continue;
    }
    if (role !== "worker") accepted.push(line);
  }
  return accepted.join("\n");
}

function splitEvidence(text: string) {
  return evidenceText(text)
    .split(/[\n。！？!?；;]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function isNegated(sentence: string, pattern: RegExp) {
  const match = sentence.match(pattern);
  if (!match || match.index === undefined) return false;
  const before = sentence.slice(Math.max(0, match.index - 10), match.index);
  const after = sentence.slice(match.index, Math.min(sentence.length, match.index + match[0].length + 8));
  return /没有|并无|无|否认|未曾|从不|不会|不打算/.test(before) || /没有|不是|并无|否认/.test(after);
}

function firstEvidence(sentences: string[], pattern: RegExp, allowNegated = false) {
  return sentences.find((sentence) => pattern.test(sentence) && (allowNegated || !isNegated(sentence, pattern))) ?? "";
}

function createIndicator(
  id: string,
  domain: string,
  title: string,
  evidence: string,
  reason: string,
  priority: ReviewPriority,
  action: string,
): RiskIndicator {
  return { id, domain, title, evidence: evidence.slice(0, 180), reason, priority, action };
}

function suggest(scaleId: string, reason: string): AssessmentSuggestion {
  return { ...confirmedDemoScales[scaleId], reason };
}

export function assessInterviewAgainstConfirmedScales(text: string): RiskAssessment {
  const population = inferPopulation(text);
  const sentences = splitEvidence(text);
  const indicators: RiskIndicator[] = [];
  const suggestedAssessments: AssessmentSuggestion[] = [];
  const nonScalePrompts: string[] = [];

  const suicideEvidence = firstEvidence(sentences, /不想活|想死|结束生命|自杀|自伤|割腕|跳楼|伤害自己|伤害他人|杀(?:人|了)/);
  if (suicideEvidence) {
    indicators.push(createIndicator(
      "immediate-safety",
      "自杀、自伤或他伤风险",
      "发现需立即人工核实的安全表述",
      suicideEvidence,
      "这类表述不能由AI判断真伪或风险等级，必须优先由专业人员直接核实。",
      "immediate",
      "立即停止自动结论，按机构危机流程进行面对面安全评估、督导报告和必要转介。",
    ));
    suggestedAssessments.push(suggest("C07", "用于规范后续人工询问流程；任何阳性都必须继续由受训人员评估。"));
  }

  const abuseEvidence = firstEvidence(sentences, /家暴|虐待|性侵|被.{0,6}(?:打|威胁|强迫)|照顾者.{0,6}(?:打|骂|锁)|(?:打|推|踢|掐|锁住|不给饭).{0,6}(?:母亲|父亲|老人|孩子)/);
  if (abuseEvidence) {
    indicators.push(createIndicator(
      "abuse-safety",
      "虐待、暴力或保护风险",
      "发现需人工启动保护性核实的线索",
      abuseEvidence,
      "暴力或虐待线索涉及即时安全、法定职责和机构报告流程。",
      "immediate",
      "由社工按当地法律、机构政策和督导要求核实安全并决定报告或转介。",
    ));
  }

  const caregiverStrainEvidence = firstEvidence(sentences, /冲.{0,6}(?:吼|骂)|大声责骂|摔东西|怕.{0,12}控制不住|照顾.{0,8}(?:撑不住|到极限)|连续睡.{0,8}(?:小时|不足)/);
  if (caregiverStrainEvidence && !abuseEvidence) {
    indicators.push(createIndicator(
      "caregiver-strain-safety",
      "照顾者压力与双方安全",
      "存在照顾者接近承受极限或担忧失控的线索",
      caregiverStrainEvidence,
      "这类线索需要结合实际行为、频率、触发情境、照顾替代安排和双方即时安全进行人工核实。",
      "priority",
      "由社工与照顾者共同核实预警信号、暂停与求助步骤、可即时联系人员及替代照顾安排；若无法保证任何一方安全，立即按机构危机流程处理。",
    ));
  }

  const psychosisEvidence = firstEvidence(sentences, /命令性幻听|幻听|幻觉|妄想|明显失控|急性精神/);
  if (psychosisEvidence) {
    indicators.push(createIndicator(
      "acute-mental-state",
      "急性精神状态",
      "发现可能需要紧急精神状态评估的表述",
      psychosisEvidence,
      "文字记录不足以判断精神症状性质、严重度和现实检验能力。",
      "immediate",
      "由具备资质的专业人员立即评估，并按机构流程联系医疗或急救资源。",
    ));
  }

  const fallEvidence = firstEvidence(sentences, /跌倒|摔(?:倒|了)?|滑了|扶(?:着|住)|步速较慢|起身时扶|腿不太利索|膝盖.{0,8}疼|上下楼.{0,8}(?:难|疼)|头晕/);
  if (population === "older" && fallEvidence) {
    indicators.push(createIndicator(
      "falls-mobility",
      "跌倒与身体功能",
      "存在行动能力或跌倒相关线索",
      fallEvidence,
      "行动变慢、扶物起身、滑倒或头晕都需要社工进一步核实环境与身体功能。",
      "priority",
      "先进行居家安全和医疗情况核实；如实施身体测试，必须现场保护。",
    ));
    suggestedAssessments.push(
      suggest("O11", "用于由专业人员现场观察起立、行走、转身与坐下表现，辅助识别跌倒风险。"),
      suggest("O12", "用于现场了解下肢力量；施测前需核实禁忌并提供防跌倒保护。"),
    );
  }

  const lowMoodEvidence = firstEvidence(sentences, /感到孤独|情绪低落|哭(?:了|过)?|睡得浅|失眠|一个人闷|没有兴趣|不想做|悲伤/);
  if (lowMoodEvidence) {
    indicators.push(createIndicator(
      "mood-wellbeing",
      "情绪与心理健康",
      "存在低落、孤独、丧亲或睡眠相关线索",
      lowMoodEvidence,
      "单段访谈不能区分正常哀伤、短期情绪反应或需要进一步评估的抑郁症状。",
      "priority",
      "由社工进一步询问持续时间、频率、功能影响、保护因素和安全情况。",
    ));
    if (population === "older") {
      suggestedAssessments.push(suggest("O04", "老年人群优先，可在访谈中辅助了解抑郁症状；结果只用于进一步访谈。"));
    } else if (population === "youth") {
      suggestedAssessments.push(suggest("C02", "适用于青少年抑郁症状筛查；第9题必须单独进入人工危机复核。"));
    } else {
      suggestedAssessments.push(suggest("M04", "适用于成人抑郁症状筛查与跟踪；第9题必须单独人工复核。"));
    }
  }

  const anxietyEvidence = firstEvidence(sentences, /焦虑|担心|紧张|恐慌|坐立不安|害怕/);
  if (anxietyEvidence && population !== "young_child" && population !== "youth") {
    indicators.push(createIndicator(
      "anxiety-state",
      "焦虑与情绪状态",
      "存在焦虑或持续担忧线索",
      anxietyEvidence,
      "需要结合持续时间、身体疾病、药物和功能影响进一步核实。",
      "routine",
      "在建立关系和排除急性风险后，由社工进一步访谈并考虑标准化筛查。",
    ));
    suggestedAssessments.push(suggest("M05", "用于成人焦虑症状筛查和后续变化跟踪，不能单独诊断焦虑障碍。"));
  }

  const traumaEvidence = firstEvidence(sentences, /创伤|暴力|虐待|性侵|重大事故|目睹.{0,6}(?:死亡|暴力)/);
  if (population === "youth" && traumaEvidence) {
    indicators.push(createIndicator(
      "youth-trauma",
      "儿童青少年创伤",
      "存在创伤暴露或反应线索",
      traumaEvidence,
      "创伤披露需要创伤知情沟通、保护性核实和适当转介。",
      "priority",
      "在安全、隐私和知情同意条件下由受训人员进一步评估。",
    ));
    suggestedAssessments.push(suggest("C10", "用于简短创伤筛查；创伤和安全披露必须由人工处理。"));
  }

  const childBehaviourEvidence = firstEvidence(sentences, /行为问题|注意力|冲动|打架|违纪|退缩|情绪爆发/);
  if (population === "youth" && childBehaviourEvidence) {
    suggestedAssessments.push(suggest("C05", "用于家长视角下的内化、注意和外化问题筛查；阳性不是诊断。"));
  }

  const schoolEvidence = firstEvidence(sentences, /返校|旷课|厌学|同伴关系|校园|学校适应|学习投入/);
  if (population === "youth" && schoolEvidence) {
    suggestedAssessments.push(suggest("C16", "用于了解学校归属、支持和学习投入；低分不能用于给学生贴标签。"));
  }

  const developmentEvidence = firstEvidence(sentences, /发育|发展迟缓|里程碑|语言迟缓|学龄前/);
  if (population === "young_child" && developmentEvidence) {
    suggestedAssessments.push(suggest("C14", "用于0—5岁儿童的发展、行为和家庭风险综合筛查；必须选择正确月龄表。"));
  }

  const recoveryEvidence = firstEvidence(sentences, /复元|康复目标|服务支持|自主决定|精神障碍康复/);
  if (population === "mental_health" && recoveryEvidence) {
    suggestedAssessments.push(suggest("M15", "用于了解服务使用者感受到的复元支持，评估对象是服务支持而非依从性。"));
  }

  const medicationEvidence = firstEvidence(sentences, /漏服|一周.{0,6}漏.{0,4}次|漏.{0,4}(?:药|次)|忘.{0,6}(?:吃|服)药|用药.{0,6}(?:不佳|不规律)|药名.{0,8}(?:不全|不清楚)|血压.{0,8}(?:高|没记)/);
  if (medicationEvidence) {
    indicators.push(createIndicator(
      "medication-health",
      "用药与身体健康",
      "存在用药依从性或健康监测线索",
      medicationEvidence,
      "当前确认量表清单没有可直接替代医疗核对的用药工具。",
      "priority",
      "核对药名、剂量、漏服频率和近期监测记录；必要时联系医疗专业人员，不提供擅自调整药物建议。",
    ));
    nonScalePrompts.push("用药问题不以量表替代：核对药盒、处方、漏服频率及近期血压/症状，并视情况转介医疗人员。 ");
  }

  const nutritionEvidence = firstEvidence(sentences, /剩(?:饭|菜)|咸菜|饮食简单|营养不足|吃得少|买菜.{0,6}(?:少|难)|体重下降/);
  if (nutritionEvidence) {
    indicators.push(createIndicator(
      "nutrition-daily-life",
      "营养与日常生活",
      "存在饮食质量或生活支持线索",
      nutritionEvidence,
      "当前确认量表清单未包含可直接接入的老年营养量表，需要结构化访谈和必要转介。",
      "routine",
      "核实进食频率、食物获取、近期体重和可用生活支持，并评估是否需要社区或医疗资源。",
    ));
  }

  const isolationEvidence = firstEvidence(sentences, /独居|减少外出|不下楼|女儿.{0,8}外地|儿子.{0,8}外地|很少联系|社会孤立|感到孤独/);
  if (isolationEvidence) {
    indicators.push(createIndicator(
      "social-connection",
      "社会联结与支持",
      "存在独居、减少外出或支持距离较远的线索",
      isolationEvidence,
      "社会支持需要同时核实可联系人员、实际可获得帮助及紧急联系人。",
      "routine",
      "绘制简要支持网络，核实紧急联系人、邻里支持和可持续的社区参与方式。",
    ));
    if (population === "older") {
      nonScalePrompts.push("清单中的LSNS-6尚未完成授权，暂不自动接入；本次先用结构化社会支持访谈和支持网络图核实。 ");
    }
  }

  const dedupedSuggestions = Array.from(
    new Map(suggestedAssessments.map((item) => [item.scaleId, item])).values(),
  ).slice(0, 4);
  const hasImmediate = indicators.some((item) => item.priority === "immediate");
  const hasReviewSignal = indicators.some((item) => item.priority !== "routine");

  return {
    catalogName: SCALE_CATALOG_NAME,
    catalogVerifiedOn: SCALE_CATALOG_VERIFIED_ON,
    status: hasImmediate || hasReviewSignal
      ? "human_review_required"
      : dedupedSuggestions.length > 0 || indicators.length > 0
        ? "assessment_suggested"
        : "no_obvious_signal",
    summary: hasImmediate
      ? "发现需要立即由社工人工复核的安全线索。"
      : indicators.length > 0
        ? `识别到${indicators.length}类需要社工核实的线索，并从已确认清单中匹配${dedupedSuggestions.length}项可选工具。`
        : "当前文字中未识别到明确风险线索；这不等同于已完成风险评估。",
    indicators,
    suggestedAssessments: dedupedSuggestions,
    nonScalePrompts: nonScalePrompts.map((item) => item.trim()),
    limitations: [
      "访谈原文不是量表逐题作答，系统不会据此生成量表分数、临界值结论或诊断。",
      "建议量表必须由社工在知情同意、适用人群和安全条件下另行施测，并按对应版本解释。",
      "自杀、自伤、虐待、急性精神症状及跌倒等高风险事项必须由专业人员按机构流程复核。",
    ],
  };
}
