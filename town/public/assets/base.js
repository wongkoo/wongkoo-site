(() => {
  const current = document.body.dataset.page;
  const links = [
    ['home','/town/','宠物小镇'], ['join','/town/join/','深夜开发部'],
    ['age','/town/age/','时间研究所'], ['tailor','/town/tailor/','皇家裁缝铺'], ['court','/town/court/','宠物法庭'],
    ['coats','/town/coats/','花色图鉴'], ['spot','/town/spot/','找猫游戏'], ['food','/town/food/','宠粮比价'],
    ['toxic','/town/toxic/','禁食速查'], ['water','/town/water/','饮水食量']
  ];
  const header = document.querySelector('#site-header');
  const footer = document.querySelector('#site-footer');
  const icon = (d, size = 16, cls = '') => '<svg class="'+cls+'" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
  if (!document.querySelector('link[rel=icon]')) {
    const fav = document.createElement('link');
    fav.rel = 'icon'; fav.href = '/town/assets/favicon.png'; document.head.append(fav);
  }
  header.innerHTML = '<div class="wrap pd-top pd-shared">'+
    '<a class="pd-mark" href="/town/" aria-label="Petter Days 宠物小镇"><img width="41" height="41" src="/town/assets/mark.png" alt="">Petter Days</a>'+
    '<nav class="pd-nav" aria-label="探索网站" id="pd-nav">'+links.map(([id,url,label])=>'<a class="'+( ['coats','spot','food','toxic','water'].includes(id)?'pd-extra':'' )+'" href="'+url+'"'+(current===id?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav>'+
    '<div class="pd-more"><a class="pd-app" href="/town/#app">App 介绍 '+icon('M6 10l6 6 6-6')+'</a>'+
    '<button type="button" class="pd-menu" aria-controls="pd-nav" aria-expanded="false" aria-label="打开菜单">'+icon('M4 6.5h16M4 12h16M4 17.5h16',23,'pd-menu-open')+icon('M5 5L19 19M5 19L19 5',23,'pd-menu-close')+'</button></div></div>';
  const related = current === 'home' ? '' : '<nav aria-label="其他体验" class="pd-related wrap pd-shared"><span>再逛逛</span>'+
    links.filter(([id])=>id!==current&&id!=='home').slice(0,3).map(([,url,label])=>'<a href="'+url+'">'+label+icon('M5 12h14M13 6l6 6-6 6')+'</a>').join('')+'</nav>';
  footer.innerHTML = related+'<div class="wrap pd-bottom"><span>© 2026 Petter Days</span>'+
    '<nav aria-label="网站信息"><a href="/town/food/">宠粮比价</a><a href="/town/toxic/">禁食速查</a><a href="/town/water/">饮水食量</a><a href="https://petterdays.app/guide/our-story/">开发者故事</a><a href="https://petterdays.app/privacy/">隐私政策</a><a href="https://petterdays.app/support/">需要帮忙？</a></nav></div>';
  const app = header.querySelector('.pd-app');
  if (current !== 'home') app.href = '/town/?via=' + current + '#app';
  const menu = header.querySelector('button'), nav = header.querySelector('nav');
  function expand(show) {
    menu.setAttribute('aria-expanded', String(show));
    menu.setAttribute('aria-label', show ? '关闭菜单' : '打开菜单');
    nav.classList.toggle('pd-visible', show);
  }
  menu.addEventListener('click', () => {
    const show = !nav.classList.contains('pd-visible');
    expand(show);
    if (show) nav.querySelector('a').focus({preventScroll:true});
  });
  document.addEventListener('click', e => {if (!menu.contains(e.target)) expand(false)});
  document.addEventListener('focusin', e => {if (!header.contains(e.target)) expand(false)});
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('pd-visible')) {expand(false);menu.focus()}
  });
  function manual(url) {
    const dialog = document.createElement('dialog');
    dialog.className = 'pd-manual';
    dialog.setAttribute('aria-label','复制分享链接');
    dialog.innerHTML = '<h3>长按复制链接</h3><input aria-label="分享链接" readonly><button class="btn">完成</button>';
    const input = dialog.querySelector('input');
    input.value = url;
    dialog.querySelector('button').onclick = () => dialog.close();
    input.addEventListener('click', () => input.select());
    dialog.addEventListener('close', () => dialog.remove(), {once:true});
    document.body.append(dialog);
    dialog.showModal(); input.select();
    return 'manual';
  }
  window.pdShare = async ({title,text,url,file}) => {
    const link = window.pdTown.shareURL(url || location.href, 'share');
    const data = {title, text, url: link.href};
    if (navigator.share) {
      try {
        if (file && navigator.canShare?.({files:[file]})) data.files = [file];
        await navigator.share(data);
        return 'shared';
      } catch (error) {if (error.name === 'AbortError') return 'cancelled'}
    }
    if (navigator.clipboard?.writeText) {
      try {await navigator.clipboard.writeText(link.href);return 'copied'} catch {}
    }
    const field = document.createElement('textarea');
    field.readOnly = true;field.value = link.href;
    field.className = 'pd-copy';
    const prev = document.activeElement;
    (prev?.closest('dialog[open]') || document.body).append(field);
    field.focus({preventScroll:true});field.select();field.setSelectionRange(0,field.value.length);
    let ok = false;
    try {ok = document.execCommand('copy')} catch {}
    field.remove(); prev?.focus({preventScroll:true});
    return ok ? 'copied' : manual(link.href);
  };
})();

// Plain tool invitations do not include either person's age or any measurements.
for (const button of document.querySelectorAll('[data-invite]')) {
  button.addEventListener('click', async () => {
    const result = await window.pdShare({
      title: document.title,
      text: button.dataset.invite,
      url: location.pathname,
    });
    const label = button.textContent;
    if (result === 'copied') {
      button.textContent = '链接已复制';
      setTimeout(() => { button.textContent = label; }, 2000);
    }
  });
}
