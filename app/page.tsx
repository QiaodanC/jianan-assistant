const capabilities = [
  {
    number: "01",
    title: "批量整理访谈文档",
    description: "一次选择最多10份 Word、TXT 或 Markdown，逐份生成可审核的结构化草稿。",
    href: "/organize",
    action: "开始整理",
  },
  {
    number: "02",
    title: "个案记录与持续跟进",
    description: "按社区、楼栋、单元、室号和个案化名保存，并支持Word下载、结案与恢复。",
    href: "/cases",
    action: "进入个案中心",
  },
  {
    number: "03",
    title: "有来源的AI督导建议",
    description: "先检索本地专业资料，再生成仅供参考的思考方向；正式判断仍由社工作出。",
    href: "/supervision",
    action: "体验督导服务",
  },
];

const testSteps = [
  "使用昵称创建本机体验账号，不填写真实姓名或机构信息。",
  "上传项目提供的示例文档，体验批量整理与逐份审核。",
  "下载一份Word草稿，或将草稿保存到自己建立的虚构个案目录。",
  "向AI督导提出一个虚构情境问题，检查建议、来源和人工复核边界。",
  "完成测试反馈表，下载反馈文本后交给测试组织者。",
];

export default function Home() {
  return (
    <main className="entry-page">
      <div className="ambient ambient-left" aria-hidden="true" />
      <div className="ambient ambient-right" aria-hidden="true" />

      <header className="site-header public-test-header">
        <a className="brand" href="#home" aria-label="记案助手首页">
          <span className="brand-mark" aria-hidden="true">记</span>
          <span className="brand-name">记案助手</span>
          <span className="brand-label">AI Co-pilot for Social Workers</span>
        </a>
        <nav className="public-test-nav" aria-label="首页导航">
          <a href="#capabilities">功能</a>
          <a href="#test-guide">测试指南</a>
          <a href="#safety">使用边界</a>
          <a href="/feedback">提交反馈</a>
        </nav>
      </header>

      <div className="homepage-content">
        <section className="hero public-test-hero" id="home" aria-labelledby="value-statement">
          <div className="beta-badge"><span aria-hidden="true" />公开用户测试版 · BETA</div>
          <p className="eyebrow">社工智能协作者</p>

          <h1 id="value-statement">
            从访谈记录到持续跟进，
            <span>让个案工作更清晰、更从容。</span>
          </h1>

          <p className="character">
            邀请社会工作者、督导和社工学生体验。请只使用项目示例、完全虚构或充分脱敏的测试资料。
          </p>

          <div className="hero-actions">
            <a className="primary-action" href="/organize">
              <span>开始一次完整测试</span>
              <span className="action-arrow" aria-hidden="true">→</span>
            </a>
            <a className="secondary-action" href="#test-guide">先看3分钟测试指南</a>
          </div>

          <div className="test-status-strip" aria-label="测试版说明">
            <span><i aria-hidden="true" />无需安装</span>
            <span><i aria-hidden="true" />电脑端体验更完整</span>
            <span><i aria-hidden="true" />AI结果必须人工复核</span>
          </div>
        </section>

        <section className="home-section capability-section" id="capabilities" aria-labelledby="capability-title">
          <div className="home-section-heading">
            <p>当前可测试</p>
            <h2 id="capability-title">一条完整、可审核的个案工作体验链路</h2>
            <span>每项功能都保留来源、草稿状态和人工确认边界。</span>
          </div>
          <div className="capability-grid">
            {capabilities.map((capability) => (
              <article className="capability-card" key={capability.number}>
                <span className="capability-number">{capability.number}</span>
                <h3>{capability.title}</h3>
                <p>{capability.description}</p>
                <a href={capability.href}>{capability.action}<span aria-hidden="true">→</span></a>
              </article>
            ))}
          </div>
        </section>

        <section className="home-section test-guide-section" id="test-guide" aria-labelledby="test-guide-title">
          <div className="test-guide-copy">
            <p>建议用时 · 10—15分钟</p>
            <h2 id="test-guide-title">按照这5步，完成一次真实的产品体验</h2>
            <span>这里的“真实用户测试”指真实用户体验产品流程，不代表可以输入真实个案资料。</span>
            <a href="/organize">开始测试 <b aria-hidden="true">→</b></a>
          </div>
          <ol className="test-step-list">
            {testSteps.map((step, index) => (
              <li key={step}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="home-section safety-section" id="safety" aria-labelledby="safety-title">
          <div className="safety-heading">
            <p>测试前请先阅读</p>
            <h2 id="safety-title">清楚知道数据去了哪里，也知道AI不能替你做什么</h2>
          </div>
          <div className="safety-grid">
            <article>
              <span aria-hidden="true">本</span>
              <h3>账号与记录保存在本机</h3>
              <p>体验账号、个案目录和保存记录只保存在当前浏览器，不会自动跨设备同步。</p>
            </article>
            <article>
              <span aria-hidden="true">AI</span>
              <h3>AI处理会经过服务器</h3>
              <p>整理或督导时，测试文本会发送到服务端并调用DeepSeek；请勿输入可识别个人身份的内容。</p>
            </article>
            <article>
              <span aria-hidden="true">人</span>
              <h3>专业判断始终由人作出</h3>
              <p>风险提示、量表建议和督导回答仅供参考，不能替代正式督导、诊断或机构危机流程。</p>
            </article>
          </div>
          <div className="safety-callout">
            <strong>本测试版暂不适合：</strong>
            <span>真实姓名、地址、联系方式、病历、可识别访谈原文，以及任何需要机构级权限和审计的正式个案工作。</span>
          </div>
        </section>

        <section className="home-section feedback-invitation" aria-labelledby="feedback-title">
          <div>
            <p>帮助我们继续改进</p>
            <h2 id="feedback-title">你的真实体验，比“看起来不错”更重要</h2>
            <span>记录完成了什么、卡在哪里、最希望下一版解决什么。反馈表不会上传个案内容。</span>
          </div>
          <a href="/feedback">填写测试反馈 <span aria-hidden="true">→</span></a>
        </section>
      </div>

      <footer className="site-footer public-test-footer">
        <span>公开用户测试版</span>
        <i aria-hidden="true" />
        <span>仅使用虚构或充分脱敏资料</span>
        <i aria-hidden="true" />
        <a href="/feedback">测试反馈</a>
      </footer>
    </main>
  );
}
