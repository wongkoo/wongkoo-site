(() => {
  const $ = id => document.getElementById(id);
  const cat = window.coatCat;
  const names = {calico:'三花', tuxedo:'黑白', ginger:'橘虎斑', 'orange-white':'橘白',
    white:'纯白',black:'纯黑',blue:'蓝灰','blue-white':'蓝白',cream:'奶油色',
    silver:'银虎斑', tabby:'棕色鱼骨纹',classic:'经典虎斑',spotted:'斑点虎斑',point:'重点色',tortie:'玳瑁'};
  const rounds = [
    [3, ['ginger','tuxedo'], ['white','point'], ['blue','calico']],
    [3, ['ginger','orange-white'], ['tortie','calico'], ['silver','tabby']],
    [4, ['black','tuxedo'], ['blue','blue-white'], ['cream','ginger']],
    [5, ['silver','blue'], ['tabby','classic'], ['white','cream']],
    [6, ['spotted','classic'], ['classic','tabby'], ['spotted','tabby']]
  ];
  const grid = $('grid');
  let seed, opponent, level, misses, score, lastCat, layout, elapsed, since, interval, next, locked;
  document.querySelector('.lineup').innerHTML = ['ginger','point','ginger'].map(id => '<span>'+cat(id)+'</span>').join('');
  function show(id) {
    for (const stage of ['splash','play','finish']) $(stage).hidden = stage!==id;
    if ($(id).getBoundingClientRect().top<0 || $(id).getBoundingClientRect().bottom>innerHeight) {
      $(id).scrollIntoView({block:'start'});
    }
  }
  function welcome() {
    clearInterval(interval); clearTimeout(next); locked=true;
    const match = location.hash.match(/^#v1-(\d{1,10})-(\d{1,8})$/);
    opponent = match ? Number(match[2]) : 0;
    seed = match ? Number(match[1]) : Math.floor(Math.random()*4294967296);
    $('rival').hidden = !opponent;
    $('rival').textContent = opponent ? '朋友用了 '+seconds(opponent)+'，来挑战同一组！' : '';
    show('splash');
  }
  function makeLayout(seed) {
    // Use the same positions and coat patterns on a shared challenge.
    function pick(size) {
      seed = (Math.imul(1664525,seed)+1013904223)>>>0;
      return Math.floor(seed / 4294967296 * size);
    }
    return rounds.map(([side,...pairs])=>{
      const pair=pairs[pick(pairs.length)], direction=pick(2);
      return {side,id:pair[direction],other:pair[1-direction],at:pick(side*side)};
    });
  }
  const seconds = tenths => (tenths/10).toFixed(1)+' 秒';
  const now = () => performance.now();
  const total = () => elapsed + (locked?0:now()-since) + 2000*misses;
  function tick() {$('clock').textContent=seconds(Math.floor(total()/100))}
  function start() {
    clearTimeout(next); clearInterval(interval);
    layout=makeLayout(seed); level=0; elapsed=0; misses=0;
    $('message').textContent='';
    draw(); show('play'); interval=setInterval(tick,100);
  }
  function draw() {
    const {side,id,other,at}=layout[level];
    $('round').textContent='第 '+(level+1)+' 关 / 5';
    [...document.querySelectorAll('.progress i')].forEach((item,i)=>item.classList.toggle('done',i<=level));
    grid.style.setProperty('--side',side);
    grid.replaceChildren();
    for(let i=0;i<side*side;i++){
      const tile=document.createElement('button');
      const type=i===at ? other : id;
      tile.setAttribute('aria-label','第'+(Math.floor(i/side)+1)+'行第'+(i%side+1)+'列，'+names[type]);
      tile.innerHTML=cat(type);
      grid.append(tile);
    }
    $('remark').textContent='找出花色不同的那一只';
    $('round').focus({preventScroll:true});
    locked=false; since=now(); tick();
  }
  grid.addEventListener('click',e=>{
    const tile=e.target.closest('button');
    if (!tile || locked || tile.classList.contains('miss')) return;
    const {at,other}=layout[level];
    if (grid.children[at]!==tile) {
      tile.classList.add('miss');
      misses++; tick();
      $('remark').textContent='这只和大家一样，再试试！ +2 秒';
      return;
    }
    elapsed+=now()-since; locked=true; tick();
    tile.classList.add('match-cat');
    lastCat=other;
    $('remark').textContent='找到啦！是'+names[other]+'。';
    level++;
    next=setTimeout(level===layout.length ? finish : draw,460);
  });
  function finish() {
    clearInterval(interval);
    score=Math.max(1,Math.round(total()/100));
    $('title').textContent=opponent ? score<opponent?'你比朋友更快！':score===opponent?'你俩打平了！':'五关全过！' : misses?'全都被你找到啦！':'一眼一个，全对！';
    document.querySelector('.winner').innerHTML=cat(lastCat);
    document.querySelector('.time').textContent=seconds(score);
    $('record').textContent=(misses?'点错 '+misses+' 次，已加 '+(misses*2)+' 秒':'一次都没点错')+(opponent?' · 朋友 '+seconds(opponent):'');
    $('found').textContent='去图鉴看看最后这只'+names[lastCat]+' →';
    $('found').href='/town/coats/#'+lastCat;
    show('finish');
    $('title').focus({preventScroll:true});
  }
  $('print-score').onclick = () => window.pdPrint($('print-score'), {
    label:'找猫成绩单',art:cat(lastCat),tag:'五关全过   /   找出不一样的小猫',
    title:seconds(score),tint:'#e8e2fb',lines:[misses?'点错 '+misses+' 次，罚时已计入':'五关零失误，眼力绝了！','最后藏起来的是'+names[lastCat]+'。'],
    action:'扫码挑战我这组题',url:'/town/spot/#v1-'+seed+'-'+score
  });
  $('compete').onclick=async()=>{
    const url=location.origin+location.pathname+'#v1-'+seed+'-'+score;
    const result=await window.pdShare({title:'哪只猫不一样？',text:'五关找猫我用了 '+seconds(score)+'，你呢？',url});
    $('message').textContent=result==='copied'?'挑战链接已复制，发给朋友比一比。':result==='shared'?'已分享同一组挑战。':'';
  };
  $('begin').onclick=start;
  $('abandon').onclick=welcome;
  $('again').onclick=()=>{
    history.replaceState(null,'',location.pathname);
    welcome();start();
  };
  window.addEventListener('hashchange',welcome);
  welcome();
})();
