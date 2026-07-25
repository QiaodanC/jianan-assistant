export default function Home() {
  return (
    <main className="entry-page">
      <div className="ambient ambient-left" aria-hidden="true" />
      <div className="ambient ambient-right" aria-hidden="true" />

      <header className="site-header">
        <a className="brand" href="#home" aria-label="记案助手首页">
          <span className="brand-mark" aria-hidden="true">记</span>
          <span className="brand-name">记案助手</span>
          <span className="brand-label">AI Co-pilot for Social Workers</span>
        </a>
      </header>

      <section className="hero" id="home" aria-labelledby="value-statement">
        <p className="eyebrow">社工智能协作者</p>

        <h1 id="value-statement">
          从访谈记录到持续跟进，
          <span>让个案工作更清晰、更从容。</span>
        </h1>

        <p className="character">
          懂专业、守伦理、有温度的社工智能协作者。
        </p>

        <a className="primary-action" href="/organize">
          <span>开始智能整理访谈数据</span>
          <span className="action-arrow" aria-hidden="true">→</span>
        </a>

        <div className="quick-entry-grid" aria-label="其他服务入口">
          <a className="quick-entry" id="case-center" href="#case-center">
            <span className="quick-icon" aria-hidden="true">案</span>
            <span className="quick-copy">
              <strong>个案中心</strong>
              <small>12 个进行中</small>
            </span>
            <span className="quick-arrow" aria-hidden="true">→</span>
          </a>

          <a className="quick-entry" id="supervision" href="/supervision">
            <span className="quick-icon" aria-hidden="true">督</span>
            <span className="quick-copy">
              <strong>督导服务</strong>
              <small>提供基于社工专业知识的问答服务</small>
            </span>
            <span className="quick-arrow" aria-hidden="true">→</span>
          </a>
        </div>

        <p className="social-proof">
          <span className="proof-dot" aria-hidden="true" />
          已经有 <strong>143</strong> 人使用 AI Co-pilot for Social Workers
        </p>
      </section>

      <footer className="site-footer">
        <span>教学原型</span>
        <i aria-hidden="true" />
        <span>完全虚构数据</span>
      </footer>
    </main>
  );
}
