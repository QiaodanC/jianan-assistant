"use client";

import { FormEvent, KeyboardEvent, useState } from "react";

type Message = {
  id: number;
  role: "assistant" | "user";
  text: string;
  note?: string;
  sources?: string[];
};

const initialMessages: Message[] = [
  {
    id: 1,
    role: "assistant",
    text: "晚上好，陈社工。我是记案助手的 AI 督导。你可以告诉我正在面对的个案情境，我会结合专业资料提供思考方向。",
  },
  {
    id: 2,
    role: "user",
    text: "服务对象在访谈中一直沉默，我应该怎么回应？",
  },
  {
    id: 3,
    role: "assistant",
    text: "可以先允许沉默存在，不急于追问。你可以平静地说：“我们可以慢一点，如果你愿意，我会在这里陪你。”随后观察服务对象的非语言表现，并确认沉默是否与焦虑、创伤反应或安全风险有关。",
    note: "督导提示：保持接纳与尊重，避免强迫表达；若出现自伤、他伤或失联风险，应转入机构危机评估流程。",
    sources: [
      "示例资料 · 社会工作专业关系与沟通",
      "示例资料 · 个案工作风险识别指引",
    ],
  },
];

const histories = [
  { title: "回应服务对象的沉默", time: "刚刚", active: true },
  { title: "是否需要进行危机评估", time: "昨天" },
  { title: "如何设置专业边界", time: "7月23日" },
];

export default function SupervisionChat() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [draft, setDraft] = useState("");

  function sendMessage() {
    const content = draft.trim();
    if (!content) return;

    const nextId = Date.now();
    setMessages((current) => [
      ...current,
      { id: nextId, role: "user", text: content },
      {
        id: nextId + 1,
        role: "assistant",
        text: "我会先和你一起厘清这个情境。建议补充服务对象的原话、当时的情绪与非语言表现、可能的风险线索，以及你已经尝试过的回应。信息越具体，我提供的督导思路会越有针对性。",
        note: "当前为教学原型回复；正式版将基于经过审核的专业知识库检索并标注来源。",
      },
    ]);
    setDraft("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    sendMessage();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  function startNewConversation() {
    setMessages([initialMessages[0]]);
    setDraft("");
  }

  return (
    <main className="supervision-page">
      <aside className="chat-sidebar" aria-label="督导会话列表">
        <div className="sidebar-brand-row">
          <a className="chat-back" href="/" aria-label="返回首页">←</a>
          <a className="sidebar-brand" href="/">
            <span aria-hidden="true">记</span>
            <strong>记案助手</strong>
          </a>
        </div>

        <button className="new-chat-button" type="button" onClick={startNewConversation}>
          <span aria-hidden="true">＋</span>
          新建督导对话
        </button>

        <nav className="history-list" aria-label="历史对话">
          <p>最近对话</p>
          {histories.map((item) => (
            <button className={`history-item${item.active ? " active" : ""}`} type="button" key={item.title}>
              <span className="history-icon" aria-hidden="true">话</span>
              <span>
                <strong>{item.title}</strong>
                <small>{item.time}</small>
              </span>
            </button>
          ))}
        </nav>

        <div className="sidebar-profile">
          <span className="profile-avatar" aria-hidden="true">陈</span>
          <span><strong>陈社工</strong><small>教学原型</small></span>
          <button type="button" aria-label="更多选项">···</button>
        </div>
      </aside>

      <section className="chat-main" aria-labelledby="chat-title">
        <header className="chat-topbar">
          <a className="mobile-chat-back" href="/" aria-label="返回首页">←</a>
          <span className="supervisor-avatar" aria-hidden="true">督</span>
          <div>
            <h1 id="chat-title">AI 督导</h1>
            <p><span aria-hidden="true" />基于专业资料回答</p>
          </div>
          <span className="knowledge-label">知识库已连接</span>
        </header>

        <div className="chat-messages" aria-live="polite">
          <p className="chat-date">今天 22:36</p>

          {messages.map((message) => (
            <article className={`message-row ${message.role}`} key={message.id}>
              <span className="message-avatar" aria-hidden="true">
                {message.role === "assistant" ? "督" : "陈"}
              </span>
              <div className="message-content">
                <span className="message-name">
                  {message.role === "assistant" ? "记案助手 · AI督导" : "陈社工"}
                </span>
                <div className="message-bubble">
                  <p>{message.text}</p>
                  {message.note && <div className="supervision-note">{message.note}</div>}
                  {message.sources && (
                    <div className="message-sources">
                      <span>参考资料</span>
                      {message.sources.map((source, index) => (
                        <button type="button" key={source}>
                          <i>{index + 1}</i>{source}<b aria-hidden="true">↗</b>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        <form className="chat-composer" onSubmit={handleSubmit}>
          <div className="composer-box">
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleKeyDown}
              rows={2}
              placeholder="描述你遇到的个案情境，向 AI 督导提问……"
              aria-label="向AI督导提问"
            />
            <div className="composer-actions">
              <span>Enter 发送 · Shift + Enter 换行</span>
              <button type="submit" disabled={!draft.trim()} aria-label="发送消息">↑</button>
            </div>
          </div>
          <p>AI 督导仅提供辅助建议，不替代专业督导与社工的最终判断。</p>
        </form>
      </section>
    </main>
  );
}
