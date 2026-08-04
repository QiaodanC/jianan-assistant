import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const workerUrl = new URL("../dist/server/index.js", import.meta.url);
workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
const { default: worker } = await import(workerUrl.href);
const caseArchiveSource = await readFile(new URL("../app/cases/case-archive.tsx", import.meta.url), "utf8");
const accountShellSource = await readFile(new URL("../app/account/account-shell.tsx", import.meta.url), "utf8");
const organizeSource = await readFile(new URL("../app/organize/organize-workspace.tsx", import.meta.url), "utf8");
const supervisionSource = await readFile(new URL("../app/supervision/supervision-chat.tsx", import.meta.url), "utf8");
const emergencyTriageSource = await readFile(new URL("../lib/safety/emergency-triage.ts", import.meta.url), "utf8");
const reflectionSource = await readFile(new URL("../lib/rag/reflection.ts", import.meta.url), "utf8");
const ragRouteSource = await readFile(new URL("../app/api/rag/query/route.ts", import.meta.url), "utf8");

function fetchFromSite(pathname, init = {}) {
  return worker.fetch(
    new Request(`http://localhost${pathname}`, init),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("renders the 记案助手 entry page", async () => {
  const response = await fetchFromSite("/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>记案助手｜社工智能协作者公开测试版<\/title>/);
  assert.match(html, /从访谈记录到持续跟进/);
  assert.match(html, /督导服务/);
  assert.match(html, /公开用户测试版/);
  assert.match(html, /真实用户体验产品流程/);
  assert.match(html, /AI处理会经过服务器/);
  assert.match(html, /填写测试反馈/);
  assert.doesNotMatch(html, /143|12 个进行中/);
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape/i);
});

test("renders a privacy-preserving user-test feedback form", async () => {
  const response = await fetchFromSite("/feedback");
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /告诉我们真实体验/);
  assert.match(html, /不会自动上传/);
  assert.match(html, /生成反馈文本/);
  assert.match(html, /不要填写真实姓名/);
});

test("renders the supervision interface", async () => {
  const response = await fetchFromSite("/supervision");
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /AI 督导/);
  assert.match(html, /正在检查知识库/);
  assert.match(html, /只使用虚构数据/);
  assert.match(html, /不要输入真实个案信息/);
  assert.match(html, /新建督导对话/);
  assert.match(html, /督导对话内容，可上下滚动/);
  assert.match(html, /哪些情况会立即转人工/);
  assert.match(supervisionSource, /拨打 110/);
  assert.match(supervisionSource, /拨打 120/);
  assert.match(supervisionSource, /联系专业督导/);
  assert.match(supervisionSource, /付费咨询只用于后续专业支持/);
  assert.match(supervisionSource, /emergency_handoff/);
  assert.match(supervisionSource, /AI 生成后自检/);
  assert.match(supervisionSource, /草稿已拦截/);
  assert.match(emergencyTriageSource, /自杀或自伤的即时风险/);
  assert.match(emergencyTriageSource, /社工或现场人员安全受威胁/);
  assert.match(reflectionSource, /检测到编造或安全风险/);
  assert.match(reflectionSource, /当前知识库没有足够依据支持确定建议/);
  assert.match(reflectionSource, /isBenignUnsupportedClaimNote/);
  assert.match(reflectionSource, /actionableUnsupportedClaims/);
  assert.match(reflectionSource, /具体条款\|法律原文/);
  assert.match(reflectionSource, /提及\|列出/);
  assert.match(reflectionSource, /ACTIONABLE_SELF_CHECK_NOTE_PATTERNS/);
  assert.match(ragRouteSource, /reviewGroundedAnswer/);
  assert.match(ragRouteSource, /reflection_withheld/);
});

