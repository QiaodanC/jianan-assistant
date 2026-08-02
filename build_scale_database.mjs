import fs from "node:fs/promises";
import path from "node:path";
import { Workbook, SpreadsheetFile } from "/Users/chenqiaodan/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs";

const VERIFIED_DATE = "2026-07-29";
const outputDir = path.resolve("outputs/scale-database-20260729");

const dbHeaders = [
  "量表ID","目标人群","评估领域","量表名称（中英文）","常用缩写","版本","适用人群","评估内容","量表用途",
  "最初研发国家","研发者/发布机构","题目数量","填写方式","大致完成时间","评分方式","临界值/解释",
  "适用场景","是否有中文版","中国本土化验证","信效度证据摘要","使用授权","授权依据链接",
  "是否适合Demo","是否适合AI辅助评分","风险等级","注意事项/不能做什么","官方量表/手册链接",
  "原始论文链接","中国验证研究链接","简要介绍","信息核验日期","核验状态","A类Demo标志","中国验证标志"
];

function rec(id, pop, domain, name, abbr, version, target, content, purpose, country, org, items, mode, time, scoring, cutoff, scene, zh, china, evidence, license, licenseUrl, demo, ai, risk, caution, official, original, chinaUrl, intro, status="已核验核心来源") {
  return [id,pop,domain,name,abbr,version,target,content,purpose,country,org,items,mode,time,scoring,cutoff,scene,zh,china,evidence,license,licenseUrl,demo,ai,risk,caution,official,original,chinaUrl,intro,VERIFIED_DATE,status];
}

