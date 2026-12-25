import {createSculpture} from './sculpture.js';
const $=id=>document.getElementById(id);
const en=document.documentElement.lang==='en';
function menu(open){
  $('menu').setAttribute('aria-expanded',String(open));
  $('primary').classList.toggle('open',open);
}
$('menu').onclick=()=>{
  const open=$('menu').getAttribute('aria-expanded')!=='true';
  menu(open);
  if(open) $('primary').querySelector('a').focus({preventScroll:true});
};
document.addEventListener('click',ev=>{if(!$('menu').contains(ev.target))menu(false)});
document.addEventListener('focusin',ev=>{if(!ev.target.closest('.mast'))menu(false)});
document.addEventListener('keydown',ev=>{
  if(ev.key==='Escape'&&$('primary').classList.contains('open')){
    menu(false);
    $('menu').focus();
  }
});
let timeout;
$('copy').onclick=async()=>{
  const email=$('copy').dataset.email;
  let copied=false;
  try{await navigator.clipboard.writeText(email); copied=true}
  catch{
    const range=document.createRange();
    range.selectNodeContents(document.querySelector('.email a').firstChild);
    const selection=getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    try{copied=document.execCommand('copy')}catch{}
    if(copied)selection.removeAllRanges();
  }
  $('copied').textContent=copied?(en?'Copied':'已复制'):(en?'Select the email to copy':'长按邮箱复制');
  clearTimeout(timeout);
  timeout=setTimeout(()=>{$('copied').textContent=''},2200);
};

const stars=document.querySelector('.field');
let seed=24713;
function random(){
  seed=seed*16807%2147483647;
  return seed/2147483647;
}
for(let i=0;i<165;i++){
  const star=document.createElement('i');
  star.style.left=random()*100+'%';
  star.style.top=random()*100+'%';
  star.style.opacity=.24+.73*random();
  star.style.transform='scale('+(random()*.93+.2)+')';
  if(i%7===0)star.style.boxShadow='0 0 8px 1px currentColor';
  stars.appendChild(star);
}

const labels=['Flux Knot','Rose Loop','Infinity'];
const alts=['蓝紫色光丝绕成的三叶结','红色的扭转环带','绿色的无穷曲线'];
const canvas=$('mesh'), panel=canvas.parentElement;
const motion=$('motion'), reduce=matchMedia('(prefers-reduced-motion:reduce)');
let shape=0,draw,paused=reduce.matches,visible=true,started=0,raf=0,t=0,x=0,y=0;
function render(now){
  raf=0;
  if(!visible||document.hidden||!draw)return;
  if(!paused){
    if(started&&now-started<32){raf=requestAnimationFrame(render);return}
    if(started)t+=Math.min(.08,(now-started)/1000);
    started=now;
  }
  draw(shape,t,x,y);
  panel.classList.add('ready');
  if(!paused)raf=requestAnimationFrame(render);
}
function update(){
  started=0;
  if(!raf&&draw)raf=requestAnimationFrame(render);
}
function pause(value){
  paused=value;
  motion.classList.toggle('paused',value);
  motion.setAttribute('aria-label',value?(en?'Play animation':'播放动画'):(en?'Pause animation':'暂停动画'));
  update();
}
function choose(delta){
  shape=(shape+delta+labels.length)%labels.length;
  t=x=y=0;
  $('poster').src='/assets/brand/form-'+shape+'.webp';
  $('poster').alt=en?labels[shape]:alts[shape];
  $('fig-id').textContent='FIG. 0'+(shape+1);
  $('fig-name').textContent=labels[shape];
  update();
}
$('prev').onclick=()=>choose(-1);
$('next').onclick=()=>choose(1);
motion.onclick=()=>pause(!paused);
reduce.addEventListener('change',event=>pause(event.matches));
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(panel);
document.addEventListener('visibilitychange',update);
let drag;
canvas.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  drag=[e.clientX,e.clientY,x,y];
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove=e=>{
  if(!drag||!e.isPrimary)return;
  x=drag[2]+(e.clientX-drag[0])*.009;
  y=drag[3]-(e.clientY-drag[1])*.009;
  update();
};
canvas.onlostpointercapture=()=>{drag=null};
canvas.onkeydown=e=>{
  const step={ArrowLeft:[-.18,0],ArrowRight:[.18,0],ArrowUp:[0,.18],ArrowDown:[0,-.18]}[e.key];
  if(!step)return;
  e.preventDefault();x+=step[0];y+=step[1];update();
};
function size(){
  const w=Math.min(1620,Math.round(panel.clientWidth*Math.min(2,devicePixelRatio)));
  if(w>0&&canvas.width!==w){canvas.width=w;canvas.height=Math.round(w*.82);update()}
}
new ResizeObserver(size).observe(panel);
function fallback(){
  panel.classList.remove('ready');
  draw=null;canvas.hidden=motion.hidden=true;
}
function start(){
  try{
    draw=createSculpture(canvas);
    if(!draw)return fallback();
    canvas.hidden=motion.hidden=false;
    size();
    pause(paused);
  }catch{fallback()}
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
canvas.addEventListener('webglcontextrestored',start);
start();
