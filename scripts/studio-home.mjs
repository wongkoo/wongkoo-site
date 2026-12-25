const paths = {
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  out: 'M5 19 19 5M6 5h13v13',
  menu: 'M3 8h18M3 16h18',
  close: 'M5 5l14 14M5 19 19 5',
  copy: 'M8 9q0-1 1-1h10q1 0 1 1v11q0 1-1 1H9q-1 0-1-1ZM4 15H3V3h12v1',
  search: 'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Zm-2 4.6L21 21',
  card: 'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM10 8h4m-4 4a2 2 0 1 0 4 0 2 2 0 1 0-4 0Zm-2 5q4-4 8 0',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-9-5v5l3 2',
  ruler: 'M2 16 16 2l6 6-14 14Zm5-5 2 2m1-5 3 3m0-6 2 2',
  vote: 'M3 12h18v9H3zm4 0-3-4 9-6 5 7-4 3M8 16h8',
};
const icon = (name, size=18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;

export function studioHome({lang, name, github, store, product, email, icp}) {
  const en = lang === 'en';
  const t = (zh,eng) => en ? eng : zh;
  const root = en ? '/en/' : '/';
  // The same small directory provides the visible links and the local search index.
  const entries = {
    app: [product+'/', 'Petter Days', t('养宠日记，适用于 iPhone 和 iPad','Pet care journal for iPhone and iPad'), '宠物日记 养宠记录 记录 喂食 体重 用药 多宠物 家庭共享 ios pet care journal app iphone ipad'],
    download: [store,'App Store',t('下载 Petter Days','Download Petter Days'),'下载 安装 苹果 download install ios'],
    timer: [root+'tools/srr/', t('呼吸计时器','Breathing timer'),t('测量猫狗的静息呼吸频率','Count your pet’s breaths at rest'),'呼吸 静息 每分钟 计数 测呼吸 srr breathing respiratory rate sleep counter'],
    town: ['/town/',t('宠物小镇','Pet Town'),t('逛逛所有工具和游戏','Pet tools and games in Chinese'),'小镇 小游戏 好玩 好玩的 工具 游戏大全 pet town games tools'],
    join: ['/town/join/',t('深夜开发部','The night shift'),t('帮它找工作，领工牌','Find a job for your pet and get an ID'),'办工牌 上班 打工 工作 职业 宠物招聘 测试 入职 招聘 面试 简历 罐头 job badge pet id petid work'],
    age: ['/town/age/',t('年龄换算','Age calculator'),t('它相当于人类几岁？','How old is your pet in human years?'),'年龄 生日 人类年龄 猫龄 狗龄 同岁 多大 几岁 时间研究所 age birthday years old'],
    tailor: ['/town/tailor/',t('量三围','Pet measurements'),t('量好颈围、胸围和背长','Measure neck, chest and back length'),'三围 量身 尺寸 尺码 衣服 皇家裁缝铺 胸围 颈围 背长 size tailor chest'],
    court: ['/town/court/',t('宠物法庭','Pet court'),t('请朋友投票评理','Ask your friends for a verdict'),'陪审员 陪审团 案件 开庭 评理 投票 审判 朋友 jury verdict vote'],
    coats: ['/town/coats/',t('猫咪花色图鉴','Cat coat guide'),t('对照花纹认一认','Explore coat colors and patterns'),'百科 图鉴 花色 花纹 三花 玳瑁 奶牛 橘猫 猫咪 cat coat patterns'],
    spot: ['/town/spot/',t('哪只猫不一样？','Spot the cat'),t('五关眼力挑战','A five-round matching game'),'找猫 找不同 小游戏 眼力 挑战 游戏 spot cat game matching'],
    food: ['/town/food/',t('猫粮狗粮比价','Food price comparison'),t('按重量算单价','Compare prices by weight'),'比价 单价 粮价 猫粮 狗粮 food price'],
    guide: [product+'/guide/',t('使用指南','Guides'),'Petter Days','支持 帮助 教程 功能 使用说明 guide support help'],
    story: [product+'/guide/our-story/',t('开发故事','Our story'),'Petter Days','故事 乔治 饼干 george biscuit story'],
    nfc: [product+'/guide/nfc/',t('NFC 贴纸','NFC tags'),t('快速记录','Shortcuts for logging care'),'快捷 贴纸 标签 tag sticker nfc'],
    about: ['#about',t('关于我','About'),name,'联系 开发者 关于 邮箱 about email contact developer'],
  };
  const chips = [
    ['join','card',t('办工牌','Make a pet ID')],
    ['age','clock',t('换算年龄','Compare ages')],
    ['tailor','ruler',t('量三围','Measure')],
    ['court','vote',t('当陪审员','Vote')],
  ];
  for (const [key,,shortcut] of chips) entries[key][3] += ' ' + shortcut.replaceAll(' ', '');
  const [app, appName, appNote] = entries.app;
  const [timer, timerName, timerNote] = entries.timer;
  const [join, joinName, joinNote] = entries.join;
  const label = t('搜索作品、工具和小游戏','Search projects, tools and games');
  const nav = `<a href="#work">${t('作品','Projects')}</a>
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
      <section class="welcome" aria-labelledby="question">
        <h1 id="question">${t('今天想试试什么？','What would you like to try?')}</h1>
        <form id="search" role="search" hidden>
          <div class="query">
            ${icon('search',22)}
            <input id="q" type="text" autocomplete="off" enterkeyhint="search" spellcheck="false" maxlength="90" aria-label="${label}" placeholder="${label}" role="combobox" aria-autocomplete="list" aria-controls="results" aria-expanded="false">
            <button id="clear" type="button" hidden aria-label="${t('清空','Clear')}">${icon('close',17)}</button>
            <button class="submit" type="submit" aria-label="${t('搜索','Search')}">${icon('arrow',22)}</button>
          </div>
          <div class="suggestions" hidden>
            <ul id="results" role="listbox" aria-label="${t('搜索结果','Search results')}"></ul>
            <p id="empty" hidden>${t('没有找到。试试「工牌」「呼吸」或「找猫」。','No matches. Try “pet ID”, “breathing” or “cat”.')}</p>
          </div>
          <span id="matches" class="sr" role="status"></span>
        </form>
        <nav class="chips" aria-label="${t('快速开始','Quick links')}">
          ${chips.map(([slug,symbol,title])=>`<a href="${entries[slug][0]}">${icon(symbol,16)}${title}</a>`).join('')}
        </nav>
      </section>
      <section id="work" class="wrap" aria-label="${t('精选作品','Featured projects')}">
        <article class="featured">
          <a href="${app}">
            <div class="cover"><img src="/assets/brand/story-off-duty.webp" data-asset-id="story-off-duty" width="1536" height="1024" fetchpriority="high" alt="${t('乔治和饼干在沙发上陪着主人','George and Biscuit on the sofa')}"></div>
            <h2>${appName}${icon('out',17)}</h2>
            <p>${appNote}</p>
          </a>
          <a class="download" href="${store}">App Store ${icon('out',14)}</a>
        </article>
        <article>
          <a href="${timer}" class="timer">
            <div class="cover breath" aria-hidden="true">
              <svg viewBox="0 0 360 360" fill="none" stroke="#fff" stroke-width="1.3">
                ${Array.from({length:64},(_,i)=>`<ellipse cx="180" cy="146" rx="79" ry="98" transform="rotate(${i*360/64} 180 180)"/>`).join('')}
              </svg>
            </div>
            <h2>${timerName}</h2><p>${timerNote}</p>
          </a>
        </article>
        <article>
          <a href="${join}">
            <div class="cover pass" aria-hidden="true">
              <div class="badge">
                <div class="clasp"></div>
                <div class="portrait"><img src="/town/assets/cat-sitting-v3.svg" data-asset-id="cat-sitting-v3" width="1254" height="1254" alt=""></div>
                <strong>George</strong><span>Petter Days</span>
                <i></i>
              </div>
            </div>
            <h2>${joinName}</h2><p>${joinNote}</p>
          </a>
        </article>
      </section>
      <section class="wrap directory" id="lab">
        <div class="section-top">
          <h2>${entries.town[1]}</h2>
          <a href="/town/">${t('全部玩法','Explore in Chinese')}${icon('arrow',17)}</a>
        </div>
        <div class="tools">
          ${['age','tailor','court','spot','coats'].map(key=>{
            const [url,title,detail]=entries[key];
            return `<a href="${url}"><span>${title}</span><span>${detail}</span>${icon('arrow',21)}</a>`;
          }).join('')}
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
      <template id="directory">
        ${Object.values(entries).map(([url,title,note,keys])=>`<li role="option" data-search="${keys}" aria-selected="false"><a tabindex="-1" href="${url}"><span>${title}</span><small>${note}</small>${icon('arrow')}</a></li>`).join('')}
      </template>
    </main>
    <footer class="wrap foot">
      <span>© 2026 ${name}</span>
      <nav aria-label="${t('更多链接','More links')}">
        ${['guide','nfc','story'].map(k=>`<a href="${entries[k][0]}">${entries[k][1]}</a>`).join('')}
        <a href="${product}/privacy/">${t('隐私政策','Privacy')}</a>
        <a href="${product}/support/">${t('使用帮助','Support')}</a>
        <a href="${github}">GitHub ${icon('out',14)}</a>
        ${icp?`<a href="https://beian.miit.gov.cn/">${icp}</a>`:''}
      </nav>
    </footer>
  </body></html>`;
}