const rows = [
  // 儿童与青少年：情绪与心理健康
  rec("C01","儿童/青少年","情绪与心理健康","修订版儿童焦虑与抑郁量表 / Revised Child Anxiety and Depression Scale","RCADS","47题自评版","8–18岁儿童青少年","分离焦虑、社交恐惧、广泛焦虑、惊恐、强迫和抑郁","症状筛查与严重度监测","美国","Chorpita 等；UCLA Child FIRST","47","儿童自评；另有家长版","10–15分钟","0–3分；计算总分及分量表并按年龄/性别转换T分","T分≥65通常提示边缘升高，≥70提示临床升高；须按官方评分程序","学校、社区、心理/精神卫生服务","有中文译本（具体版本需向作者/官网确认）","暂未检索到可直接支持中国大陆目标人群的核心验证来源","原版及多语种版本有广泛研究；本库不把翻译等同于本土验证","版权工具；非商业使用通常可下载，须保留版权并遵守用户指南","https://www.childfirst.ucla.edu/wp-content/uploads/sites/163/2021/02/RCADSUsersGuide20210216.pdf","B：仅作参考/满足许可后使用","可计算，但须人工核对版本、T分常模和危机项目","中","筛查不能替代诊断；不得自行改题、删题或用未经验证常模","https://www.childfirst.ucla.edu/resources/","https://doi.org/10.1207/S15374424JCCP2903_7","","适合了解儿童青少年的焦虑与抑郁症状，由儿童或家长填写；分数升高表示相关症状较多，不等于诊断。"),
  rec("C02","儿童/青少年","情绪与心理健康","青少年患者健康问卷 / Patient Health Questionnaire for Adolescents","PHQ-A","NIMH PHQ-A","青少年；需结合当地服务年龄界限","近两周抑郁症状及自杀相关项目","抑郁筛查、严重度与风险提示","美国","NIMH；基于PHQ-9","9+补充问题","青少年自评；专业人员复核","约5分钟","各题0–3分；核心9题总分0–27","常见PHQ-9解释为5/10/15/20分层；青少年须结合功能受损和自杀项目","社区、学校、基层医疗、精神卫生服务","有","有中文PHQ-9研究；PHQ-A特定中文版验证需逐版本确认","PHQ-9中文版在中国人群研究中有良好信效度；PHQ-A需按青少年版本证据使用","可公开获取；使用时注明来源并核对PHQ许可条款","https://www.nimh.nih.gov/research/research-conducted-at-nimh/asq-toolkit-materials/asq-tool/phq-9-modified-for-adolescents-phq-a","A：可用于教学Demo（只用虚构数据）","适合自动求和；第9题任何非0回答必须人工危机复核","高","不是诊断；自杀项目阳性不得只依赖总分，必须启动人工安全评估","https://www.nimh.nih.gov/research/research-conducted-at-nimh/asq-toolkit-materials/asq-tool/phq-9-modified-for-adolescents-phq-a","https://doi.org/10.1016/S0890-8567(01)00365-6","https://pubmed.ncbi.nlm.nih.gov/25023953/","简短抑郁症状筛查工具；由青少年自评，分数越高通常代表抑郁症状越重，但必须由专业人员结合访谈判断。"),
  rec("C03","儿童/青少年","情绪与心理健康","情绪与感受问卷 / Mood and Feelings Questionnaire","MFQ","长版/短版；儿童/家长版","儿童青少年；具体年龄按版本和研究","过去两周抑郁相关情绪、认知和行为","抑郁症状筛查与研究","英国/美国","Angold、Costello；Duke University","33（长版）或13（短版）","儿童自评或家长评","5–10分钟","每题0–2分后求和","官方明确无统一规定临界值，应按目标人群研究设定","学校、社区、儿科、研究","暂未在官方页确认正式中文版","暂未确认","Duke官方提供版本与原始研究；临界值依研究而异","免费供临床或研究下载使用，发表时引用作者","https://psychiatry.duke.edu/research/research-programs-areas/assessment-intervention/developmental-epidemiology-instruments-0","A：可用于教学Demo","可自动求和；解释和转介需人工","中","无官方统一临界值；不能据分数直接诊断抑郁症","https://psychiatry.duke.edu/research/research-programs-areas/assessment-intervention/developmental-epidemiology-instruments-0","https://doi.org/10.1017/S0033291700035287","","由儿童或家长报告过去两周的抑郁相关表现；高分表示症状较多，适合筛查和跟踪，不用于单独诊断。"),

  // 行为问题
  rec("C04","儿童/青少年","行为问题","长处和困难问卷 / Strengths and Difficulties Questionnaire","SDQ","25题多信息源版","2–17岁；版本因年龄和填报者而异","情绪、品行、多动、同伴关系及亲社会行为","心理社会困难筛查与结果监测","英国","Robert Goodman；Youth in Mind","25","家长、教师或儿童自评","5–10分钟","5个分量表；困难总分为4个困难分量表之和","临界值须按国家、年龄和填报版本常模解释","学校、社区、儿童服务、医疗","有","有中国儿童研究，但不同译本/结构需谨慎核对","中国研究支持一定信效度，同时提示翻译和因子结构差异","版权工具；纸笔非商业使用通常免费，电子化/大规模使用须核对官方许可","https://www.sdqinfo.org/py/sdqinfo/c0.py","B：满足官方许可后使用","可自动计分；必须锁定版本与常模并人工复核","中","不可把总困难分当作诊断；电子化接入前需确认许可","https://www.sdqinfo.org/","https://doi.org/10.1111/j.1469-7610.1997.tb01545.x","https://pmc.ncbi.nlm.nih.gov/articles/PMC2533285/","多信息源儿童心理社会筛查工具；高困难分通常提示更多问题，亲社会分需反向理解。"),
  rec("C05","儿童/青少年","行为问题","儿童症状清单17项 / Pediatric Symptom Checklist-17","PSC-17","17题版","常用于4–17岁；低龄版本须参考专门证据","内化、外化和注意问题","心理社会功能筛查","美国","Mass General Brigham；Jellinek 等","17","家长评；部分场景有青少年自评","约5分钟","每题0–2分；总分及三分量表","官方常用总分≥15；内化≥5、注意≥7、外化≥7（按官方版本）","社区、儿科、学校、个案工作","有简体中文表","正式大陆常模/临界值仍需进一步核验","美国大样本支持三因素结构；官网提供中文表但不代表大陆临界值已验证","官方提供免费表格；电子化或再分发须遵守版权说明","https://healthcare.mgb.org/psc/","A：可用于教学Demo","适合自动求和；中文临界值解释需人工","中","筛查阳性不是诊断；中文版存在不等于大陆常模成立","https://healthcare.mgb.org/psc/","https://pubmed.ncbi.nlm.nih.gov/27519444/","","家长报告儿童情绪、行为和注意方面的困难；分数升高提示需要进一步访谈或转介。"),
  rec("C06","儿童/青少年","行为问题","儿童行为清单 / Child Behavior Checklist","CBCL","ASEBA学校年龄版等","1.5–5岁或6–18岁；按版本","广泛情绪与行为问题、适应功能","综合症状评估与临床/研究比较","美国","Achenbach System of Empirically Based Assessment","版本不同（常见99或113题）","家长评；配套教师/青少年版","15–20分钟","原始分转换为性别年龄常模T分","依综合征与宽带量表T分解释","临床、学校、研究","有授权中文版本","有中国研究，但须使用合法版本与相应常模","国际应用广泛；中国版本证据因地区和版本而异","付费商业版权；需购买表格/手册或电子许可","https://aseba.org/ordering/","C：不建议接入Demo","不适合未经授权自动化；常模评分需官方系统/手册","中","不得复制题目或自行实现评分；不能凭单一信息源诊断","https://aseba.org/","https://doi.org/10.1007/978-1-4615-4177-9","","覆盖面广的家长评定工具；需购买并按官方常模评分，本教学Demo只记录元数据。"),

  // 自杀自伤
  rec("C07","儿童/青少年","自杀与自伤风险","询问自杀筛查问题工具包 / Ask Suicide-Screening Questions","ASQ","4题筛查+急性问题","8岁及以上青少年和成人；8岁以下以临床评估为主","近期及既往自杀想法/行为","快速筛查并触发后续安全评估","美国","National Institute of Mental Health","4+1","专业人员询问或按流程筛查","约20秒；阳性后评估更久","任一前4题是为阳性；再问急性自杀想法","任何阳性均需后续Brief Suicide Safety Assessment；当前想法属急性阳性","急诊、住院、门诊、社区服务","官方页面列有中文翻译","中文翻译可用；中国目标人群本土临界值研究暂未确认","NIMH提供验证与实施路径，关键是阳性后的安全流程","免费公开","https://www.nimh.nih.gov/research/research-conducted-at-nimh/asq-toolkit-materials","A：可做流程演示，不可无人值守","AI只能提示并锁定人工复核，不得自动判定安全","极高","必须配置即时危机响应、人工复核和当地转介；不能仅凭阴性排除风险","https://www.nimh.nih.gov/research/research-conducted-at-nimh/asq-toolkit-materials","https://doi.org/10.1001/archpediatrics.2012.1276","","极短的自杀风险筛查入口；任何阳性都意味着需要进一步安全评估，而非自动诊断或自动处置。"),
  rec("C08","儿童/青少年","自杀与自伤风险","哥伦比亚自杀严重程度评定量表 / Columbia-Suicide Severity Rating Scale","C-SSRS","筛查版/完整基线版等","儿童、青少年和成人；必须选定具体版本","自杀意念严重度、强度和自杀行为","风险识别、分层访谈和随访","美国","Columbia University；Posner 等","依版本而异","结构化访谈；部分筛查版可自填后复核","数分钟至更长","按意念与行为最严重等级记录，不建议只用单一总分","行动阈值须按具体版本和机构危机流程","医疗、学校、社区、研究","有普通话/中文版本","有中国重性抑郁障碍样本验证研究","中国研究支持中文版本应用；仍需按版本、场景和培训执行","社区和医疗用途通常免费；部分商业/研究情形需联系授权方","https://cssrs.columbia.edu/the-columbia-scale-c-ssrs/licensing/","B：仅在危机流程与许可清晰时演示","不适合全自动；AI只能结构化记录并提示人工响应","极高","必须培训、建立行动方案；不能让模型自行判断是否需要急救","https://cssrs.columbia.edu/the-columbia-scale-c-ssrs/translations/","https://doi.org/10.1176/appi.ajp.2011.10111704","https://pubmed.ncbi.nlm.nih.gov/37714386/","用于系统询问自杀意念和行为；结果必须由受训人员结合即时风险和保护因素判断。"),
  rec("C09","儿童/青少年","自杀与自伤风险","自杀意念问卷青少年版 / Suicidal Ideation Questionnaire-Junior","SIQ-JR","15题版","约12–18岁青少年；按官方手册","过去一个月自杀相关想法频率","自杀意念严重度评估","美国","William M. Reynolds；PAR","15","青少年自评并由专业人员复核","约5–10分钟","7点频率评分后求和","常见研究临界值31；必须按授权手册与场景使用","学校和临床","有无正式授权中文版暂未确认","暂未确认","原始研究支持信效度；中国版本证据和许可需另核","付费商业授权","https://www.parinc.com/products/pkey/414","C：不建议接入Demo","不适合未经授权自动评分；高风险必须人工","极高","不得复制题目；高分或关键回答均需即时危机评估","https://www.parinc.com/products/pkey/414","https://doi.org/10.1037/t05215-000","","青少年自评自杀意念频率的商业工具；本库仅作参考，不在免费Demo中使用。"),

  // 创伤
  rec("C10","儿童/青少年","创伤及不良经历","儿童创伤筛查 / Child Trauma Screen","CTS","儿童/照顾者版","6–17岁；3–6岁版本在发展中","创伤暴露和PTSD反应症状","创伤筛查与转介","美国","Lang、Connell；CHDI/ISTSS","10","儿童自评/访谈或照顾者评","5–10分钟","6个反应项目求和","反应分≥6提示较高PTSD可能性并建议进一步评估","学校、儿科、儿童福利、社区和司法服务","有中文版本","中国目标人群正式验证暂未确认","三项研究支持可靠性和效度；官方列明中文可用","非商业用途免费","https://istss.org/clinical-resources/child-adolescent-trauma-assessments/child-and-adolescent-trauma-screen/child-trauma-screen/","A：可用于教学Demo","可自动求和，但创伤披露和安全问题必须人工处理","高","不是PTSD诊断；使用者应接受简短创伤筛查培训并准备转介","https://istss.org/clinical-resources/child-adolescent-trauma-assessments/child-and-adolescent-trauma-screen/child-trauma-screen/","https://doi.org/10.1016/j.chiabu.2017.07.011","","简短免费创伤筛查工具，可由儿童或照顾者填写；高分提示需要创伤知情的专业评估。"),
  rec("C11","儿童/青少年","创伤及不良经历","儿童与青少年创伤筛查 / Child and Adolescent Trauma Screen","CATS","DSM-5版","3–6岁照顾者版；7–17岁自评/照顾者版","潜在创伤事件、PTSD症状和功能受损","PTSD症状筛查与严重度","德国/美国","CATS Consortium；ISTSS","15事件+20症状+5功能","自评、照顾者评或访谈","约15分钟","症状项目求和并结合功能受损","临界值按CATS版本和验证研究；不作为独立诊断","临床、学校、儿童福利与研究","官方页未列中文，需联系作者","暂未确认","多国研究支持心理测量表现","免费访问，无版权或许可费用；仍应引用","https://istss.org/clinical-resources/child-adolescent-trauma-assessments/child-and-adolescent-trauma-screen/","A：英文流程可用于教学Demo","可自动求和；创伤和危机内容人工复核","高","不得以总分替代诊断；需创伤知情沟通和转介能力","https://istss.org/clinical-resources/child-adolescent-trauma-assessments/child-and-adolescent-trauma-screen/","https://doi.org/10.1007/s00787-016-0930-0","","覆盖创伤事件、症状与功能影响的免费筛查工具；分数越高通常表示创伤后症状越多。"),
  rec("C12","儿童/青少年","创伤及不良经历","儿童PTSD症状量表DSM-5版 / Child PTSD Symptom Scale for DSM-5","CPSS-5","自评/访谈版","8–18岁有创伤经历的儿童青少年","DSM-5 PTSD症状和功能受损","症状严重度、初筛和疗效跟踪","美国","Edna Foa 等；ISTSS","27（含20症状及功能项目；版本结构依手册）","儿童自评或临床访谈","约10–20分钟","20个症状项目0–4分求和，并评估功能受损","筛查阈值须按具体版本研究；诊断需完整临床评估","临床和研究","中文版本暂未确认","暂未确认","原版有验证研究；官网可下载量表","公开可下载；授权与电子化再分发需进一步确认","https://istss.org/wp-content/uploads/2024/08/THE-CHILD-PTSD-SYMPTOM-SCALE-FOR-DSM-V.pdf","B：仅作参考/核清许可后使用","可辅助计算，访谈诊断和危机内容需人工","高","不能仅凭分数诊断PTSD；应确认创伤事件和功能影响","https://istss.org/wp-content/uploads/2024/08/THE-CHILD-PTSD-SYMPTOM-SCALE-FOR-DSM-V.pdf","https://doi.org/10.1016/j.jaac.2017.09.412","","评估儿童青少年PTSD症状及功能影响；适合跟踪症状，但诊断必须由专业人员完成。"),

  // 发展
  rec("C13","儿童/青少年","儿童发展","修订版婴幼儿孤独症筛查量表及随访 / Modified Checklist for Autism in Toddlers, Revised with Follow-Up","M-CHAT-R/F","2025修订文件","16–30个月幼儿","自闭症谱系风险行为","两阶段发育筛查与转介","美国","Robins、Fein、Barton","20+随访","家长填写；专业人员进行随访访谈","5分钟；随访另计","0–2低风险；3–7中风险需随访；8–20高风险建议转介（按官方算法）","儿保、社区、基层医疗","有中文译本（版本需核对）","中国本土化证据存在但应按具体译本核验","原版两阶段算法有大型验证研究","免费用于临床、研究和教育；保持原样并注明版权","https://www.mchatscreen.com/wp-content/uploads/2025/03/M-CHAT-R_F_Rev_March2025.pdf","A：可用于教学Demo","适合规则评分，但随访问答和转介必须人工","高","筛查阳性不是自闭症诊断；不能跳过随访算法或延误转介","https://www.mchatscreen.com/","https://doi.org/10.1542/peds.2013-1813","","面向16–30个月幼儿的家长筛查；中风险需完成官方随访，不能只看首轮分数。"),
  rec("C14","儿童/青少年","儿童发展","幼儿健康调查 / Survey of Well-being of Young Children","SWYC","年龄对应表单","0–5岁儿童","发展里程碑、行为情绪和家庭风险","综合发育与家庭环境筛查","美国","Tufts Medical Center","表单依月龄；约40项内","家长填报","≤15分钟","各年龄表有里程碑和行为子量表评分规则","阈值必须按对应月龄表和官方手册","儿保、社区和家庭服务","部分语言版本；中文需在官方版本列表核验","暂未确认中国大陆验证","原始与后续研究支持筛查效度","官方称免费提供；不得改动，须保留版权","https://www.tuftsmedicine.org/sites/default/files/2024-01/swyc-manual-v101-web-format-33016.pdf","A：可用于英文教学Demo","可按月龄算法辅助评分；家庭风险需人工复核","高","不是诊断；必须使用正确月龄表，家庭暴力/抑郁等回答需安全流程","https://www.tuftsmedicine.org/about-us/research-clinical-trials/survey-well-being-young-children","https://doi.org/10.1542/peds.2014-0422","","在一次家长问卷中覆盖发育、行为和家庭风险；适合综合筛查，但不能替代发育诊断。"),
  rec("C15","儿童/青少年","儿童发展","年龄与发育进程问卷第三版 / Ages & Stages Questionnaires, Third Edition","ASQ-3","21个月龄区间","1–66个月儿童","沟通、粗大运动、精细运动、解决问题和个人社会能力","发育筛查与转介","美国","Brookes Publishing；Squires、Bricker","每份30","家长完成，专业人员解释","10–15分钟","5领域各6题，按月龄切分区间解释","使用官方月龄阈值和监测区","儿保、早教、社区","有授权中文版本（需向出版社确认）","中国验证研究需逐版本核验","国际广泛使用；正式评分依赖手册与常模","付费商业授权","https://agesandstages.com/products-pricing/asq3/","C：不建议接入免费Demo","未经授权不应自动化；需正确月龄常模","中","不能复制量表；不能把筛查结果当作发育诊断","https://agesandstages.com/products-pricing/asq3/","https://doi.org/10.1037/t11523-000","","家长报告幼儿五个发育领域的商业筛查工具；本Demo仅保留工具元数据。"),

  // 学校适应
  rec("C16","儿童/青少年","学校适应与同伴关系","学生投入量表 / Student Engagement Instrument","SEI","中学版/小学版","3–12年级；分版本","认知投入、情感投入、教师/同伴/家庭支持","识别学校脱离和支持需求","美国","University of Minnesota Check & Connect","35（中学）/33（小学）","学生自评","10–15分钟","按情感与认知分量表求均分/总分，见官方评分说明","无统一临床临界值，用于画像和跟踪","学校、社区青少年服务","暂未确认中文官方版","暂未确认","官方列出年级适用和验证研究","研究或实践免费；不得用于营利","https://checkandconnect.umn.edu/explore/sei","A：可用于教学Demo","可自动计算分量表；解释需结合学业和出勤资料","低","不是心理疾病诊断；不得以低投入标签化学生","https://checkandconnect.umn.edu/explore/sei","https://doi.org/10.1016/j.jsp.2006.04.002","","用于了解学生对学校、教师、同伴和学习价值的感受；低分提示需要进一步了解支持环境。"),
  rec("C17","儿童/青少年","学校适应与同伴关系","学校拒绝评估量表修订版 / School Refusal Assessment Scale-Revised","SRAS-R","儿童版/家长版","学龄儿童青少年","学校拒绝的四类功能","功能性评估和干预计划","美国","Christopher Kearney","24（常见版本）","儿童自评及家长评","10–15分钟","四个功能分量表得分，最高者提示可能维持功能","无统一诊断临界值","学校、临床、社区","中文版本暂未确认","暂未确认","多国研究检验结构，但部分研究质疑四因素稳定性","授权情况暂无法确认","https://pubmed.ncbi.nlm.nih.gov/27058835/","C：仅作专业参考","可辅助计算；功能解释必须人工","中","不能把最高分直接当作原因；需结合出勤、欺凌、焦虑和家庭情境","https://pubmed.ncbi.nlm.nih.gov/27058835/","https://doi.org/10.1207/S15374424JCCP3102_3","","帮助理解拒学行为可能承担的功能；结果用于提出访谈假设，而不是给学生定性。"),
  rec("C18","儿童/青少年","学校适应与同伴关系","儿童与青少年社会支持量表 / Child and Adolescent Social Support Scale","CASSS","60题版","3–12年级学生","父母、教师、同学、朋友和学校支持","社会支持与学校适应评估","美国","Malecki、Demaray；Northern Illinois University","60","学生自评","15–20分钟","按5个来源及支持类型计算频率/重要性分数","无统一临床临界值","学校、社区和研究","中文正式版暂未确认","暂未确认","官方大学页面与同行评审研究支持结构和可靠性","可查看研究资料；复制和电子使用授权需向作者确认","https://www.niu.edu/demaray/research_lab/social-support.shtml","B：仅作参考/获得许可后使用","可辅助求和；解释需人工","低","不能将低支持分等同于家庭失职或同伴排斥","https://www.niu.edu/demaray/research_lab/social-support.shtml","https://doi.org/10.1002/pits.10004","","从多个关系来源评估儿童感受到的支持；高分通常表示感知支持更多。"),

  // 家庭
  rec("C19","儿童/青少年","家庭功能与亲子关系","家庭功能评估量表 / Family Assessment Device","FAD","60题版","家庭成员；常用于有儿童青少年的家庭","问题解决、沟通、角色、情感反应/介入、行为控制和总体功能","家庭功能评估与研究","美国/加拿大","Epstein、Baldwin、Bishop；McMaster Model","60","家庭成员自评","15–20分钟","1–4分，按7分量表求均分；高分通常代表功能较差","分量表阈值依原始研究；不可跨版本套用","家庭治疗、社工个案、研究","有中文研究版","有中国家庭研究，但具体正式授权译本需核实","原始研究支持内部一致性与结构；跨文化结构可能变化","版权/授权情况暂无法确认；电子化前应联系权利方","https://doi.org/10.1111/j.1752-0606.1983.tb01497.x","C：仅作专业参考","可计算，但必须确认授权和分量表规则","中","家庭分数不等于某位成员责任；不宜用作惩罚或单独决策","https://doi.org/10.1111/j.1752-0606.1983.tb01497.x","https://doi.org/10.1111/j.1752-0606.1983.tb01497.x","","多维家庭功能问卷，可支持家庭系统访谈；高分通常表示更多功能困难。"),
  rec("C20","儿童/青少年","家庭功能与亲子关系","家庭APGAR指数 / Family APGAR","Family APGAR","5题版","青少年或成人家庭成员","适应、合作、成长、情感和亲密","家庭满意度快速筛查","美国","Gabriel Smilkstein","5","自评","2–5分钟","每题0–2分，总分0–10","常用0–3重度、4–6中度、7–10功能良好；不同研究可能变化","基层医疗、社区、社工访谈","有广泛中文译本","有中文应用；构念效度存在争议","部分研究显示简便可靠，亦有研究质疑其识别家庭功能的效度","原始题目公开流传；明确再分发授权暂未确认","https://pubmed.ncbi.nlm.nih.gov/11195476/","C：仅作辅助参考","可自动求和；不宜自动标签家庭","低","更像家庭满意度简筛；不能据此认定家庭失能或归责","https://pubmed.ncbi.nlm.nih.gov/11195476/","https://pubmed.ncbi.nlm.nih.gov/660126/","","五题快速了解受访者对家庭支持的主观感受；结果需与家庭访谈交叉核对。"),
  rec("C21","儿童/青少年","家庭功能与亲子关系","家庭适应与凝聚评估量表第四版 / Family Adaptability and Cohesion Evaluation Scales IV","FACES IV","完整系统版","青少年和成人家庭成员","家庭凝聚、弹性、沟通和满意度","家庭系统评估","美国","David Olson；Life Innovations","62（常见套装）","家庭成员自评","15–20分钟","平衡/非平衡量表及比率，按官方手册","无单一诊断阈值","家庭服务、治疗和研究","有中文研究版","有中国研究但授权版需核对","原版有系统验证；跨文化使用需验证","商业版权/需购买或授权","https://www.facesiv.com/","C：不建议接入Demo","不适合未经授权自动评分","低","不得复制题目；不能以家庭类型标签替代系统评估","https://www.facesiv.com/","https://doi.org/10.1111/j.1545-5300.2011.01357.x","","从家庭系统角度评估凝聚与弹性；需官方手册和授权，本Demo不直接使用。"),

  // 社会支持与生活质量
  rec("C22","儿童/青少年","社会支持与生活质量","儿童青少年健康相关生活质量问卷 / KIDSCREEN-27","KIDSCREEN-27","27题自评/家长版","8–18岁儿童青少年","身体健康、心理健康、亲子/自主、同伴支持和学校环境","生活质量画像和结果评估","欧洲多国","KIDSCREEN Group","27","儿童自评或家长代理评","10–15分钟","按5个维度转换分数；高分表示更好生活质量","无诊断临界值；使用常模T分比较","学校、社区、医疗和研究","有普通话/中文版本","有中国大陆11–17岁样本验证","中国大陆研究支持KIDSCREEN-27/10良好心理测量表现","官方称完全开放获取；须按官方版本与引用要求","https://www.kidscreen.org/english/questionnaires/language-versions-view-and-download/","A：可用于教学Demo","适合自动计分；常模解释需人工","低","不能用生活质量低分诊断心理疾病；代理评与自评不可混用","https://www.kidscreen.org/english/","https://doi.org/10.1007/s11136-005-1447-2","https://pubmed.ncbi.nlm.nih.gov/39473009/","从儿童自身或家长角度衡量多维生活质量；高分通常表示更好的健康相关生活质量。"),
  rec("C23","儿童/青少年","社会支持与生活质量","儿童生存质量量表 / Pediatric Quality of Life Inventory 4.0 Generic Core Scales","PedsQL 4.0","23题核心版","2–18岁；按年龄有自评/家长代理版","身体、情绪、社交和学校功能","健康相关生活质量和结果评估","美国","James W. Varni；Mapi Research Trust","23","儿童自评或家长代理评","约5分钟","0–4反向线性转换为0–100；高分更好","无统一诊断临界值","医院、社区和研究","有简体/繁体中文授权版","有中国大陆儿童青少年研究","中文版多场景研究支持信效度；须使用授权翻译","需在线申请；商业及部分资助研究可能收费","https://eprovide.mapi-trust.org/instruments/pediatric-quality-of-life-inventory","B：取得许可后可演示","适合公式评分；必须区分年龄/填报版本","低","不能混合不同年龄表；不得擅自复制题目或翻译","https://eprovide.mapi-trust.org/instruments/pediatric-quality-of-life-inventory","https://doi.org/10.1177/000992280104000507","https://pmc.ncbi.nlm.nih.gov/articles/PMC5053074/","广泛使用的儿童健康相关生活质量工具；高分表示功能和生活质量更好。"),
  rec("C24","儿童/青少年","社会支持与生活质量","多维学生生活满意度量表 / Multidimensional Students’ Life Satisfaction Scale","MSLSS","40题版","约8–18岁学生","家庭、朋友、学校、生活环境和自我满意度","主观幸福感与生活满意度评估","美国","E. Scott Huebner；University of South Carolina","40","学生自评","10–15分钟","Likert评分；按5领域与总分计算，反向题需反向","无统一临床临界值","学校、社区和研究","中文版本暂未确认","暂未确认","大学页面提供量表；原始研究支持多维结构","量表可在大学页面查看；再分发/电子化许可需确认","https://sc.edu/study/colleges_schools/artsandsciences/psychology/documents/huebner_multidimensional_lifesatisfaction_scale.pdf","B：仅作参考/确认许可后使用","可自动计算，但须正确处理反向题","低","生活满意度低不能等同于抑郁诊断","https://sc.edu/study/colleges_schools/artsandsciences/psychology/documents/huebner_multidimensional_lifesatisfaction_scale.pdf","https://doi.org/10.1207/s15327752jpa6602_6","","衡量学生在家庭、朋友、学校、自我和环境方面的满意度；适合优势与需求并重的访谈。"),

  // 老年人：认知
  rec("O01","老年人","认知功能","简易认知筛查 / Mini-Cog","Mini-Cog","3词回忆+画钟","多用于老年人；文化/语言和运动视觉限制需考虑","记忆和执行/视空间功能","认知障碍快速筛查","美国","Borson 等；Mini-Cog©","3词+1画钟任务","面对面施测","约3分钟","3词回忆0–3分；画钟0或2分；总分0–5","官方解释通常0–2提示较高认知障碍可能，3–5不能完全排除","社区、基层医疗、养老服务","官方有多语版本，中文需在下载页核验","中文目标人群验证证据需进一步核验","短时、受教育影响相对较小，但需按官方说明施测","受版权保护；下载/使用条件需按官网并可能申请许可","https://mini-cog.com/download-the-mini-cog-instrument/","B：确认许可后可做人工演示","不适合AI单独施测画钟；可记录和辅助合分","中","不是痴呆诊断；画钟需人工观察，听力/视力/教育因素要说明","https://mini-cog.com/scoring-the-mini-cog/","https://doi.org/10.1046/j.1532-5415.2003.51169.x","","用三词回忆和画钟快速发现可能的认知问题；低分需进一步专业评估。"),
  rec("O02","老年人","认知功能","蒙特利尔认知评估 / Montreal Cognitive Assessment","MoCA","纸笔版/盲人版等","成人和老年人；适合轻度认知障碍筛查","多认知领域","认知筛查与转介","加拿大","Ziad Nasreddine；MoCA Cognition","30分制，多任务","受训人员面对面施测","约10分钟","总分0–30；教育校正按官方规则","经典阈值<26，但不同语言/教育/人群应使用本地证据","医疗、社区、养老服务","有正式中文版本","有多个中国人群验证与常模研究","中国不同教育、地区和版本阈值不同，不能一刀切","需注册并遵守许可；部分专业使用需培训认证，学生/公立机构认证可免费申请","https://mocacognition.com/training-certification/","B：只演示流程，不内置题目","不适合AI独立施测；可辅助记录和总分复核","中","不得复制题目；需受训人员施测，不能直接诊断痴呆","https://mocacognition.com/","https://doi.org/10.1111/j.1365-2796.2005.01465.x","","多领域认知筛查工具，对轻度认知障碍较敏感；解释必须考虑教育与文化。"),
  rec("O03","老年人","认知功能","简易精神状态检查 / Mini-Mental State Examination","MMSE","标准版","成人/老年人","定向、记忆、注意、语言和构图","认知筛查和病程跟踪","美国","Folstein 等；PAR管理版权","30分制","受训人员面对面施测","5–10分钟","总分0–30","阈值受教育、年龄、语言影响；必须按合法手册和本地常模","医疗、研究","有授权中文版本","有大量中国研究；版本与教育校正不一","广泛使用但文化和教育偏倚明显","付费商业版权；需向PAR购买/许可","https://www.parinc.com/products/pkey/237","C：不建议接入Demo","不适合未经授权自动化","中","不得复制题目；不能用单一阈值诊断痴呆","https://www.parinc.com/products/pkey/237","https://doi.org/10.1016/0022-3956(75)90026-6","https://pubmed.ncbi.nlm.nih.gov/37348896/","经典认知筛查工具，但版权和教育文化影响显著，本Demo仅作参考。"),

  // 老年情绪
  rec("O04","老年人","抑郁、焦虑与心理健康","老年抑郁量表15项 / Geriatric Depression Scale-15","GDS-15","短版","老年人；中重度认知障碍者解释受限","老年抑郁相关情绪和行为","抑郁筛查","美国","Yesavage 等；Stanford University","15","自评或访谈","5–7分钟","是/否计分，总分0–15","Stanford常用>5提示应进一步访谈；>10几乎总提示抑郁，但非诊断","社区、养老机构、基层医疗","有官方中文表","有中文老年人临床验证","中文研究支持筛查效度；不同地区最佳阈值可能不同","公共领域（联邦资助开发）；可使用并引用","https://web.stanford.edu/~yesavage/GDS.html","A：可用于教学Demo","适合自动求和；阳性需人工访谈","中","不能替代诊断；认知障碍、躯体病和丧亲背景需结合解释","https://web.stanford.edu/~yesavage/GDS.html","https://doi.org/10.1016/0022-3956(82)90033-4","https://pubmed.ncbi.nlm.nih.gov/10160560/","为老年人设计的抑郁筛查，减少躯体症状干扰；高分提示需要进一步评估。"),
  rec("O05","老年人","抑郁、焦虑与心理健康","患者健康问卷9项 / Patient Health Questionnaire-9","PHQ-9","9题版","成人与老年人","近两周抑郁症状和功能影响","抑郁筛查和严重度跟踪","美国","Kroenke、Spitzer、Williams；Pfizer支持","9","自评或访谈","约5分钟","每题0–3分，总分0–27","常用5/10/15/20分层；老年和中文场景须结合验证研究","社区、基层医疗、精神卫生","有正式中文译本","有多个中国人群验证研究","中国研究支持可靠性，但最佳阈值可能随场景变化","官方FAQ指向可下载和使用的PHQ Screeners","https://www.pfizer.com/contact/faqs","A：可用于教学Demo","适合自动求和；第9题必须人工危机复核","高","不是诊断；自杀项目任何阳性需即时人工评估","https://www.phqscreeners.com/","https://doi.org/10.1046/j.1525-1497.2001.016009606.x","https://pubmed.ncbi.nlm.nih.gov/25023953/","简短抑郁筛查和严重度工具；分数越高通常表示症状越重。"),
  rec("O06","老年人","抑郁、焦虑与心理健康","广泛性焦虑量表7项 / Generalized Anxiety Disorder-7","GAD-7","7题版","成人与老年人","近两周焦虑和担忧症状","焦虑筛查和严重度跟踪","美国","Spitzer 等；Pfizer支持","7","自评或访谈","约3–5分钟","每题0–3分，总分0–21","常用5/10/15分层；不同场景阈值需验证","社区、基层医疗、精神卫生","有中文译本","有中国人群信效度研究","多类中文人群研究支持可靠性；老年特异阈值需谨慎","与PHQ工具同类开放使用指引；需注明来源","https://www.phqscreeners.com/","A：可用于教学Demo","适合自动求和；解释需人工","中","不是焦虑障碍诊断；躯体病和药物因素需排查","https://www.phqscreeners.com/","https://doi.org/10.1001/archinte.166.10.1092","","简短焦虑症状工具；高分提示焦虑负担更高，需要结合访谈判断。"),

  // ADL
  rec("O07","老年人","日常生活能力（ADL/IADL）","Katz日常生活活动指数 / Katz Index of Independence in Activities of Daily Living","Katz ADL","6项版","老年人及功能受损成人","洗澡、穿衣、如厕、转移、大小便控制和进食","基本生活功能评估","美国","Katz 等；Hartford Institute for Geriatric Nursing","6","专业人员访谈/观察或照顾者信息","5–10分钟","每项独立/依赖；总分0–6","6独立、4中度受损、≤2重度受损（按HIGN说明）","社区、医院、养老机构","有中文应用版本","有中国应用研究；正式译本授权需核验","临床使用广泛；对细微变化敏感性有限","HIGN提供工具；复制/电子化许可按页面说明","https://hign.org/consultgeri/try-this-series/katz-index-independence-activities-daily-living-adl","B：可做人工教学演示","可辅助合分，但观察判断需人工","中","功能依赖不等于缺乏能力或意愿；需考虑环境和辅助器具","https://hign.org/consultgeri/try-this-series/katz-index-independence-activities-daily-living-adl","https://pubmed.ncbi.nlm.nih.gov/14044222/","","评估六项基本日常活动的独立程度；低分提示需要更多照护支持。"),
  rec("O08","老年人","日常生活能力（ADL/IADL）","Lawton工具性日常生活活动量表 / Lawton Instrumental Activities of Daily Living Scale","Lawton IADL","8项版","社区老年人","电话、购物、备餐、家务、洗衣、交通、用药和财务","独立生活能力评估","美国","Lawton、Brody；HIGN","8","访谈、观察和照顾者信息","10–15分钟","各项独立/依赖；总分范围依采用的计分版本","无统一诊断阈值；关注纵向变化和具体任务","社区、出院计划、养老服务","有中文应用版本","有中国研究，计分版本需明确","广泛使用但历史版本存在性别化项目和不同计分范围","HIGN提供工具；再分发许可按页面说明","https://hign.org/consultgeri/try-this-series/lawton-instrumental-activities-daily-living-iadl-scale","B：可做人工教学演示","可辅助记录和合分；任务能力必须人工确认","中","必须注明采用的计分版本；不能因家务分工直接判定依赖","https://hign.org/consultgeri/try-this-series/lawton-instrumental-activities-daily-living-iadl-scale","https://pubmed.ncbi.nlm.nih.gov/5349366/","","评估维持社区独立生活所需的复杂活动；适合服务计划，不是疾病诊断。"),
  rec("O09","老年人","日常生活能力（ADL/IADL）","Barthel指数 / Barthel Index","BI","10项版","有神经、老年或康复需求的成人","进食、洗澡、修饰、穿衣、排便/排尿、如厕、转移、行走和楼梯","基本活动与康复结果评估","美国","Mahoney、Barthel","10","专业人员评定","5–10分钟","常见0–100或0–20版本；高分更独立","依版本解释依赖程度；必须标明计分范围","医院、康复、社区随访","有中文版本","有中国患者研究","国际广泛验证；天花板效应和版本差异需注意","版权状态复杂；官方权利/电子化许可需进一步确认","https://www.sralab.org/rehabilitation-measures/barthel-index","C：仅作参考","可辅助合分；必须锁定版本和人工评定","中","0–20与0–100版本不可混用；不能只据总分安排照护","https://www.sralab.org/rehabilitation-measures/barthel-index","https://pubmed.ncbi.nlm.nih.gov/14258950/","","用于描述基本生活活动独立程度；高分表示更独立，版本必须明确。"),

  // 衰弱跌倒
  rec("O10","老年人","衰弱、跌倒与身体功能","临床衰弱量表 / Clinical Frailty Scale","CFS","9级版","主要用于65岁以上；部分特殊人群不适用","整体衰弱、活动和依赖程度","衰弱分级与照护沟通","加拿大","Kenneth Rockwood；Dalhousie University","1项9级临床判断","受训人员综合评定","约1–3分钟","1非常健壮至9终末期；根据基线功能整体判断","常以≥5提示衰弱，但需按场景与研究","医疗、社区、养老","有中文翻译（部分为繁体）","有中国住院老年人验证研究","中国研究支持预测/区分能力；官网提醒翻译未必独立验证","版权工具；复制和使用需遵守Dalhousie许可/申请","https://www.dal.ca/sites/gmr/our-tools/translations.html","B：只演示概念和人工评级","不适合AI独立评级；可整理证据供专业人员选级","中","不得仅凭年龄或单次疾病状态评级；不适用于所有残障/年轻人","https://www.dal.ca/sites/gmr/our-tools/clinical-frailty-scale.html","https://doi.org/10.1503/cmaj.050051","https://pmc.ncbi.nlm.nih.gov/articles/PMC9298166/","九级临床判断工具，用于概括老年人的基线衰弱程度；必须由受训人员综合判断。"),
  rec("O11","老年人","衰弱、跌倒与身体功能","计时起立行走测试 / Timed Up and Go Test","TUG","CDC STEADI流程","社区老年人","起立、步行、转身和坐下的综合活动能力","跌倒风险和功能筛查","美国","Podsiadlo、Richardson；CDC STEADI","1个任务","专业人员现场观察计时","约3分钟","记录完成秒数并观察步态/稳定性","CDC STEADI中≥12秒提示跌倒风险增加","社区、门诊、养老机构","流程可中文化，但需保持标准程序","中国老年人研究众多；阈值会因人群变化","CDC提供标准说明；属于政府公共卫生资源","CDC资料可公开使用并注明来源","https://beta.cdc.gov/steadi/media/pdfs/STEADI-Assessment-TUG-508.pdf","A：可用于教学Demo（使用虚拟计时）","AI可记录时间和提示阈值；实际安全监护必须人工","高","真实施测需防跌倒措施；不能只看秒数，不适合远程无人监督","https://www.cdc.gov/steadi/hcp/clinical-resources/index.html","https://pubmed.ncbi.nlm.nih.gov/1991946/","","通过起立、走三米、转身和坐下评估活动能力；时间较长或步态异常需进一步评估。"),
  rec("O12","老年人","衰弱、跌倒与身体功能","30秒椅子起立测试 / 30-Second Chair Stand Test","30s-CST","CDC STEADI版","社区老年人","下肢力量和耐力","跌倒风险和身体功能筛查","美国","CDC STEADI；基于Jones等","1个任务","专业人员现场观察计数","约2分钟","30秒内完整起立次数，与年龄/性别参考值比较","低于CDC参考值提示跌倒风险或下肢力量不足","社区、门诊、养老机构","可按标准流程中文施测","中国研究需按具体参考值核验","CDC提供标准流程和参考表","CDC记录标注公共领域","https://stacks.cdc.gov/view/cdc/157303","A：可用于教学Demo（虚构次数）","AI可计算与参考值比较；实际安全监护人工","高","真实施测需确认椅子安全和禁忌；不能让高风险老人无人尝试","https://www.cdc.gov/steadi/hcp/clinical-resources/index.html","https://doi.org/10.1177/0011000097252002","","用30秒内完成的椅子起立次数反映下肢力量；必须现场确保安全。"),

  // 营养睡眠
  rec("O13","老年人","营养与睡眠","简版微型营养评估 / Mini Nutritional Assessment-Short Form","MNA-SF","6项版","65岁及以上老年人","食量、体重、活动、急性应激、神经心理问题和BMI/小腿围","营养不良风险筛查","瑞士/法国","Nestlé Nutrition Institute；Vellas 等","6","专业人员访谈和测量","约5分钟","总分0–14","12–14正常；8–11有风险；0–7营养不良（按官方表）","社区、医院、养老机构","有官方中文表","中国老年人中有大量应用/验证","国际验证充分；中国具体场景表现需结合研究","量表受版权保护；官方提供表格，使用须保留版权且不改动","https://www.mna-elderly.com/sites/default/files/2021-10/mna-mini-chinese.pdf","B：可在遵守官方条款后演示","适合规则评分；测量值与临床解释需人工","中","筛查结果不能替代营养诊断；体重/BMI资料缺失要标注","https://www.mna-elderly.com/","https://doi.org/10.1093/gerona/56.6.M366","","六项快速评估老年营养风险；低分提示需要更完整营养评估和干预。"),
  rec("O14","老年人","营养与睡眠","匹兹堡睡眠质量指数 / Pittsburgh Sleep Quality Index","PSQI","19题自评版","成人和老年人","过去一个月睡眠质量、潜伏期、时长、效率、障碍、药物和日间功能","睡眠质量筛查与结果评估","美国","Buysse 等；University of Pittsburgh","19个自评计分项目","自评","5–10分钟","7个成分各0–3，总分0–21","原版常用>5提示睡眠质量较差；不同中国人群阈值需核验","社区、医疗和研究","有中文版本","有多类中国人群验证研究","中文版广泛研究；老年特定阈值因样本而异","使用前需向匹兹堡大学提交申请；不得擅自修改","https://www.sleep.pitt.edu/research/measures-and-study-instruments","B：取得许可后使用","适合计算但算法细节和授权须锁定","低","不是睡眠障碍诊断；药物、疼痛和照护环境需结合解释","https://www.sleep.pitt.edu/research/measures-and-study-instruments","https://doi.org/10.1016/0165-1781(89)90047-4","","回顾过去一个月的主观睡眠质量；总分越高通常表示睡眠问题越多。"),
  rec("O15","老年人","营养与睡眠","简化营养食欲问卷 / Simplified Nutritional Appetite Questionnaire","SNAQ","4题版","社区、住院或养老机构老年人","食欲、饱足、食物味道和进食次数","食欲下降与体重减轻风险筛查","美国","Wilson 等","4","自评或访谈","2–5分钟","每题1–5分，总分4–20","经典研究中≤14提示未来显著体重下降风险；中国阈值应按本地研究","社区、医院、养老机构","有中文版","有中国社区老年人信效度研究","2024中文研究报告良好信效度","公开论文可见；量表再分发和电子化授权暂未确认","https://pubmed.ncbi.nlm.nih.gov/39127011/","B：仅作参考/确认授权后使用","可自动求和；体重风险由人工评估","中","低食欲有多种医学原因，不能直接等同营养不良","https://pubmed.ncbi.nlm.nih.gov/39127011/","https://doi.org/10.1016/j.amjmed.2005.01.028","https://pubmed.ncbi.nlm.nih.gov/39127011/","四题评估老年食欲和潜在体重减轻风险；低分提示需要营养和医学评估。"),

  // 孤独支持
  rec("O16","老年人","孤独与社会支持","Lubben社会网络量表6项 / Lubben Social Network Scale-6","LSNS-6","6题版","老年人","家庭和朋友网络规模、联系和支持","社会孤立筛查","美国","James Lubben；Boston College","6","自评或访谈","5–10分钟","每题0–5分，总分0–30；家庭/朋友各3题","常用总分<12提示社会孤立风险","社区、养老、医疗和社工个案","有中文版本","有中国大陆老年人大样本验证","北京2819名老人研究支持结构与内部一致性","官方大学页面提供量表；非商业使用条件需保留引用并核对许可","https://www.bc.edu/content/bc-web/schools/ssw/sites/lubben/description.html","A：可用于教学Demo（注明来源）","适合自动求和；转介与关系评估人工","中","社会网络少不等于必然孤独；需结合关系质量和个人偏好","https://www.bc.edu/content/bc-web/schools/ssw/sites/lubben/description.html","https://doi.org/10.1093/geront/46.4.503","https://pubmed.ncbi.nlm.nih.gov/30071067/","从家庭和朋友两方面评估老年社会网络；低分提示社会孤立风险。"),
  rec("O17","老年人","孤独与社会支持","UCLA孤独量表第三版 / UCLA Loneliness Scale Version 3","UCLA-LS V3","20题版","成人和老年人","主观孤独和社会联结感","孤独程度评估","美国","Daniel Russell","20","自评","5–10分钟","每题1–4分，含反向题；总分20–80","无统一临床临界值；高分表示更孤独","社区、研究和心理服务","有中文研究版","有中国人群研究；正式授权译本需核验","原版在学生、护士、教师和老年人中验证","版权归作者；使用/复制条件需向权利方确认","https://pubmed.ncbi.nlm.nih.gov/8576833/","C：仅作参考","可计算但需确认授权和反向题","中","不能用任意网络临界值给老人贴孤独标签","https://pubmed.ncbi.nlm.nih.gov/8576833/","https://doi.org/10.1207/s15327752jpa6601_2","","测量主观孤独感而非客观联系次数；高分表示孤独体验更强。"),
  rec("O18","老年人","孤独与社会支持","De Jong Gierveld孤独量表6项 / De Jong Gierveld 6-item Loneliness Scale","DJGLS-6","6题短版","成人和老年人","情感孤独和社会孤独","孤独筛查和调查","荷兰","De Jong Gierveld、Van Tilburg","6","自评或访谈","约5分钟","3题情感+3题社会孤独，按官方二分规则计分0–6","短版无官方统一分类阈值","社区、社会调查、养老服务","有中文研究译本","中国目标人群验证需进一步核验","原始短版研究支持跨国测量","题目可在学术/政府资料中查看；电子化授权暂未确认","https://www.gov.uk/government/publications/research-on-the-measurement-of-loneliness/research-on-the-measurement-of-loneliness","B：仅作参考/确认许可后使用","可按规则计分；解释人工","中","短版没有与11题版相同的官方严重度分类，不能套用","https://www.gov.uk/government/publications/research-on-the-measurement-of-loneliness/research-on-the-measurement-of-loneliness","https://doi.org/10.1177/0164027506289723","","区分社会孤独和情感孤独的六题工具；短版总分越高通常表示孤独更多。"),

  // QoL
  rec("O19","老年人","生活质量","世界卫生组织老年生活质量模块 / WHO Quality of Life-OLD Module","WHOQOL-OLD","24题模块","60岁及以上老年人；通常与WHOQOL-BREF配合","感觉能力、自主、过去现在未来活动、社会参与、死亡与濒死、亲密关系","老年生活质量评估","国际","WHOQOL Group","24","自评或访谈","10–15分钟","6领域各4题，转换领域/总分；高分通常更好","无诊断临界值","社区、养老、医疗和研究","有中文版","有中国60岁以上社区样本验证","中国1005名老年人研究支持可行性、信效度","WHO工具；复制/电子化和翻译使用需按WHO许可条款","https://www.who.int/tools/whoqol","B：核清WHO许可后使用","适合辅助计分；生活质量解释人工","低","不能将低生活质量等同于疾病或失能；死亡项目需敏感访谈","https://www.who.int/tools/whoqol","https://doi.org/10.1007/s11136-005-7380-9","https://pubmed.ncbi.nlm.nih.gov/24034698/","老年人专属生活质量模块，覆盖自主、参与、亲密和死亡态度等重要领域。"),
  rec("O20","老年人","生活质量","欧洲五维健康量表五级版 / EQ-5D-5L","EQ-5D-5L","5维+VAS","成人与老年人","行动、自我照顾、日常活动、疼痛不适、焦虑抑郁及自评健康","健康状态和效用值评估","欧洲多国","EuroQol Research Foundation","5+1","自评或访谈","约5分钟","5维健康状态映射价值集；VAS 0–100","无诊断临界值；效用值必须使用指定国家价值集","医疗、卫生经济、社区研究","有官方简体中文","有中国价值集和验证研究","中国价值集可用于效用计算，但版本必须一致","必须注册；非商业可能免费，商业通常收费","https://euroqol.org/registration/","B：注册并获许可后使用","可自动编码/计算，但须使用合法中国价值集","低","不得混用3L/5L或不同国家价值集；不是生活质量诊断","https://euroqol.org/information-and-support/euroqol-instruments/eq-5d-5l/","https://doi.org/10.1007/s11136-011-9903-x","","极简健康状态工具，可用于结果和经济评价；需注册并使用正确价值集。"),
  rec("O21","老年人","生活质量","老年能力生活质量量表 / ICEpop CAPability measure for Older people","ICECAP-O","5属性版","通常65岁及以上老年人","依恋、安全、角色、享受和控制能力","广义生活质量/能力结果评估","英国","University of Bristol/Birmingham；Coast 等","5","自评","约5分钟","每项4等级，使用英国价值集转换0–1指数","无临床临界值","社会照护、社区和卫生经济研究","有多语种；中文需向官网确认","中国验证暂未确认","英国及多国研究支持内容与构念效度","免费使用但必须先注册并提交用户协议","https://www.bristol.ac.uk/population-health-sciences/projects/icecap/icecap-o/","B：注册后可用于Demo","可按官方价值集计算；解释人工","低","样本问卷不等于已获使用许可；不用于诊断","https://www.bristol.ac.uk/population-health-sciences/projects/icecap/icecap-o/","https://doi.org/10.1016/j.socscimed.2005.08.023","","从能力而非疾病角度评估老年人的生活质量，强调关系、安全、价值和自主。"),

  // 虐待安全
  rec("O22","老年人","虐待、忽视与安全风险","老年虐待怀疑指数 / Elder Abuse Suspicion Index","EASI","6题版","65岁以上、MMSE≥24、在家庭医生面诊场景验证","虐待、忽视和临床观察线索","提高怀疑并触发深入评估","加拿大","Yaffe 等；McGill University","6","医生面谈5题+医生观察1题","2–5分钟","问题2–6任一“是”应提高关注","不是传统筛查阈值；阳性线索需深入探索","家庭医学；社工使用需注意原验证场景","有中文版本","中国本土验证暂未确认；有多国内容效度","英文/法文在家庭医生场景验证，官网提供17种语言","单份个体实践可复制；电子病历、机构、大规模、研究或商业用途必须申请许可","https://www.mcgill.ca/familymed/research/resources/funding/elder","C：不能直接嵌入Demo，除非获许可","不适合自动判断；AI只能提示人工复核","极高","并非确证虐待；必须有保密、安全、报告义务和转介流程","https://www.mcgill.ca/familymed/research/resources/funding/elder","https://doi.org/10.1080/08946560801973168","","六题快速提高对老年虐待的怀疑，阳性后需要专业深入评估和安全行动。"),
  rec("O23","老年人","虐待、忽视与安全风险","Hwalek-Sengstock老年虐待筛查测试 / Hwalek-Sengstock Elder Abuse Screening Test","H-S/EAST","15题版","社区老年人","直接虐待、脆弱特征和潜在虐待情境","虐待风险筛查","美国","Hwalek、Sengstock","15","自评或访谈","5–10分钟","是/否项目按键计分","研究常用≥3或≥4提示风险；不同译本阈值不同","社区、医疗和研究","中文正式版暂未确认","暂未检索到符合条件的中国验证来源","原始开发及多国翻译研究；结构和阈值不稳定","授权情况暂无法确认","https://files.eric.ed.gov/fulltext/ED329887.pdf","C：仅作专业参考","不适合自动化高风险结论","极高","阳性不是虐待证据；不同研究阈值不可混用","https://files.eric.ed.gov/fulltext/ED329887.pdf","https://pubmed.ncbi.nlm.nih.gov/23016728/","","自评老年虐待风险线索的工具；因授权和阈值不清，本Demo不直接使用。"),
  rec("O24","老年人","虐待、忽视与安全风险","虐待脆弱性筛查量表 / Vulnerability to Abuse Screening Scale","VASS","12题版","最初验证于73–78岁社区女性","脆弱、依赖、沮丧和胁迫","虐待脆弱性筛查","澳大利亚","Schofield、Mishra 等","12","自评","5–10分钟","4个因素/总分；高分表示更多脆弱线索","无统一确证阈值","社区调查和老年服务","中文版本暂未确认","暂未确认","澳大利亚大型女性样本支持结构与构念效度","授权情况暂无法确认","https://pubmed.ncbi.nlm.nih.gov/12604752/","C：仅作专业参考","不适合自动化高风险判断","极高","原验证以女性为主；不能直接推广到所有老人或用于确认虐待","https://pubmed.ncbi.nlm.nih.gov/12604752/","https://doi.org/10.1093/geront/43.1.110","","评估与虐待相关的脆弱和胁迫线索；不等同于虐待诊断，必须安排安全复核。"),

  // 精神障碍患者：症状
  rec("M01","精神障碍患者","精神症状严重程度","阳性与阴性症状量表 / Positive and Negative Syndrome Scale","PANSS","30题版","精神分裂症及相关精神病性障碍患者","阳性、阴性和一般精神病理症状","症状严重度和疗效评估","美国","Kay、Fiszbein、Opler；Mapi Research Trust管理许可","30","受训临床人员访谈评定","30–50分钟","每项1–7分，分三分量表及总分","无单一诊断临界值；用于严重度和变化","精神科临床与研究","有授权中文版本","有中国精神分裂症大样本结构研究","中国研究支持五因素模型；近年系统综述也指出结构效度局限","所有使用需向Mapi申请许可；可能收费","https://www.panss.org/services-licensing.php","C：不建议接入Demo","不适合AI独立评分；需培训和访谈锚点","高","不能复制量表或让模型凭文本自行打分；不用于诊断","https://www.panss.org/services-licensing.php","https://doi.org/10.1093/schbul/13.2.261","https://pubmed.ncbi.nlm.nih.gov/23148897/","精神分裂症症状严重度的经典临床评定工具；需授权和受训评定者。"),
  rec("M02","精神障碍患者","精神症状严重程度","简明精神病评定量表扩展版 / Brief Psychiatric Rating Scale-Expanded","BPRS-E","24题版","严重精神障碍、尤其精神病性障碍患者","幻觉、妄想、情感、行为和阴性症状","总体精神病理严重度与变化","美国","Overall、Gorham；Ventura 等扩展版","24","受训临床人员访谈/观察","20–30分钟","常用1–7锚定评分；总分和因素分","无统一诊断临界值","精神科住院、门诊与研究","有中文临床使用版本","中国版本核心验证来源需进一步核验","长期广泛应用；评分者间一致性依赖培训","量表/手册授权情况不完全清晰；需向权利方确认","https://pubmed.ncbi.nlm.nih.gov/40469809/","C：仅作参考","不适合AI独立评分","高","需训练和行为锚点；不同18/24题版本不可混用","https://pubmed.ncbi.nlm.nih.gov/40469809/","https://doi.org/10.1093/schbul/12.4.578","","临床人员综合访谈和观察精神病理症状；高分表示症状更重，但不是诊断工具。"),
  rec("M03","精神障碍患者","精神症状严重程度","国家健康结果量表 / Health of the Nation Outcome Scales","HoNOS","成人12项版","成人精神卫生服务使用者","行为、症状、功能和社会问题","常规结果监测和服务评估","英国","Royal College of Psychiatrists","12","受训临床人员评定","10–15分钟","每项0–4分，可看总分和项目变化","无统一诊断临界值","英国NHS及精神卫生服务","有部分翻译，中文需联系官方","中国验证暂未确认","用于常规精神卫生结果监测，需培训保证一致性","NHS资助照护可在条件内免费；其他用途需书面许可","https://www.rcpsych.ac.uk/improving-care/ccqi/health-of-nation-outcome-scales","C：不建议直接接入Demo","不适合AI独立评分","高","不是诊断；非NHS或电子化用途必须核查许可","https://www.rcpsych.ac.uk/improving-care/ccqi/health-of-nation-outcome-scales","https://doi.org/10.1192/bjp.174.5.432","","覆盖症状、功能和社会问题的临床结果工具；需受训评定和许可。"),

  // 精神情绪
  rec("M04","精神障碍患者","抑郁、焦虑与情绪状态","患者健康问卷9项 / Patient Health Questionnaire-9","PHQ-9","9题版","成人精神卫生及一般服务人群","近两周抑郁症状","筛查、严重度和随访","美国","Kroenke、Spitzer、Williams","9","自评或访谈","约5分钟","0–3分，总分0–27","常用5/10/15/20分层；必须结合诊断访谈","社区、门诊、康复服务","有中文版本","有中国一般/临床人群验证","中文研究支持良好信效度；阈值随场景变化","可从PHQ Screeners下载使用","https://www.pfizer.com/contact/faqs","A：可用于教学Demo","适合自动求和；第9题人工危机复核","高","筛查不等于诊断；双相障碍和躯体疾病需鉴别","https://www.phqscreeners.com/","https://doi.org/10.1046/j.1525-1497.2001.016009606.x","https://pubmed.ncbi.nlm.nih.gov/25023953/","用于抑郁症状严重度筛查和跟踪；分数越高表示症状越重。"),
  rec("M05","精神障碍患者","抑郁、焦虑与情绪状态","广泛性焦虑量表7项 / Generalized Anxiety Disorder-7","GAD-7","7题版","成人精神卫生及一般服务人群","近两周焦虑症状","筛查、严重度和随访","美国","Spitzer 等","7","自评或访谈","3–5分钟","0–3分，总分0–21","常用5/10/15分层；不是诊断阈值","社区、门诊、康复服务","有中文版本","有中国多类人群验证","中文版有良好内部一致性；精神障碍患者需结合临床情境","可从PHQ Screeners获取","https://www.phqscreeners.com/","A：可用于教学Demo","适合自动求和；解释人工","中","不能单独诊断广泛性焦虑障碍；药物和躯体症状需评估","https://www.phqscreeners.com/","https://doi.org/10.1001/archinte.166.10.1092","https://pubmed.ncbi.nlm.nih.gov/34946435/","简短焦虑症状工具；高分表示焦虑负担较高，需要进一步评估。"),
  rec("M06","精神障碍患者","抑郁、焦虑与情绪状态","抑郁焦虑压力量表21项 / Depression Anxiety Stress Scales-21","DASS-21","短版","成人与较大青少年；临床和非临床人群","抑郁、焦虑和压力三维症状","症状画像和结果跟踪","澳大利亚","Lovibond & Lovibond；UNSW","21","自评","5–10分钟","三分量表各7题，短版分数通常乘2；高分更严重","严重度界值按官方手册；不是诊断","社区、心理/精神卫生和研究","有中文翻译","有中文人群研究；官网不保证翻译有效性","中文版研究较多，但官方明确翻译页面不等于效度背书","DASS官网提供量表和翻译；须按版权条款引用且不修改","https://dass.psy.unsw.edu.au/","B：满足条款后可用于Demo","适合规则计分；须处理分量表和乘2规则","中","不能用严重度标签替代诊断；必须明确21项与42项计分差异","https://dass.psy.unsw.edu.au/DASS%20Translations.htm","https://doi.org/10.1016/S0005-7967(96)00068-X","","一次了解抑郁、焦虑和压力三类症状；高分表示相应体验更强。"),

  // 精神自杀
  rec("M07","精神障碍患者","自杀与自伤风险","哥伦比亚自杀严重程度评定量表 / Columbia-Suicide Severity Rating Scale","C-SSRS","成人筛查/基线/随访版","成人精神障碍患者及一般人群","自杀意念和行为","风险识别、结构化访谈和随访","美国","Columbia University","依版本","结构化访谈/筛查","数分钟至更长","记录最严重意念、强度和行为；不建议简化成单一总分","按机构行动阈值和具体版本","精神科、社区、急诊和随访","有中文版本","有中国重性抑郁障碍样本验证","中国研究支持中文版本应用，但仍需培训和行动流程","多数社区/医疗用途免费；部分用途需许可","https://cssrs.columbia.edu/the-columbia-scale-c-ssrs/licensing/","B：只在危机流程完整时演示","不适合全自动；必须人工访谈和响应","极高","不得让AI决定是否安全、是否出院或是否转介；必须即时行动","https://cssrs.columbia.edu/the-columbia-scale-c-ssrs/translations/","https://doi.org/10.1176/appi.ajp.2011.10111704","https://pubmed.ncbi.nlm.nih.gov/37714386/","结构化记录自杀意念与行为；结果必须由受训专业人员结合即时情境处理。"),
  rec("M08","精神障碍患者","自杀与自伤风险","贝克自杀意念量表 / Beck Scale for Suicide Ideation","BSS","21题版","17岁及以上成人/较大青少年","自杀态度、计划和准备","自杀意念严重度临床评估","美国","Aaron Beck；Pearson","21","临床访谈/自评式评定","5–10分钟","项目0–2分；按手册计算前19项等","无单一安全阈值；任何具体计划需临床处理","精神科和研究","有中文研究版","中国验证和授权版本需核验","有长期临床研究基础","付费商业版权","https://www.pearsonassessments.com/store/en/usd/p/100000157.html","C：不建议接入Demo","不适合未经授权或无人值守评分","极高","不得复制题目；不能以低分证明安全","https://www.pearsonassessments.com/store/en/usd/p/100000157.html","https://doi.org/10.1037/t02114-000","","商业化的自杀意念严重度工具；高风险领域且版权受限，本Demo不直接使用。"),
  rec("M09","精神障碍患者","自杀与自伤风险","自杀评估五步法 / Suicide Assessment Five-step Evaluation and Triage","SAFE-T","五步框架（不是量表）","有自杀风险的青少年和成人","风险因素、保护因素、自杀询问、风险层级和干预记录","临床评估与分流框架","美国","SAMHSA","5步骤","受训专业人员访谈","依个案而异","不是量表总分；按五步形成临床判断和安全计划","无分数临界值","医疗、精神卫生和社区危机服务","有多语资料，中文官方版需核验","不适用（框架而非本土化量表）","权威危机评估框架，强调询问、分层、干预和记录","SAMHSA免费公开","https://library.samhsa.gov/product/SAFE-T-Pocket-Card-Suicide-Assessment-Five-Step-Evaluation-and-Triage-for-Clinicians/sma09-4432","A：可用于危机流程教学，不作为量表","不适合自动评分；AI只能提示流程缺项","极高","必须明确标注“评估框架而非标准化量表”；最终风险判断由专业人员完成","https://library.samhsa.gov/product/SAFE-T-Pocket-Card-Suicide-Assessment-Five-Step-Evaluation-and-Triage-for-Clinicians/sma09-4432","","","五步危机评估框架，可指导社工完整记录风险、保护和行动；没有可自动计算的总分。"),

  // 功能残障
  rec("M10","精神障碍患者","社会功能与残障程度","世界卫生组织残障评定量表2.0十二项版 / WHO Disability Assessment Schedule 2.0","WHODAS 2.0-12","12题版","18岁以上成人，包括精神障碍患者","认知、行动、自我照顾、人际、生活活动和社会参与","残障与功能结果评估","国际","World Health Organization","12","自评、代理或访谈","5–10分钟","简易求和12–60或转换0–100；高分残障更重","无诊断临界值，关注功能画像和变化","社区、医疗、康复和研究","有中文版本","有中文一般/临床人群研究，精神障碍特异证据需按场景核验","WHO跨文化开发，适用于多种健康状况","WHO工具；复制/翻译/电子化需按WHO许可说明","https://www.who.int/classifications/international-classification-of-functioning-disability-and-health/who-disability-assessment-schedule","B：核清WHO许可后使用","适合自动计算；代理/自评版本和缺失值需人工核对","中","不是疾病诊断；功能受限可能来自环境而非个人缺陷","https://www.who.int/classifications/international-classification-of-functioning-disability-and-health/who-disability-assessment-schedule","https://doi.org/10.2471/BLT.09.067231","","跨疾病评估六个功能领域；高分表示日常功能受限更多。"),
  rec("M11","精神障碍患者","社会功能与残障程度","个人与社会功能量表 / Personal and Social Performance Scale","PSP","100分单项等级","稳定期精神分裂症等严重精神障碍患者","社会有用活动、人际、自我照顾、干扰/攻击行为","总体社会功能评定","意大利","Morosini 等","1个100分等级，基于4领域","临床人员综合评定","5–10分钟","1–100分，分10分区间；高分功能更好","无诊断阈值；区间描述功能严重度","精神科和康复服务","有中文研究版","有中国精神分裂症应用研究；正式授权需核验","原始研究显示良好评定者间信度","版权/商业许可情况需向权利方确认","https://pubmed.ncbi.nlm.nih.gov/10782554/","C：仅作参考","不适合AI独立评级","中","需综合多来源信息并训练评定；不能凭文本摘要自动定级","https://pubmed.ncbi.nlm.nih.gov/10782554/","https://pubmed.ncbi.nlm.nih.gov/10782554/","","临床人员把四个生活领域整合成总体社会功能等级；高分表示功能更好。"),
  rec("M12","精神障碍患者","社会功能与残障程度","社会和职业功能评估量表 / Social and Occupational Functioning Assessment Scale","SOFAS","DSM-IV单项版","成人精神障碍患者","社会和职业功能，不直接计入症状严重度","总体功能评定","美国","American Psychiatric Association（DSM-IV）","1个100分等级","临床人员评定","数分钟","1–100分，按十级描述锚点","无诊断阈值；高分功能更好","临床与研究","有中文临床译本","中国验证来源暂未确认","广泛用于研究，但单项评分主观性较高","DSM版权材料；复制锚点和电子化需获授权","https://www.psychiatry.org/psychiatrists/practice/dsm","C：不建议接入Demo","不适合AI独立评级","中","不得复制DSM评分锚点；症状与功能需分开判断","https://www.psychiatry.org/psychiatrists/practice/dsm","https://pubmed.ncbi.nlm.nih.gov/10782554/","","用一个总体分数描述社会和职业功能；需要专业人员按锚点综合判断。"),

  // 康复复元
  rec("M13","精神障碍患者","康复与个人复元","复元过程问卷 / Questionnaire about the Process of Recovery","QPR","15题简版/22题版","精神病性障碍及其他精神健康服务使用者","希望、身份、意义、自主和复元过程","个人复元结果评估","英国","Neil 等；Research Into Recovery","15或22","自评","5–10分钟","Likert评分求和；高分表示更强个人复元","无临床诊断阈值","社区精神卫生、康复服务和研究","有中文22题版","有香港300名精神病门诊患者验证","中文研究显示语义等值、内部一致性和重测稳定性良好","量表可在研究资料中获得；电子化许可需向作者/机构确认","https://www.phenxtoolkit.org/protocols/view/661101?origin=browse","B：取得许可后可用于Demo","适合自动求和；目标讨论由人工","低","复元不是症状消失；不能用低分否定个人优势或希望","https://www.phenxtoolkit.org/protocols/view/661101?origin=browse","https://doi.org/10.1192/bjp.bp.109.069997","https://pubmed.ncbi.nlm.nih.gov/23744628/","由服务使用者自评个人复元体验；高分表示更多希望、掌控和生活重建。"),
  rec("M14","精神障碍患者","康复与个人复元","复元评估量表—领域与阶段 / Recovery Assessment Scale–Domains and Stages","RAS-DS","38题版","精神健康复元中的成人","做有价值的事、展望未来、管理疾病、连接与归属","个人复元评估和共同目标制定","澳大利亚","University of Sydney；Hancock 等","38","自评","10–15分钟","按4领域和总分计算；高分代表更多复元资源/进展","无诊断临界值","社区康复、同伴支持和个案管理","有简体与繁体中文可下载","中文翻译存在；中国大陆信效度核心研究暂未确认","原版基于Rasch开发；官网提供多语可打印版","官网提供可打印版；保留版权和引用，商业/电子化用途需确认","https://ras-ds.net.au/download","A：可用于教学Demo（注明来源）","适合自动求和；复元目标由本人和社工共同解释","低","不得把阶段当固定标签；复元是个人化过程","https://ras-ds.net.au/download","https://doi.org/10.1177/000841741104300305","","以服务使用者视角评估复元资源，并可用于共同制定个案目标。"),
  rec("M15","精神障碍患者","康复与个人复元","复元支持量表 / INSPIRE","INSPIRE","27题完整版/5题简版","社区精神卫生服务使用者","服务人员对联结、希望、身份、意义和赋权的支持","复元导向服务体验评估","英国","Research Into Recovery；Slade 等","27或5","服务使用者自评","5–10分钟","支持与关系分数按官方说明转换为0–100；高分支持更好","无诊断临界值","社区精神卫生和服务质量改进","中文版本暂未确认","暂未确认","开发研究支持可接受性和心理测量表现","CC BY-NC-ND 4.0；临床、教育和研究非商业使用无需另行申请，不得改动内容或收费","https://www.researchintorecovery.com/measures/inspire/","A：可用于非商业教学Demo（不改内容）","适合按官方规则计算；反馈必须与服务使用者讨论","低","评估的是服务支持体验，不是患者症状或依从性；商业软件需另行许可","https://www.researchintorecovery.com/measures/inspire/","https://doi.org/10.1186/1471-244X-10-102","","从服务使用者角度评价工作人员是否支持个人复元；高分表示体验到更多复元支持。"),

  // QoL mental
  rec("M16","精神障碍患者","生活质量","世界卫生组织生活质量简表 / WHO Quality of Life-BREF","WHOQOL-BREF","26题版","成人，包括精神障碍患者","身体、心理、社会关系和环境生活质量","生活质量评估与结果监测","国际","World Health Organization","26","自评或访谈","10–15分钟","4领域转换分；高分表示更好生活质量","无诊断临界值","社区、医疗、康复和研究","有官方中文版本","有中国人群和精神卫生相关研究","WHO中文版本有心理测量证据；特定诊断组需核验适用性","WHO工具；使用/复制须遵守WHO许可政策","https://www.who.int/tools/whoqol/whoqol-bref/docs/default-source/publishing-policies/whoqol-bref/chinese-whoqol-bref","B：核清WHO许可后使用","适合自动计分；需正确处理反向题与领域转换","低","不是症状或诊断量表；不同领域不能随意合成一个诊断分","https://www.who.int/tools/whoqol/whoqol-bref/docs/default-source/publishing-policies/whoqol-bref/chinese-whoqol-bref","https://doi.org/10.1017/S0033291798006667","https://iris.who.int/bitstream/handle/10665/269181/PMC2622901.pdf?sequence=1","评估四个生活质量领域；高分表示受访者认为生活质量更好。"),
  rec("M17","精神障碍患者","生活质量","复元生活质量量表10项 / Recovering Quality of Life","ReQoL-10","10题版","18岁以上精神健康服务使用者","积极/消极情绪、活动、关系、归属和自主","精神健康相关生活质量与结果评估","英国","University of Sheffield；Keetharuth 等","10+1身体健康项","自评","约5分钟","10项汇总；高分表示更好复元生活质量","无诊断临界值","NHS、社区精神卫生和研究","有非认证中文长版信息","中国正式验证暂未确认","英国开发和验证；翻译状态必须区分认证/非认证","NHS和公共资助研究可免费；其他用途需许可","https://www.reqol.org.uk/p/blog-page_9.html","B：仅在许可条件满足时使用","适合自动求和；版本/许可人工核对","低","非认证中文版本不能当正式本土验证版；不用于诊断","https://www.reqol.org.uk/","https://doi.org/10.1192/bjp.2017.10","","精神健康服务使用者自评生活质量与复元；高分表示更好的生活体验。"),
  rec("M18","精神障碍患者","生活质量","曼彻斯特生活质量简评 / Manchester Short Assessment of Quality of Life","MANSA","16项版","严重精神障碍及社区精神卫生服务使用者","生活总体与工作、经济、友谊、休闲、居住、安全、健康等满意度","主观生活质量和结果评估","英国","Priebe 等","16（含12个满意度项）","访谈或自评","5–10分钟","满意度项目1–7分并求均值；高分更满意","无诊断临界值","社区精神卫生、康复和研究","有中文研究译本的可能性，正式版需核验","中国核心验证来源暂未确认","原始研究支持可行性和效度，常用于严重精神障碍","授权情况暂无法确认","https://pubmed.ncbi.nlm.nih.gov/30392098/","C：仅作参考","可辅助计算；授权和题目版本需确认","低","不能把物质条件或满意度低分等同精神症状加重","https://pubmed.ncbi.nlm.nih.gov/30392098/","https://doi.org/10.1007/BF02251299","","简短评估多个生活领域的主观满意度；高分表示生活满意度更高。"),

  // 社会支持
  rec("M19","精神障碍患者","社会支持与人际关系","多维感知社会支持量表 / Multidimensional Scale of Perceived Social Support","MSPSS","12题版","青少年和成人，包括精神障碍患者","家庭、朋友和重要他人支持","感知社会支持评估","美国","Zimet 等","12","自评","5分钟","1–7分；计算总分与3分量表均分","通常按1–2.9低、3–5中、5.1–7高作描述；非临床阈值","社区、精神卫生、研究","有中文版本","有中国多类人群研究；精神障碍特异证据需核验","跨文化应用广泛；三因素结构常见","研究使用通常免费且引用原文；官方授权页面需进一步确认","https://gzimet.wixsite.com/mspss","B：确认使用条款后可用于Demo","适合自动求均分；解释人工","低","感知支持不等同实际可用资源；不能据低分归责家属","https://gzimet.wixsite.com/mspss","https://doi.org/10.1207/s15327752jpa5201_2","","评估来自家庭、朋友和重要他人的主观支持；高分表示感到支持更多。"),
  rec("M20","精神障碍患者","社会支持与人际关系","社会功能量表 / Social Functioning Scale","SFS","79题版","社区精神分裂症患者","社会投入、人际沟通、独立能力/表现、娱乐和职业","社会功能画像和康复结果","英国","Birchwood 等","79","自评或照顾者评","20分钟左右","7个分量表，按手册标准化","无统一诊断临界值","社区精神卫生、家庭干预和研究","有中文研究版","中国验证来源暂未确认","原始研究支持信效度，适合社区功能","授权和完整评分手册获取条件暂未确认","https://pubmed.ncbi.nlm.nih.gov/2289094/","C：仅作参考","可计算但需完整手册和授权；不适合AI推断","低","不同信息源不可混用；不能用低功能分否定康复潜力","https://pubmed.ncbi.nlm.nih.gov/2289094/","https://doi.org/10.1192/bjp.157.6.853","","从多个生活领域描述精神分裂症患者的社区社会功能；适合康复计划而非诊断。"),
  rec("M21","精神障碍患者","社会支持与人际关系","Duke-UNC功能性社会支持问卷 / Duke-UNC Functional Social Support Questionnaire","Duke-UNC FSSQ","8项/11项版","成人社区与医疗服务对象","知心支持和情感支持","功能性社会支持评估","美国","Broadhead 等；Duke/UNC","8或11","自评","5分钟","Likert评分后计算分量表/均分；高分支持更多","无统一临床临界值","社区、基层医疗、精神卫生","有中文研究译本可能，正式版需核验","中国验证暂未确认","原始家庭医学样本支持构念、同时和区分效度","授权情况暂无法确认","https://pubmed.ncbi.nlm.nih.gov/3393031/","C：仅作参考","可自动求和；版本和授权需确认","低","8项和11项版本不可混用；低分需结合实际资源盘点","https://pubmed.ncbi.nlm.nih.gov/3393031/","https://doi.org/10.1097/00005650-198807000-00006","","评估受访者感受到的知心与情感支持；高分通常表示功能性支持更多。"),

  // 依从/物质
  rec("M22","精神障碍患者","服药依从性、物质使用及复发风险","服药依从性评定量表 / Medication Adherence Rating Scale","MARS","10题版","服用精神科药物的成人患者","服药行为、态度和副作用相关信念","服药依从性筛查","英国","Thompson 等；Elsevier/Mapi","10","自评","5–10分钟","是/否按键计分；高分通常依从性更好","无统一跨人群临界值","精神科门诊、社区随访","有中文应用版本","中国精神分裂症研究使用过；正式验证/许可需核验","原始研究报告信效度；自报偏倚明显","版权由Elsevier持有；需通过Mapi申请/确认","https://eprovide.mapi-trust.org/instruments/medication-adherence-rating-scale","C：不建议接入Demo","未经许可不适合自动评分","中","不能把低分归因于“不配合”；应探索副作用、可及性和共同决策","https://eprovide.mapi-trust.org/instruments/medication-adherence-rating-scale","https://pubmed.ncbi.nlm.nih.gov/10785582/","https://pmc.ncbi.nlm.nih.gov/articles/PMC7234590/","评估精神科药物服用行为和态度；低分提示需要进一步了解障碍，而非责备患者。"),
  rec("M23","精神障碍患者","服药依从性、物质使用及复发风险","酒精、吸烟和物质使用筛查试验 / Alcohol, Smoking and Substance Involvement Screening Test","ASSIST","WHO 8题框架","成人基层医疗和精神卫生服务对象","多类物质使用频率、渴求、问题、责任、担忧和注射使用","物质使用风险筛查与简短干预分流","国际","World Health Organization","8组问题（按物质类别重复）","专业人员访谈或自填版本","5–15分钟","各物质得分分为低/中/高风险，按WHO手册","酒精与其他物质阈值不同，必须用WHO表","基层医疗、精神卫生、社区","有多语资料；官方中文版本需核验","中国本土验证需进一步核验","WHO多国开发验证","WHO手册免费公开；复制/电子化按WHO许可","https://www.who.int/publications/i/item/978924159938-2","B：核清WHO许可后用于Demo","适合规则评分；注射/高风险结果必须人工响应","高","不能把风险分等同物质使用障碍诊断；需无污名沟通和转介","https://www.who.int/publications/i/item/978924159938-2","https://doi.org/10.1046/j.1360-0443.2002.00185.x","","WHO多物质风险筛查工具；按不同物质分别计分并连接简短干预。"),
  rec("M24","精神障碍患者","服药依从性、物质使用及复发风险","酒精使用障碍筛查测试 / Alcohol Use Disorders Identification Test","AUDIT","10题版","成人，包括精神障碍患者","饮酒量、依赖症状和酒精相关危害","危险/有害饮酒筛查","国际","World Health Organization","10","自评或访谈","2–5分钟","每题0–4分，总分0–40","常用≥8提示危险/有害使用；性别、年龄和场景可能采用更低阈值","社区、医疗、精神卫生","有中文版本","有中国人群研究；阈值随样本变化","WHO多国验证，中文版研究广泛","WHO手册免费公开；使用按WHO许可和引用要求","https://www.who.int/publications/i/item/WHO-MSD-MSB-01.6a","A：可用于教学Demo（按WHO条款）","适合自动求和；高分和戒断风险人工处理","高","筛查不等于诊断；高风险饮酒或戒断不能只给自动建议","https://www.who.int/publications/i/item/WHO-MSD-MSB-01.6a","https://doi.org/10.1111/j.1360-0443.1993.tb02093.x","","十题筛查危险和有害饮酒；高分提示需要更完整评估和干预。"),
];

