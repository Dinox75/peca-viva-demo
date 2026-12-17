'use strict';
const links=[...document.querySelectorAll('[data-world]')];
const worlds=Object.fromEntries([...document.querySelectorAll('.chapter')].map(node=>[node.id,node]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function showWorld(id, focus=false) {
  if(!Object.hasOwn(worlds,id))return;
  for(const [key,panel] of Object.entries(worlds)){
    const visible=key===id;
    if(visible&&panel.hidden){panel.hidden=false;panel.classList.add('entered');}
    if(!visible){panel.hidden=true;panel.classList.remove('entered');}
  }
  for(const link of links) {
    if(link.classList.contains('portal'))link.setAttribute('aria-current',String(link.dataset.world===id));
  }
  if(focus)worlds[id].focus({preventScroll:true});
  document.dispatchEvent(new CustomEvent('pv:world',{detail:{id}}));
}
document.documentElement.classList.replace('no-js','js');
const current=location.hash.slice(1);
showWorld(Object.hasOwn(worlds,current)?current:'decoracao');
window.addEventListener('hashchange',()=>showWorld(location.hash==='#galeria'?'decoracao':location.hash.slice(1)));
for(const link of links)link.addEventListener('click',e=>{
  if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const id=link.dataset.world;
  e.preventDefault();showWorld(id,true);
  if(location.hash!=='#'+id)history.pushState(null,'','#'+id);
  worlds[id].scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'start'});
});
window.addEventListener('popstate',()=>showWorld(location.hash==='#galeria'?'decoracao':location.hash.slice(1)));
const hero=document.querySelector('.hero-scene');
if(matchMedia('(pointer:fine)').matches&&!reduce.matches){
  const toys=[...hero.querySelectorAll('.hero-toy')];
  hero.addEventListener('pointermove',e=>{
    const box=hero.getBoundingClientRect(), dy=(e.clientY-box.top)/box.height-.5;
    toys.forEach((toy,i)=>toy.style.setProperty('--parallax',Math.round(dy*(i+1)*10)+'px'));
  },{passive:true});
  hero.addEventListener('pointerleave',()=>toys.forEach(n=>n.style.removeProperty('--parallax')));
}
const range=document.querySelector('#acabamento'), comparison=document.querySelector('#compare'), output=document.querySelector('#valor-cor');
range.addEventListener('input',()=>{
  const val=Number(range.value);
  comparison.style.setProperty('--revealed',val+'%');
  output.value=val+'%';
  range.setAttribute('aria-valuetext',val+' por cento de cor revelada');
});
const spinner=document.querySelector('[data-spin]'), spinStage=document.querySelector('#spin-stage'), poster=document.querySelector('#spin-poster'), note=document.querySelector('#spin-note');
let turntable;
function tell(text){note.textContent=text;note.hidden=!text;}
spinner.addEventListener('click',()=>{
  if(turntable){turntable.remove();turntable=null;poster.hidden=false;spinner.textContent='Girar Aventureiro em 360°';tell('');return;}
  openTurntable();
});
function openTurntable(){
  const panel=document.createElement('div');panel.className='turntable';
  const photo=new Image();photo.alt='Aventureiro: vistas da mesma malha 3D em vários ângulos';
  const tb=document.createElement('input');tb.type='range';tb.min='0';tb.max='15';tb.value='0';tb.setAttribute('aria-label','Giro do Aventureiro');
  const controls=document.createElement('div');controls.className='turn-controls';
  const label=document.createElement('span');label.textContent='Gire para ver outros ângulos';
  const source=(index)=>'./assets/giro-'+String(index).padStart(2,'0')+'.webp';
  let index=0;
  function frame(k){index=(k+16)%16;tb.value=String(index);photo.src=source(index);tb.setAttribute('aria-valuetext',Math.round(index*22.5)+' graus');}
  const step=(caption,direction)=>{
    const b=document.createElement('button');b.type='button';b.textContent=caption;b.addEventListener('click',()=>frame(index+direction));return b;
  };
  tb.addEventListener('input',()=>frame(Number(tb.value)));
  controls.append(step('Anterior',-1),tb,step('Próximo',1));panel.append(photo,label,controls);
  photo.addEventListener('error',()=>{panel.remove();turntable=null;poster.hidden=false;spinner.textContent='Girar Aventureiro em 360°';tell('A prévia de giro não carregou.');},{once:true});
  turntable=panel;poster.hidden=true;spinStage.prepend(panel);frame(0);
  spinner.textContent='Voltar à ilustração';tell('');
}
const form=document.querySelector('#quote-form');
const phone=form.elements.fone;
phone.addEventListener('input',()=>phone.setCustomValidity(''));
for(const anchor of document.querySelectorAll('[data-quote]'))anchor.addEventListener('click',()=>{
  const description=form.elements.descricao;
  if(!description.value.trim()||Object.values(quoteTexts).includes(description.value))description.value=quoteTexts[anchor.dataset.quote]??'';
});
const quoteTexts=Object.fromEntries(['Brasão Horizonte','Ruiva Solar','Axolote Pingo'].map(x=>[x,'Gostaria de saber mais sobre: '+x+'.']));
form.addEventListener('submit',e=>{
  e.preventDefault();
  const digits=phone.value.replace(/\D/g,'').replace(/^55(?=\d{10,11}$)/,'');
  if(!/^\d{10,11}$/.test(digits)){phone.setCustomValidity('Use um telefone de teste com DDD e 10 ou 11 dígitos.');phone.reportValidity();return;}
  const out=form.querySelector('.quote-result');out.hidden=false;
  out.textContent='Simulação concluída. Nenhum dado foi enviado ou guardado.';
});
