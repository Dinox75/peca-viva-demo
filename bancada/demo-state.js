'use strict';
const Demo=(()=>{
 const storage='pv-public-demo:v1:orders';
 let queue=null, notice='';
 function orders(){
  if(!queue){
   try{
    const saved=JSON.parse(localStorage.getItem(storage));
    if(saved&&typeof saved==='object'){
     queue=structuredClone(initial.orders).map(o=>{
      const stage=saved[o.id];
      return Number.isInteger(stage)&&stage>=0&&stage<stages.length?{...o,stage}:o;
     });
    }
   }catch{}
   queue??=structuredClone(initial.orders);
  }
  return queue;
 }
 function canMove(stage){return Number.isInteger(stage)&&stage>=0&&stage<stages.length-1;}
 function next(id){
  const o=orders().find(x=>x.id===id);
  if(!o||!canMove(o.stage))return;
  o.stage++;
  try{
   localStorage.setItem(storage,JSON.stringify(Object.fromEntries(queue.map(x=>[x.id,x.stage]))));
   notice='Etapa simulada e salva neste navegador.';
  }catch{notice='Etapa simulada nesta aba. O navegador não permitiu salvar.'}
 }
 function reset(){
  try{localStorage.removeItem(storage)}catch{}
  queue=structuredClone(initial.orders);notice='Pedidos fictícios restaurados.';
 }
 function banner(){return '<div class="pilot-notice" role="status"><strong>Modo demonstração</strong> · '+esc(notice||'Dados inventados e isolados do painel real. Use apenas exemplos.')+'</div>'}
 function accounts(){
  return heading('Equipe de exemplo','Estas funções mostram como a oficina poderia dividir as tarefas. Não são contas nem permissões reais.')+banner()+
   '<div class="grid">'+team.map(([name,work])=>'<article class="card"><h2>'+esc(name)+'</h2><p>'+esc(work)+'</p></article>').join('')+'</div>';
 }
 return {orders,visible:()=>true,canMove,next,reset,banner,accounts};
})();
