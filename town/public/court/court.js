(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const cases = [
    ['零食失踪案','柜子里少了三包，嘴上还有渣。','我赶到的时候，袋子已经空了！',
      ['无罪，渣是证物','罚它当场卖萌','人类没藏好，负全责'],'/town/assets/story-snack-mystery.webp'],
    ['半夜跑酷案','凌晨三点，楼上楼下都醒了。','白天场地被人类占用了。',
      ['准许夜间训练','罚它白天陪跑','判拖鞋做消音垫'],'tuxedo'],
    ['枕头侵占案','双人床，我只分到一个床角。','我还给你留了个角呢。',
      ['床归先睡的','退还半个枕头','人类搬去睡猫窝'],'ginger'],
    ['拖鞋绑架案','左脚拖鞋又失踪，只剩一只。','扣下一只，你就不用去上班了。',
      ['动机感人，无罪','罚它叼回原配','判人类今天休假'],'/town/assets/dog-sitting.svg'],
    ['键盘乱码案','它给老板发了八十个句号。','你说不想聊了，我在帮你收尾。',
      ['无罪，标点规范','罚它代写周报','升任发言人'],'/town/assets/story-midnight-build.webp'],
    ['纸箱拆迁案','一千块的窝不睡，撕了五个箱子。','新房要通风，我多开几扇窗。',
      ['无罪，采光很好','罚它打包碎纸','封为首席设计师'],'calico']
  ];
  let story = 0, docket, busy=false, epoch=0;
  const valid = /^[0-9a-f]{16}$/;
  const receipts = new Map();
  const storageName = 'pd-court-votes';
  // Remember a vote only on this browser. This is an informal group game.
  function voted(key, choice) {
    let saved={};
    try { saved=JSON.parse(localStorage.getItem(storageName)||'{}')||{}; } catch {}
    const now=Date.now();
    for(const [id,rec] of Object.entries(saved)) {
      if(!valid.test(id)||!rec||rec.expiry<=now||![0,1,2].includes(rec.choice))delete saved[id];
    }
    if(choice!==undefined) {
      saved[key]={choice,expiry:now+86400000};
      receipts.set(key,choice);
    }
    try {localStorage.setItem(storageName,JSON.stringify(saved))} catch {}
    return saved[key]?.choice ?? receipts.get(key);
  }
  function scene(n) {
    story=n;
    const [title,charge,defense,,art]=cases[n];
    $('title').textContent=title;
    $('charge').textContent=charge;
    $('defense').textContent=defense;
    document.title=title+' · 宠物法庭 · Petter Days';
    const cover=art.endsWith('.webp');
    $('portrait').hidden=cover;
    $('photo').hidden=!cover;
    if(cover) $('photo').src=art;
    else if(art.startsWith('/')) {
      const img=new Image();
      img.src=art;img.alt='';
      $('portrait').replaceChildren(img);
    } else $('portrait').innerHTML=window.coatCat(art);
    Array.from($('cases').children).forEach((el,i)=>el.setAttribute('aria-pressed',i===n?'true':'false'));
  }
  cases.forEach(([title],n)=>{
    const button=document.createElement('button');
    button.textContent=title;
    button.addEventListener('click',()=>{if(!busy)scene(n)});
    $('cases').append(button);
  });
  function mode(state) {
    $('room').hidden=state==='wait';
    $('wait').hidden=state!=='wait';
    $('create').hidden=state!=='create';
    $('jury').hidden=state!=='jury';
    $('court').classList.toggle('voting',state==='jury');
  }
  function showWait(title,reason='',retry=false) {
    mode('wait');
    $('wait-title').textContent=title;
    $('reason').textContent=reason;
    $('retry').hidden=!retry;
    $('reopen').hidden=!reason;
  }
  function result() {
    const {votes}=docket;
    const total=votes.reduce((a,b)=>a+b,0);
    const high=Math.max(...votes);
    const leader=votes.filter(n=>n===high).length===1 ? votes.indexOf(high) : -1;
    const verdict=leader<0 ? '票数打平，申请加庭' : cases[story][3][leader];
    return {total,leader,verdict};
  }
  function poll() {
    const {key,votes}=docket;
    const {total,leader,verdict}=result();
    const mine=voted(key);
    $('question').textContent=mine===undefined?'你来判！':'已投票 ✓';
    $('tally').textContent=total ? (leader<0?'平票！':'暂判「'+verdict+'」')+' · 共 '+total+' 票' : '第一票交给你。选一句判词，只能投一次。';
    $('options').replaceChildren(...cases[story][3].map((label,i)=>{
      const button=document.createElement('button');
      button.disabled=busy||mine!==undefined;
      if(mine===i) {
        button.className='mine';
        button.setAttribute('aria-label','你的选择，'+label+'，'+votes[i]+' 票');
      }
      const bar=document.createElement('progress');
      bar.max=total||1;bar.value=votes[i];bar.setAttribute('aria-hidden','true');
      const text=document.createElement('span'),sum=document.createElement('b');
      text.textContent=label;
      sum.textContent=votes[i]+' 票';
      button.append(bar,text,sum);
      button.addEventListener('click',()=>{
        if(busy)return;
        if(voted(key)!==undefined) {request(key);return}
        request(key,{vote:i});
      });
      return button;
    }));
    $('verdict').hidden=!total;
    $('verdict').textContent=leader<0?'平票通知书大图':'判决书大图';
    $('caption').textContent='宠物法庭 · 第 '+key.slice(-4).toUpperCase()+' 号';
  }
  function lock(value) {
    busy=value;
    $('open').disabled=$('refresh').disabled=value;
    $('open').textContent=value?'正在立案…':'立案，签发传票 →';
    for (const el of $('cases').children)el.disabled=value;
    if(value)for(const el of $('options').children)el.disabled=true;
  }
  function expired() {
    showWait('本庭已休庭','案号无效，或案件已过期。换个案子再开一庭吧。');
  }
  async function request(key,body) {
    if(busy)return;
    const current=epoch;
    const end=new AbortController();
    const timer=setTimeout(()=>end.abort(),8000);
    const voting=body?.vote!==undefined;
    lock(true);
    $('copy').textContent=$('create-warning').textContent='';
    $('alert').classList.remove('updated');
    $('alert').textContent=voting?'正在投票…':'';
    try {
      const response=await fetch('/api/jury'+(key?'/'+key:''),{
        signal:end.signal,cache:'no-store',
        ...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})
      });
      if(response.status===404){if(current===epoch)expired();return}
      if(response.status===429){if(current===epoch)$('create-warning').textContent='今天的席位都满了，稍后再来开庭吧。';return}
      if(!response.ok)throw Error();
      const file=await response.json();
      if(!valid.test(file.key)||(key&&file.key!==key)||!cases[file.story]||!Array.isArray(file.votes)||file.votes.length!==3)throw Error();
      if(voting)voted(key,body.vote);
      if(current!==epoch)return;
      const fresh=!docket;
      docket=file;
      if(!key)history.replaceState(null,'','/town/court/#'+file.key);
      if(fresh) {
        scene(file.story);
        mode('jury');
        $('title').focus({preventScroll:true});
        window.scrollTo({top:0,behavior:'instant'});
      }
      $('alert').textContent=key&&!voting&&!fresh ? '票数已更新。' : '';
      $('alert').classList.add('updated');
    } catch {
      if(current!==epoch)return;
      if(!key)$('create-warning').textContent='没能立案，请检查网络后再试。';
      else if(!docket)showWait('暂时没找到书记员','网络似乎断了，稍后可以再试。',true);
      else $('alert').textContent=voting?'未确认这一票是否送达。请先刷新票数。':'暂时无法更新票数，请稍后重试。';
    } finally {
      clearTimeout(timer);
      if(current===epoch) {
        lock(false);
        if(docket&&!$('jury').hidden)poll();
      }
    }
  }
  function link() {return '/town/court/#'+docket.key}
  function print(isVerdict) {
    if(!docket)return;
    const [title,charge,defense,,art]=cases[story];
    const {leader,total,verdict}=result();
    const decision=leader===-1?'平票通知书':'判决书';
    const info={
      label:'宠物法庭'+(isVerdict?decision:'传票'),
      art:art.startsWith('/')?art:window.coatCat(art),cover:art.endsWith('.webp'),
      tag:'第 '+docket.key.slice(-4).toUpperCase()+' 号 · '+(isVerdict?total+' 票，暂判如下':'传唤你担任陪审员'),
      title,
      lines:isVerdict?[verdict,leader===-1?'再来一票，打破僵局！':'已有 '+docket.votes[leader]+' 票支持，陪审席仍开放。']:['诉 · '+charge,'辩 · '+defense],
      action:isVerdict?'扫码追加一票':'扫码来当陪审员',
      url:link(),tint:isVerdict?'#d4e7d5':'#ffe1cb'
    };
    window.pdPrint($(isVerdict?'verdict':'summons'),info);
  }
  $('share').addEventListener('click',async()=>{
    const url=new URL(link(),location.href).href;
    const [title,charge,defense]=cases[story];
    try {
      const status=await window.pdShare({title:'宠物法庭 · '+title,text:charge+' 被告说：“'+defense+'” 你来判！',url});
      $('copy').textContent=status==='copied'?'已复制陪审链接，发给朋友来投票吧。':'';
    } catch { $('copy').textContent='请复制这条链接给朋友 '+url; }
  });
  $('open').addEventListener('click',()=>request('',{story}));
  $('refresh').addEventListener('click',()=>request(docket.key));
  $('summons').addEventListener('click',()=>print(false));
  $('verdict').addEventListener('click',()=>print(true));
  function route() {
    epoch++;
    lock(false);
    docket=undefined;
    const key=location.hash.slice(1);
    $('copy').textContent=$('create-warning').textContent='';
    if(!key) {
      scene(0);
      $('caption').textContent='宠物法庭';
      mode('create');
    } else if(valid.test(key)) {
      showWait('正在调取卷宗…');
      request(key);
    } else expired();
  }
  $('retry').addEventListener('click',route);
  window.addEventListener('hashchange',route);
  window.addEventListener('storage',e=>{
    if(e.key===storageName&&docket&&!busy&&!$('jury').hidden)poll();
  });
  route();
})();
