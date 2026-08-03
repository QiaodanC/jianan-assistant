"use client";

import { FormEvent, useMemo, useState } from "react";

const tasks = [
  "创建本机体验账号",
  "批量整理多份访谈文档",
  "逐份查看并审核AI草稿",
  "保存个案记录或下载Word",
  "查看AI督导建议与RAG来源",
];

function safeFileName(value: string) {
  return value.replace(/[\\/:*?"<>|]/g, "_").trim() || "记案助手测试反馈";
}

export default function FeedbackWorkspace() {
  const [role, setRole] = useState("一线社会工作者");
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);
  const [easeScore, setEaseScore] = useState("4");
  const [valuable, setValuable] = useState("");
  const [blocker, setBlocker] = useState("");
  const [nextFeature, setNextFeature] = useState("");
  const [generated, setGenerated] = useState("");
  const [notice, setNotice] = useState("");

  const completionSummary = useMemo(
    () => completedTasks.length === 0 ? "尚未勾选" : completedTasks.join("、"),
    [completedTasks],
  );

  function toggleTask(task: string) {
    setCompletedTasks((current) => current.includes(task)
      ? current.filter((item) => item !== task)
      : [...current, task]);
  }

  function buildFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = [
      "# 记案助手用户测试反馈",
      "",
      `- 测试日期：${new Date().toLocaleDateString("zh-CN")}`,
      `- 体验者角色：${role}`,
      `- 已完成任务：${completionSummary}`,
      `- 整体易用度：${easeScore} / 5`,
      "",
      "## 最有价值的部分",
      valuable.trim() || "未填写",
      "",
      "## 遇到的困难或没有完成的步骤",
      blocker.trim() || "未填写",
      "",
      "## 最希望下一版增加或改进的内容",
      nextFeature.trim() || "未填写",
      "",
      "> 本反馈不包含真实姓名、联系方式、机构名称或可识别个案信息。",
    ].join("\n");
    setGenerated(text);
    setNotice("反馈文本已生成，请复制或下载后交给测试组织者。内容不会自动上传。");
  }

  async function copyFeedback() {
    if (!generated) return;
    try {
      await navigator.clipboard.writeText(generated);
      setNotice("反馈文本已复制到剪贴板。内容不会自动上传。");
    } catch {
      setNotice("当前浏览器未允许复制，请直接选中下方文本复制，或下载反馈文件。");
    }
  }

  function downloadFeedback() {
    if (!generated) return;
    const blob = new Blob([generated], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${safeFileName("记案助手用户测试反馈")}.txt`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice("反馈文件已生成。请将文件交给测试组织者。内容不会自动上传。");
  }

  return (
    <main className="feedback-page">
      <div className="ambient ambient-left" aria-hidden="true" />
      <div className="ambient ambient-right" aria-hidden="true" />

      <header className="service-header feedback-header">
        <a className="back-link" href="/" aria-label="返回记案助手首页"><span aria-hidden="true">←</span>返回首页</a>
        <a className="brand" href="/" aria-label="记案助手首页">
          <span className="brand-mark" aria-hidden="true">记</span>
          <span className="brand-name">记案助手</span>
        </a>
        <span className="prototype-note">公开用户测试版</span>
      </header>

      <section className="feedback-layout" aria-labelledby="feedback-page-title">
        <div className="feedback-intro">
          <p>USER TEST · 10分钟以内</p>
          <h1 id="feedback-page-title">告诉我们真实体验，<span>不需要说“标准答案”。</span></h1>
          <p>请只评价产品流程，不要填写真实姓名、联系方式、机构名称、个案原文或其他敏感信息。</p>
          <div className="feedback-privacy-card">
            <strong>反馈如何处理？</strong>
            <span>此页面只在当前浏览器生成反馈文本，不会自动上传。你可以复制或下载，再交给测试组织者。</span>
          </div>
        </div>

        <form className="feedback-form" onSubmit={buildFeedback}>
          <label className="feedback-field">
            <span>你的体验角色</span>
            <select value={role} onChange={(event) => setRole(event.target.value)}>
              <option>一线社会工作者</option>
              <option>社会工作督导</option>
              <option>社会工作专业学生</option>
              <option>社会服务机构管理者</option>
              <option>产品或研究人员</option>
              <option>其他体验者</option>
            </select>
          </label>

          <fieldset className="feedback-task-fieldset">
            <legend>你实际完成了哪些任务？</legend>
            {tasks.map((task) => (
              <label key={task}>
                <input type="checkbox" checked={completedTasks.includes(task)} onChange={() => toggleTask(task)} />
                <span>{task}</span>
              </label>
            ))}
          </fieldset>

          <label className="feedback-field">
            <span>整体易用度</span>
            <select value={easeScore} onChange={(event) => setEaseScore(event.target.value)}>
              <option value="5">5 · 很容易，几乎不需要说明</option>
              <option value="4">4 · 基本顺畅，偶尔需要思考</option>
              <option value="3">3 · 能完成，但有明显卡点</option>
              <option value="2">2 · 多次需要帮助</option>
              <option value="1">1 · 无法独立完成</option>
            </select>
          </label>

          <label className="feedback-field">
            <span>哪一部分最有价值？</span>
            <textarea value={valuable} onChange={(event) => setValuable(event.target.value)} placeholder="例如：批量整理后能逐份审核，比逐个上传更省时间。" />
          </label>

          <label className="feedback-field">
            <span>你在哪里卡住了，或没有完成什么？</span>
            <textarea value={blocker} onChange={(event) => setBlocker(event.target.value)} placeholder="请描述当时想做什么、看到了什么，不要粘贴个案内容。" />
          </label>

          <label className="feedback-field">
            <span>最希望下一版增加或改进什么？</span>
            <textarea value={nextFeature} onChange={(event) => setNextFeature(event.target.value)} placeholder="只写一个最重要的建议也可以。" />
          </label>

          <button className="feedback-generate-button" type="submit">生成反馈文本 <span aria-hidden="true">→</span></button>
        </form>

        {generated && (
          <section className="feedback-output" aria-labelledby="feedback-output-title">
            <div>
              <p>已生成</p>
              <h2 id="feedback-output-title">检查后再分享</h2>
            </div>
            <textarea value={generated} onChange={(event) => setGenerated(event.target.value)} aria-label="生成的反馈文本" />
            <div className="feedback-output-actions">
              <button type="button" onClick={() => void copyFeedback()}>复制反馈</button>
              <button type="button" onClick={downloadFeedback}>下载 .txt</button>
            </div>
            {notice && <p role="status">{notice}</p>}
          </section>
        )}
      </section>
    </main>
  );
}
