'use strict';
(() => {
  const catalog = document.querySelector('.pv-catalog');
  if (!catalog) return;
  const cards = [...catalog.querySelectorAll('[data-pv-kind]')];
  const filters = [...catalog.querySelectorAll('[data-pv-category]')];
  const finishes = [...catalog.querySelectorAll('[data-pv-finish]')];
  const status = catalog.querySelector('[role=status]');
  for(const filter of filters) filter.addEventListener('click', () => {
    let count = 0;
    for(const card of cards) {
      card.hidden = filter.dataset.pvCategory !== 'all' && filter.dataset.pvCategory !== card.dataset.pvKind;
      if(!card.hidden) count++;
    }
    for(const ctl of filters) ctl.setAttribute('aria-pressed', String(ctl === filter));
    status.textContent = count === 1 ? '1 conceito encontrado.' : count + ' conceitos encontrados.';
  });
  function setFinish(ctl) {
    catalog.dataset.finish = ctl.dataset.pvFinish;
    for(const img of catalog.querySelectorAll('[data-pv-raw-src]')){
      img.src = ctl.dataset.pvFinish === 'raw' ? img.dataset.pvRawSrc : img.dataset.pvPaintedSrc;
    }
    for(const b of finishes) b.setAttribute('aria-pressed', String(b === ctl));
  }
  setFinish(finishes[1]);
  for(const ctl of finishes) ctl.addEventListener('click', () => setFinish(ctl));
})();
