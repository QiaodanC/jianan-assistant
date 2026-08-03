"use client";

import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  buildEmergencyReflection,
  type AdviceReflection,
} from "@/lib/rag/reflection";
import {
  buildEmergencyEscalation,
  EMERGENCY_SITUATIONS,
  type EmergencyEscalation,
} from "@/lib/safety/emergency-triage";

type Source = {
  id: string;
  title: string;
  authority: string;
  citation: string;
  url?: string;
  contentLevel: "catalog_summary" | "metadata_only" | "full_text_verified" | "teaching_synthesis";
  score?: number;
};

type Message = {
  id: number;
  role: "assistant" | "user";
  text: string;
  note?: string;
  sources?: Source[];
  loading?: boolean;
  mode?: "rag" | "local_retrieval" | "catalog_demo" | "emergency_handoff" | "reflection_withheld";
  emergency?: EmergencyEscalation;
  reflection?: AdviceReflection;
};

type KnowledgeStatus = {
  mode: "checking" | "rag" | "local_retrieval" | "catalog_demo";
  label: string;
  sourceCount?: number;
  chunkCount?: number;
};

function createInitialMessages(id = 1): Message[] {
  return [{
    id,
    role: "assistant",
    text: "晚上好，陈社工。我是记案助手的 AI 督导。你可以描述一个完全虚构的个案情境，我会先检索专业资料，再提供思考方向和来源。",
    note: "请不要在教学Demo中输入真实姓名、地址、联系方式、病历或可识别的访谈内容。",
  }];
}

const histories = [
  { title: "回应服务对象的沉默", time: "教学示例" },
  { title: "是否需要进行危机评估", time: "待测试" },
  { title: "如何设置专业边界", time: "待测试" },
];

const professionalSupervisorPhone = process.env.NEXT_PUBLIC_PROFESSIONAL_SUPERVISOR_PHONE?.trim() ?? "";
const professionalSupervisorPhoneHref = professionalSupervisorPhone
  ? `tel:${professionalSupervisorPhone.replace(/[^\d+]/g, "")}`
  : "";
const professionalSupervisionBookingUrl = process.env.NEXT_PUBLIC_PROFESSIONAL_SUPERVISION_BOOKING_URL?.trim() ?? "";

function EmergencyHandoffCard({
  emergency,
  onConsultationUnavailable,
}: {
  emergency: EmergencyEscalation;
  onConsultationUnavailable: () => void;
}) {
  return (
    <section className="emergency-handoff" aria-label="紧急情况人工转介">
      <div className="emergency-handoff-heading">
        <span aria-hidden="true">!</span>
        <div>
          <strong>可能存在即时危险 · 已转人工</strong>
          <p>AI已停止给出常规督导建议。请先确认当事人、同行人员和你自己的安全。</p>
        </div>
      </div>
      <ul>
        {emergency.situations.map((situation) => (
          <li key={situation.id}>
            <strong>{situation.title}</strong>
            <span>{situation.description}</span>
          </li>
        ))}
      </ul>
      <p className="emergency-instruction">{emergency.emergencyInstruction}</p>
      <div className="emergency-actions">
        <a className="emergency-call police" href="tel:110">
          <span>拨打 110</span>
          <small>人身、公共安全或暴力事件</small>
        </a>
        <a className="emergency-call medical" href="tel:120">
          <span>拨打 120</span>
          <small>急危重症或医疗风险不确定</small>
        </a>
        {professionalSupervisorPhoneHref ? (
          <a className="paid-supervision-action" href={professionalSupervisorPhoneHref}>
            <span>电话联系专业督导</span>
            <small>{professionalSupervisorPhone} · 付费咨询</small>
          </a>
        ) : professionalSupervisionBookingUrl ? (
          <a className="paid-supervision-action" href={professionalSupervisionBookingUrl} target="_blank" rel="noreferrer">
            <span>预约专业督导</span>
            <small>付费咨询 · 新窗口打开</small>
          </a>
        ) : (
          <button className="paid-supervision-action" type="button" onClick={onConsultationUnavailable}>
            <span>联系专业督导</span>
            <small>付费咨询 · 测试版入口</small>
          </button>
        )}
      </div>
      <p className="commercial-boundary">付费咨询只用于后续专业支持，不能替代110、120、机构值班人员或现场危机处置。</p>
    </section>
  );
}

function ReflectionCard({ reflection }: { reflection: AdviceReflection }) {
  const statusLabel = {
    passed: "自检通过",
    limited: "信息有限",
    withheld: "草稿已拦截",
    emergency: "已转人工",
  }[reflection.status];

  return (
    <details className={`reflection-card ${reflection.status}`} open={reflection.status !== "passed"}>
      <summary>
        <span aria-hidden="true">检</span>
        <strong>AI 生成后自检</strong>
        <b>{statusLabel}</b>
      </summary>
      <p>{reflection.summary}</p>
      <ul>
        {reflection.checks.map((check) => (
          <li key={check.id} className={check.passed ? "passed" : "attention"}>
            <span aria-hidden="true">{check.passed ? "✓" : "!"}</span>
            <div><strong>{check.label}</strong><small>{check.detail}</small></div>
          </li>
        ))}
      </ul>
      {reflection.informationGaps.length > 0 && (
        <div className="reflection-gaps">
          <strong>仍需补充的信息</strong>
          <p>{reflection.informationGaps.join("；")}</p>
        </div>
      )}
      <p className="reflection-disclaimer">{reflection.disclaimer}</p>
    </details>
  );
}

