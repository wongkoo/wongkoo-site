(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const questions = [
    ['凌晨两点，人类又打开了电脑。你家这位先干嘛？', [
      '一屁股在键盘上坐出一封辞职信',
      '叼着饭碗来收加班费',
      '下巴压住手腕，不许动'
    ]],
    ['视频会议忘了关麦。全公司会听到什么？', [
      '一嗓子打断「我再补充两句」',
      '咔嚓咔嚓，像有人在吃麦克风',
      '一阵小呼噜，老板问谁在开拖拉机'
    ]],
    ['发工资了，只能选一种员工福利。它会选哪样？', [
      '快递随便拆，纸箱产权归我',
      '冰箱装个门铃，我按你就来',
      '人类带薪陪睡，翻身须提前申请'
    ]]
  ];
  // The first two choices set the job. The final choice negotiates benefits.
  const teams = [
    [
      ['撤回键总监', '键盘干预组', '人类刚写满一页，我负责清空。'],
      ['键盘考古员', '碎屑研究所', '专挖空格键底下的陈年饼干。'],
      ['回车键床垫师', '工位改造组', '逐个睡遍按键，验收回弹手感。']
    ],
    [
      ['空碗报警器', '饭点调度室', '碗底一露白，立刻拉响全楼警报。'],
      ['零食审计官', '夜宵财务部', '每袋都得拆开，逐粒核对到胃。'],
      ['罐头监听员', '开盖情报局', '睡得再沉，也能听见隔壁开罐。']
    ],
    [
      ['强制下班官', '人类关机组', '到点就嚎，直到人类合上电脑。'],
      ['手腕测评师', '贴贴研究所', '左手用来枕，右手负责递零食。'],
      ['呼噜发动机', '人类哄睡办', '趴在人类身上，把他的困意震出来。']
    ]
  ];
  const benefits = ['享有所有快递纸箱的永久产权', '享有一按门铃就开饭的特权', '人类带薪陪睡，翻身须提前申请'];
  const defaults = {cat:'乔治',dog:'饼干',photo:'小毛球'};
  let selected = 'cat', step = 0, answers = [], selectionToken = 0, version = 0;

  // Shared links contain only preset job, shift and story indices.
  const jobMoves = [
    ['伸爪悬在撤回键上方', '把人类刷了半小时的视频划回第一条'],
    ['从空格键里掏出半块饼干', '在枕头底下挖出他找了三天的耳机'],
    ['枕着回车键，连发三十条空消息', '把下巴放上去，验收手机的枕感'],
    ['把空碗叩在拖鞋上，敲响下班钟', '用空碗把手机屏幕扣住'],
    ['没收他藏在显示器后的薯片', '把手机当成薄脆饼，没收入库'],
    ['听到隔壁开罐，竖起耳朵示意他听', '听见他又点了一个「下一集」就叹气'],
    ['对着会议麦克风长嚎一声', '每刷一条视频，就唱一句摇篮曲'],
    ['拿他的鼠标手当枕头', '给他举手机的胳膊挂上自己'],
    ['趴上桌，开启拖拉机模式', '趴到他胸口，开启呼噜立体声']
  ];
  const talentPay = [
    ['撤回加班申请奖','视频倒带奖'],
    ['出土半块饼干奖','找回失踪耳机奖'],
    ['无字催下班奖','手机试枕费'],
    ['敲碗报时费','扣碗熄灯奖'],
    ['没收薯片奖','手机入库奖'],
    ['跨墙监听费','叹气提醒奖'],
    ['散会领唱费','摇篮曲演出费'],
    ['鼠标手保温费','手臂负重训练费'],
    ['呼噜机启动费','立体声伴睡费']
  ];
  const shifts = [
    {
      time:'01:47', title:'让人类合上电脑', short:'哄人类下班',
      prompt:'“再给我五分钟。”',
      detail:'乔治记下了今晚第十二个“五分钟”。饼干趴在门口，等着你把人类从工位上捞出来。',
      moves:['把拖鞋叼到他脚边', '把最爱的玩具放在他手心'],
      turns:[
        ['人类终于把手缩回来了。','他盯着你，笑了。可屏幕还亮着，光标还在闪。',[
          ['趁机坐上他的椅子', '工位接管员', '椅子被征用，人类只好合上电脑。'],
          ['伸出爪子，跟他击掌下班', '击掌关机官', '他合上电脑，郑重跟我击了个掌。']
        ]],
        ['人类穿上拖鞋，直奔厨房。','糟糕。他伸手去拿咖啡杯，打算再熬一会儿。',[
          ['咬住裤脚，往卧室带路', '卧室领航员', '他跟着我走，顺手合上了电脑。'],
          ['抬爪要抱，腾空的手刚好两只', '双手占用官', '他放下杯子，合上电脑来抱我。']
        ]],
        ['他拿着玩具，轻轻扔了出去。','饼干捡回来，放回你面前。人类笑着说：“最后一次。”',[
          ['把玩具塞进他的睡衣口袋', '睡衣管理员', '他合上电脑，去换藏着玩具的睡衣。'],
          ['叼走玩具，钻进他的被窝', '被窝诱捕员', '玩具进了被窝，人类合上了电脑。']
        ]]
      ]
    },
    {
      time:'02:03', title:'熄灭被窝里的小太阳', short:'哄人类入睡',
      prompt:'被窝突然亮了。',
      detail:'电脑是合上了，可人类又摸出了手机。饼干小声提醒你，他已经刷到第八条“如何早睡”了。',
      moves:['把脸挤到手机和人类中间', '把枕头拱到他怀里'],
      turns:[
        ['他按灭屏幕，看着你。','“那你陪我一会儿？”他一只手还捏着手机。',[
          ['把爪子轻轻放进他手里', '掌心守夜人', '手机睡在床头柜，我睡在他手心。'],
          ['打个哈欠，再补两个', '哈欠传播员', '第三个哈欠是他打的。人类睡着了。']
        ]],
        ['你成功占领了整个屏幕。','“怎么这么可爱！”他点开相机，对准你的鼻子。',[
          ['把鼻尖贴上去，拍一张糊的', '晚安摄影师', '最后一张照片只有鼻孔。他笑着睡了。'],
          ['慢慢闭眼，假装已经睡着', '装睡研究员', '我只是在装睡。他是真的打呼了。']
        ]],
        ['他把枕头抱紧了。','还空出一条胳膊，正好能继续刷。饼干投来求助的眼神。',[
          ['钻进臂弯，补上这个空位', '臂弯保温员', '他放下手机抱着我，很快就睡着了。'],
          ['把饼干推过去，自己守床头', '双宠调度员', '饼干占住左手，我占右手。他睡了。']
        ]]
      ]
    }
  ];
  const relay = location.hash.match(/^#relay-([0-2])([0-2])([01])([0-5])$/);
  const shiftIndex = relay ? 1 - Number(relay[3]) : 0;
  const shift = shifts[shiftIndex];
  const invitation = location.hash.match(/^#job-([0-2])([0-2])$/);
  const friend = relay || invitation;
  const partner = friend ? teams[friend[1]][friend[2]][0] : '';
  let hire, outcome, move;
  if (friend) {
    const intro = document.querySelector('.intro');
    intro.querySelector('h1').textContent = relay ? '朋友喊你来接班！' : '来和朋友做同事！';
    if (relay) {
      const last = Number(relay[4]);
      const ending = shifts[Number(relay[3])].turns[Math.floor(last / 2)][2][last % 2];
      const next = shiftIndex ? '人类又摸出了手机。' : '第二天晚上，电脑又亮了。';
      intro.querySelector('p').textContent = '「' + partner + '」交班留言：“' + ending[2] + '”' + next + '答三道题，带你家这位接班。';
      $('state-label').textContent = '夜班接力';
      $('start').textContent = '面试接班 →';
    } else {
      intro.querySelector('p').textContent = '朋友家的毛孩子当上了「' + partner + '」。答三道题，领工牌，和它一起哄人类下班。';
    }
  }
  function pick(key) {
    selected = key;
    for (const el of document.querySelectorAll('[data-pet]')) {
      el.setAttribute('aria-pressed', String(el.dataset.pet === key));
    }
    $('pet').placeholder = '不填就让' + defaults[key] + '来面试';
  }
  for (const el of document.querySelectorAll('[data-pet]')) {
    el.addEventListener('click', () => {
      selectionToken++;
      $('start').disabled = false;
      $('privacy').textContent = '照片只在这台设备上处理，不会上传。';
      if (el.dataset.pet === 'photo') $('upload').click();
      else pick(el.dataset.pet);
    });
  }
  function square(ctx, img, x, y, size) {
    const w = img.naturalWidth, h = img.naturalHeight, s = Math.min(w,h);
    ctx.drawImage(img,(w-s)/2,(h-s)/2,s,s,x,y,size,size);
  }
  $('upload').addEventListener('change', async e => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    const token = ++selectionToken;
    $('start').disabled = true;
    $('privacy').textContent = '正在本机处理照片…';
    try {
      if (!file.type.startsWith('image/') || file.type.includes('svg')) throw Error();
      const img = new Image();
      img.src = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = reader.onabort = reject;
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });
      if (token !== selectionToken) return;
      await img.decode();
      if (token !== selectionToken) return;
      const tmp = document.createElement('canvas');
      tmp.width = tmp.height = 600;
      square(tmp.getContext('2d'), img, 0, 0, 600);
      $('mine').src = tmp.toDataURL('image/png');
      $('mine').hidden = false;
      $('custom').hidden = true;
      $('choose-label').textContent = '换照片';
      $('privacy').textContent = '照片只在这台设备上处理，不会上传。';
      pick('photo');
    } catch {
      if (token === selectionToken) $('privacy').textContent = '没能打开这张照片，试试 JPG 或 PNG 格式吧。';
    } finally {
      if (token === selectionToken) $('start').disabled = false;
    }
  });

  function view(which, focus) {
    for (const id of ['apply','quiz','offer','shift','paid']) $(id).hidden = id !== which;
    $('join').classList.toggle('playing',which==='quiz');
    $('join').classList.toggle('on-duty',which==='shift');
    $('join').classList.toggle('done',which==='offer' || which==='paid');
    if (focus) $(focus).focus({preventScroll:true});
    if (window.scrollY > 0) window.scrollTo({top:0,behavior:'instant'});
  }
  function showQuestion() {
    const [title, choices] = questions[step];
    $('challenge').textContent = title;
    $('round').textContent = '第 ' + (step+1) + ' 题 / 共 3 题';
    document.querySelectorAll('.meter i').forEach((el,i) => el.classList.toggle('on', i <= step));
    $('choices').replaceChildren(...choices.map((text,i) => {
      const el = document.createElement('button');
      const mark = document.createElement('span');
      mark.textContent = 'ABC'[i];
      el.append(mark,text);
      el.setAttribute('aria-pressed',String(answers[step] === i));
      el.addEventListener('click', () => {
        answers[step++] = i;
        if (step === questions.length) showBadge();
        else showQuestion();
      });
      return el;
    }));
    $('back').textContent = step === 0 ? '← 修改应聘资料' : '← 返回上一题';
    view('quiz','challenge');
  }
  $('start').addEventListener('click', showQuestion);
  $('pet').addEventListener('keydown',e => {
    if (e.key === 'Enter' && !e.isComposing && !$('start').disabled) showQuestion();
  });
  $('back').addEventListener('click', () => {
    if (step === 0) view('apply');
    else {step--;showQuestion();}
  });

  function art() {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1440;
    const c = canvas.getContext('2d');
    function box(x,y,w,h,r,color) {
      c.fillStyle = color;
      c.beginPath(); c.roundRect(x,y,w,h,r); c.fill();
    }
    function dot(x,y,r,color) {
      c.fillStyle = color;
      c.beginPath(); c.arc(x,y,r,0,2*Math.PI); c.fill();
    }
    function write(str,x,y,size,col,max=900,align='center',mono=false) {
      c.font = '700 ' + size + 'px ' + (mono ? 'ui-monospace, monospace' : '"Petter Days Rounded", "PingFang SC", sans-serif');
      c.fillStyle = col; c.textBaseline = 'middle'; c.textAlign = align;
      c.fillText(str,x,y,max);
    }
    function portrait(x,y,r) {
      dot(x,y,r+12,'#f0dca3');
      dot(x,y,r+8,'#fff2c9');
      c.save();
      c.beginPath(); c.arc(x,y,r,0,2*Math.PI); c.clip();
      const side = selected==='photo'?2*r:2.45*r;
      square(c,hire.img,x-side/2,y-side/2,side);
      c.restore();
    }
    function dotted(y) {
      c.save();
      c.strokeStyle='#c9c9b7'; c.lineWidth=3; c.setLineDash([12,10]);
      c.beginPath(); c.moveTo(150,y);c.lineTo(930,y);c.stroke();
      c.restore();
    }
    return {c,canvas,box,dot,write,portrait,dotted};
  }
  const ink = '#203f35', green = '#155b46', orange = '#f68147', rust = '#a04924', paper = '#fffcef';
  function renderBadge(earned) {
    const {c,canvas,box,dot,write,portrait,dotted} = art();
    const bg = c.createLinearGradient(0,0,950,1440);
    bg.addColorStop(0,'#194b45');bg.addColorStop(1,'#0c332e');
    box(0,0,1080,1440,0,bg);
    for (let x = 0; x < 1080; x += 35) for (let y = 0; y < 1440; y += 35) dot(x,y,2,'#ffffff1d');
    c.save();
    c.shadowColor = '#0007'; c.shadowOffsetY = 20; c.shadowBlur = 35;
    box(84,105,912,1248,60,paper);
    c.restore();
    box(90,111,900,1236,56,'#efe8cc');
    box(95,116,890,1226,54,paper);
    box(392,162,296,46,24,'#b1af9b');
    box(392,168,296,40,22,'#0f3a34');
    box(436,-38,208,236,15,orange);
    for (const x of [453,620]) box(x,-38,6,230,2,'#ffd49a');
    box(440,177,200,19,10,'#cc592a');
    dot(540,121,32,'#c55324');dot(540,117,28,'#ffdd93');dot(541,118,16,'#d69c5b');
    write('Petter Days',146,184,36,green,208,'left');
    write('深夜开发部',934,184,34,green,208,'right');
    portrait(540,410,164);
    c.save();
    c.translate(692,518); c.rotate(-0.18);
    const seal = earned ? '#bc5324' : orange;
    dot(0,0,80,paper); dot(0,0,74,seal); dot(0,0,67,paper); dot(0,0,62,seal);
    write(earned?'转正':'录用',0,1,43,paper,113);
    c.restore();
    write(hire.name,540,642,70,ink,769);
    box(278,704,524,84,42,green);
    write(hire.role,540,746,52,'#fff9df',475);
    write(hire.team + '  ·  ' + hire.id,540,833,36,green);
    dotted(875);
    write('职责',149,923,36,rust,90,'left');
    write(hire.duty,249,923,38,ink,680,'left');
    write('福利',149,989,36,rust,90,'left');
    write(hire.benefit,249,989,38,ink,680,'left');
    dotted(1040);
    if (earned) {
      write('★ 首夜勋章',151,1112,36,rust,452,'left');
      write(earned.title,151,1176,52,ink,452,'left');
    } else {
      write('我的夜班搭子',151,1121,50,ink,470,'left');
      write('还差你家那位！',151,1184,50,ink,470,'left');
    }
    write('扫码面试，领工牌  →',151,1265,38,green,464,'left');
    window.pdQR(c,hire.path,676,1055,260);
    return canvas.toDataURL('image/png');
  }

  function renderPay(receipt) {
    const {c,canvas,box,dot,write,portrait,dotted} = art();
    const bg = '#f69b60';
    box(0,0,1080,1440,0,bg);
    c.save();
    c.rotate(-0.2);
    for (let k=0;k<1700;k+=56) box(-300,k,1600,16,0,'#ffb07988');
    c.restore();
    c.save();c.shadowColor='#8a412886';c.shadowBlur=40;c.shadowOffsetY=16;
    box(79,68,922,1304,8,paper);
    c.restore();
    for (const y of [68,1372]) {
      for(let k=102;k<1000;k+=46) dot(k,y,12,bg);
    }
    write('Petter Days  /  深夜开发部',145,157,34,green,526,'left');
    write(hire.id,935,157,32,green,230,'right',true);
    write('首夜工资单',143,255,76,ink,556,'left');
    portrait(821,288,93);
    if (Array.from(hire.name).length > 7) {
      write(hire.name,145,325,36,green,544,'left');
      write(hire.role,145,372,35,green,525,'left');
    } else {
      write(hire.name+'  ·  '+hire.role,145,347,42,green,526,'left');
    }
    dotted(416);
    write(shift.title+'  ✓',148,483,48,ink,790,'left');
    write(receipt.line,148,552,39,ink,792,'left');
    const items = [
      ['夜班底薪',3],
      [receipt.move === 0 ? talentPay[hire.index][shiftIndex] : '临场发挥奖',receipt.move===0 ? 2 : 1],
      [partner ? '和'+partner+'搭班' : '入职红包',partner ? 2 : 1]
    ];
    let total = 0;
    for (const [i,[label,n]] of items.entries()) {
      write(label,148,651+66*i,39,green,585,'left');
      write('+ '+n+' 罐',931,651+66*i,40,green,183,'right');
      total += n;
    }
    box(137,847,806,121,26,green);
    write('实领罐头',176,910,45,paper,400,'left');
    write(total+' 罐',893,908,67,'#ffdf92',285,'right');
    dotted(1023);
    for (const x of [79,1001]) dot(x,1023,27,bg);
    write('★ 首夜勋章',148,1116,37,rust,462,'left');
    write(receipt.title,148,1185,55,ink,464,'left');
    write(shiftIndex ? '扫码接明晚的班  →' : '扫码接班哄睡  →',148,1282,39,green,477,'left');
    window.pdQR(c,receipt.path,665,1058,268);
    return {src:canvas.toDataURL('image/png'),total};
  }

  async function showBadge() {
    const cur = ++version;
    const name = $('pet').value.trim() || defaults[selected];
    const [role, team, duty] = teams[answers[0]][answers[1]];
    const benefit = benefits[answers[2]];
    const hash = Array.from(name+answers.join('')).reduce((n,s)=>(n*31+s.codePointAt(0))%100000,19);
    const id = 'PD-' + String(hash).padStart(5,'0');
    const job = answers.slice(0,2).join('');
    const img = $(selected==='photo'?'mine':selected);
    hire = {name,role,team,id,duty,benefit,img,job,index:3*answers[0]+answers[1],path:'/town/join/#job-'+job};
    $('notice').textContent = '';
    $('success').textContent = '今晚就来上班！';
    $('offer-line').textContent = partner ? '你和「'+partner+'」搭班，搭档津贴加一罐。' : '试用期三秒，已过。第一份任务已到。';
    $('accept').textContent = '领任务 · '+shift.short+' →';
    $('save').disabled = $('share').disabled = $('accept').disabled = true;
    $('badge').alt = [name,role,team,id,duty,benefit].join(' · ');
    view('offer','success');
    try {
      await Promise.all([img.decode(),document.fonts.load('700 36px "Petter Days Rounded"').catch(()=>{})]);
      if (cur!==version) return;
      $('badge').src = renderBadge();
      $('save').disabled = $('share').disabled = $('accept').disabled = false;
    } catch {
      if (cur===version) $('notice').textContent = '工牌没印出来，请重新面试并换张照片试试。';
    }
  }

  function turn(choice) {
    move = choice;
    const first = choice === undefined;
    const branch = shift.turns[choice];
    const talent = jobMoves[hire.index][shiftIndex];
    const actions = first ? [talent,...shift.moves] : branch[2].map(item=>item[0]);
    $('shift-time').textContent = shift.time+'  ·  '+(first?'第一步':'最后一步');
    $('shift-position').textContent = hire.role;
    $('shift-title').textContent = first ? shift.prompt : branch[0];
    $('brief').textContent = first ? shift.detail : branch[1];
    $('state-label').textContent = shift.title;
    $('moves').replaceChildren(...actions.map((text,i) => {
      const btn = document.createElement('button');
      btn.className = 'move';
      const tag = document.createElement('span');
      tag.textContent = first && i===0 ? '绝活' : 'AB'[first?i-1:i];
      if (first && i===0) btn.classList.add('talent');
      btn.append(tag,text);
      btn.addEventListener('click', () => first ? turn(i) : celebrate(i));
      return btn;
    }));
    $('step-back').textContent = first ? '← 回到工牌' : '← 重选第一步';
    view('shift','shift-title');
  }
  function celebrate(finalChoice) {
    const [,title,line] = shift.turns[move][2][finalChoice];
    const path = '/town/join/#relay-' + hire.job + shiftIndex + (move*2+finalChoice);
    const receipt = {move,title,line,path};
    const {src,total} = renderPay(receipt);
    $('badge').src = renderBadge(receipt);
    $('badge').alt += ' · 已转正 · '+title;
    $('notice').textContent = '';
    $('success').textContent = '转正啦！';
    $('offer-line').textContent = '你的工牌多了一枚首夜勋章「'+title+'」。';
    $('accept').textContent = '回到首夜工资单 →';
    $('pay-title').textContent = '转正啦，实领 '+total+' 罐！';
    $('pay-line').textContent = line;
    $('pay').src = src;
    $('pay').alt = [hire.name,hire.role,shift.title,line,'游戏工资 '+total+' 罐','首夜勋章 '+title].join(' · ');
    $('relay-notice').textContent = '';
    $('relay').textContent = shiftIndex ? '请朋友接明晚的班 →' : '喊朋友接班哄睡 →';
    $('handoff').textContent = shiftIndex
      ? '好友打开链接就能接下明晚的任务。链接不含照片或名字。'
      : '电脑合上了，被窝里的手机又亮了。好友打开链接就能接下第二班，链接不含照片或名字。';
    outcome = receipt;
    view('paid','pay-title');
  }
  $('accept').addEventListener('click', () => outcome ? view('paid','pay-title') : turn());
  $('promotion').addEventListener('click', () => view('offer','success'));
  $('step-back').addEventListener('click', () => move === undefined ? view('offer','success') : turn());

  function setupPoster(id,button,title) {
    const img = $(id);
    const open = () => { if (img.hasAttribute('src')) window.pdPoster(img.src,title); };
    $(button).addEventListener('click',open);
    img.addEventListener('click',open);
    img.addEventListener('keydown',e => {
      if (e.key === 'Enter' || e.key === ' ') {e.preventDefault();open();}
    });
  }
  setupPoster('badge','save','深夜开发部工牌');
  setupPoster('pay','save-pay','深夜开发部工资单');
  async function invite(handoff) {
    const cur = version;
    const url = new URL(handoff ? outcome.path : hire.path,location.href).href;
    const text = handoff
      ? '我家「'+hire.role+'」交班了！'+(shiftIndex ? '明晚轮你家哄人类下班。' : '人类刚合上电脑，又摸到了手机。该你家出马了。')
      : '我家那位刚被聘为「' + hire.role + '」。你家能应聘上什么岗位？';
    const title = handoff ? '深夜开发部 · 来接班吧' : '深夜开发部招新啦！';
    const notice = $(handoff ? 'relay-notice':'notice');
    try {
      const result = await window.pdShare({title,text,url});
      if (cur!==version) return;
      notice.textContent = result==='copied' ? (handoff ? '已复制接班链接，发给朋友吧。' : '已复制面试链接，发给朋友试试吧。') : '';
    } catch {
      if (cur===version) notice.textContent = '复制这条链接发给朋友吧 ' + url;
    }
  }
  $('share').addEventListener('click', () => invite(false));
  $('relay').addEventListener('click', () => invite(true));
  function reset() {
    version++;
    selectionToken++;
    $('pet').value = '';
    $('mine').removeAttribute('src');
    $('mine').hidden = true;
    $('custom').hidden = false;
    $('choose-label').textContent = '选照片';
    $('privacy').textContent = '照片只在这台设备上处理，不会上传。';
    $('state-label').textContent = relay ? '夜班接力' : '正在招聘';
    for (const id of ['badge','pay']) {
      $(id).removeAttribute('src');
      $(id).alt = '';
    }
    hire = outcome = move = undefined;
    step = 0; answers = [];
    pick('cat');
    view('apply');
  }
  $('again').addEventListener('click',reset);
  $('restart').addEventListener('click',reset);
})();