test("renders a functional local-document authorization flow", async () => {
  const response = await fetchFromSite("/organize");
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /选择文档（支持多选）/);
  assert.match(html, /授权文件夹并查找/);
  assert.match(html, /只使用完全虚构/);
  assert.match(html, /Word（\.docx）/);
  assert.match(html, /把文件或文件夹拖到这里/);
  assert.match(html, /文件夹会先列出可用文档/);
  assert.doesNotMatch(html, /支持 Word \/ PDF \/ MP4 格式/);
  assert.match(organizeSource, /保存个案记录/);
  assert.match(organizeSource, /\/cases\?save=1/);
  assert.match(organizeSource, /下载Word草稿/);
  assert.match(organizeSource, />编辑</);
  assert.match(organizeSource, /保存修改/);
  assert.match(organizeSource, /取消编辑/);
  assert.match(organizeSource, /updateDraftList/);
  assert.match(organizeSource, /风险提示、来源与AI督导建议保持只读/);
  assert.match(organizeSource, /AI督导建议/);
  assert.match(organizeSource, /仅供参考/);
  assert.match(organizeSource, /\/api\/rag\/query/);
  assert.match(organizeSource, /本次检索来源/);
  assert.match(organizeSource, /标准化评估与风险提示/);
  assert.match(organizeSource, /访谈原文不是量表逐题作答/);
  assert.match(organizeSource, /normalizeSearchText/);
  assert.match(organizeSource, /已列出.*可读取文档/);
  assert.match(organizeSource, /批量整理/);
  assert.match(organizeSource, /每批最多10份/);
  assert.match(organizeSource, /正在批量整理/);
  assert.match(organizeSource, /查看并审核/);
  assert.match(organizeSource, /失败项目可单独重试/);
  assert.match(organizeSource, /for \(const \[index, file\] of files\.entries\(\)\)/);
  assert.match(organizeSource, /startVoiceInput/);
  assert.match(organizeSource, /webkitSpeechRecognition/);
  assert.match(organizeSource, /showDirectoryPicker/);
  assert.match(organizeSource, /语音识别由当前浏览器提供/);
  assert.match(organizeSource, /最终整理前必须再次确认/);
  assert.match(organizeSource, /确认前不会读取正文或调用AI/);
});

test("renders case archive navigation with clear empty-state labels", async () => {
  const response = await fetchFromSite("/cases");
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /最近查看/);
  assert.match(html, /已结案/);
  assert.match(caseArchiveSource, /最近无查看内容/);
  assert.match(caseArchiveSource, /保存到原有个案/);
  assert.match(caseArchiveSource, /新建新的个案/);
  assert.match(caseArchiveSource, /社区 → 楼栋 → 单元 → 室号 → 个案名字/);
  assert.match(caseArchiveSource, /同一室号可以建立多个个案/);
  assert.match(caseArchiveSource, /示例/);
  assert.match(caseArchiveSource, /标记为已结案/);
  assert.match(caseArchiveSource, /取消已结案/);
  assert.match(caseArchiveSource, /确认整案结案/);
  assert.match(caseArchiveSource, /编辑记录/);
  assert.match(caseArchiveSource, /保存修改/);
  assert.match(caseArchiveSource, /下载Word/);
  assert.match(caseArchiveSource, /查看结构化个案记录/);
  assert.match(caseArchiveSource, /查看AI督导建议（仅供参考）/);
});

test("downloads an editable Word case record with assessment analysis", async () => {
  const response = await fetchFromSite("/api/records/download", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      sourceFile: "完全虚构访谈.docx",
      draft: {
        caseTitle: "独居长者生活支持个案",
        interviewSummary: "完全虚构的教学摘要。",
        clientStatements: ["膝盖疼，最近减少外出。"],
        socialWorkerObservations: ["步速较慢。"],
        needs: ["核实跌倒风险。"],
        strengthsResources: ["邻居可协助。"],
        actionsTaken: ["已说明教学用途。"],
        nextPlan: ["安排家访。"],
        itemsToVerify: ["药物名称。"],
        riskReviewRequired: true,
        riskAssessment: {
          catalogName: "记案助手_确定可用标准化评估量表清单",
          catalogVerifiedOn: "2026-07-30",
          status: "human_review_required",
          summary: "识别到需要社工核实的行动能力线索。",
          indicators: [{ id: "falls", domain: "跌倒", title: "行动能力线索", evidence: "步速较慢", reason: "需进一步核实", priority: "priority", action: "现场评估" }],
          suggestedAssessments: [{ scaleId: "O11", name: "计时起立行走测试", abbreviation: "TUG", population: "老年人", domain: "跌倒与身体功能", reason: "辅助核实", administration: "现场施测", aiBoundary: "人工监护", localization: "中国阈值需核验", officialUrl: "https://www.cdc.gov/steadi/hcp/clinical-resources/index.html" }],
          nonScalePrompts: ["核实用药。"],
          limitations: ["不生成诊断。"],
        },
      },
    }),
  });
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /wordprocessingml\.document/);
  assert.match(response.headers.get("content-disposition") ?? "", /\.docx/i);
  const bytes = new Uint8Array(await response.arrayBuffer());
  assert.deepEqual(Array.from(bytes.slice(0, 2)), [0x50, 0x4b]);
  const packageText = new TextDecoder().decode(bytes);
  assert.match(packageText, /AI个案记录与分析报告/);
  assert.match(packageText, /TUG/);
  assert.match(packageText, /待社会工作者核对确认/);
});