export default function SupervisionChat() {
  const [messages, setMessages] = useState<Message[]>(createInitialMessages);
  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [activeTopic, setActiveTopic] = useState<string | null>(histories[0].title);
  const [conversationNotice, setConversationNotice] = useState("");
  const [consultationNotice, setConsultationNotice] = useState("");
  const [knowledgeStatus, setKnowledgeStatus] = useState<KnowledgeStatus>({
    mode: "checking",
    label: "正在检查知识库",
  });
  const messagesRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadStatus() {
      try {
        const response = await fetch("/api/rag/status", { cache: "no-store" });
        if (!response.ok) throw new Error("status unavailable");
        const status = (await response.json()) as Omit<KnowledgeStatus, "mode"> & {
          mode: "rag" | "local_retrieval" | "catalog_demo";
        };
        if (!cancelled) setKnowledgeStatus(status);
      } catch {
        if (!cancelled) {
          setKnowledgeStatus({ mode: "catalog_demo", label: "资料目录演示" });
        }
      }
    }

    void loadStatus();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const container = messagesRef.current;
    if (!container) return;
    container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function sendMessage() {
    const content = draft.trim();
    if (!content || isSending) return;

    setConversationNotice("");
    setConsultationNotice("");
    const localEmergency = buildEmergencyEscalation(content);

    const nextId = Date.now();
    const pendingId = nextId + 1;
    const history = messages
      .filter((message) => !message.loading)
      .slice(-6)
      .map(({ role, text }) => ({ role, text }));

    setMessages((current) => [
      ...current,
      { id: nextId, role: "user", text: content },
      {
        id: pendingId,
        role: "assistant",
        text: localEmergency ? "已识别到紧急线索，正在切换人工处理" : "正在检索相关资料",
        loading: true,
      },
    ]);
    setDraft("");
    setIsSending(true);

    try {
      const response = await fetch("/api/rag/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: content, history }),
      });
      const payload = (await response.json()) as {
        answer?: string;
        note?: string;
        sources?: Source[];
        mode?: "rag" | "local_retrieval" | "catalog_demo" | "emergency_handoff" | "reflection_withheld";
        highRisk?: boolean;
        emergency?: EmergencyEscalation;
        reflection?: AdviceReflection;
        error?: string;
      };

      if (!response.ok || !payload.answer) {
        throw new Error(payload.error ?? "暂时无法取得回答");
      }

      setMessages((current) =>
        current.map((message) =>
          message.id === pendingId
            ? {
                id: pendingId,
                role: "assistant",
                text: payload.answer!,
                note: payload.note,
                sources: payload.sources,
                mode: payload.mode,
                emergency: payload.emergency,
                reflection: payload.reflection,
              }
            : message,
        ),
      );

      if (payload.mode === "catalog_demo" || payload.mode === "local_retrieval") {
        const statusMode = payload.mode;
        setKnowledgeStatus((current) => ({
          ...current,
          mode: statusMode,
          label: statusMode === "local_retrieval" ? "本地向量库已就绪" : "资料目录演示",
        }));
      }
    } catch {
      setMessages((current) =>
        current.map((message) =>
          message.id === pendingId
            ? {
                id: pendingId,
                role: "assistant",
                text: localEmergency
                  ? "已识别到可能的紧急情况。即使资料检索失败，也不要等待AI回复；请立即转人工并启动机构危机流程。"
                  : "当前暂时无法完成资料检索。请稍后再试；如果情境涉及即时危险，请不要等待AI回复，应立即按照机构危机流程进行人工处理。",
                note: "AI督导仅提供辅助建议，不替代专业督导、紧急服务或社工的最终判断。",
                mode: localEmergency ? "emergency_handoff" : undefined,
                emergency: localEmergency ?? undefined,
                reflection: localEmergency ? buildEmergencyReflection() : undefined,
              }
            : message,
        ),
      );
    } finally {
      setIsSending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  }

  function startNewConversation() {
    setMessages(createInitialMessages(Date.now()));
    setDraft("");
    setActiveTopic(null);
    setConsultationNotice("");
    setConversationNotice("已新建督导对话，请输入一个完全虚构的个案情境。");
    window.requestAnimationFrame(() => composerRef.current?.focus());
  }

  return (
    <main className="supervision-page">
      <aside className="chat-sidebar" aria-label="督导会话列表">
        <div className="sidebar-brand-row">
          <Link className="chat-back" href="/" aria-label="返回首页">←</Link>
          <Link className="sidebar-brand" href="/">
            <span aria-hidden="true">记</span>
            <strong>记案助手</strong>
          </Link>
        </div>

        <button className="new-chat-button" type="button" onClick={startNewConversation} aria-controls="supervision-conversation">
          <span aria-hidden="true">＋</span>
          新建督导对话
        </button>

        <nav className="history-list" aria-label="历史对话">
          <p>演示主题</p>
          {histories.map((item) => (
            <button
              className={`history-item${activeTopic === item.title ? " active" : ""}`}
              type="button"
              key={item.title}
              onClick={() => setActiveTopic(item.title)}
            >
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

      <section className="chat-main" aria-labelledby="chat-title" id="supervision-conversation">
        <header className="chat-topbar">
          <Link className="mobile-chat-back" href="/" aria-label="返回首页">←</Link>
          <span className="supervisor-avatar" aria-hidden="true">督</span>
          <div>
            <h1 id="chat-title">AI 督导</h1>
            <p><span aria-hidden="true" />{knowledgeStatus.sourceCount ? `${knowledgeStatus.sourceCount}份资料 · ${knowledgeStatus.chunkCount ?? 0}个本地片段` : "基于专业资料回答"}</p>
          </div>
          <span className={`knowledge-label ${knowledgeStatus.mode}`}>{knowledgeStatus.label}</span>
        </header>

        <div className="chat-messages" ref={messagesRef} aria-live="polite" aria-busy={isSending} tabIndex={0} aria-label="督导对话内容，可上下滚动">
          <p className="chat-date">教学 Demo · 只使用虚构数据</p>

          {conversationNotice && <p className="new-conversation-notice" role="status">{conversationNotice}</p>}

          {messages.map((message) => (
            <article className={`message-row ${message.role}`} key={message.id}>
              <span className="message-avatar" aria-hidden="true">
                {message.role === "assistant" ? "督" : "陈"}
              </span>
              <div className="message-content">
                <span className="message-name">
                  {message.role === "assistant" ? "记案助手 · AI督导" : "陈社工"}
                </span>
                <div className={`message-bubble${message.loading ? " loading" : ""}`}>
                  <p>{message.text}{message.loading && <span className="typing-dots" aria-label="正在检索"><i /><i /><i /></span>}</p>
                  {message.mode === "catalog_demo" && <span className="answer-mode">资料目录演示 · 非全文RAG</span>}
                  {message.mode === "local_retrieval" && <span className="answer-mode local">本地向量检索 · DeepSeek待连接</span>}
                  {message.mode === "rag" && <span className="answer-mode connected">本地向量检索 · DeepSeek回答</span>}
                  {message.mode === "emergency_handoff" && <span className="answer-mode emergency">已停止常规AI建议 · 转人工</span>}
                  {message.mode === "reflection_withheld" && <span className="answer-mode withheld">自检未通过 · AI草稿已隐藏</span>}
                  {message.note && <div className="supervision-note">{message.note}</div>}
                  {message.emergency && (
                    <EmergencyHandoffCard
                      emergency={message.emergency}
                      onConsultationUnavailable={() => setConsultationNotice("公开测试版尚未配置正式的专业督导服务电话或预约链接。请先联系本机构值班督导；如有即时危险，请直接拨打110或120。")}
                    />
                  )}
                  {message.reflection && <ReflectionCard reflection={message.reflection} />}
                  {message.sources && message.sources.length > 0 && (
                    <div className="message-sources">
                      <span>本次实际检索的资料</span>
                      {message.sources.map((source, index) => {
                        const content = (
                          <>
                            <i>{index + 1}</i>
                            <span>
                              <strong>{source.title}</strong>
                              <small>{source.authority} · {source.id}</small>
                            </span>
                            {source.url && <b aria-hidden="true">↗</b>}
                          </>
                        );

                        return source.url ? (
                          <a href={source.url} target="_blank" rel="noreferrer" key={source.id}>
                            {content}
                          </a>
                        ) : (
                          <div className="source-row" key={source.id}>{content}</div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        <form className="chat-composer" onSubmit={handleSubmit}>
          {consultationNotice && <p className="consultation-notice" role="status">{consultationNotice}</p>}
          <div className="composer-box">
            <textarea
              ref={composerRef}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleKeyDown}
              rows={2}
              maxLength={4000}
              disabled={isSending}
              placeholder="描述一个完全虚构的个案情境，向 AI 督导提问……"
              aria-label="向AI督导提问"
            />
            <div className="composer-actions">
              <span>不要输入真实个案信息 · Enter 发送</span>
              <button type="submit" disabled={!draft.trim() || isSending} aria-label="发送消息">↑</button>
            </div>
          </div>
          <p>AI 督导仅提供辅助建议，不替代正式督导、专业转介与社工的最终判断。</p>
          <details className="emergency-reference">
            <summary>哪些情况会立即转人工？</summary>
            <ul>
              {EMERGENCY_SITUATIONS.map((situation) => (
                <li key={situation.id}><strong>{situation.title}</strong><span>{situation.description}</span></li>
              ))}
            </ul>
          </details>
        </form>
      </section>
    </main>
  );
}
