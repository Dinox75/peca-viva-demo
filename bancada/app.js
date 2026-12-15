'use strict';
const stages=['Orçamento','Impressão','Acabamento','Pintura','Envio','Enviado'];
const team=[['Organização','Custos e planejamento'],['Atendimento','Pedidos de exemplo'],['Produção','Impressão e montagem'],['Pintura','Cores e acabamento']];
const key='pv-public-demo:v1:records';
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const esc=(s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl=n=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(n);
const initial={orders:[{id:'PV-010',name:'Cliente fictício',project:'Guardião da Serra',size:'18 cm',finish:'Pintura à mão',stage:3},{id:'PV-011',name:'Cliente fictício',project:'Miniatura de expedição',size:'12 cm',finish:'PLA cinza',stage:0},{id:'PV-009',name:'Cliente fictício',project:'Totem da oficina',size:'9 cm',finish:'Fosco',stage:5}],materials:[],records:[],contributions:[]};
let page=0,filter='all';
const $=(q)=>document.querySelector(q), menus=['Pedidos','Equipe','Materiais','Biblioteca','Oficina','Financeiro'];
function state(){const s=read(key,structuredClone(initial));if(!Array.isArray(s.orders))return structuredClone(initial);
 return {...s,orders:Demo.orders()}}
function save(s){try{localStorage.setItem(key,JSON.stringify(s));return true}catch{alert('Não foi possível gravar dados neste navegador.');return false}}
function change(fn){const s=state();fn(s);if(save(s))render()}
const heading=(h,p)=>'<section class="intro"><h1>'+h+'</h1><p>'+p+'</p></section>';
const icon=(i)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+[
 '<rect x="5" y="4" width="14" height="16" rx="2"/><path d="M8 9h8m-8 4h8m-8 4h5"/>',
 '<circle cx="9" cy="8" r="3"/><path d="M3 19v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M16 5a3 3 0 0 1 0 6m2 3a4 4 0 0 1 3 4v1"/>',
 '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm-8 4.5 8 4.5 8-4.5M12 12v9"/>',
 '<path d="M4 5a6 6 0 0 1 8 1 6 6 0 0 1 8-1v14a6 6 0 0 0-8 1 6 6 0 0 0-8-1Zm8 1v14"/>',
 '<path d="m15 14-5-5 6-6h5v5Zm-5-5-2 2 5 5 2-2m-2 2-5 5H3v-5l5-5"/>',
 '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18m-13 5h4"/>'
][i]+'</svg>';
function orders(s){
 const tile=(label,n,note,i)=>'<article class="tile"><div class="tile-top"><span>'+label+'</span><span class="metric-icon">'+icon(i)+'</span></div><b>'+n+'</b><small>'+note+'</small></article>';
 const shown=s.orders.filter(o=>filter==='all'||o.stage===Number(filter));
 const rows=shown.map(o=>'<tr><td data-label="Peça"><strong>'+esc(o.project)+'</strong><small>'+esc(o.id)+'</small></td><td data-label="Cliente">'+esc(o.name||'—')+([o.contactEmail,o.contactWhatsapp].filter(Boolean).length?'<small>'+esc([o.contactEmail,o.contactWhatsapp].filter(Boolean).join(' · '))+'</small>':'')+'</td><td data-label="Especificação">'+esc([o.size,o.finish].filter(Boolean).join(' · ')||'Não informada')+'</td><td data-label="Etapa"><span class="pill stage-'+o.stage+'">'+stages[o.stage]+'</span></td><td data-label="Próxima ação">'+(Demo.canMove(o.stage)?'<button class="next" data-next="'+esc(o.id)+'">Mover para '+stages[o.stage+1]+'</button>':'<span class="muted">Concluído</span>')+'</td></tr>').join('');
 return heading('Pedidos da oficina','Acompanhe cada peça da entrada do orçamento à entrega.')+Demo.banner()+'<button type="button" data-demo-reset class="secondary">Restaurar exemplos</button>'+'<div class="tiles">'+tile('Orçamentos',s.orders.filter(o=>o.stage===0).length,'Aguardam início de produção',0)+tile('Em produção',s.orders.filter(o=>o.stage>0&&o.stage<5).length,'Da impressão ao envio',2)+tile('Enviados',s.orders.filter(o=>o.stage===5).length,'Pedidos concluídos',5)+'</div><section class="order-board" aria-labelledby="orders-title"><div class="board-bar"><div><h2 id="orders-title">Lista de pedidos</h2><p class="muted">'+shown.length+(shown.length===1?' pedido nesta visão':' pedidos nesta visão')+'</p></div><label>Filtrar etapa<select id="filter"><option value="all">Todas as etapas</option>'+stages.map((x,i)=>'<option value="'+i+'"'+(filter===String(i)?' selected':'')+'>'+x+'</option>').join('')+'</select></label></div>'+(rows?'<table><thead><tr><th scope="col">Peça / pedido</th><th scope="col">Cliente</th><th scope="col">Especificação</th><th scope="col">Etapa</th><th scope="col">Próxima ação</th></tr></thead><tbody>'+rows+'</tbody></table>':'<p class="empty">Nenhum pedido nesta etapa.</p>')+'</section>'
}
function register(title,desc,data,fields,button){return '<section class="panel"><h2>'+title+'</h2><p class="muted">'+desc+'</p><form data-add="'+data+'">'+fields+'<button class="cta">'+button+'</button></form><div class="grid">'+state()[data].map(x=>'<article class="card">'+Object.values(x).filter(v=>v!==undefined).map(esc).join(' · ')+'</article>').join('')+'</div></section>'}
const field=(name,label,type='text')=>'<label>'+label+'<input required name="'+name+'" type="'+type+'" '+(type==='number'?'min="0.01" step="0.01"':'maxlength="100"')+'></label>';
function finance(){return heading('Financeiro','Simule antes de decidir. Sem emissão de nota ou movimentação bancária.')+'<section class="card pricing"><h2>Preço e lucro por peça</h2><p class="muted">Inclua os suportes no peso e lance só as perdas extras no outro campo. Aportes e recebimentos reais não entram de novo nesta simulação.</p>'+BancadaPricing.form(team)+'</section><div data-pv-leadtime></div>'+register('Aportes','Simule um aporte sem usar nomes ou valores reais.','contributions',field('name','Pessoa')+field('value','Valor (R$)','number'),'Registrar aporte')+register('Recebimentos e notas','Use referências inventadas. A demo não emite documentos nem cobra.','records',field('order','Pedido')+'<label>Tipo<select name="type"><option>Recebimento</option><option>Nota fiscal</option></select></label>'+field('reference','Referência ou número')+field('value','Valor (R$)','number'),'Registrar documento')}
const palette={coat:'#ba693f',visor:'#26bcb9',pants:'#657443'};
let paints={...palette}, painted=false, figure=null, rawPixels=null, regionMap=null;
const outlines={
 coat:[[340,222],[394,213],[429,188],[500,204],[567,164],[598,180],[604,228],[646,244],[704,297],[734,376],[774,486],[755,531],[687,566],[655,598],[644,674],[541,703],[344,687],[305,673],[185,663],[191,606],[226,540],[240,489],[279,437],[302,360],[300,318],[332,271]],
 visor:[[424,114],[439,99],[472,87],[528,81],[544,91],[550,114],[546,133],[523,134],[482,128],[454,134],[430,126]],
 pants:[[357,663],[449,681],[572,692],[638,655],[655,677],[664,758],[664,821],[661,875],[679,958],[697,1038],[703,1134],[683,1197],[642,1189],[589,1200],[566,1144],[555,1064],[543,1000],[518,916],[478,822],[441,770],[399,880],[368,956],[346,1024],[334,1088],[301,1089],[237,1094],[226,1058],[231,1007],[219,936],[244,864],[264,805],[287,744],[316,684]]
};
function zoneIndex(x,y,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let [a,b]=poly[i],[c,d]=poly[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside}return inside}
function workshop(){return heading('Oficina virtual','Teste a pintura sobre uma imagem fotorrealista da própria figura. É uma prévia visual, não edição de STL.')+'<div class="workshop-grid"><figure class="card painting"><div class="preview-top"><span class="pill" id="paint-mode">PLA cinza</span><span>Guardião da Serra</span></div><canvas id="canvas" width="600" height="900" role="img" aria-label="Guardião da Serra no simulador de pintura"></canvas><figcaption id="paint-status" aria-live="polite">Carregando a figura…</figcaption></figure><div class="card paint-panel"><h2>Paleta da peça</h2><p>Escolha as cores e compare com o PLA cru, mantendo a luz e os detalhes da figura.</p><div class="row" aria-label="Visualização"><button data-show="raw" aria-pressed="'+!painted+'">PLA cinza</button><button data-show="paint" aria-pressed="'+painted+'">Pintada</button></div><div class="paint-swatches">'+[['coat','Jaqueta'],['visor','Visor'],['pants','Calça']].map(([id,n])=>'<label>'+n+'<input type="color" value="'+paints[id]+'" data-zone="'+id+'"></label>').join('')+'</div><div class="row"><button id="paint-reset">Restaurar paleta</button><button class="cta" id="download" disabled>Baixar prévia PNG</button></div></div></div>'}
function preparePhoto(){
 const canvas=$('#canvas');if(!canvas)return;
 if(rawPixels){drawPhoto();return}
 if(!figure){figure=new Image();figure.onload=preparePhoto;figure.onerror=()=>{const status=$('#paint-status');if(status)status.textContent='Não consegui carregar a figura. Reabra a página para tentar novamente.'};figure.src='../figure.webp';return}
 if(!figure.complete||!figure.naturalWidth)return;
 const ctx=canvas.getContext('2d',{willReadFrequently:true}), w=canvas.width,h=canvas.height;
 ctx.drawImage(figure,0,0,w,h);rawPixels=ctx.getImageData(0,0,w,h);regionMap=new Uint8Array(w*h);
 const d=rawPixels.data, entries=Object.entries(outlines);
 for(let i=0;i<w*h;i++){const k=i*4;if(d[k+3]<12)continue;const x=(i%w)*1024/w,y=Math.floor(i/w)*1536/h,r=d[k],g=d[k+1],b=d[k+2];
 for(let j=0;j<entries.length;j++){const [name,poly]=entries[j];if(!zoneIndex(x,y,poly))continue;
 if(name==='coat'&&!(r>g*1.14&&g>b*1.09))continue;
 if(name==='visor'&&!(b>r*1.17&&g>r*1.16))continue;
 if(name==='pants'&&!(g>b*1.14&&r>b*1.12))continue;
 regionMap[i]=j+1;break}}
 drawPhoto()
}
function drawPhoto(){
 const canvas=$('#canvas');if(!canvas||!rawPixels)return;const ctx=canvas.getContext('2d'), img=ctx.createImageData(canvas.width,canvas.height), d=rawPixels.data;
 const colors=Object.keys(outlines).map(n=>paints[n].match(/[a-f0-9]{2}/gi).map(s=>parseInt(s,16)));
 for(let i=0;i<regionMap.length;i++){const k=i*4,l=d[k]*.2126+d[k+1]*.7152+d[k+2]*.0722,g=Math.round(12+l*.9);const idx=regionMap[i]-1;
 for(let c=0;c<3;c++){let val=painted?d[k+c]:g;if(painted&&idx>=0){const tone=colors[idx][c];val=l<112?tone*l/112:tone+(255-tone)*(l-112)/143}img.data[k+c]=val}img.data[k+3]=d[k+3]}
 ctx.clearRect(0,0,canvas.width,canvas.height);ctx.putImageData(img,0,0);$('#paint-mode').textContent=painted?'Pintada':'PLA cinza';$('#paint-status').textContent=painted?'Pintura digital sobre o render do Guardião.':'Prévia em PLA cinza. Selecione uma cor para começar.';$('#download').disabled=false;document.querySelectorAll('[data-show]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.show==='paint')===painted)))
}
function render(){if(!Demo.visible(page))page=0;const s=state();$('#section-name').textContent=menus[page];$('nav').innerHTML=menus.map((x,i)=>!Demo.visible(i)?'':'<button data-page="'+i+'" aria-current="'+(i===page?'page':'false')+'" class="'+(i===page?'active':'')+'">'+icon(i)+x+'</button>').join('');$('#view').innerHTML=[()=>orders(s),Demo.accounts,()=>heading('Materiais','Simule o que precisa chegar antes da próxima impressão. Use dados inventados.')+register('Pedir material','O pedido fica salvo localmente, não compra nem envia mensagens.','materials',field('name','Material')+field('qty','Quantidade')+field('who','Função fictícia'),'Adicionar requisição'),()=>heading('Biblioteca','Modelos, referências e condições de uso.')+'<div class="grid"><article class="card"><h2>Guardião da Serra</h2><p>Personagem original da demonstração. Arte 2D e render; sem STL de produção.</p></article><article class="card"><h2>Antes de vender</h2><p>Confirme a licença comercial dos modelos de terceiros.</p></article></div>',workshop,finance][page]();if(page===4)preparePhoto()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.page!==undefined){page=Number(b.dataset.page);render();$('nav button[data-page="'+page+'"]').focus()}
if(b.dataset.next){b.disabled=true;void Demo.next(b.dataset.next);render()}
if(b.hasAttribute('data-demo-reset')&&confirm('Restaurar os pedidos fictícios e apagar os registros locais desta demo?')){Demo.reset();try{localStorage.removeItem(key)}catch{}filter='all';render()}
if(b.dataset.show){painted=b.dataset.show==='paint';drawPhoto()}
if(b.id==='paint-reset'){paints={...palette};painted=false;document.querySelectorAll('[data-zone]').forEach(input=>input.value=paints[input.dataset.zone]);drawPhoto()}
if(b.id==='download'){const canvas=$('#canvas');if(!rawPixels||!canvas)return;canvas.toBlob(blob=>{if(!blob)return;const a=document.createElement('a');a.download=painted?'guardiao-pintura.png':'guardiao-pla-cinza.png';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)},'image/png')}})
document.addEventListener('change',e=>{if(e.target.id==='filter'){filter=e.target.value;render();$('#filter').focus()}})
document.addEventListener('input',e=>{if(e.target.dataset.zone){paints[e.target.dataset.zone]=e.target.value;painted=true;drawPhoto()}})
document.addEventListener('submit',e=>{const f=e.target;if(!f.matches('form'))return;e.preventDefault();const data=Object.fromEntries(new FormData(f));if(f.dataset.add){const rows=f.dataset.add;change(s=>s[rows].push({...data,value:data.value?brl(Number(data.value)):undefined}));return}
if(f.id!=='price-estimate')return;
const out=$('#price-result');
try{
 const model=BancadaPricing.estimate(data);
 const amount=c=>brl(c/100);
 const metric=(k,v)=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>';
 let share='';
 try {
 const distribution=BancadaPricing.split(model.net,team.map((_,i)=>data['p'+i]));
 if(distribution)share='<p>'+ (distribution.length ? team.map(([n],i)=>n+': '+amount(distribution[i])).join(' · ') : 'Sem lucro para dividir.')+'</p>';
 }catch(error){share='<p>'+esc(error.message)+'</p>'}
 out.innerHTML='<div class="pricing-summary">'+metric('Custo total',amount(model.cost))+metric('Preço sugerido',amount(model.suggested))+metric('Resultado líquido',amount(model.net))+'</div><p>Preço usado: '+amount(model.sale)+' · Taxa percentual: '+amount(model.percentFee)+' · Margem efetiva: '+new Intl.NumberFormat('pt-BR',{style:'percent',maximumFractionDigits:2}).format(model.margin)+'</p><details><summary>Ver composição do custo</summary><ul>'+Object.entries(model.parts).map(([k,v])=>'<li>'+k+': '+amount(v)+'</li>').join('')+'</ul></details>'+share;
}catch(error){out.textContent=error.message}
})
render();
