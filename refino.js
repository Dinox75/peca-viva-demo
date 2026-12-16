'use strict';
(() => {
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 if(motion.matches||!('IntersectionObserver' in window)) return;
 const cards=[...document.querySelectorAll('.pv-cat-card')];
 const sections=[...document.querySelectorAll('[data-pv-enter]')];
 const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(!isIntersecting)continue;
   if(!motion.matches)target.classList.add('pv-entered');
   observer.unobserve(target);
  }
 },{threshold:.13});
 cards.forEach((card,i)=>card.style.setProperty('--pv-stagger',Math.min((i%3)*48,96)+'ms'));
 [...cards,...sections].forEach(el=>observer.observe(el));
 if(typeof motion.addEventListener==='function')motion.addEventListener('change',()=>{
  if(motion.matches){observer.disconnect();[...cards,...sections].forEach(el=>el.classList.remove('pv-entered'));}
 });
})();