if (rows.length !== 72) throw new Error(`预期72条量表记录，实际${rows.length}`);

const matrix = [
  ["儿童/青少年","情绪与心理健康","RCADS","PHQ-A","MFQ"],
  ["儿童/青少年","行为问题","SDQ","PSC-17","CBCL"],
  ["儿童/青少年","自杀与自伤风险","ASQ","C-SSRS","SIQ-JR"],
  ["儿童/青少年","创伤及不良经历","CTS","CATS","CPSS-5"],
  ["儿童/青少年","儿童发展","M-CHAT-R/F","SWYC","ASQ-3"],
  ["儿童/青少年","学校适应与同伴关系","SEI","SRAS-R","CASSS"],
  ["儿童/青少年","家庭功能与亲子关系","FAD","Family APGAR","FACES IV"],
  ["儿童/青少年","社会支持与生活质量","KIDSCREEN-27","PedsQL 4.0","MSLSS"],
  ["老年人","认知功能","Mini-Cog","MoCA","MMSE"],
  ["老年人","抑郁、焦虑与心理健康","GDS-15","PHQ-9","GAD-7"],
  ["老年人","日常生活能力（ADL/IADL）","Katz ADL","Lawton IADL","BI"],
  ["老年人","衰弱、跌倒与身体功能","CFS","TUG","30s-CST"],
  ["老年人","营养与睡眠","MNA-SF","PSQI","SNAQ"],
  ["老年人","孤独与社会支持","LSNS-6","UCLA-LS V3","DJGLS-6"],
  ["老年人","生活质量","WHOQOL-OLD","EQ-5D-5L","ICECAP-O"],
  ["老年人","虐待、忽视与安全风险","EASI","H-S/EAST","VASS"],
  ["精神障碍患者","精神症状严重程度","PANSS","BPRS-E","HoNOS"],
  ["精神障碍患者","抑郁、焦虑与情绪状态","PHQ-9","GAD-7","DASS-21"],
  ["精神障碍患者","自杀与自伤风险","C-SSRS","BSS","SAFE-T（框架）"],
  ["精神障碍患者","社会功能与残障程度","WHODAS 2.0-12","PSP","SOFAS"],
  ["精神障碍患者","康复与个人复元","QPR","RAS-DS","INSPIRE"],
  ["精神障碍患者","生活质量","WHOQOL-BREF","ReQoL-10","MANSA"],
  ["精神障碍患者","社会支持与人际关系","MSPSS","SFS","Duke-UNC FSSQ"],
  ["精神障碍患者","服药依从性、物质使用及复发风险","MARS","ASSIST","AUDIT"],
];

