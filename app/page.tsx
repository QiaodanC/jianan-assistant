const modules = [
  { id: "cases", icon: "案", title: "个案中心", meta: "12 个进行中", tone: "green" },
  { id: "new-record", icon: "录", title: "新建访谈记录", meta: "录入或粘贴访谈", tone: "cream" },
  { id: "review", icon: "审", title: "记录审核", meta: "3 份 AI 草稿", tone: "cream", badge: "3" },
  { id: "supervision", icon: "督", title: "督导服务", meta: "专业问答与资料引用", tone: "sage" },
];

export default function Home() {
  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="同行工作台首页">
          <span className="brand-seal" aria-hidden="true">同</span>
          <span><b>同行</b><small>社工智能协作者</small></span>
        </a>
        <div className="header-actions">
          <span className="prototype">教学原型 · 虚构数据</span>
          <a className="profile" href="#profile"><span>陈</span><b>陈社工</b></a>
        </div>
      </header>

      <div className="workspace" id="home">
        <section className="risk-alert" aria-labelledby="risk-title">
          <div className="risk-count"><strong>3</strong><span>高风险个案</span></div>
          <div className="risk-main">
            <span>最紧急个案</span>
            <h1 id="risk-title">林小安 <small>C-2026-018</small></h1>
            <p>连续两次未能取得联系 · 更新于 09:32</p>
          </div>
          <a href="#risk-list">进入高风险个案 <span aria-hidden="true">→</span></a>
        </section>

        <section className="module-section" aria-labelledby="module-title">
          <div className="section-title"><h2 id="module-title">工作模块</h2><span>选择要进入的功能</span></div>
          <div className="module-grid">
            {modules.map((item) => (
              <a key={item.id} id={item.id} className={`module-card ${item.tone}`} href={`#${item.id}-panel`}>
                <span className="module-icon" aria-hidden="true">{item.icon}</span>
                <div><h3>{item.title}</h3><p>{item.meta}</p></div>
                {item.badge && <i>{item.badge}</i>}
                <b aria-hidden="true">→</b>
              </a>
            ))}
          </div>
        </section>

        <section className="my-section" id="profile" aria-labelledby="my-title">
          <div className="section-title"><h2 id="my-title">我的</h2><span>个人工作入口</span></div>
          <div className="my-grid">
            <a href="#tasks"><span aria-hidden="true">任</span><div><h3>我的任务</h3><p>4 项待办</p></div><b aria-hidden="true">→</b></a>
            <a href="#calendar"><span aria-hidden="true">日</span><div><h3>工作日程</h3><p>今天 3 项安排</p></div><b aria-hidden="true">→</b></a>
            <a href="#settings"><span aria-hidden="true">我</span><div><h3>个人中心</h3><p>资料与设置</p></div><b aria-hidden="true">→</b></a>
          </div>
        </section>

        <div className="hidden-targets" aria-hidden="true">
          <span id="risk-list" /><span id="cases-panel" /><span id="new-record-panel" />
          <span id="review-panel" /><span id="supervision-panel" /><span id="tasks" />
          <span id="calendar" /><span id="settings" />
        </div>
      </div>

      <nav className="bottom-nav" aria-label="主要导航">
        <a className="active" href="#home"><span aria-hidden="true">首</span><b>首页</b></a>
        <a href="#cases"><span aria-hidden="true">案</span><b>个案</b></a>
        <a href="#supervision"><span aria-hidden="true">督</span><b>督导</b></a>
        <a href="#profile"><span aria-hidden="true">我</span><b>我的</b></a>
      </nav>
    </main>
  );
}
