(function(root){
'use strict';
function cents(v){return Math.round((v+Number.EPSILON)*100)}
function estimate(d){
 const n=(k)=>{const v=Number(d[k]||0);if(!Number.isFinite(v)||v<0||v>1000000)throw new Error('Revise os valores: informe números não negativos.');return v};
 const spool=n('spool'),grams=n('grams'),loss=n('loss'),rate=n('kwh'),watts=n('watts'),hours=n('machine'),pay=n('hourly'),work=n('labor'),finish=n('finish'),packing=n('packing'),fixed=n('fixed'),fee=n('fee')/100,target=n('target')/100;
 const parts={Filamento:cents(spool*(grams+loss)/1000),Energia:cents(rate*watts/1000*hours),'Mão de obra':cents(pay*work),Acabamento:cents(finish),Embalagem:cents(packing),'Taxa fixa':cents(fixed)};
 const cost=Object.values(parts).reduce((a,b)=>a+b,0),marginMode=d.mode!=='markup';
 if(fee>=1||marginMode&&fee+target>=1)throw new Error('A taxa percentual e a margem precisam somar menos de 100%.');
 const minimum=marginMode?Math.ceil(cost/(1-fee-target)-1e-8):Math.ceil(cost*(1+target)/(1-fee)-1e-8);
 if(!Number.isSafeInteger(minimum)||minimum>100000000)throw new Error('O preço sugerido ultrapassa o limite da simulação.');
 let suggested=minimum;
 const profitFor=sale=>sale-Math.round(sale*fee)-cost;
 // Keep the target after rounding the processor fee to a cent.
 while(suggested&&(marginMode?profitFor(suggested)+1e-8<suggested*target:profitFor(suggested)+1e-8<cost*target))suggested++;
 const sale=d.sale==null||d.sale===''?suggested:cents(n('sale'));
 return {parts,cost,suggested,sale,percentFee:Math.round(sale*fee),net:profitFor(sale),margin:sale?profitFor(sale)/sale:0};
}
function split(net,raw){
 if(raw.every(v=>v===''))return null;
 const ws=raw.map(v=>Math.round(Number(v)*100));
 if(raw.some(v=>v==='')||!ws.every(v=>Number.isInteger(v)&&v>=0&&v<=10000)||ws.reduce((a,b)=>a+b,0)!==10000)throw new Error('Preencha os quatro percentuais, somando 100%. Use zero onde não houver divisão.');
 if(net<=0)return [];
 const portions=ws.map(w=>net*w);
 const out=portions.map(x=>Math.floor(x/10000));
 const order=out.map((_,i)=>i).sort((a,b)=>(portions[b]%10000)-(portions[a]%10000)||a-b);
 const rem=net-out.reduce((a,b)=>a+b,0);
 for(let i=0;i<rem;i++)out[order[i]]++;return out;
}
const fields=[
 ['spool','Rolo de 1 kg (R$)'],['grams','Peça e suportes (g)'],['loss','Perda extra prevista (g)'],
 ['kwh','Tarifa de energia (R$/kWh)'],['watts','Consumo médio (W)'],['machine','Tempo de impressão (h)'],
 ['hourly','Mão de obra (R$/h)'],['labor','Tempo manual (h)'],['finish','Insumos de acabamento (R$)'],
 ['packing','Embalagem (R$)'],['fixed','Taxa fixa por venda (R$)'],['fee','Taxa sobre a venda (%)'],
 ['target','Meta (%)'],['sale','Preço praticado (R$, opcional)']
];
function form(team){
 return '<form id="price-estimate" class="pricing-form"><fieldset><legend>Custos da peça</legend><div class="pricing-fields">'+fields.slice(0,10).map(([name,label])=>input(name,label)).join('')+'</div></fieldset><fieldset><legend>Taxas e preço</legend><div class="pricing-fields">'+fields.slice(10,12).map(([name,label])=>input(name,label)).join('')+'<label>Tipo de meta<select name="mode"><option value="margin">Margem sobre o preço</option><option value="markup">Ganho sobre o custo (markup)</option></select></label>'+fields.slice(12).map(([name,label])=>input(name,label)).join('')+'</div><p class="muted">Deixe o preço praticado em branco para simular com o preço sugerido.</p></fieldset><fieldset><legend>Divisão opcional</legend><div class="pricing-fields">'+team.map(([name],i)=>input('p'+i,name+' (%)')).join('')+'</div><p class="muted">Sem percentual padrão. Se decidir simular a divisão, informe os quatro valores e some 100%.</p></fieldset><button class="cta">Calcular preço e lucro</button><output id="price-result" aria-live="polite"></output></form>';
}
function input(name,label){return '<label>'+label+'<input name="'+name+'" type="number" min="0" step="0.01" inputmode="decimal" placeholder="'+(name==='sale'?'Usar sugerido':'0')+'"></label>'}
const api={estimate,split,form};if(typeof module==='object'&&module.exports)module.exports=api;else root.BancadaPricing=api;
})(globalThis);