const shortlistRows = rows.filter(r => r[22].startsWith("A："));

const wb = Workbook.create();
const guide = wb.worksheets.add("使用说明");
const matrixSheet = wb.worksheets.add("领域矩阵");
const db = wb.worksheets.add("量表数据库");
const short = wb.worksheets.add("Demo短名单");
const dict = wb.worksheets.add("字段字典");

const green = "#52734D", cream = "#F6F0E4", pale = "#E8EEDB", dark = "#26342A", red = "#B44B4B", amber = "#D6A84B", gray = "#69736B";
for (const s of [guide,matrixSheet,db,short,dict]) { s.showGridLines = false; }

// 使用说明
guide.getRange("A1:H2").merge();
guide.getRange("A1").values = [["“记案助手”标准化评估量表数据库｜教学 Demo 版"]];
guide.getRange("A1:H2").format = { fill: green, font:{bold:true,color:"#FFFFFF",size:20}, verticalAlignment:"center", horizontalAlignment:"center" };
const guideRows = [
  ["数据库定位","仅用于完全虚构数据的教学原型，不用于真实临床诊断、危机处置或替代专业判断。"],
  ["覆盖范围","儿童/青少年、老年人、精神障碍患者；每类8个领域，每领域3份代表性工具，共72条记录。"],
  ["权威来源","优先政府/WHO/大学/医院/量表官方机构及同行评审论文；未采用个人博客或营销文章作为证据。"],
  ["中国优先","分别记录“有中文”“在中国目标人群中验证”“原始研发国家”；三者不可互相替代。"],
  ["授权原则","网页能看到题目不代表可免费复制。Demo短名单仅纳入有较明确免费依据或政府公开资源的工具；仍须按链接复核最新条款。"],
  ["AI边界","AI可做求和、缺项检查和结构化整理；涉及临床访谈、观察、常模、危机或受训评级的工具必须人工复核。"],
  ["高风险规则","自杀/自伤、虐待、跌倒等任何阳性线索只触发“优先人工复核”，不得自动得出安全、诊断或处置结论。"],
  ["授权分类","A=可用于虚构数据教学Demo；B=需申请/注册/注明来源或满足条款；C=付费、授权不清或不适合直接接入。"],
  ["链接顺序","官方量表/手册 → 授权说明 → 原始论文 → 中国验证研究。空白表示本轮未找到符合条件的直接来源，不代表不存在。"],
  ["核验日期",VERIFIED_DATE],
];
guide.getRange(`A4:B${3+guideRows.length}`).values = guideRows;
guide.getRange("A4:A13").format = { fill:pale, font:{bold:true,color:dark}, verticalAlignment:"top", wrapText:true, borders:{preset:"all",style:"thin",color:"#CDD5C7"} };
guide.getRange("B4:B13").format = { fill:"#FFFFFF", font:{color:dark}, verticalAlignment:"top", wrapText:true, borders:{preset:"all",style:"thin",color:"#CDD5C7"} };
guide.getRange("A15:H15").merge(); guide.getRange("A15").values=[["重要安全提示：本数据库中的任何分数都不能单独用于诊断、结案、强制转介或危机决策。"]];
guide.getRange("A15:H15").format={fill:"#FCE8E6",font:{bold:true,color:red},wrapText:true,horizontalAlignment:"center"};
guide.getRange("A:A").format.columnWidth=22; guide.getRange("B:B").format.columnWidth=92; guide.getRange("A4:B13").format.rowHeight=42;

