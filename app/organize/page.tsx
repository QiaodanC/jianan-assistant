import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "智能整理访谈数据｜记案助手",
  description: "上传访谈文件，或授权记案助手查找指定的本地文档。",
};

export default function OrganizePage() {
  return (
    <main className="service-page">
      <div className="ambient ambient-left" aria-hidden="true" />
      <div className="ambient ambient-right" aria-hidden="true" />

      <header className="service-header">
        <a className="back-link" href="/" aria-label="返回进入页面">
          <span aria-hidden="true">←</span>
          返回
        </a>

        <a className="brand" href="/" aria-label="记案助手首页">
          <span className="brand-mark" aria-hidden="true">记</span>
          <span className="brand-name">记案助手</span>
        </a>

        <span className="prototype-note">教学原型 · 虚构数据</span>
      </header>

      <section className="service-content" aria-labelledby="service-title">
        <div className="service-intro">
          <p className="eyebrow">智能整理访谈数据</p>
          <h1 id="service-title">选择一种整理方式</h1>
          <p>记录由 AI 协助整理，内容提交与专业判断始终由你掌握。</p>
        </div>

        <div className="method-grid">
          <article className="method-card paste-card">
            <div className="method-topline">
              <span className="method-number">01</span>
              <span className="method-icon" aria-hidden="true">文</span>
            </div>

            <div className="method-copy">
              <h2>粘贴访谈</h2>
              <p>请上传个案访谈记录，支持 Word / PDF / MP4 格式</p>
            </div>

            <input
              className="file-input"
              id="interview-files"
              type="file"
              accept=".doc,.docx,.pdf,.mp4,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/pdf,video/mp4"
              multiple
            />
            <label className="method-button light-button" htmlFor="interview-files">
              <span>粘贴访谈</span>
              <span aria-hidden="true">＋</span>
            </label>
          </article>

          <article className="method-card ai-card">
            <div className="method-topline">
              <span className="method-number">02</span>
              <span className="method-icon ai-icon" aria-hidden="true">AI</span>
            </div>

            <div className="method-copy">
              <h2>AI 自动抓取</h2>
              <p>输入文档名称，授权后由记案助手查找并整理指定的本地文档</p>
            </div>

            <div className="ai-query">
              <label htmlFor="document-query">告诉记案助手你要整理的文档</label>
              <textarea
                id="document-query"
                rows={3}
                placeholder="例如：hi记案助手，我想要你智能整理的文档名是XXX。"
              />
            </div>

            <button className="method-button dark-button" type="button">
              <span>AI 自动抓取</span>
              <span aria-hidden="true">→</span>
            </button>

            <p className="permission-note">
              <span aria-hidden="true">○</span>
              仅在你确认授权后访问指定文档
            </p>
          </article>
        </div>
      </section>
    </main>
  );
}