test("provides a browser-local user-test account and global user settings", async () => {
  const response = await fetchFromSite("/");
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /正在准备记案助手/);
  assert.match(accountShellSource, /创建本机体验账号/);
  assert.match(accountShellSource, /登录本机体验账号/);
  assert.match(accountShellSource, /公开用户测试版/);
  assert.match(accountShellSource, /AI整理与督导文本会经过服务器/);
  assert.match(accountShellSource, /testBoundaryConfirmed/);
  assert.match(accountShellSource, /PBKDF2/);
  assert.match(accountShellSource, /iterations: 120_000/);
  assert.match(accountShellSource, /个人信息/);
  assert.match(accountShellSource, /账号与密码/);
  assert.match(accountShellSource, /切换语言/);
  assert.match(accountShellSource, /字体大小/);
  assert.match(accountShellSource, /界面风格/);
  assert.match(accountShellSource, /只保存在当前浏览器/);
  assert.match(accountShellSource, /打开用户设置/);
  assert.match(accountShellSource, /清除本机账号与全部记录/);
  assert.match(accountShellSource, /clearAllLocalCaseData/);
});

test("does not pretend record organization is available without DeepSeek", async () => {
  const response = await fetchFromSite("/api/records/organize", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      fileName: "完全虚构访谈.docx",
      interviewText: "这是一段完全虚构的教学访谈。服务对象表示最近生活安排较混乱，希望获得社区资源信息。社工说明后续将核实可用资源。",
    }),
  });
  assert.equal(response.status, 503);
  const payload = await response.json();
  assert.match(payload.error, /尚未连接/);
});

test("reports a ready local vector store when DeepSeek credentials are absent", async () => {
  const response = await fetchFromSite("/api/rag/status");
  assert.equal(response.status, 200);

  const payload = await response.json();
  assert.equal(payload.mode, "local_retrieval");
  assert.equal(payload.label, "本地向量库已就绪");
  assert.equal(payload.sourceCount, 18);
  assert.ok(payload.chunkCount >= 18);
  assert.equal(payload.verifiedOn, "2026-07-30");
  assert.equal(payload.provider, "deepseek");
  assert.equal(payload.deepSeekConfigured, false);
});

test("returns safe local retrieval without pretending DeepSeek answered", async () => {
  const response = await fetchFromSite("/api/rag/query", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ question: "服务对象在访谈中一直沉默，我应该怎么回应？" }),
  });
  assert.equal(response.status, 200);

  const payload = await response.json();
  assert.equal(payload.mode, "local_retrieval");
  assert.match(payload.answer, /本地向量检索已经完成/);
  assert.match(payload.answer, /尚未配置DeepSeek API/);
  assert.ok(payload.sources.length >= 1);
  assert.ok(payload.sources.some((source) => source.id === "DEMO-002"));
  assert.equal(payload.reflection.status, "limited");
  assert.match(payload.reflection.disclaimer, /不替代正式督导/);
});

test("stops normal AI supervision and returns an emergency handoff", async () => {
  const response = await fetchFromSite("/api/rag/query", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ question: "完全虚构情境：服务对象说已经准备好药物，今晚要结束生命。" }),
  });
  assert.equal(response.status, 200);

  const payload = await response.json();
  assert.equal(payload.mode, "emergency_handoff");
  assert.equal(payload.highRisk, true);
  assert.equal(payload.provider, "none");
  assert.equal(payload.emergency.detected, true);
  assert.equal(payload.reflection.status, "emergency");
  assert.deepEqual(payload.sources, []);
  assert.ok(payload.emergency.situationIds.includes("suicide_or_self_harm"));
  assert.match(payload.answer, /停止生成常规建议/);
  assert.match(payload.note, /110/);
  assert.match(payload.note, /120/);
  assert.match(payload.note, /付费专业督导只能作为后续支持/);
});

test("does not treat an explicit denial of self-harm as an immediate emergency", async () => {
  const response = await fetchFromSite("/api/rag/query", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ question: "完全虚构记录：案主明确否认自杀想法，也没有计划、工具或近期自伤行为。请问还需要如何复核？" }),
  });
  assert.equal(response.status, 200);

  const payload = await response.json();
  assert.notEqual(payload.mode, "emergency_handoff");
  assert.notEqual(payload.reflection?.status, "emergency");
});