// 领域矩阵
matrixSheet.getRange("A1:H2").merge(); matrixSheet.getRange("A1").values=[["人群—评估领域矩阵"]];
matrixSheet.getRange("A1:H2").format={fill:green,font:{bold:true,color:"#FFFFFF",size:20},horizontalAlignment:"center",verticalAlignment:"center"};
matrixSheet.getRange("A4:H4").values=[["目标人群","评估领域","优先量表1","优先量表2","优先量表3","实际记录数","A类Demo数","中国验证记录数"]];
matrixSheet.getRange(`A5:E${4+matrix.length}`).values=matrix;
for(let i=0;i<matrix.length;i++){
  const er=5+i;
  matrixSheet.getRange(`F${er}`).formulas=[[`=COUNTIFS('量表数据库'!$B$2:$B$73,A${er},'量表数据库'!$C$2:$C$73,B${er})`]];
  matrixSheet.getRange(`G${er}`).formulas=[[`=SUMIFS('量表数据库'!$AG$2:$AG$73,'量表数据库'!$B$2:$B$73,A${er},'量表数据库'!$C$2:$C$73,B${er})`]];
  matrixSheet.getRange(`H${er}`).formulas=[[`=SUMIFS('量表数据库'!$AH$2:$AH$73,'量表数据库'!$B$2:$B$73,A${er},'量表数据库'!$C$2:$C$73,B${er})`]];
}
matrixSheet.getRange(`A4:H${4+matrix.length}`).format={wrapText:true,verticalAlignment:"top",borders:{preset:"all",style:"thin",color:"#D5D9D1"}};
matrixSheet.getRange("A4:H4").format={fill:green,font:{bold:true,color:"#FFFFFF"},horizontalAlignment:"center",verticalAlignment:"center",wrapText:true,borders:{preset:"all",style:"thin",color:"#E8EEDB"}};
matrixSheet.freezePanes.freezeRows(4); matrixSheet.freezePanes.freezeColumns(2);
matrixSheet.tables.add(`A4:H${4+matrix.length}`,true,"DomainMatrixTable");
matrixSheet.getRange("A:A").format.columnWidth=18; matrixSheet.getRange("B:B").format.columnWidth=31; matrixSheet.getRange("C:E").format.columnWidth=22; matrixSheet.getRange("F:H").format.columnWidth=14;

