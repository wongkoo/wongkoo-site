const shapes = {
  arrow:'<path d="M5 19 19 5M6 5h13v13"/>',
  down:'<path d="M12 3v17m-7-7 7 7 7-7"/>',
  left:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  pause:'<path d="M9 5v14M15 5v14" stroke-width="3.2"/>',
  play:'<path d="m7 4 12 8-12 8z" fill="currentColor"/>',
  language:'<circle cx="12" cy="12" r="9.6"/><ellipse cx="12" cy="12" rx="4" ry="9.6"/><path d="M2.5 12h19"/>',
  github:'<path stroke="none" fill="currentColor" d="M12 .8a11.4 11.4 0 0 0-3.6 22.2c.57.1.78-.25.78-.55v-2.1c-3.17.7-3.84-1.36-3.84-1.36-.52-1.32-1.27-1.66-1.27-1.66-1.04-.7.08-.69.08-.69 1.15.08 1.75 1.18 1.75 1.18 1.02 1.74 2.67 1.24 3.32.95.1-.74.4-1.24.72-1.53-2.53-.29-5.2-1.27-5.2-5.64 0-1.25.45-2.27 1.18-3.07-.12-.29-.51-1.45.11-3.02 0 0 .96-.31 3.14 1.17a10.96 10.96 0 0 1 5.72 0c2.17-1.48 3.13-1.17 3.13-1.17.63 1.57.24 2.73.12 3.02a4.42 4.42 0 0 1 1.17 3.07c0 4.38-2.67 5.34-5.21 5.63.41.36.77 1.05.77 2.12v3.11c0 .31.21.66.79.55A11.4 11.4 0 0 0 12 .8Z"/>',
  copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H4a1 1 0 0 0-1 1v11h2"/>',
  menu:'<path d="M3 8h18M3 16h18"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
};
function icon(name,size=18){
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${shapes[name]}</svg>`;
}

export function studioHome({lang,name,github,store,product,email,icp}){
  const en=lang==="en";
  const t=(zh,eng)=>en?eng:zh;
  const root=en?"/en/":"/";
  const tools=[
    ['join',t('深夜开发部','Night shift'),t('给它找份工作','Make a pet ID')],
    ['age',t('时间研究所','Time lab'),t('我们哪年同岁？','Compare ages')],
    ['tailor',t('皇家裁缝铺','Pet tailor'),t('量三围，做报告','Measure your pet')],
    ['court',t('宠物法庭','Pet court'),t('让朋友来评理','Invite the jury')],
  ];
  const logo=`<img src="/assets/brand/zw.svg" alt="${name}" width="54" height="40">`;
  const langControl=`<a href="${en?'/':'/en/'}" class="lang" hreflang="${en?'zh-Hans':'en'}" aria-label="${en?'简体中文':'English'}">${icon('language',17)} ${en?'中文':'EN'}</a>`;
  return `<body>
    <a href="#main" class="skip">${t('跳至正文','Skip to content')}</a>
    <header class="mast">
      <div class="wrap mast-in">
        <a href="${root}" class="logotype">${logo}</a>
        <nav id="primary" aria-label="${t('主导航','Main')}">
          <a href="#work">${t('作品','Work')}</a>
          <a href="#lab">${t('实验室','Lab')}</a>
          <a href="#about">${t('关于我','About')}</a>
        </nav>
        <div class="utility">
          ${langControl}
          <a class="contact" href="mailto:${email}">${t('联系我','Get in touch')}${icon('arrow',15)}</a>
          <button type="button" id="menu" aria-label="${t('导航菜单','Menu')}" aria-expanded="false" aria-controls="primary">${icon('menu',24)}${icon('close',24)}</button>
        </div>
      </div>
    </header>
    <main id="main">
      <section class="hero wrap" aria-label="${t('自我介绍','Introduction')}">
        <div class="hero-copy">
          <p class="kicker"><i></i>INDEPENDENT DEVELOPER</p>
          <h1>${name.split(' ')[0]} <span>${name.split(' ')[1]}<b aria-hidden="true">.</b></span></h1>
          <p class="intro">${t('独立开发者，做 iOS 应用和好玩的网页实验。','I build iOS apps and playful experiments for the web.')}</p>
          <div class="actions">
            <a href="#work" class="button">${t('查看作品','View work')}${icon('down',19)}</a>
            <a class="github" href="${github}" rel="noopener">${icon('github',21)} GitHub ${icon('arrow',15)}</a>
          </div>
        </div>
        <figure class="exhibit" aria-label="${t('可交互的三维作品','Interactive 3D artwork')}">
          <div class="visual">
            <div class="field" aria-hidden="true"></div>
            <svg class="orbit" viewBox="0 0 720 595" aria-hidden="true" fill="none">
              <g transform="rotate(-28 360 297)">
                <ellipse cx="360" cy="297" rx="372" ry="172"/>
                <ellipse cx="360" cy="297" rx="390" ry="180" stroke-dasharray="1 7"/>
                <circle cx="732" cy="297" r="3"/><circle cx="18" cy="365" r="3"/>
              </g>
              <path d="M106 106h12m-6-6v12M612 468h12m-6-6v12M624 94h8m-4-4v8M126 510h8m-4-4v8"/>
            </svg>
            <div class="sculpt">
              <img id="poster" src="/assets/brand/form-0.webp" width="1600" height="1312" alt="${t('蓝紫色光丝绕成的三叶结','A trefoil of blue and violet filaments')}" fetchpriority="high">
              <canvas hidden id="mesh" aria-label="${t('拖动或使用方向键旋转作品','Drag or use arrow keys to rotate')}" tabindex="0"></canvas>
            </div>
          </div>
          <figcaption>
            <div class="figure-name" aria-live="polite"><span id="fig-id">FIG. 01</span><i></i><span id="fig-name">Flux Knot</span></div>
            <div class="controls">
              <button id="prev" aria-label="${t('上一件','Previous artwork')}">${icon('left',19)}</button>
              <button id="motion" hidden aria-label="${t('暂停动画','Pause animation')}">${icon('pause',16)}${icon('play',16)}</button>
              <button id="next" aria-label="${t('下一件','Next artwork')}">${icon('right',19)}</button>
            </div>
          </figcaption>
        </figure>
      </section>
      <section class="wrap section" id="work" aria-labelledby="work-title">
        <div class="section-title">
          <h2 id="work-title">${t('精选作品','Selected work')}</h2><span>${t('SELECTED WORK','01')}</span>
        </div>
        <article class="feature">
          <div class="product-copy">
            <img class="app-icon" width="72" height="72" src="/assets/brand/petterdays-icon.png" alt="" loading="lazy">
            <div><h3>Petter Days</h3><span class="platform">iPhone &amp; iPad</span></div>
            <p>${t('今天谁喂过了？上次驱虫是哪天？给家里每只毛孩子一本日记，吃喝、体重和用药，和家人一起记。','Who fed the cat? When was the last checkup? A shared journal for each pet’s meals, weight and medication.')}</p>
            <div class="actions">
              <a href="${product}/" class="button">${t('产品官网','Visit site')}${icon('arrow',17)}</a>
              <a href="${store}">App Store ${icon('arrow',16)}</a>
            </div>
            <div class="guides">
              <a href="${product}/guide/">${t('功能指南','Guides')}</a>
              <a href="${product}/guide/nfc/">${t('NFC 贴纸','NFC tags')}</a>
              <a href="${product}/guide/our-story/">${t('开发故事','Our story')}</a>
            </div>
          </div>
          <div class="product-art">
            <div class="halo"></div>
            <img src="/town/assets/01-today.webp" alt="${t('Petter Days 今日记录界面','Today screen in Petter Days')}" width="660" height="1434" loading="lazy" class="screen">
            <img src="/town/assets/cat-sitting-v3.svg" alt="" class="cat" width="300" height="300" loading="lazy">
            <img src="/town/assets/dog-sitting.svg" alt="" class="dog" width="300" height="300" loading="lazy">
          </div>
        </article>
      </section>
      <section class="wrap section" id="lab" aria-labelledby="lab-title">
        <div class="section-title"><h2 id="lab-title">${t('实验室','Web lab')}</h2><span>${t('WEB LAB','02')}</span></div>
        <div class="experiments">
          <div class="town">
            <a href="/town/" class="lab-head">
              <span class="tiny">01 / PET TOWN</span>
              <h3>${t('宠物小镇','Pet Town')} ${icon('arrow',24)}</h3>
              <p>${t('给宠物办工牌、算年龄，还能当一回陪审员。','Make a pet ID, compare ages or join the jury. In Chinese.')}</p>
            </a>
            <div class="shops">${tools.map(([slug,label,subtitle])=>`<a href="/town/${slug}/"><strong>${label}</strong><span>${subtitle}</span>${icon('right',17)}</a>`).join('')}</div>
          </div>
          <a class="timer lab-head" href="${root}tools/srr/">
            <span class="tiny">02 / SRR</span>
            <h3>${t('呼吸计时器','Breathing timer')} ${icon('arrow',24)}</h3>
            <p>${t('等它睡着，跟着呼吸轻点屏幕，算出每分钟的呼吸次数。','Tap along with each breath while your pet sleeps to count breaths per minute.')}</p>
            <svg class="wave" viewBox="0 0 500 146" fill="none" aria-hidden="true">
              ${Array.from({length:29},(_,i)=>`<path d="M0 ${65+i} Q50 ${22+i*4} 100 ${80-i} T200 ${49+i*2} C 259 ${182-i*2} 268 ${-103+i*4} 338 ${60+i*2} S440 ${105-i*3} 500 ${65+i}"/>`).join('')}
            </svg>
            <span class="tiny duration">15S &nbsp;/&nbsp; 30S &nbsp;/&nbsp; 60S</span>
          </a>
        </div>
      </section>
      <section id="about" class="wrap section">
        <div class="about">
          <div>
            <p class="kicker"><i></i>${t('关于我','ABOUT ME')}</p>
            <h2>${t('你好，我是','Hello, I’m')} <span>${name}.</span></h2>
            <p>${t('我把养宠时总记不住的小事做成了 Petter Days。你有想聊的点子，或是在用的过程中遇到了问题，都可以写信给我。','I made Petter Days to keep track of the little things I kept forgetting about pet care. Have an idea or a question? Send me a note.')}</p>
          </div>
          <div class="email">
            <a href="mailto:${email}">${email}${icon('arrow',18)}</a>
            <button id="copy" aria-label="${t('复制邮箱','Copy email')}" data-email="${email}">${icon('copy',19)}</button>
            <span id="copied" role="status"></span>
          </div>
        </div>
      </section>
    </main>
    <footer class="wrap foot">
      <a href="#main" class="sign">${logo} <span>© 2026 ${name}</span></a>
      <nav>
        <a href="${github}">GitHub ${icon('arrow',14)}</a>
        <a href="${product}/privacy/">${t('隐私政策','Privacy')}</a>
        <a href="${product}/support/">${t('使用帮助','Support')}</a>${icp?`<a href="https://beian.miit.gov.cn/">${icp}</a>`:''}
      </nav>
    </footer>
  </body></html>`;
}
