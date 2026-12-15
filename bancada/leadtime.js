(function (root) {
'use strict';
function estimate(input) {
 const read=(key, min, max, integer=false)=>{
  if(input[key]==null||String(input[key]).trim()==='')throw RangeError(key);
  const value=Number(input[key]);
  if(!Number.isFinite(value)||value<min||value>max||(integer&&!Number.isInteger(value)))throw RangeError(key);
  return value;
 };
 const pieces=read('pieces',1,500,true);
 const segmented=input.segmented===true||input.segmented==='on';
 const lots=read('lots',1,1000,true);
 const hoursPerLot=read('hoursPerLot',.1,500);
 const queue=read('queue',0,1000);
 const buffer=read('buffer',0,100);
 const dailyPrinter=read('dailyPrinter',.25,24);
 const dailyBench=read('dailyBench',.25,24);
 const finish=read('finish',0,6000);
 const assembly=segmented?read('assembly',0,6000):0;
 const segments=segmented?read('segments',2,100,true):1;
 const print=lots*hoursPerLot;
 const reserve=print*buffer/100;
 const bench=pieces*(finish+assembly)/60;
 const days=(print+queue+reserve)/dailyPrinter+bench/dailyBench;
 return {print,reserve,queue,bench,segments:segments*pieces,days:Math.max(1,Math.ceil(days-1e-9))};
}
const field=(key,label,value,min,max,step=1)=>'<label>'+label+'<input required type="number" name="'+key+'" value="'+value+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>';
function markup(){
 return `<section class="card pv-lead" aria-labelledby="pv-lead-title">
  <span class="pill">Estimativa interna</span><h2 id="pv-lead-title">Prazo de produção</h2>
  <p class="muted">Informe o tempo do fatiador por bandeja. Se os lotes durarem tempos diferentes, use o tempo médio. O arquivo 3D sozinho não indica o prazo.</p>
  <form class="pv-lead-form">
   <fieldset><legend>Fila e impressão</legend><div class="pv-lead-fields">
    ${field('pieces','Peças finais',1,1,500)}
    ${field('lots','Lotes / bandejas',1,1,1000)}
    ${field('hoursPerLot','Horas por lote no fatiador',5,.1,500,.05)}
    ${field('queue','Horas de fila na impressora',0,0,1000,.25)}
    ${field('buffer','Reserva para reimpressão (%)',20,0,100)}
    ${field('dailyPrinter','Horas disponíveis de impressora / dia',8,.25,24,.25)}
   </div></fieldset>
   <fieldset><legend>Acabamento e montagem</legend><div class="pv-lead-fields">
    ${field('finish','Minutos de acabamento por peça',45,0,6000)}
    ${field('dailyBench','Horas disponíveis de bancada / dia',2,.25,24,.25)}
   </div><label class="pv-lead-check"><input name="segmented" type="checkbox"> A peça é dividida em partes, como um painel de parede</label>
   <div class="pv-lead-fields" data-pv-segments hidden>
    ${field('segments','Partes por peça final',4,2,100)}
    ${field('assembly','Minutos de montagem por peça final',30,0,6000)}
   </div><p class="muted" data-pv-segments-note hidden>Já inclua todas as partes no tempo e na quantidade de lotes do fatiador. A quantidade de partes aqui só ajuda na conferência.</p></fieldset>
   <button type="submit" class="pv-lead-run">Estimar prazo</button>
   <output class="pv-lead-output" role="status" aria-live="polite"></output>
  </form>
  <p class="muted">Planejamento de dias de trabalho, não data prometida. Some separadamente secagem, aprovação do cliente, dias sem operação e frete. O cálculo considera impressão e trabalho manual em sequência, sem presumir sobreposição.</p>
 </section>`;
}
function install(view) {
 if(!view)return;
 function sync(){
  const slot=view.querySelector('[data-pv-leadtime]');
  if(!slot||slot.firstChild)return;
  slot.innerHTML=markup();
  const f=slot.querySelector('form'), out=slot.querySelector('output');
  const toggle=()=>{
   const visible=f.elements.segmented.checked;
   for(const el of slot.querySelectorAll('[data-pv-segments],[data-pv-segments-note]'))el.hidden=!visible;
   for(const el of slot.querySelectorAll('[data-pv-segments] input'))el.disabled=!visible;
  };
  const format=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2});
  const show=()=>{
   try {
    const result=estimate(Object.fromEntries(new FormData(f)));
    out.textContent=result.days+(result.days===1?' dia estimado. ':' dias estimados. ')+
     format.format(result.print)+' h de impressão + '+format.format(result.reserve)+' h de reserva + '+
     format.format(result.queue)+' h de fila + '+format.format(result.bench)+' h de bancada.'+
     (f.elements.segmented.checked?' Conferência: '+result.segments+' partes no total.':'');
   } catch {out.textContent='Confira os valores preenchidos.';}
  };
  f.addEventListener('change',e=>{if(e.target===f.elements.segmented)toggle();out.textContent='';});
  f.addEventListener('submit',e=>{e.preventDefault();show();});
  toggle();
 }
 new MutationObserver(sync).observe(view,{childList:true});
 sync();
}
if(typeof module==='object'&&module.exports)module.exports={estimate};
else install(root.document.querySelector('#view'));
})(typeof window==='undefined'?null:window);