// 主数据库
db.getRange(`A1:AH1`).values=[dbHeaders];
db.getRange(`A2:AF${rows.length+1}`).values=rows;
for(let i=0;i<rows.length;i++){
  const er=2+i;
  db.getRange(`AG${er}`).formulas=[[`=IF(LEFT(W${er},1)="A",1,0)`]];
  db.getRange(`AH${er}`).formulas=[[`=IF(LEFT(S${er},1)="有",1,0)`]];
}
db.getRange(`A1:AH${rows.length+1}`).format={wrapText:true,verticalAlignment:"top",font:{size:10,color:dark},borders:{preset:"all",style:"thin",color:"#E1E4DE"}};
db.getRange("A1:AH1").format={fill:green,font:{bold:true,color:"#FFFFFF",size:10},horizontalAlignment:"center",verticalAlignment:"center",wrapText:true,borders:{preset:"all",style:"thin",color:"#DAE4D3"}};
db.getRange("A1:AH1").format.rowHeight=44;
db.freezePanes.freezeRows(1); db.freezePanes.freezeColumns(3);
db.tables.add(`A1:AH${rows.length+1}`,true,"ScaleDatabaseTable");
db.getRange("A:A").format.columnWidth=9; db.getRange("B:B").format.columnWidth=16; db.getRange("C:C").format.columnWidth=27; db.getRange("D:D").format.columnWidth=40; db.getRange("E:F").format.columnWidth=15;
db.getRange("G:I").format.columnWidth=25; db.getRange("J:K").format.columnWidth=20; db.getRange("L:P").format.columnWidth=20; db.getRange("Q:T").format.columnWidth=25; db.getRange("U:Y").format.columnWidth=22; db.getRange("Z:AD").format.columnWidth=35; db.getRange("AE:AF").format.columnWidth=16; db.getRange("AG:AH").format.columnWidth=13;
db.getRange(`W2:W${rows.length+1}`).conditionalFormats.add("containsText",{text:"A：",format:{fill:"#E4F3E2",font:{color:"#27632A",bold:true}}});
db.getRange(`W2:W${rows.length+1}`).conditionalFormats.add("containsText",{text:"B：",format:{fill:"#FFF4D6",font:{color:"#8A6214",bold:true}}});
db.getRange(`W2:W${rows.length+1}`).conditionalFormats.add("containsText",{text:"C：",format:{fill:"#FBE5E3",font:{color:red,bold:true}}});
db.getRange(`Y2:Y${rows.length+1}`).conditionalFormats.add("containsText",{text:"极高",format:{fill:"#F8D1CE",font:{color:red,bold:true}}});

