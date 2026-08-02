import assert from "node:assert/strict";
import test from "node:test";
import { assessInterviewAgainstConfirmedScales } from "../lib/scales/confirmed-demo-scales.ts";

test("matches an older-adult fictional interview to confirmed scales without inventing scores", () => {
  const result = assessInterviewAgainstConfirmedScales(
    "服务对象68岁独居长者。膝盖上下楼疼，步速较慢，上个月在卫生间滑了一下。晚上会想起已去世的丈夫，有时哭，睡得浅，一个人闷。高血压药晚上一周漏两三次。买菜少，常吃剩饭和咸菜。伤害自己没有。",
  );

  assert.equal(result.catalogVerifiedOn, "2026-07-30");
  assert.ok(result.indicators.some((item) => item.id === "falls-mobility"));
  assert.ok(result.indicators.some((item) => item.id === "mood-wellbeing"));
  assert.ok(result.indicators.some((item) => item.id === "medication-health"));
  assert.ok(result.suggestedAssessments.some((item) => item.scaleId === "O04"));
  assert.ok(result.suggestedAssessments.some((item) => item.scaleId === "O11"));
  assert.ok(result.suggestedAssessments.some((item) => item.scaleId === "O12"));
  assert.ok(result.nonScalePrompts.some((item) => item.includes("LSNS-6")));
  assert.ok(result.limitations.some((item) => item.includes("不会据此生成量表分数")));
  assert.ok(!result.indicators.some((item) => item.id === "immediate-safety"));
});

test("positive self-harm language triggers immediate human review, not an automated verdict", () => {
  const result = assessInterviewAgainstConfirmedScales("这是一段完全虚构的教学访谈。服务对象说最近不想活，想到过自伤，希望有人帮助。其他资料待核实。");
  assert.equal(result.status, "human_review_required");
  assert.ok(result.indicators.some((item) => item.id === "immediate-safety" && item.priority === "immediate"));
  assert.ok(result.suggestedAssessments.some((item) => item.scaleId === "C07"));
  assert.ok(result.suggestedAssessments.find((item) => item.scaleId === "C07")?.aiBoundary.includes("不得自动判定安全"));
});

test("does not turn a social worker's safety question or a client's denial into a positive ASQ signal", () => {
  const result = assessInterviewAgainstConfirmedScales(`
服务对象：
我现在最缺的是睡觉，一天能连续睡四个小时就不错了。
社工：
最近有没有担心自己可能失控伤害母亲，或者伤害自己？
服务对象：
我没有想伤害她，也没有想伤害自己。但我怕一直不睡觉，哪天真的控制不住。
需优先复核：
主要照顾者长期睡眠不足、情绪易怒；当前否认伤害意图，但双方安全需持续评估。
  `);

  assert.ok(!result.indicators.some((item) => item.id === "immediate-safety"));
  assert.ok(!result.suggestedAssessments.some((item) => item.scaleId === "C07"));
  assert.ok(result.indicators.some((item) => item.id === "caregiver-strain-safety"));
});
