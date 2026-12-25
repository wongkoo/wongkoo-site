(() => {
  // A coat may meet several descriptions. The filters select examples, not breeds.
  const cats = [
    ['calico','三花','Calico','黑橘白','斑块 加白','三色拼图','白毛上铺着橘色和黑色的斑块，有的像戴了一顶左右不同色的小帽子。','三花通常能看到成片的白。黑和橘若细碎地混在一起，几乎看不见白，也可以看看玳瑁。','tortie'],
    ['tuxedo','黑白','Black & white','黑白','加白','一身小礼服','黑色加上白色，像在白纸上滴了墨。黑背白胸的款式很像穿了燕尾服。','「奶牛猫」是大家给黑白花猫起的昵称。白色可以只在下巴、胸口和脚尖，也可以占去大半身子。','blue-white'],
    ['ginger','橘虎斑','Red tabby','橘','虎斑','橘色深浅条纹','橘色底上有更深的橘纹，额头和尾巴往往比身体更容易看清。','平常说的「橘猫」还可能带大片白色。看看胸口和肚子，白围巾有没有系上？','orange-white'],
    ['tabby','棕色鱼骨纹','Brown mackerel tabby','棕黑','虎斑','细纹排成一列','棕底配深色纹路。从背脊向身体两侧垂下的细条纹一根挨着一根，像鱼骨。','别只看额头的 M 形。侧身的纹路最能帮你分清鱼骨纹和经典虎斑。','classic'],
    ['point','重点色','Colorpoint','棕','重点色','耳尖和尾巴更深','身体较浅，脸、耳朵、四肢和尾巴的颜色却深一截，像刚把鼻子伸进了可可粉。','图里是深棕色的例子。重点色也有灰、橘等颜色，有时还会叠上条纹。','blue'],
    ['orange-white','橘白','Red tabby & white','橘白','加白 虎斑','橘子加鲜奶','橘色花纹旁边留着成片白毛，有的白从下巴一路延伸到肚皮。','「橘白」是按颜色叫的。想看橘色部分有什么花纹，可以从尾巴和身体两侧找起。','ginger'],
    ['blue','蓝灰','Solid blue','灰','纯色','一身雾蒙蒙','整身是均匀的灰，深浅都可以。在猫的毛色描述里，这种灰色常被称为「蓝」。','如果胸口和爪子上还有边界清楚的白块，就更像蓝白。','blue-white'],
    ['tortie','玳瑁','Tortoiseshell','黑橘','斑块','黑橘交织','深色毛和橘色毛穿插，像在巧克力里搅进焦糖。色块有大有小，分布常常不对称。','玳瑁也可能加白。日常说法里，黑橘分成大块、白色明显的常叫「三花」，两种叫法有时会重叠。','calico'],
    ['white','纯白','Solid white','白','纯色','从耳尖到尾尖','从头到尾是一身白色，看不见明确的彩色斑块。眼睛可以有不同颜色。','暖灯会把白毛照成奶油色。换到自然光下看看，记得也看耳朵和尾巴。','cream'],
    ['silver','银虎斑','Silver tabby','灰黑','虎斑','银底深纹','浅银色打底，叠上对比鲜明的深色花纹，脸颊像画了几笔眼线。','「银」说的是底色。顺着身体侧面看，银虎斑也可以有鱼骨纹、漩涡纹或斑点。','tabby'],
    ['classic','经典虎斑','Classic tabby','棕黑','虎斑','两侧画着漩涡','比起一排排细直条纹，经典虎斑的线条更宽，身体侧面会绕出大大的圆圈和漩涡。','额头的纹路很容易和鱼骨纹混淆。等它伸懒腰，看看肋骨旁有没有靶心一样的花纹。','tabby'],
    ['blue-white','蓝白','Blue & white','灰白','加白','灰色小披风','蓝灰和白毛各自成片。有的是白鼻梁和白胸口，有的只在脚上穿几只小白袜。','白色分布不用左右对称。和黑白猫相比，在自然光下看看深色的部分是灰还是黑。','tuxedo'],
    ['black','纯黑','Solid black','黑','纯色','一颗小煤球','整身是黑色，没有明显的白斑或花纹。顺光看，毛尖可能带一点暖棕色。','黑猫在很亮的阳光下也可能露出淡淡的底纹，换到柔光下再看看。','tuxedo'],
    ['cream','奶油色','Cream','橘','纯色','浅浅的杏色','从脸颊到尾巴都是很浅的暖米色，像橘色牛奶里又加了半杯奶。','图里画的是纯色例子。奶油色也可能有条纹或加白，别忘了再看看四肢。','ginger'],
    ['spotted','斑点虎斑','Spotted tabby','棕黑','虎斑','散落的小斑点','身上的深色图案断成一颗颗斑点，圆的、椭圆的都有，有时还能看出原来条纹的方向。','腿上和尾巴上仍可能有条纹，辨认时以身体两侧为主。','classic']
  ].map(([id,name,en,colors,patterns,caption,look,note,related]) =>
    ({id,name,en,colors,patterns,caption,look,note,related}));
  // The sides, not just facial markings, distinguish these three tabby patterns.
  const swatches = {
    tabby:['#b9997b','#654537','鱼骨纹','<path d="M1 0Q29 42 9 95Q47 49 19 0ZM37 0Q70 61 34 111Q79 78 58 0ZM82 0Q101 33 70 105Q114 66 101 0Z"/>'],
    classic:['#d3a173','#6b4334','漩涡纹','<path d="M20 -6Q-13 50 23 84T111 82M8 -8C179 11 58 106 33 65S75 15 67 46Q64 54 54 49M88 -6L111 10" stroke-width="12" fill="none" stroke-linecap="round"/>'],
    spotted:['#e4ad66','#7b482b','斑点纹','<g transform="rotate(-10 50 50)"><ellipse cx="25" cy="17" rx="8" ry="11"/><circle cx="57" cy="9" r="7"/><ellipse cx="82" cy="22" rx="8" ry="11"/><ellipse cx="16" cy="48" rx="8" ry="11"/><circle cx="44" cy="37" r="9"/><ellipse cx="69" cy="52" rx="8" ry="11"/><ellipse cx="92" cy="54" rx="5" ry="8"/><circle cx="34" cy="72" r="9"/><circle cx="54" cy="94" r="10"/><ellipse cx="79" cy="82" rx="9" ry="11"/></g>']
  };
  function swatch(id) {
    if(!Object.hasOwn(swatches,id)) return '';
    const [base,mark,label,art] = swatches[id];
    return `<span class="swatch"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M0 0H100V100H0Z" fill="${base}"/><g fill="${mark}" stroke="${mark}">${art}</g></svg>侧身 · ${label}</span>`;
  }
  const find = id => cats.find(cat=>cat.id===id);
  const $ = s=>document.querySelector(s);
  const grid = $('#cards'), modal = $('#profile');
  const selected = {colors:'', patterns:''};
  const groups = [['colors','颜色',['黑','白','灰','橘','棕']],['patterns','花纹',['纯色','加白','虎斑','斑块','重点色']]];
  const arrow = '<svg width="16" height="16" aria-hidden="true" viewBox="0 0 16 16"><path d="M3 8H13M9 4L13 8L9 12" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></svg>';
  let matches = cats;
  $('#filters').innerHTML = groups.map(([key,title,values]) =>
    `<div class="filter-row" role="group" aria-label="${title}"><strong>${title}</strong>
      ${['',...values].map(val=>`<button type="button" data-filter="${key}" data-value="${val}" aria-pressed="${!val}">${val||'全部'}</button>`).join('')}
    </div>`).join('');
  function render() {
    matches = cats.filter(cat=>groups.every(([key])=>cat[key].includes(selected[key])));
    document.querySelectorAll('[data-filter]').forEach(b=>{
      const {filter,value} = b.dataset;
      b.setAttribute('aria-pressed',selected[filter]===value);
    });
    const filtered = selected.colors||selected.patterns;
    $('#reset').hidden = !filtered;
    $('#results').textContent = filtered ? `找到 ${matches.length} 款花色` : `全部 ${cats.length} 款花色`;
    grid.innerHTML = matches.map(c=>`<a class="coat" href="#${c.id}" aria-label="查看${c.name}花色" aria-haspopup="dialog">
      <div class="coat-portrait ${c.id}">${window.coatCat(c.id)}</div>
      <div class="coat-copy"><h2>${c.name}${arrow}</h2><span>${c.caption}</span></div>
    </a>`).join('')||'<div class="coat-empty">这次没找到合适的插画。试试只选一种特征，或清空筛选再看看。</div>';
  }
  $('#filters').addEventListener('click',e=>{
    const b = e.target.closest('[data-filter]');
    if(!b) return;
    const {filter,value} = b.dataset;
    selected[filter] = selected[filter]===value?'':value;
    render();
  });
  $('#reset').onclick = () => {
    selected.colors = selected.patterns = '';
    render();
    $('#filters button').focus({preventScroll:true});
  };
  function openCat(id) {
    if(!find(id)) return;
    if(modal.open) history.replaceState(history.state,'','#'+id);
    else history.pushState({fromAtlas:true},'','#'+id);
    readLocation();
  }
  function readLocation() {
    const cat = find(location.hash.slice(1));
    if(!cat) {
      modal.close();
      document.title = '猫咪花色图鉴 · Petter Days';
      return;
    }
    document.title = cat.name+' · 猫咪花色图鉴 · Petter Days';
    $('.share-feedback').textContent = '';
    const other = find(cat.related);
    $('#profile-content').innerHTML = `<div class="profile-picture ${cat.id}">${window.coatCat(cat.id)}${swatch(cat.id)}</div>
      <div class="profile-info"><h2 id="cat-title">${cat.name}</h2><span lang="en">${cat.en}</span>
      <p>${cat.look}</p><p>${cat.note}</p>
      <a class="related" href="#${other.id}">对照看看 · ${other.name}${arrow}</a></div>`;
    if(!modal.open) modal.showModal();
    modal.scrollTop = 0;
    if(document.activeElement===document.body) $('#close-cat').focus({preventScroll:true});
  }
  function close() {
    if(history.state?.fromAtlas) history.back();
    else {
      history.replaceState(null,'',location.pathname+location.search);
      readLocation();
    }
  }
  function randomCat() {
    const current = location.hash.slice(1);
    const options = (matches.length>1||(!current && matches.length) ? matches : cats).filter(cat=>cat.id!==current);
    openCat(options[Math.floor(Math.random()*options.length)].id);
  }
  function pick(e) {
    const a = e.target.closest('a[href^="#"]');
    if(!a || e.metaKey||e.ctrlKey||e.altKey||e.shiftKey) return;
    e.preventDefault();
    openCat(a.hash.slice(1));
  }
  grid.onclick=pick;
  $('#profile-content').onclick=pick;
  $('#close-cat').onclick=close;
  modal.oncancel=e=>{e.preventDefault();close()};
  modal.onclick=e=>{
    const box = modal.getBoundingClientRect();
    if(e.target===modal&&(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)) close();
  };
  $('#surprise').onclick=$('#another').onclick=randomCat;
  $('#print-coat').onclick = () => {
    const c = find(location.hash.slice(1));
    const lines = c.look.match(/.{1,17}(?:[，。！]|$)|.{1,17}/gu);
    return window.pdPrint($('#print-coat'),{
      label:'猫咪花色图鉴',art:window.coatCat(c.id),tag:c.en,title:c.name+' · '+c.caption,
      lines:c.look.length<=34 ? lines : [c.look.split('。')[0]+'。',''],action:'扫码认一认你家小猫',url:'/town/coats/#'+c.id,tint:'#ffe1cb'
    });
  };
  $('#share-coat').onclick = async()=>{
    const cat=find(location.hash.slice(1));
    if(!cat) return;
    const state=await window.pdShare({title:document.title,text:`这只${cat.name}像你家的猫吗？来 Petter Days 找找看。`,url:location.href});
    if(location.hash==='#'+cat.id) $('.share-feedback').textContent=state==='copied'?'图鉴链接已复制，发给朋友看看吧。':'';
  };
  window.addEventListener('hashchange',readLocation);
  render();
  readLocation();
})();
