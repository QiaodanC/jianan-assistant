const ArrowIcon = () => <span aria-hidden="true">→</span>;

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="同行首页">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
          </span>
          <span>同行</span>
          <small>社工智能协作者</small>
        </a>
        <div className="header-actions">
          <span className="prototype-badge">教学原型</span>
          <a className="text-link" href="#about">了解项目</a>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><i /> 把时间留给真正重要的人</div>
          <h1>让每一次倾听，<br />都成为清晰的行动。</h1>
          <p className="hero-intro">
            同行帮助社会工作者将访谈内容整理为结构化、可追溯、
            可持续跟进的个案记录。AI 负责整理，专业判断始终由你掌握。
          </p>
          <div className="hero-actions">
            <a className="primary-button" href="#workspace-preview">
              进入演示工作台 <ArrowIcon />
            </a>
            <a className="secondary-button" href="#how-it-works">看看如何工作</a>
          </div>
          <div className="trust-row" aria-label="产品原则">
            <span><b aria-hidden="true">✓</b> 完全虚构数据</span>
            <span><b aria-hidden="true">✓</b> 社工审核确认</span>
            <span><b aria-hidden="true">✓</b> 原文依据可追溯</span>
          </div>
        </div>

        <div className="hero-visual" aria-label="结构化个案记录预览">
          <div className="ambient-orb orb-one" />
          <div className="ambient-orb orb-two" />
          <div className="record-card">
            <div className="record-topbar">
              <div>
                <span className="record-label">本次访谈记录</span>
                <h2>个案 C-2026-001</h2>
              </div>
              <span className="draft-pill"><i /> AI 草稿</span>
            </div>
            <div className="record-meta">
              <span>7月23日</span><span>面谈</span><span>45 分钟</span>
            </div>
            <div className="record-section">
              <div className="section-title"><span className="tiny-icon quote-icon">“</span>服务对象主要陈述</div>
              <p>近期工作变动带来经济压力，希望获得就业信息与短期支持。</p>
              <div className="source-note"><b>原文依据</b> “我想先找到一份稳定的工作……”</div>
            </div>
            <div className="record-grid">
              <div className="mini-section">
                <div className="section-title"><span className="tiny-icon">◇</span>优势与资源</div>
                <p>有明确求职意愿<br />姐姐偶尔提供支持</p>
              </div>
              <div className="mini-section amber">
                <div className="section-title"><span className="tiny-icon">?</span>待核实信息</div>
                <p>当前收入情况<br />可用支持的具体程度</p>
              </div>
            </div>
            <div className="review-strip">
              <div className="avatar" aria-hidden="true">社</div>
              <div><b>等待社工审核</b><small>确认前不会成为正式记录</small></div>
              <span aria-hidden="true">›</span>
            </div>
          </div>
          <div className="floating-note note-one"><b>01</b><span>保留原始访谈<br />不覆盖、不遗漏</span></div>
          <div className="floating-note note-two"><b>02</b><span>事实与推测<br />清楚分开</span></div>
        </div>
      </section>

      <section className="principles" id="how-it-works">
        <article>
          <span className="principle-number">01</span>
          <h3>粘贴访谈</h3>
          <p>输入一段完全虚构的访谈文字，原文始终保留以供核对。</p>
        </article>
        <article>
          <span className="principle-number">02</span>
          <h3>智能整理</h3>
          <p>自动区分服务对象陈述、社工观察、优势资源与待核实信息。</p>
        </article>
        <article>
          <span className="principle-number">03</span>
          <h3>社工确认</h3>
          <p>逐项编辑并审核；只有确认后，记录才进入个案时间线。</p>
        </article>
      </section>

      <section className="workspace-callout" id="workspace-preview">
        <div>
          <span className="eyebrow"><i /> 现在开始</span>
          <h2>从一个虚构个案开始体验</h2>
          <p>无需真实资料。下一步，我们将在这里接入访谈录入与记录审核工作台。</p>
        </div>
        <button type="button" disabled aria-describedby="coming-soon">
          工作台建设中 <span aria-hidden="true">→</span>
        </button>
        <span id="coming-soon" className="sr-only">此功能将在下一阶段完成</span>
      </section>

      <footer id="about">
        <div className="brand footer-brand"><span className="brand-mark" aria-hidden="true"><span /><span /></span><span>同行</span></div>
        <p>面向一般个案工作的 AI Co-pilot 教学原型</p>
        <p>请勿输入任何真实个人资料 · AI 输出须由专业社工审核</p>
      </footer>
    </main>
  );
}
