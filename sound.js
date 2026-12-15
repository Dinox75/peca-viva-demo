'use strict';
(()=>{
 const audio=document.querySelector('#pv-ambient'), button=document.querySelector('#pv-sound');
 if(!audio||!button)return;
 const status=document.querySelector('#pv-sound-status');
 const show=on=>{button.setAttribute('aria-pressed',String(on));button.dataset.playing=String(on)};
 const stop=()=>{audio.pause();show(false)};
 audio.addEventListener('playing',()=>show(true));
 audio.addEventListener('pause',()=>show(false));
 button.addEventListener('click',async()=>{
  if(!audio.paused){stop();status.textContent='Som ambiente pausado.';return;}
  try{await audio.play();status.textContent='Som ambiente ligado.'}
  catch{if(audio.paused){show(false);status.textContent='Não foi possível tocar o som ambiente neste navegador.'}}
 });
 addEventListener('pagehide',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
})();
