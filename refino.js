'use strict';
(() => {
  const gallery=document.querySelector('#galeria');
  const track=gallery.querySelector('.decor-window');
  const slides=[...gallery.querySelectorAll('.decor-slide')];
  const prev=gallery.querySelector('[data-decor-step="-1"]');
  const next=gallery.querySelector('[data-decor-step="1"]');
  const gs=window.gsap, flip=window.Flip, plugin=window.TextPlugin;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  if(gs && flip)gs.registerPlugin(flip);
  if(gs && plugin)gs.registerPlugin(plugin);
  const dim=matchMedia('(max-width: 680px)');
  const motionTiming={carousel:.44,modalIn:.52,modalOut:.34,buttonText:.4,swipe:42};
  let current=0;
  const spacious=matchMedia('(min-width: 1170px)');
  const wrap=(n)=>gs?gs.utils.wrap(0,slides.length,n):((n%slides.length)+slides.length)%slides.length;
  gallery.classList.add('decor-ready');
  function paint(animate=true){
    const step=dim.matches?72:80;
    slides.forEach((slide,index)=>{
      const offset=wrap(index-current+2)-2;
      const focused=index===current;
      const visible=spacious.matches || Math.abs(offset)<=1;
      const button=slide.querySelector('button');
      // Move the far cards off-stage, so the wrap never flashes across the gallery.
      const previousOffset=Number(slide.dataset.offset??offset);
      const jump=Math.abs(previousOffset-offset)>2;
      slide.dataset.offset=offset;
      const x=-50+offset*step;
      const opacity=focused?1:!visible?0:Math.abs(offset)===1?.82:.64;
      const scale=focused?1:Math.abs(offset)===1?.89:.8;
      slide.inert=!visible;
      slide.style.zIndex=String(3-Math.abs(offset));
      slide.style.pointerEvents=visible?'auto':'none';
      button.tabIndex=visible?0:-1;
      if(gs){
        gs.killTweensOf(slide);
        if(jump)gs.set(slide,{xPercent:x,scale,opacity});
        else if(animate&&!motion.matches)gs.to(slide,{xPercent:x,scale,opacity,duration:motionTiming.carousel,ease:'power3.out'});
        else gs.set(slide,{xPercent:x,scale,opacity});
      }else{
        slide.style.transform='translateX('+x+'%) scale('+scale+')';
        slide.style.opacity=opacity;
      }
    });
    gallery.querySelector('.decor-count').textContent=(current+1)+' de '+slides.length;
  }
  function select(index){
    const moveFocus=slides[current].contains(document.activeElement);
    current=wrap(index);
    paint();
    if(moveFocus)slides[current].querySelector('button').focus({preventScroll:true});
  }
  function step(n){select(current+n);}
  paint(false);
  for(const size of [dim,spacious])size.addEventListener('change',()=>paint(false));
  prev.addEventListener('click',()=>step(-1));
  next.addEventListener('click',()=>step(1));
  gallery.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    step(e.key==='ArrowRight'?1:-1);
  });
  let start=null, blockClickUntil=0;
  track.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0)return;
    start={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  track.addEventListener('pointercancel',()=>{start=null;});
  track.addEventListener('pointerleave',e=>{if (e.pointerType==='mouse')start=null;});
  track.addEventListener('pointerup',e=>{
    if(start?.id!==e.pointerId)return;
    const dx=e.clientX-start.x, dy=e.clientY-start.y;
    start=null;
    if(Math.abs(dx)<motionTiming.swipe || Math.abs(dx)<Math.abs(dy)*1.35)return;
    blockClickUntil=performance.now()+350;
    step(dx<0?1:-1);
  });
  track.addEventListener('click',e=>{
    if(performance.now()<blockClickUntil){e.preventDefault();e.stopPropagation();}
  },true);

  const dialog=document.querySelector('#decor-dialog');
  const full=dialog.querySelector('#decor-full');
  const title=dialog.querySelector('h2');
  const close=dialog.querySelector('[data-decor-close]');
  const note=dialog.querySelector('[data-decor-note]');
  const quote=dialog.querySelector('[data-decor-quote]');
  const views=[...dialog.querySelectorAll('[data-decor-view]')];
  const stage=dialog.querySelector('.decor-context');
  const room=stage.querySelector('.room-photo');
  const roomCaptions={parede:'na parede',comoda:'sobre uma cômoda',geladeira:'numa geladeira'};
  let picked=null, origin=null, closing=false;
  function view(location,animate=true){
    if(!picked)return;
    const author=picked.dataset.decor==='horizonte';
    stage.dataset.context=location;
    const isClose=location==='vitrine';
    room.hidden=isClose;
    if(!isClose)room.src='./assets/ambientes/'+location+'.webp';
    if(!author)full.src='./assets/relevos/'+picked.dataset.decor+'-'+location+'.webp';
    stage.querySelector('figcaption').textContent=isClose?'Render do modelo 3D':'Simulação em ambiente';
    full.alt=isClose?'Detalhe do relevo em 3D: '+title.textContent:title.textContent+' '+roomCaptions[location]+' em uma simulação';
    views.forEach(v=>v.setAttribute('aria-pressed',String(v.dataset.decorView===location)));
    if(animate&&gs&&!motion.matches)gs.fromTo([room,full],{opacity:.5},{opacity:1,duration:.24,overwrite:'auto',clearProps:'opacity'});
  }
  for(const slide of slides){
    const card=slide.querySelector('button');
    card.addEventListener('click',()=>{
      if(dialog.open)return;
      picked=card;
      origin=card.querySelector('img');
      title.textContent=card.getAttribute('aria-label').replace(/^Ampliar brasão /,'');
      full.src=origin.getAttribute('src');
      const isHome=card.dataset.decor==='horizonte';
      quote.hidden=!isHome;
      views.find(v=>v.dataset.decorView==='vitrine').hidden=isHome;
      note.textContent=isHome?'Projeto autoral. As cenas ilustram como a peça pode ficar em casa. Tamanho e fixação são definidos no orçamento.':'Peça renderizada a partir do modelo 3D. Estudo visual não oficial, sem venda e ainda não impresso.';
      view('parede',false);
      document.body.classList.add('modal-open');
      dialog.showModal();
      if(gs&&flip&&!motion.matches){
        const fitted=flip.fit(full,origin,{getVars:true,scale:true});
        if(fitted)gs.fromTo(full,fitted,{x:0,y:0,scaleX:1,scaleY:1,rotation:0,duration:motionTiming.modalIn,ease:'power3.inOut',clearProps:'transform',overwrite:true});
      }
    });
  }
  function dismiss(animate=true){
    if(!dialog.open||closing)return;
    closing=true;
    if(gs)gs.killTweensOf(full);
    if(animate&&gs&&flip&&!motion.matches&&origin?.isConnected){
      flip.fit(full,origin,{scale:true,duration:motionTiming.modalOut,ease:'power2.inOut',onComplete:()=>dialog.close()});
    }else dialog.close();
  }
  close.addEventListener('click',()=>dismiss());
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
  dialog.addEventListener('click',e=>{if(e.target===dialog)dismiss();});
  dialog.addEventListener('close',()=>{
    document.body.classList.remove('modal-open');
    full.removeAttribute('style');
    closing=false;
    if(location.hash!=='#orcamento')picked?.focus({preventScroll:true});
  });
  views.forEach(button=>button.addEventListener('click',()=>{if(!closing)view(button.dataset.decorView);}));
  quote.addEventListener('click',e=>{
    e.preventDefault();
    const field=document.querySelector('#quote-form [name="descricao"]');
    if(!field.value.trim()||/^Gostaria de saber mais sobre: .+\.$/.test(field.value)) field.value='Gostaria de saber mais sobre: Brasão Horizonte.';
    dismiss(false);
    requestAnimationFrame(()=>{
      if(location.hash!=='#orcamento')history.pushState(null,'','#orcamento');
      document.querySelector('#orcamento').scrollIntoView({behavior:motion.matches?'instant':'smooth'});
      document.querySelector('#quote-form [name="nome"]').focus({preventScroll:true});
    });
  });
  const menus=[...document.querySelectorAll('.nav-worlds')];
  const extra=menus.at(-1);
  document.addEventListener('pointerdown',e=>{if(extra?.open&&!extra.contains(e.target))extra.open=false;});
  menus.forEach(menu=>{
    menu.addEventListener('toggle',()=>{
      if(!menu.open)return;
      menus.filter(m=>m!==menu).forEach(m=>{m.open=false;});
      if(menu===extra&&gs&&!motion.matches)gs.fromTo(menu.querySelector('.nav-panel'),{opacity:0,y:-7},{opacity:1,y:0,duration:.23,overwrite:true,clearProps:'opacity,transform'});
    });
    menu.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus();}});
    menu.querySelector('.nav-panel').addEventListener('click',e=>{if(e.target.closest('a'))menu.open=false;});
  });
  const mark=document.querySelector('.studio-mark');
  const markArt=mark?.querySelector('img');
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  if(gs&&markArt){
    const setX=gs.quickTo(markArt,'rotationX',{duration:.44,ease:'power3.out'});
    const setY=gs.quickTo(markArt,'rotationY',{duration:.44,ease:'power3.out'});
    const reset=()=>{setX(0);setY(0);};
    mark.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse'||!fine.matches||motion.matches)return;
      const box=mark.getBoundingClientRect();
      setX((.5-(e.clientY-box.top)/box.height)*19);
      setY(((e.clientX-box.left)/box.width-.5)*24);
    });
    mark.addEventListener('pointerleave',reset);
    motion.addEventListener('change',reset);
  }
  const form=document.querySelector('#quote-form');
  const result=form.querySelector('.quote-result');
  const button=form.querySelector('.submit-motion');
  const label=button.querySelector('span');
  function setLabel(value){
    button.setAttribute('aria-label',value);
    if(gs&&plugin&&!motion.matches){
      gs.killTweensOf(label);
      gs.to(label,{text:{value,delimiter:' '},duration:motionTiming.buttonText,ease:'none'});
    }else label.textContent=value;
  }
  form.addEventListener('submit',()=>{
    if(result.textContent&&!form.elements.fone.validationMessage)setLabel('Pedido simulado');
  });
  form.addEventListener('input',()=>{if(result.textContent){result.textContent='';setLabel('Simular pedido');}});
})();
