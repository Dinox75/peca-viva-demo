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
  function paintImage(img) {
    const card = img.closest('[data-pv-crest]');
    const raw = catalog.dataset.finish === 'raw';
    const split = card?.dataset.pvCrestCurrent === 'four';
    img.src = split
      ? (raw ? img.dataset.pvSplitRaw : img.dataset.pvSplitPainted)
      : (raw ? img.dataset.pvRawSrc : img.dataset.pvPaintedSrc);
    if (card) {
      const view = split ? 'em quatro quadrantes' : 'montado';
      img.alt = 'Brasão ' + card.dataset.pvCrest + ', ' + view + (raw ? ', sem pintura' : ', pintado');
      card.querySelector('[data-pv-crest-caption]').textContent = 'Render • ' + view;
    }
  }
  for (const card of cards.filter(e => e.hasAttribute('data-pv-crest'))) {
    const buttons = [...card.querySelectorAll('[data-pv-crest-view]')];
    for (const button of buttons) button.addEventListener('click', () => {
      card.dataset.pvCrestCurrent = button.dataset.pvCrestView;
      for (const other of buttons) other.setAttribute('aria-pressed', String(other === button));
      paintImage(card.querySelector('img'));
    });
  }
  function setFinish(ctl) {
    catalog.dataset.finish = ctl.dataset.pvFinish;
    for(const img of catalog.querySelectorAll('[data-pv-raw-src]')) paintImage(img);
    for(const b of finishes) b.setAttribute('aria-pressed', String(b === ctl));
  }
  setFinish(finishes[1]);
  for(const ctl of finishes) ctl.addEventListener('click', () => setFinish(ctl));
})();
