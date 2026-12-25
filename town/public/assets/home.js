for (const face of document.querySelectorAll('[data-cat]')) {
  face.innerHTML = window.coatCat(face.dataset.cat);
}
const examples = {
  today:['01-today','日常记录','按宠物分开记下吃喝、体重和护理，今天做过什么一眼就能看清。'],
  custom:['03-custom-record','自定义记录','量了颈围、胸围和背长？把这三个项目设成自己常用的记录。'],
  supplies:['04-warehouse','用品管理','哪袋粮开了封，家里还有多少，什么时候到期？放在一起查。']
};
const choose = document.querySelector('.app-choices');
choose.addEventListener('click',e=>{
  const button=e.target.closest('button[data-topic]');
  if (!button) return;
  const [path, label, copy] = examples[button.dataset.topic];
  for (const tab of choose.querySelectorAll('button')) tab.setAttribute('aria-pressed',String(tab===button));
  const shot=document.getElementById('app-view');
  shot.src='/town/assets/'+path+'.webp';
  shot.alt='Petter Days '+label+'实际画面';
  document.querySelector('.app-feature').textContent=copy;
});
const download = document.getElementById('app-download');
download.href = window.pdTown.downloadURL(download.href);