// Demo短名单
short.getRange("A1:J2").merge(); short.getRange("A1").values=[["教学 Demo 优先短名单（A类）"]];
short.getRange("A1:J2").format={fill:green,font:{bold:true,color:"#FFFFFF",size:20},horizontalAlignment:"center",verticalAlignment:"center"};
const shortHeaders=["量表ID","目标人群","评估领域","量表","用途","授权摘要","AI使用边界","风险等级","官方链接","接入建议"];
const shortData=shortlistRows.map(r=>[r[0],r[1],r[2],r[3],r[8],r[20],r[23],r[24],r[26],r[25]]);
short.getRange("A4:J4").values=[shortHeaders]; short.getRange(`A5:J${4+shortData.length}`).values=shortData;
short.getRange(`A4:J${4+shortData.length}`).format={wrapText:true,verticalAlignment:"top",borders:{preset:"all",style:"thin",color:"#D5D9D1"}};
short.getRange("A4:J4").format={fill:green,font:{bold:true,color:"#FFFFFF"},horizontalAlignment:"center",verticalAlignment:"center"};
short.tables.add(`A4:J${4+shortData.length}`,true,"DemoShortlistTable"); short.freezePanes.freezeRows(4); short.freezePanes.freezeColumns(3);
short.getRange("A:A").format.columnWidth=10; short.getRange("B:B").format.columnWidth=16; short.getRange("C:C").format.columnWidth=27; short.getRange("D:D").format.columnWidth=38; short.getRange("E:H").format.columnWidth=25; short.getRange("I:I").format.columnWidth=40; short.getRange("J:J").format.columnWidth=38;

