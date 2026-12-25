(() => {
  const $ = s=>document.querySelector(s);
  const all = s=>document.querySelectorAll(s);
  const form=$('#measure'), pet=$('#pet'), output=$('#report');
  const fields = ['neck','chest','back','tail','weight'];
  const titles = ['颈围','胸围','背长','尾长','体重'];
  const required = fields.slice(0,3);
  const examples = {cat:['糯米',24,38,33,26,4.5],dog:['饭团',36,52,45,22,10.2]};
  let kind='cat',inDemo=false;
  function hint(part){
    $('#hint').textContent=$('#guide-'+part).textContent;
    all('[data-hint]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.hint===part));
  }
  all('[data-hint]').forEach(b=>b.onclick=()=>hint(b.dataset.hint));
  required.forEach(k=>$('#'+k).onfocus=()=>hint(k));
  all('[data-kind]').forEach(b=>b.onclick=()=>{
    kind=b.dataset.kind;
    pet.src='/town/tailor/'+kind+'.svg';
    all('[data-kind]').forEach(btn=>btn.setAttribute('aria-pressed',btn===b));
    if(inDemo) fill();
  });
  function dismissError(){
    $('#message').textContent='';
    all('#measure [aria-invalid]').forEach(input=>input.removeAttribute('aria-invalid'));
  }
  function fill(){
    ['name',...fields].forEach((id,i)=>$('#'+id).value=examples[kind][i]);
    inDemo=true;
    dismissError();
    $('#bonus').open=true;
    $('#demo').textContent='清空示例';
  }
  $('#demo').onclick=()=>{
    if(inDemo){
      form.reset();
      inDemo=false;
      dismissError();
      $('#bonus').open=false;
      $('#demo').textContent='试试示例 ↗';
    }else{
      if(['name',...fields].some(id=>$('#'+id).value.trim()) && !confirm('用示例替换刚才填写的内容吗？'))return;
      fill();
    }
  };
  form.oninput=()=>{
    dismissError();
    inDemo=false;
    $('#demo').textContent='试试示例 ↗';
  };
  function getMeasures() {
    const values={name:$('#name').value.trim() || (kind==='cat'?'猫咪陛下':'狗狗陛下')};
    for(const [index,id] of fields.entries()){
      const input=$('#'+id);
      const value=input.value.normalize('NFKC').trim().replace(/[。·,]/,'.');
      if(!value&&!input.required)continue;
      const n=Number(value);
      if(!/^(?:\d+|\d*\.\d{1,2})$/.test(value)||n>999.99||n<=0) {
        if(!input.required) $('#bonus').open=true;
        input.setAttribute('aria-invalid','true');
        $('#message').textContent=!value?'还差'+titles[index]+'，量好再填吧。':titles[index]+'请填 0.01 到 999.99 之间的数字，最多两位小数。';
        input.focus();return;
      }
      values[id]=n;
    }
    return values;
  }
  function figures(data){
    const round=n=>n<.1?'不足 0.1':'约 '+Number(n.toFixed(1));
    const facts=[['占床研究','背长占床宽'+round(data.back/150*100)+'%，睡姿占整张床。']];
    if(data.tail)facts.push(['尾巴研究','尾长是背长的'+round(data.tail/data.back*100)+'%，负责打翻水杯。']);
    if(data.weight)facts.push(['抱抱负重','抱一次，等于拎'+round(data.weight*2)+' 瓶半升水。']);
    else facts.push(['文具对照','背长相当于 '+round(data.back/15)+' 把 15 厘米直尺。']);
    if(!data.tail)facts.push(['丝带实验','沿颈围绕两圈，要用 '+Number((data.neck*2).toFixed(2))+' 厘米丝带，还没算蝴蝶结。']);
    return facts;
  }
  function drawReport(data,facts,img){
    const canvas=document.createElement('canvas');
    canvas.width=1080;canvas.height=1440;
    const ctx=canvas.getContext('2d');
    const ink='#193f33',green='#175c48',gold='#ffcf65',cream='#fff8e8',white='#fffdf7';
    function box(x,y,w,h,r,color){
      ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=color;ctx.fill();
    }
    function line(x,y,x2,y2,w,color,dash=[]){
      ctx.save();ctx.strokeStyle=color;ctx.lineWidth=w;ctx.setLineDash(dash);ctx.beginPath();
      ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();ctx.restore();
    }
    function text(msg,x,y,px,color,align='left',max=990){
      ctx.font='700 '+px+'px "Petter Days Rounded","PingFang SC","Microsoft YaHei",sans-serif';
      ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(msg,x,y,max);
    }
    function mark(x,y,n,color){
      box(x-26,y-26,52,52,26,color);
      text(n,x,y+2,32,white,'center');
    }
    box(0,0,1080,1440,0,cream);
    for(let i=0;i<1080;i+=36)line(i,0,i,1440,1,'#f1e9d7');
    for(let i=0;i<1440;i+=36)line(0,i,1080,i,1,'#f1e9d7');
    box(0,0,1080,37,0,gold);
    for(let i=0;i<=1080;i+=18)line(i,0,i,i%90===0?27:13,3,'#916119');
    const now=new Date();
    const stamp=[now.getFullYear(),now.getMonth()+1,now.getDate()].map(n=>String(n).padStart(2,'0')).join(' / ');
    text('Petter Days   ·   皇家裁缝铺',65,95,34,green);
    text(stamp,1015,95,31,green,'right');
    text('毛孩子身体研究报告',540,200,84,ink,'center');
    box(55,296,980,340,35,'#f8eabe');
    box(45,286,990,340,35,'#faedcd');
    ctx.drawImage(img,52,316,485,310);
    const colors=['#b6402d','#0d7165','#714e99'];
    mark(106,504,'1',colors[0]);mark(285,553,'2',colors[1]);mark(312,338,'3',colors[2]);
    box(568,264,415,70,35,green);
    text(data.name,775,301,40,white,'center',363);
    required.forEach((key,i)=>{
      const y=391+87*i;
      mark(589,y,i+1,colors[i]);
      text(titles[i],636,y+1,40,ink);
      text(data[key],919,y,54,ink,'right',178);
      text('cm',932,y+5,32,ink);
      if(i<2)line(563,y+43,986,y+43,2,'#ddcdac',[7,6]);
    });
    const extra=[];
    if(data.tail)extra.push('尾长 '+data.tail+' cm');
    if(data.weight)extra.push('体重 '+data.weight+' kg');
    if(extra.length)text(extra.join('     ·     '),540,682,36,green,'center');
    else text('实测尺寸   ·   挑衣服时请对照商家尺码表',540,682,33,green,'center');
    box(45,739,990,370,37,white);
    text('本次研究发现',91,804,45,ink);
    text('按 1.5 米宽的床估算',976,805,29,green,'right');
    facts.forEach(([topic,fact],i)=>{
      const y=884+i*80;
      box(84,y-26,176,54,27,['#ffdfb7','#d9ebe0','#ebe1f4'][i]);
      text(topic,172,y+1,32,ink,'center');
      text(fact,282,y+2,33,ink,'left',711);
    });
    box(0,1155,1080,285,0,green);
    line(0,1172,1080,1172,2,'#85af98',[12,11]);
    text('来给你家的陛下量个身',62,1268,56,white,'left',710);
    text('扫码领一份专属报告  →',64,1355,40,gold,'left',688);
    box(779,1181,258,250,18,'#fff');
    window.pdQR(ctx,'/town/tailor/',792,1190,232);
    return canvas.toDataURL('image/png');
  }
  function enlarge(){window.pdPoster(output.src,'毛孩子身体研究报告')}
  output.onclick=$('#view').onclick=enlarge;
  output.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();enlarge()}};
  $('#edit').onclick=()=>{
    $('#outcome').hidden=true;
    $('#studio').hidden=false;
    window.scrollTo({top:0,behavior:'instant'});
    $('#name').focus({preventScroll:true});
  };
  const create=$('#create');
  create.disabled=false;
  form.onsubmit=async e=>{
    e.preventDefault();
    dismissError();
    const data=getMeasures();
    if(!data)return;
    create.disabled=true;
    const model=new Image();
    model.src=pet.src;
    try{
      await Promise.all([model.decode(),document.fonts.ready]);
      const facts=figures(data);
      const src=drawReport(data,facts,model);
      const summary=fields.map((k,i)=>data[k]?titles[i]+'\u00a0'+data[k]+(k==='weight'?'\u00a0kg':'\u00a0cm'):'').filter(Boolean).join('，');
      output.alt=data.name+'的身体研究报告。'+summary+'。'+facts.map(f=>f[1]).join('')+' 点开看大图。';
      output.src=src;
      $('#summary').textContent=summary+'。';
      $('#studio').hidden=true;
      $('#outcome').hidden=false;
      window.scrollTo({top:0,behavior:'instant'});
      $('#success').focus({preventScroll:true});
    }catch(error){
      $('#message').textContent='这次没能生成图片，请检查网页是否加载完整，再试一次。';
      console.error(error);
    }finally{create.disabled=false}
  };
})();
