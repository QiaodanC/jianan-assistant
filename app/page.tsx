const Icon = ({ children }: { children: React.ReactNode }) => (
  <span className="icon" aria-hidden="true">{children}</span>
);

export default function Home() {
  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="同行工作台首页">
          <span className="brand-seal" aria-hidden="true">同</span>
          <span className="brand-copy"><b>同行</b><small>社工智能协作者</small></span>
        </a>
        <div className="topbar-right">
          <span className="prototype">教学原型 · 虚构数据</span>
          <button className="round-button" type="button" aria-label="通知"><span aria-hidden="true">◌</span><i>3</i></button>
          <button className="profile-button" type="button" aria-label="进入个人中心"><span>陈</span><b>陈社工</b><i aria-hidden="true">⌄</i></button>
        </div>
      </header>

      <div className="workspace" id="home">
        <section className="welcome-row">
          <div><p>上午好，陈社工</p><h1>今天也辛苦了，慢慢来。</h1></div>
          <div className="date-block"><span>2026年7月23日</span><b>星期四</b></div>
        </section>

        <section className="risk-alert" aria-labelledby="risk-title">
          <div className="risk-symbol" aria-hidden="true">!</div>
          <div className="risk-summary">
            <span className="risk-kicker">高风险个案提醒</span>
            <h2 id="risk-title"><b>3</b> 个个案需要优先关注</h2>
            <p>请及时查看风险变化，并依据机构流程作出专业判断。</p>
          </div>
          <div className="urgent-case">
            <div className="urgent-head"><span>最紧急</span><time>更新于 09:32</time></div>
            <div className="urgent-body">
              <span className="case-avatar">林</span>
              <div><h3>林小安 <small>个案 C-2026-018</small></h3><p>连续两次未能取得联系，近期曾表达强烈无助感</p></div>
              <a href="#cases" aria-label="查看林小安的个案详情">查看详情 <span aria-hidden="true">›</span></a>
            </div>
          </div>
          <a className="all-risks" href="#cases">查看全部高风险个案 <span aria-hidden="true">→</span></a>
        </section>

        <section className="primary-grid" aria-label="核心服务">
          <a className="service-card case-center" href="#cases">
            <div className="service-top">
              <Icon>册</Icon><span className="service-tag">12 个进行中</span>
            </div>
            <div><p>CASE CENTER</p><h2>个案中心</h2><span>建立、整理与持续追踪每一份个案记录</span></div>
            <div className="service-footer"><span>进入个案中心</span><b aria-hidden="true">→</b></div>
          </a>
          <a className="service-card supervision" href="#supervision">
            <div className="service-top">
              <Icon>问</Icon><span className="service-tag">AI 即时支持</span>
            </div>
            <div><p>SUPERVISION</p><h2>督导服务</h2><span>依据专业资料，获得带来源引用的实务建议</span></div>
            <div className="supervision-prompt"><span aria-hidden="true">“</span>如果服务对象拒绝继续谈话，我可以如何回应？<b aria-hidden="true">↗</b></div>
          </a>
        </section>

        <section className="content-section" id="cases">
          <div className="section-heading"><div><span>我的个案</span><h2>近期需要跟进</h2></div><a href="#all-cases">查看全部 <span aria-hidden="true">→</span></a></div>
          <div className="case-list" id="all-cases">
            <article className="case-row">
              <span className="case-avatar green">周</span>
              <div className="case-name"><h3>周明宇</h3><p>C-2026-021 · 家庭服务</p></div>
              <div className="case-note"><span>下次行动</span><p>确认就业转介进度</p></div>
              <time><span>计划日期</span><b>今天 14:30</b></time>
              <span className="status-chip today">今日</span><button aria-label="查看周明宇个案">›</button>
            </article>
            <article className="case-row">
              <span className="case-avatar sand">许</span>
              <div className="case-name"><h3>许雯</h3><p>C-2026-015 · 长者服务</p></div>
              <div className="case-note"><span>下次行动</span><p>电话跟进居家照护情况</p></div>
              <time><span>计划日期</span><b>明天 10:00</b></time>
              <span className="status-chip">待跟进</span><button aria-label="查看许雯个案">›</button>
            </article>
            <article className="case-row">
              <span className="case-avatar lavender">赵</span>
              <div className="case-name"><h3>赵雨晴</h3><p>C-2026-009 · 青少年服务</p></div>
              <div className="case-note"><span>下次行动</span><p>整理第二次访谈记录</p></div>
              <time><span>计划日期</span><b>7月25日</b></time>
              <span className="status-chip draft">有草稿</span><button aria-label="查看赵雨晴个案">›</button>
            </article>
          </div>
        </section>

        <section className="bottom-grid">
          <div className="my-work">
            <div className="section-heading"><div><span>我的</span><h2>今日工作</h2></div><button type="button">＋ 新建任务</button></div>
            <div className="task-progress"><div><b>4</b><span>项待办</span></div><div className="progress-track"><i /><span>已完成 3 / 7</span></div></div>
            <ul>
              <li><input type="checkbox" aria-label="完成审核个案记录" /><span><b>审核个案 C-2026-009 访谈记录</b><small>今天 11:30 前</small></span><em>记录</em></li>
              <li><input type="checkbox" aria-label="完成团队例会" /><span><b>参加团队个案讨论会</b><small>今天 15:30</small></span><em>会议</em></li>
            </ul>
          </div>
          <aside className="supervision-note" id="supervision">
            <span className="leaf-mark" aria-hidden="true">叶</span>
            <p>督导札记</p>
            <blockquote>“我们不需要一次解决所有问题，先陪伴服务对象找到下一小步。”</blockquote>
            <span>—— 今日实务提醒</span>
            <a href="#supervision">开启一次督导对话 <b aria-hidden="true">→</b></a>
          </aside>
        </section>
      </div>

      <nav className="bottom-nav" aria-label="主要导航">
        <a className="active" href="#home"><Icon>屋</Icon><span>工作台</span></a>
        <a href="#cases"><Icon>册</Icon><span>个案</span><i>3</i></a>
        <a href="#supervision"><Icon>问</Icon><span>督导</span></a>
        <a href="#my"><Icon>人</Icon><span>我的</span></a>
      </nav>
      <div id="my" className="sr-only">我的个人中心入口</div>
    </main>
  );
}
