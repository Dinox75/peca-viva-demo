'use strict';
const story=document.querySelector('.story'), stage=document.querySelector('.canvas'), header=document.querySelector('.nav');
const controls=[...document.querySelectorAll('[data-scene]')];
const preference=matchMedia('(prefers-reduced-motion: reduce)');
let p=0, navHeight=0, tick=0, lastTime=0, moving=false;
const turntable = document.querySelector('.turntable');
const ctx = turntable?.getContext('2d');
const frameWidth=576, frameHeight=672, framesPerSheet=9, lastFrame=72;
const sheets=new Map();
const source=document.currentScript?.src||new URL('vitrine.js',document.baseURI);
let activeStory=typeof IntersectionObserver==='undefined', shownFrame=-1;
function fetchSheet(index){
 if(index<0||index>Math.floor(lastFrame/framesPerSheet)||sheets.has(index))return;
 const img=new Image(), entry={img,ready:false};
 sheets.set(index,entry);
 img.src=new URL('solar-hd-giro-'+index+'.webp?v=mao2',source);
 img.decode().then(()=>{
  if(sheets.get(index)!==entry)return;
  entry.ready=true;
  drawTurntable(p);
 }).catch(()=>{if(sheets.get(index)===entry)entry.failed=true});
}
function drawTurntable(value){
 if(!ctx||!activeStory||preference.matches)return;
 const frame=Math.round(value*lastFrame), sheet=Math.floor(frame/framesPerSheet);
 for(const index of sheets.keys()) if(Math.abs(index-sheet)>1)sheets.delete(index);
 fetchSheet(sheet);
 if(frame%framesPerSheet>=5)fetchSheet(sheet+1);
 if(frame%framesPerSheet<=3)fetchSheet(sheet-1);
 const entry=sheets.get(sheet);
 if(!entry?.ready){if(entry?.failed)hideTurntable();return}
 if(frame!==shownFrame){
  const tile=frame%framesPerSheet;
  ctx.clearRect(0,0,frameWidth,frameHeight);
  ctx.drawImage(entry.img,tile%3*frameWidth,Math.floor(tile/3)*frameHeight,frameWidth,frameHeight,0,0,frameWidth,frameHeight);
  turntable.dataset.angle=String(frame*5);
  shownFrame=frame;
 }
 turntable.hidden=false;
 turntable.parentElement.dataset.turntable='true';
}
function hideTurntable(){
 if(!turntable)return;
 turntable.hidden=true;
 turntable.parentElement.dataset.turntable='false';
}
function syncTurntable(){
 if(preference.matches)hideTurntable();
 else drawTurntable(p);
}
if(!activeStory){
 const observer=new IntersectionObserver(([entry])=>{
  activeStory=entry.isIntersecting;
  if(activeStory)syncTurntable();
 },{rootMargin:'300px'});
 observer.observe(story);
}
const clamp=n=>Math.max(0,Math.min(1,n));
const ease=(x,a,b)=>{const n=clamp((x-a)/(b-a));return n*n*(3-2*n)};
const scenes=[0,.60,1];
function render(value){
 p=clamp(value);const travel=ease(p,.04,.62), finale=ease(p,.66,.98), paint=ease(p,.09,.64);
 let b=ease(p,.15,.39)*(1-ease(p,.67,.81)), c=ease(p,.75,.94);
 const incoming=ease(p,.13,.51), next=ease(p,.68,.96);
 const vals={left:(65-31*travel+18*finale)+'%',mobile:(61-22*travel+13*finale)+'%',a:ease(p,.09,.31),b,c,art:finale,scrollhint:1-ease(p,.02,.18),copyone:(-54-15*ease(p,.05,.31))+'%',copytwo:(-50+13*(1-ease(p,.11,.43))-15*ease(p,.66,.81))+'%',copythree:(-55+13*(1-ease(p,.73,.96)))+'%',mobileone:(-42*ease(p,.05,.31))+'px',mobiletwo:(38*(1-ease(p,.11,.43))-42*ease(p,.66,.81))+'px',mobilethree:(34*(1-ease(p,.73,.96)))+'px',figup:(-22*travel-9*finale)+'px',backgroundup:(-55*p)+'px','paint-opacity':paint===0?0:1,reveal:(100-105*paint)+'%',work:incoming,finish:next,one:p<.31?'visible':'hidden',two:b>.04?'visible':'hidden',three:c>.04?'visible':'hidden'};
 for(const [k,v] of Object.entries(vals))story.style.setProperty('--'+k,v);
 const active=p<.31?0:p<.81?1:2;
 controls.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===active)));
 story.dataset.progress=p.toFixed(3);
 story.style.setProperty('--story-progress', p.toFixed(4));
 drawTurntable(p);
}
function measure(){
 const value=clamp((navHeight-story.getBoundingClientRect().top)/Math.max(1,story.offsetHeight-stage.offsetHeight));
 story.dataset.scrollProgress=value.toFixed(3);
 return value;
}
function jump(){
 const value=measure();
 render(preference.matches?scenes[value<.25?0:value<.8?1:2]:value);
}
function animate(time){
 tick=0;
 const target=measure();
 if(preference.matches){moving=false;lastTime=0;jump();return}
 const dt=lastTime?Math.min(48,time-lastTime):16.7;
 lastTime=time;
 const delta=target-p;
 if(Math.abs(delta)<.0015){moving=false;lastTime=0;render(target);return}
 render(p+delta*(1-Math.exp(-dt/82)));
 if(moving)tick=requestAnimationFrame(animate);
}
function queue(){
 if(preference.matches){jump();return}
 if(!moving){moving=true;tick=requestAnimationFrame(animate)}
}
function layout(){
 navHeight=header.getBoundingClientRect().height;
 document.body.style.setProperty('--nav-height',navHeight+'px');
 jump();
}
function updateMode(){
 if(tick)cancelAnimationFrame(tick);
 tick=0;moving=false;lastTime=0;
 story.dataset.reduced=String(preference.matches);
 layout();syncTurntable();
}
controls.forEach((el,i)=>el.addEventListener('click',()=>{
 const offset=scrollY+story.getBoundingClientRect().top-navHeight;
 scrollTo({top:offset+scenes[i]*(story.offsetHeight-stage.offsetHeight),behavior:preference.matches?'instant':'smooth'});
}));
preference.addEventListener('change',updateMode);
addEventListener('resize',layout);
addEventListener('scroll',queue,{passive:true});
updateMode();
const leadPhoto=document.querySelector('.lead-art');
if(leadPhoto&&matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
 leadPhoto.addEventListener('pointermove',e=>{const r=leadPhoto.getBoundingClientRect();leadPhoto.style.setProperty('--float-x',((e.clientX-r.x)/r.width-.5)*14+'px');leadPhoto.style.setProperty('--float-y',((e.clientY-r.y)/r.height-.5)*9+'px')},{passive:true});
 leadPhoto.addEventListener('pointerleave',()=>{leadPhoto.style.setProperty('--float-x','0px');leadPhoto.style.setProperty('--float-y','0px')});
}
