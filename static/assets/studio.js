import {normalize, rank} from './search.js';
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
$('copy').hidden=false;
let timeout;
$('copy').onclick=async()=>{
  const email=document.querySelector('.email a').textContent;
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

// Index only the links in the template. A query never becomes part of a URL.
const input = $('q');
const form = $('search');
const list = $('results');
const popup = list.parentElement;
const directory = Array.from($('directory').content.children, (option,index) => {
  option.id = 'option-'+index;
  const title = normalize(option.querySelector('span').textContent);
  const note = normalize(option.querySelector('small').textContent);
  return {option, title, note, tags:option.dataset.search.split(' ').map(normalize)};
});
let cursor = -1;
function hide(){
  popup.hidden = true;
  input.setAttribute('aria-expanded','false');
  input.removeAttribute('aria-activedescendant');
  cursor=-1;
}
function highlight(index){
  if(list.children[cursor]) list.children[cursor].setAttribute('aria-selected','false');
  cursor=index;
  const option = list.children[cursor];
  if(!option) return input.removeAttribute('aria-activedescendant');
  option.setAttribute('aria-selected','true');
  input.setAttribute('aria-activedescendant',option.id);
  if(option.offsetTop < list.scrollTop)list.scrollTop=option.offsetTop;
  else if(option.offsetTop+option.offsetHeight > list.scrollTop+list.clientHeight) list.scrollTop=option.offsetTop+option.offsetHeight-list.clientHeight;
}
function suggest(){
  const term = normalize(input.value);
  const matches = directory.map(entry=>({entry,score:rank(entry,term)}))
    .filter(item=>item.score).sort((a,b)=>b.score-a.score);
  $('clear').hidden = !input.value;
  list.replaceChildren(...matches.map(({entry})=>{
    entry.option.setAttribute('aria-selected','false');
    return entry.option;
  }));
  $('empty').hidden = matches.length>0;
  $('matches').textContent = en ? matches.length+' results' : '找到 '+matches.length+' 项';
  popup.hidden = false;
  input.setAttribute('aria-expanded','true');
  list.scrollTop=0;
  highlight(term && matches.length ? 0 : -1);
}
input.addEventListener('input',()=>input.value.trim()?suggest():clearQuery());
input.addEventListener('click',()=>{if(input.value.trim() && popup.hidden)suggest()});
input.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(e.key==='Escape'){hide();return}
  if(e.key!=='ArrowDown' && e.key!=='ArrowUp')return;
  e.preventDefault();
  if(popup.hidden)suggest();
  const count=list.childElementCount;
  if(count)highlight(e.key==='ArrowDown' ? (cursor+1)%count : cursor<=0 ? count-1 : cursor-1);
});
function clearQuery(){
  input.value='';
  $('clear').hidden=true;
  hide();
}
$('clear').onclick=()=>{clearQuery();input.focus()};
form.onsubmit=e=>{
  e.preventDefault();
  if(!input.value.trim()){
    input.focus();
    if(popup.hidden || cursor<0){suggest();return}
  }
  if(popup.hidden)suggest();
  list.children[cursor]?.querySelector('a').click();
};
list.addEventListener('click',hide);
list.addEventListener('pointermove',e=>{
  const item=e.target.closest('li');
  if(item && e.pointerType==='mouse')highlight([...list.children].indexOf(item));
});
document.addEventListener('pointerdown',e=>{if(!form.contains(e.target))hide()});
document.addEventListener('focusin',e=>{if(!form.contains(e.target))hide()});
form.hidden=false;
