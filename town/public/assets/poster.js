(() => {
  'use strict';
  // Both the saved poster and the copied link use the same destination policy.
  window.pdQR = (ctx, target, x, y, size) => {
    const url = window.pdTown.shareURL(target, 'qr');
    const qr = qrcode(0, 'M');
    qr.addData(url.href, 'Byte');
    qr.make();
    const count = qr.getModuleCount();
    const unit = Math.floor(size / (count + 8));
    if (unit < 1) throw Error('请给二维码留出更多空间');
    const pad = Math.floor((size - count * unit) / 2);
    ctx.save();
    ctx.shadowColor = 'transparent';
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff';
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = '#102d23';
    for (let j=0; j<count; j++) for (let i=0; i<count; i++) {
      if (qr.isDark(j,i)) ctx.fillRect(x+pad+i*unit,y+pad+j*unit,unit,unit);
    }
    ctx.restore();
    return url.href;
  };

  const handheld = matchMedia('(any-pointer:coarse)').matches || navigator.maxTouchPoints > 0;
  document.body.classList.add(handheld ? 'pd-touch' : 'pd-pointer');
  function asFile(src, name) {
    if (!navigator.share || !navigator.canShare || !src.startsWith('data:image/png;base64,')) return;
    const data = atob(src.slice(src.indexOf(',')+1));
    const pixels = new Uint8Array(data.length);
    for (let i=0; i<data.length; i++) pixels[i] = data.charCodeAt(i);
    const file = new File([pixels],name,{type:'image/png'});
    if (navigator.canShare({files:[file]})) return file;
  }
  window.pdPoster = (src, title='Petter Days') => {
    if (!src || document.querySelector('.pd-poster[open]')) return;
    const modal = document.createElement('dialog');
    modal.className='pd-poster';
    modal.setAttribute('aria-label',title);
    modal.innerHTML = '<div class="pd-poster-top"><h2></h2><button type="button" aria-label="关闭大图" autofocus><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M6 18 18 6"/></svg></button></div>'+
      '<img class="pd-poster-image" alt=""><div class="pd-poster-actions"><p role="status"></p></div>';
    const photo = modal.querySelector('img');
    const caption = modal.querySelector('p');
    const actions = modal.querySelector('.pd-poster-actions');
    modal.querySelector('h2').textContent = title;
    photo.src=src;
    photo.alt=title+' · Petter Days';
    // Keep the image a real, unobstructed image with the native touch menu.
    const name='Petter-Days-'+title+'.png';
    if (handheld) {
      caption.textContent='长按上方图片，保存到相册';
    } else {
      const save=document.createElement('a');
      save.className='btn secondary';
      save.href=src;
      save.download=name;
      save.textContent='下载图片';
      actions.append(save);
    }
    let file;
    try {file=asFile(src,name)} catch {}
    if (file) {
      const share=document.createElement('button');
      share.className='btn';share.type='button';
      share.textContent='分享图片';
      share.onclick=async()=>{
        try {await navigator.share({files:[file]})}
        catch (e) {
          if(e.name!=='AbortError') caption.textContent=handheld?'请长按图片保存，再发给朋友。':'请下载图片后再分享。';
        }
      };
      actions.append(share);
    }
    const dismiss=()=>modal.close();
    modal.querySelector('.pd-poster-top button').onclick=dismiss;
    modal.addEventListener('click', e=>{
      const r=modal.getBoundingClientRect();
      if(e.target===modal && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) dismiss();
    });
    modal.addEventListener('close',()=>modal.remove(),{once:true});
    document.body.append(modal);
    modal.showModal();
  };
})();

// A print-sized card for an illustrated activity. The original report stays on the device.
window.pdIllustrated = async ({label,art,cover=false,tag,title,lines,action,url,tint='#f6dfca'}) => {
  const picture = new Image(), logo = new Image();
  picture.src=art.trim().startsWith('<svg')?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art.trim().replace('width="100%"','width="800" height="680"')):art;
  logo.src='/town/assets/mark.png';
  await Promise.all([picture.decode(),logo.decode(),document.fonts.load('700 40px "Petter Days Rounded"')]);
  const canvas=document.createElement('canvas');
  canvas.width=1080; canvas.height=1440;
  const c=canvas.getContext('2d'), ink='#203f35';
  const rect=(x,y,w,h,r,fill)=>{
    c.beginPath(); c.roundRect(x,y,w,h,r);
    c.fillStyle=fill;c.fill();
  };
  const text=(s,x,y,size,max=900,align='center',color=ink)=>{
    c.font='700 '+size+'px "Petter Days Rounded", sans-serif';c.textAlign=align;
    c.fillStyle=color;c.textBaseline='middle';c.fillText(s,x,y,max);
  };
  rect(0,0,1080,1440,0,tint);
  rect(46,44,988,1352,55,'#fffdf6');
  c.save();rect(94,86,76,76,19,'#ffce74');c.clip();c.drawImage(logo,94,86,76,76);c.restore();
  text('Petter Days',190,124,43,385,'left');
  text(label,981,124,39,380,'right');
  // Keep the 3:2 artwork intact on both court papers and food receipts.
  const [w,h]=cover?[768,512]:[896,480];
  c.save();rect(540-w/2,441-h/2,w,h,36,tint);c.clip();
  const scale=cover?Math.min(w/picture.width,h/picture.height):Math.min(682/picture.width,402/picture.height);
  c.drawImage(picture,540-picture.width*scale/2,441-picture.height*scale/2,picture.width*scale,picture.height*scale);
  if(!cover){
    for(const [x,y,w] of [[211,344,35],[850,479,29],[801,314,14],[264,530,18]]) {
      c.save();c.translate(x,y);c.fillStyle='#fffdf6';c.beginPath();
      for (let i=0;i<4;i++){c.moveTo(0,-w*1.45);c.quadraticCurveTo(0,0,w,0);c.lineTo(0,0);c.closePath();c.rotate(Math.PI/2)}
      c.fill();c.restore();
    }
  }
  c.restore();
  text(tag,540,755,38,855,'center','#976042');
  text(title,540,862,82,875);
  lines.slice(0,2).forEach((s,i)=>text(s,540,971+i*61,44,862,'center','#42584c'));
  c.setLineDash([10,12]);c.lineWidth=3;c.strokeStyle='#d5d7ca';c.beginPath();c.moveTo(94,1109);c.lineTo(986,1109);c.stroke();
  window.pdQR(c,url,744,1128,245);
  text(action,105,1210,45,612,'left');
  text('Petter Days   ·   宠物小镇',105,1298,34,587,'left','#63766c');
  return canvas.toDataURL('image/png');
};

window.pdPrint = async (button, info) => {
  if(button.disabled) return;
  const label=button.textContent;
  button.disabled=true;button.textContent='正在画图…';
  try {
    const src=await window.pdIllustrated(info);
    window.pdPoster(src,info.label);
    button.textContent=label;
  }catch(err){
    button.textContent='没画好，点此重试';console.warn('海报生成失败',err);
  }finally {button.disabled=false}
};