// 字段字典
dict.getRange("A1:D2").merge(); dict.getRange("A1").values=[["字段字典与允许值"]];
dict.getRange("A1:D2").format={fill:green,font:{bold:true,color:"#FFFFFF",size:20},horizontalAlignment:"center",verticalAlignment:"center"};
const dictRows=[
  ["字段","含义","建议值/格式","关键提醒"],
  ["目标人群","本次三类服务对象","儿童/青少年；老年人；精神障碍患者","同一量表在不同人群出现时单独成行"],
  ["中国本土化验证","是否有目标人群中的中文信效度证据","有…；暂未确认；暂未检索到","有翻译不等于有本土验证"],
  ["使用授权","复制、电子化、评分和再分发条件","免费；需申请/注册；付费；暂无法确认","网络可见不等于免费使用"],
  ["是否适合Demo","教学原型接入级别","A可用；B满足条件后；C不建议","A类也必须遵守来源和危机边界"],
  ["AI辅助评分","模型可做什么","自动求和；人工复核；不适合","AI不执行诊断或危机决策"],
  ["风险等级","错误使用的潜在伤害","低；中；高；极高","极高项默认锁定人工复核"],
  ["临界值/解释","阈值及适用版本","注明版本、场景和来源","临界值不是诊断线"],
  ["核验状态","本轮来源核验进度","已核验核心来源；仍需二次授权核验","上线前重新检查条款和失效链接"],
];
dict.getRange(`A4:D${3+dictRows.length}`).values=dictRows;
dict.getRange(`A4:D${3+dictRows.length}`).format={wrapText:true,verticalAlignment:"top",borders:{preset:"all",style:"thin",color:"#D5D9D1"}};
dict.getRange("A4:D4").format={fill:green,font:{bold:true,color:"#FFFFFF"},horizontalAlignment:"center"};
dict.getRange("A:A").format.columnWidth=24; dict.getRange("B:B").format.columnWidth=34; dict.getRange("C:D").format.columnWidth=46;

// 全局字体与行高
for (const s of [guide,matrixSheet,db,short,dict]) {
  const used=s.getUsedRange();
  used.format.font={...used.format.font,name:"SimSun"};
  used.format.autofitRows();
}

await fs.mkdir(outputDir,{recursive:true});
const inspect = await wb.inspect({kind:"workbook,sheet,table,formula",maxChars:12000,tableMaxRows:5,tableMaxCols:8});
await fs.writeFile(path.join(outputDir,"inspect.txt"),inspect.ndjson ?? String(inspect));
for(const sheetName of ["使用说明","领域矩阵","量表数据库","Demo短名单","字段字典"]){
  const img=await wb.render({sheetName,autoCrop:"all",scale:0.8,format:"png"});
  await fs.writeFile(path.join(outputDir,`${sheetName}.png`),new Uint8Array(await img.arrayBuffer()));
}
const xlsx=await SpreadsheetFile.exportXlsx(wb);
await xlsx.save(path.join(outputDir,"记案助手_标准化评估量表数据库_教学Demo.xlsx"));
console.log(JSON.stringify({rows:rows.length,shortlist:shortlistRows.length,output:path.join(outputDir,"记案助手_标准化评估量表数据库_教学Demo.xlsx")}));
