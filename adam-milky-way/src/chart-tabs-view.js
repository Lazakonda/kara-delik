import {createChartTabs} from './chart-tabs-state.js?v=99567';
import {createChartTabTransition} from './chart-tab-transition.js?v=99567';

export function mountChartTabs({before,phrase,getScope,allowed,read,install,owner,openSearch}){
 const doc=before?.ownerDocument,initial=getScope();
 if(!doc||!initial)return null;
 const tabs=createChartTabs(initial);
 const wrap=doc.createElement('div'),list=doc.createElement('div'),plus=doc.createElement('button'),status=doc.createElement('p');
 wrap.className='mw-chart-tabs';list.className='mw-chart-tabs-list';list.setAttribute('role','tablist');
 plus.type='button';plus.textContent='+';plus.className='mw-chart-tab-add';
 status.className='mw-chart-tab-status';status.setAttribute('role','status');
 wrap.append(list,plus,status);before.before(wrap);
 const panel=wrap.parentElement;
 const reserve=()=>panel?.style.setProperty('--mw-tabs-height',wrap.offsetHeight+'px');
 const observer=doc.defaultView.ResizeObserver?new doc.defaultView.ResizeObserver(reserve):null;
 observer?.observe(wrap);reserve();
 let key='',operation=null,installing=false;
 const text=(en,tr)=>phrase(en,tr),buttonFor=id=>list.querySelector('[data-chart-tab="'+id+'"]');
 const transition=createChartTabTransition({read,owner,eligible:allowed,notify({kind,scope}){
  if(kind==='loading')status.textContent=text('Loading ','Yükleniyor: ')+scope.symbol;
  else if(kind==='unavailable')status.textContent=text('Candles unavailable. Chart kept.','Mum bulunamadı. Grafik değişmedi.');
  else if(kind==='obsolete')status.textContent=text('Chart context changed.','Grafik bağlamı değişti.');
  else status.textContent='';
  refresh();
 },commit(packet,scope){
  const job=operation;
  if(!job)return false;
  installing=true;
  try{
   if(!install(packet,scope))return false;
   if(job.add){const id=tabs.add(job.from,scope);return Boolean(id);}
   if(!tabs.commit(job.move,getScope()))return false;
   if(job.remove)tabs.close(job.remove);
   return true;
  }finally{installing=false;}
 }});
 function refresh(){
  if(installing)return;
  const can=allowed(),busy=Boolean(transition.pending());
  if(can&&!busy)tabs.sync(getScope());
  const rows=tabs.list(),current=JSON.stringify([rows,can,busy,text('Charts','Grafikler')]);
  if(current===key)return;
  const focus=doc.activeElement?.dataset?.chartTab;
  key=current;
  list.setAttribute('aria-label',text('Chart tabs','Grafik sekmeleri'));
  wrap.setAttribute('aria-busy',String(busy));
  plus.setAttribute('aria-label',text('New chart tab','Yeni grafik sekmesi'));
  plus.disabled=!can||rows.length>=8;
  list.replaceChildren(...rows.map(row=>{
   const frame=doc.createElement('span'),button=doc.createElement('button'),close=doc.createElement('button');
   frame.className='mw-chart-tab-wrap';button.type=close.type='button';
   button.dataset.chartTab=row.id;button.setAttribute('role','tab');button.tabIndex=row.active?0:-1;
   button.setAttribute('aria-selected',String(row.active));button.disabled=!can;
   const n=Number(row.interval),period=n===1440?text('1D','1 gün'):n%60===0?(n/60)+text('h',' sa'):n+text('m',' dk');
   button.textContent=row.symbol+' · '+period;
   close.textContent='×';close.className='mw-chart-tab-close';close.disabled=rows.length<2||!can;
   close.setAttribute('aria-label',text('Close tab: ','Sekmeyi kapat: ')+button.textContent);
   button.addEventListener('click',()=>void select(row.id));
   close.addEventListener('click',()=>{
    if(row.active){const next=rows.find(other=>other.id!==row.id);if(next)void select(next.id,row.id);}
    else {transition.cancel();operation=null;if(tabs.close(row.id))refresh();focusActive();}
   });
   frame.append(button,close);return frame;
  }));
  if(focus)buttonFor(focus)?.focus({preventScroll:true});
  if(!observer)reserve();
 }
 function focusActive(){list.querySelector('[aria-selected=true]')?.focus({preventScroll:true});}
 async function select(id,remove){
  if(!allowed())return;
  const from=getScope();const pending=transition.pending(),job=operation;
  if(pending&&job?.move?.to===id&&job.remove===remove)return;
  transition.cancel();tabs.sync(from);
  const move=tabs.stage(id);
  if(!move||move.to===move.from){focusActive();return;}
  if(['symbol','interval','type'].every(k=>String(from[k])===String(move.view[k]))){
   if(tabs.commit(move,from)&&remove)tabs.close(remove);
   refresh();focusActive();return;
  }
  const ticket={move,remove};operation=ticket;
  const result=await transition.activate(move.view);
  if(operation===ticket){operation=null;if(result.kind!=='obsolete')focusActive();}
 }
 async function add(symbol){
  if(!allowed()||tabs.list().length>=8||!symbol)return;
  transition.cancel();const from=getScope(),scope={...from,symbol};
  if(symbol===from.symbol){if(tabs.add(from))refresh();focusActive();return;}
  const ticket={add:true,from};operation=ticket;
  const result=await transition.activate(scope);
  if(operation===ticket){operation=null;if(result.kind!=='obsolete')focusActive();}
 }
 plus.addEventListener('click',()=>{if(allowed()&&tabs.list().length<8)openSearch(add);});
 list.addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  const rows=tabs.list(),index=rows.findIndex(x=>x.active);
  const next=event.key==='Home'?0:event.key==='End'?rows.length-1:(index+(event.key==='ArrowRight'?1:-1)+rows.length)%rows.length;
  event.preventDefault();void select(rows[next].id);
 });
 wrap.addEventListener('keydown',e=>{if(e.key==='Escape'&&transition.cancel()){e.stopPropagation();focusActive();}});
 refresh();
 return {refresh};
}
