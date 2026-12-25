const paths = {
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  out: 'M5 19 19 5M6 5h13v13',
  menu: 'M3 8h18M3 16h18',
  close: 'M5 5l14 14M5 19 19 5',
  copy: 'M8 9q0-1 1-1h10q1 0 1 1v11q0 1-1 1H9q-1 0-1-1ZM4 15H3V3h12v1',
};
const icon = (name, size=18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;

export function studioHome({lang, name, github, store, product, email, icp}) {
  const en = lang === 'en';
  const t = (zh,eng) => en ? eng : zh;
  const root = en ? '/en/' : '/';
  const tools = [
    ['age', t('年龄换算','Age calculator'), t('它相当于人类几岁？','How old is your pet in human years?')],
    ['tailor', t('量三围','Pet measurements'), t('记下颈围、胸围和背长','Measure neck, chest and back length')],
    ['coats', t('猫咪花色图鉴','Cat coat guide'), t('对照花纹认一认','Explore coat colors and patterns')],
    ['spot', t('哪只猫不一样？','Spot the cat'), t('五关眼力挑战','A five-round matching game')],
    ['food', t('宠粮比价器','Food price comparison'), t('算算一袋粮能吃几天','See how long a bag will last')],
  ];
  const nav = `<a href="${product}/">Petter Days</a>
          <a href="#lab">${t('工具与游戏','Tools &amp; games')}</a>
          <a href="/town/">${t('宠物小镇','Pet Town')}</a>
          <a href="#about">${t('关于我','About')}</a>`;
  return `<body>
    <a class="skip" href="#main">${t('跳至正文','Skip to content')}</a>
    <header class="mast">
      <a class="signature" href="${root}">${name}</a>
      <nav id="primary" aria-label="${t('主导航','Main')}">${nav}</nav>
      <a href="${en?'/':'/en/'}" lang="${en?'zh-Hans':'en'}" hreflang="${en?'zh-Hans':'en'}" class="lang">${t('EN','中文')}</a>
      <a class="contact" href="mailto:${email}">${t('联系我','Contact')}${icon('out',14)}</a>
      <button type="button" id="menu" aria-label="${t('导航菜单','Menu')}" aria-expanded="false" aria-controls="primary">${icon('menu',23)}${icon('close',23)}</button>
    </header>
    <main id="main">
      <section id="work" class="wrap featured" aria-labelledby="product">
        <div class="intro">
          <h1 id="product">Petter Days</h1>
          <p>${t('给每只宠物一本日记。<br>和家人一起记录喂食、体重和用药。','A shared journal for each pet. Keep track of meals, weight and medication together.')}</p>
          <div class="actions">
            <a class="download" href="${store}">${t('App Store 下载','App Store')}${icon('out',16)}</a>
            <a class="details" href="${product}/">${t('了解 App','Explore the app')}${icon('arrow',18)}</a>
          </div>
        </div>
        <a class="cover illustration" href="${product}/" tabindex="-1" aria-label="Petter Days">
          <img src="/assets/brand/story-off-duty.webp" data-asset-id="story-off-duty" width="1536" height="1024" fetchpriority="high" alt="${t('乔治和饼干在沙发上陪着主人','George and Biscuit on the sofa')}">
        </a>
      </section>
      <section class="wrap directory" id="lab" aria-labelledby="tools-title">
        <div class="section-top">
          <h2 id="tools-title">${t('工具与游戏','Tools &amp; games')}</h2>
          <a href="/town/" hreflang="zh-Hans">${t('逛逛宠物小镇','Pet Town')}${icon('arrow',17)}</a>
        </div>
        <div class="projects">
          <a href="/town/join/">
            <div class="cover pass" aria-hidden="true">
              <div class="badge">
                <div class="clasp"></div>
                <div class="portrait"><img src="/town/assets/cat-sitting-v3.svg" data-asset-id="cat-sitting-v3" width="1254" height="1254" alt=""></div>
                <strong>George</strong><span>Petter Days</span>
                <i></i>
              </div>
            </div>
            <div><h3>${t('深夜开发部','The night shift')}</h3>
            <p>${t('给它找份工作，领张工牌。','Find a job for your pet and make an ID badge.')}</p></div>
          </a>
          <a href="${root}tools/srr/" class="timer">
            <div class="cover breath" aria-hidden="true">
              <svg viewBox="0 0 360 360" fill="none" stroke="#fff" stroke-width="1.3">
                ${Array.from({length:64},(_,i)=>`<ellipse cx="180" cy="146" rx="79" ry="98" transform="rotate(${i*360/64} 180 180)"/>`).join('')}
              </svg>
            </div>
            <div><h3>${t('呼吸计时器','Breathing timer')}</h3>
            <p>${t('数一数它熟睡时的呼吸。','Count breaths while your pet sleeps.')}</p></div>
          </a>
          <a href="/town/court/">
            <div class="cover illustration">
              <img src="/town/assets/story-snack-mystery.webp" data-asset-id="story-snack-mystery" width="1536" height="1024" loading="lazy" alt="">
            </div>
            <div><h3>${t('宠物法庭','Pet court')}</h3>
            <p>${t('谁偷吃了零食？请朋友评理。','The treats are missing. Invite friends to join the jury.')}</p></div>
          </a>
        </div>
        <div class="tools">
          ${tools.map(([slug,title,detail])=>
            `<a href="/town/${slug}/"><span>${title}</span><span>${detail}</span>${icon('arrow',21)}</a>`
          ).join('')}
        </div>
      </section>
      <section class="wrap about" id="about">
        <h2>${t('关于我','About me')}</h2>
        <div>
          <p>${t('我是 '+name+'，Petter Days 的独立开发者。养宠时有什么想用却找不到的小工具？欢迎写信告诉我。','I’m '+name+', the developer behind Petter Days. Is there a tool you wish you had for taking care of your pet? I’d love to hear about it.')}</p>
          <div class="email">
            <a href="mailto:${email}">${email}</a>
            <button type="button" id="copy" hidden aria-label="${t('复制邮箱','Copy email')}">${icon('copy',17)}</button>
            <span id="copied" role="status"></span>
          </div>
        </div>
      </section>
    </main>
    <footer class="wrap foot">
      <span>© 2026 ${name}</span>
      <nav aria-label="${t('更多链接','More links')}">
        <a href="${product}/guide/">${t('使用指南','Guides')}</a>
        <a href="${product}/guide/nfc/">${t('NFC 贴纸','NFC tags')}</a>
        <a href="${product}/guide/our-story/">${t('开发故事','Our story')}</a>
        <a href="${product}/privacy/">${t('隐私政策','Privacy')}</a>
        <a href="${product}/support/">${t('使用帮助','Support')}</a>
        <a href="${github}">GitHub ${icon('out',14)}</a>
        ${icp?`<a href="https://beian.miit.gov.cn/">${icp}</a>`:''}
      </nav>
    </footer>
  </body></html>`;
}
