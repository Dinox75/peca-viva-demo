'use strict';
(()=>{
 const widget=document.querySelector('#brasao-demonstracao');
 if(!widget)return;
 const range=widget.querySelector('input'), status=widget.querySelector('output'), canvas=widget.querySelector('canvas');
 const ctx=canvas.getContext('2d'), base=widget.querySelector('picture img');
 const sets=[...widget.querySelectorAll('[data-hz-paint]')];
 const preference=matchMedia('(prefers-reduced-motion: reduce)');
 let current=20, paint='pintado', raf=0, lastKey;
 const sheets=new Map();
 const baseURL=new URL('./',document.baseURI);
 function draw() {
  const i=Math.round(current),img=sheets.get(paint);
  if(!img||!ctx)return;
  const key=paint+':'+i;if(key===lastKey)return;lastKey=key;
  ctx.clearRect(0,0,304,260);
  ctx.drawImage(img,(i%7)*304,Math.floor(i/7)*260,304,260,0,0,304,260);
  canvas.hidden=false;base.hidden=true;canvas.dataset.frame=String(i);canvas.dataset.finish=paint;
 }
 function sync(value){
  current=Math.max(0,Math.min(20,value));
  range.value=String(Math.round(current));
  const label=current<=.01?'Montado':current>=19.99?'Quatro partes separadas':Math.round(current*5)+'% separado';
  if(status.value!==label){status.value=label;range.setAttribute('aria-valuetext',label)}
  draw();
 }
 function load(option) {
  if(sheets.has(option)||!ctx)return Promise.resolve();
  const img=new Image();
  img.src=new URL('horizonte-'+option+'.webp',baseURL);
  return img.decode().then(()=>{sheets.set(option,img);if(paint===option)draw()});
 }
 function travel(to){
  if(raf)cancelAnimationFrame(raf);
  if(preference.matches||to===current){sync(to);return}
  const from=current, start=performance.now();
  const next=time=>{
   const t=Math.min(1,(time-start)/300);
   sync(from+(to-from)*(t*t*(3-2*t)));
   if(t<1)raf=requestAnimationFrame(next);else raf=0;
  };
  raf=requestAnimationFrame(next);
 }
 widget.addEventListener('toggle',async()=>{
  if(!widget.open)return;
  if(!ctx){status.value='Imagem estática. Os downloads continuam disponíveis.';return}
  try{
    await load(paint);sync(current);
    widget.querySelectorAll('[data-hz-control]').forEach(el=>el.disabled=false);
  }catch{status.value='Não foi possível carregar a montagem. Os downloads continuam disponíveis.'}
 });
 range.addEventListener('input',()=>{if(raf)cancelAnimationFrame(raf);raf=0;sync(Number(range.value))});
 widget.querySelectorAll('[data-hz-target]').forEach(b=>b.addEventListener('click',()=>travel(Number(b.dataset.hzTarget))));
 sets.forEach(b=>b.addEventListener('click',async()=>{
  const option=b.dataset.hzPaint;
  const desired=b;
  sets.forEach(control=>control.disabled=true);
  try{
   await load(option);paint=option;
   sets.forEach(control=>control.setAttribute('aria-pressed',String(control===desired)));
   draw();
  }catch{status.value='Não foi possível carregar esse acabamento.'}
  finally{sets.forEach(control=>control.disabled=false);}
 }));
 document.querySelector('a[href="#brasao-demonstracao"]')?.addEventListener('click',()=>widget.open=true);
})();
