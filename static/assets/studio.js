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
