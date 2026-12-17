'use strict';
(() => {
 const story=document.querySelector('.solar-story');
 if(!story)return;
 const stage=story.querySelector('.solar-stage'), figure=story.querySelector('.solar-figure');
 const canvas=story.querySelector('.solar-canvas'), art=story.querySelector('.solar-fallback');
 const ctx=canvas.getContext('2d'), buttons=[...story.querySelectorAll('[data-solar]')];
 const title=story.querySelector('[data-solar-copy]'), description=story.querySelector('[data-solar-description]');
 const captions=[
  ['Da primeira camada ao acabamento.','Role para girar a figura e acompanhar a passagem do PLA cru à pintura à mão.'],
  ['A peça ganha cor.','O cobre aparece no cabelo, o verde-petróleo nas dobras e o dourado na base.'],
  ['Pronta para a prateleira.','A mesma figura, agora colorida. Volte a qualquer etapa para comparar o acabamento.']
 ];
 const lib=window.gsap, st=window.ScrollTrigger;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const wide=matchMedia('(min-width: 701px)');
 const short=matchMedia('(max-height:530px)');
 const sheets=new Map();
 const sequence={width:576,height:672,frames:73,tiles:9,columns:3,scrub:.35};
 const degreesPerFrame=360/(sequence.frames-1);
 let active=false,lastFrame=-1,current=0,lastCaption=-1,driver=null,animation=null;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
 function load(index){
  if(index<0||index>=Math.ceil(sequence.frames/sequence.tiles)||sheets.has(index))return;
  const image=new Image(), entry={image,ready:false};
  sheets.set(index,entry);
  image.onload=()=>{if(sheets.get(index)===entry){entry.ready=true;draw(current);}};
  image.onerror=()=>{entry.failed=true;};
  image.src='./assets/solar/giro-'+index+'.webp';
 }
 function draw(progress){
  if(!active||!ctx||!story.classList.contains('solar-animated'))return;
  const frame=Math.round(progress*(sequence.frames-1)), sheet=Math.floor(frame/sequence.tiles);
  for(const i of sheets.keys())if(Math.abs(i-sheet)>1)sheets.delete(i);
  load(sheet);
  if(frame%sequence.tiles>=5)load(sheet+1);
  if(frame%sequence.tiles<=3)load(sheet-1);
  const entry=sheets.get(sheet);
  if(entry?.failed){canvas.hidden=true;story.dataset.paintedFrame='false';lastFrame=-1;return;}
  if(!entry?.ready||lastFrame===frame)return;
  const {width:w,height:h,columns}=sequence,tile=frame%sequence.tiles;
  ctx.clearRect(0,0,w,h);ctx.drawImage(entry.image,(tile%columns)*w,Math.floor(tile/columns)*h,w,h,0,0,w,h);
  canvas.hidden=false;story.dataset.paintedFrame='true';canvas.dataset.angle=String(frame*degreesPerFrame);lastFrame=frame;
 }
 function render(progress){
  current=clamp(progress);
  const phase=current>=.81?2:current>=.28?1:0;
  if(phase!==lastCaption){
   const [lead,blurb]=captions[phase];title.textContent=lead;description.textContent=blurb;
   for(let i=0;i<buttons.length;i++)buttons[i].setAttribute('aria-pressed',String(i===phase));
   lastCaption=phase;
  }
  story.style.setProperty('--p',current.toFixed(4));story.style.setProperty('--paint',smooth(current,.12,.78).toFixed(4));
  story.dataset.progress=current.toFixed(3);
  const motion=story.classList.contains('solar-animated'), travel=smooth(current,.03,.62), finale=smooth(current,.67,.99);
  if(motion&&lib)lib.set(figure,{xPercent:wide.matches?-17*travel+9*finale:-5*travel+5*finale,yPercent:-4*travel-1*finale,scale:1+.08*travel-.03*finale});
  if(!motion||canvas.hidden){
   const path=current>=.30?'./assets/solar-hd-pintada.webp':'./assets/solar-hd-pla.webp';
   if(art.getAttribute('src')!==path){art.src=path;art.alt=current>=.3?'Ruiva Solar com pintura colorida':'Ruiva Solar impressa em PLA cinza';}
  }
  draw(current);
 }
 function config(){
  driver?.kill();driver=null;animation?.kill();animation=null;
  const animated=Boolean(lib&&st&&ctx&&!reduce.matches&&!short.matches);
  story.classList.toggle('solar-animated',animated);
  if(!animated){canvas.hidden=true;story.dataset.paintedFrame='false';lastFrame=-1;lib?.set(figure,{clearProps:'transform'});render(current);return;}
  // The GSAP image-sequence pattern: one numeric playhead scrubbed by scroll.
  // Sticky positioning remains native CSS, so no spacer or trapped scroll.
  const playhead={value:0};
  animation=lib.to(playhead,{value:1,ease:'none',duration:1,onUpdate:()=>render(playhead.value),paused:true});
  driver=st.create({trigger:story,start:'top top',end:'bottom bottom',scrub:sequence.scrub,animation,onRefresh:self=>render(self.progress)});
  render(driver.progress);
 }
 active=typeof IntersectionObserver==='undefined';
 if(!active){
  const observer=new IntersectionObserver(([entry])=>{active=entry.isIntersecting;if(active&&story.classList.contains('solar-animated')){load(0);draw(current);}},{rootMargin:'310px'});
  observer.observe(story);
 }
 for(const button of buttons)button.addEventListener('click',()=>{
  const p=Number(button.dataset.solar);
  if(driver){window.scrollTo({top:driver.start+p*(driver.end-driver.start),behavior:'smooth'});}
  else render(p);
 });
 if(lib&&st)lib.registerPlugin(st);
 config();
 for(const media of [reduce,short])media.addEventListener('change',config);
 wide.addEventListener('change',()=>render(current));

 const menu=document.querySelector('.nav-worlds');
 if(menu){
  const list=menu.querySelector('.nav-panel'), trigger=menu.querySelector('summary');
  const close=returnFocus=>{if(!menu.open)return;menu.open=false;if(returnFocus)trigger.focus();};
  document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target))close(false);});
  menu.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){e.preventDefault();close(true);}});
  list.addEventListener('click',e=>{if(e.target.closest('a'))close(false);});
  menu.addEventListener('toggle',()=>{
   if(!menu.open||!lib||reduce.matches)return;
   lib.killTweensOf([list,...list.children]);
   const timeline=lib.timeline({defaults:{ease:'power2.out'}});
   timeline.fromTo(list,{autoAlpha:0,y:-9,scale:.96},{autoAlpha:1,y:0,scale:1,duration:.22,clearProps:'all'})
    .fromTo(list.children,{opacity:0,y:5},{opacity:1,y:0,duration:.19,stagger:.036,clearProps:'all'},.055);
  });
 }
 if(!lib)return;
 const mm=lib.matchMedia();
 mm.add('(prefers-reduced-motion: no-preference)',()=>{
  document.documentElement.classList.add('gsap-ui');
  function animateWorld(e){
   const panel=document.getElementById(e.detail.id);
   if(!panel||panel.hidden)return;
   const targets=[panel.querySelector('.scene-copy'),panel.querySelector('.scene-art'),panel.querySelector('.example,.decor-gallery')].filter(Boolean);
   lib.killTweensOf(targets);lib.fromTo(targets,{opacity:.48,y:14},{opacity:1,y:0,duration:.52,stagger:.065,ease:'power2.out',clearProps:'opacity,transform'});
  }
  document.addEventListener('pv:world',animateWorld);
  const disposers=[];
  for(const el of document.querySelectorAll('.pill,.portal,.solar-controls button')){
   const hover=()=>lib.to(el,{y:-3,scale:1.024,duration:.22,ease:'power2.out',overwrite:true});
   const rest=()=>lib.to(el,{y:0,scale:1,duration:.3,ease:'power2.out',overwrite:true,clearProps:'transform'});
   const press=()=>lib.to(el,{scale:.966,duration:.13,ease:'power2.out',overwrite:true});
   const handlers={pointerenter:e=>{if(e.pointerType==='mouse')hover();},pointerleave:rest,pointerdown:press,pointerup:rest,pointercancel:rest,blur:rest};
   for(const [type,fn] of Object.entries(handlers))el.addEventListener(type,fn);
   disposers.push(()=>{for(const [type,fn] of Object.entries(handlers))el.removeEventListener(type,fn);lib.killTweensOf(el);lib.set(el,{clearProps:'transform'});});
  }
  for(const el of document.querySelectorAll('.section-head,.process>div,.quote>div'))if(st)lib.fromTo(el,{y:19,opacity:.78},{y:0,opacity:1,duration:.48,ease:'power2.out',clearProps:'opacity,transform',scrollTrigger:{trigger:el,start:'top 90%',once:true}});
  return()=>{document.documentElement.classList.remove('gsap-ui');document.removeEventListener('pv:world',animateWorld);for(const dispose of disposers)dispose();};
 });
})();
