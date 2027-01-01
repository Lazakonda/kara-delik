import {createChartTabs} from './chart-tabs-state.js?v=99567';
import {createChartTabTransition} from './chart-tab-transition.js?v=99567';

export function mountChartTabs({before,phrase,getScope,allowed,read,install,owner,openSearch,onActiveChange}){
 const doc=before?.ownerDocument,initial=getScope();
 if(!doc||!initial)return null;
 const tabs=createChartTabs(initial);
 const wrap=doc.createElement('div'),list=doc.createElement('div'),plus=doc.createElement('button'),status=doc.createElement('p');
 wrap.className='mw-chart-tabs';list.className='mw-chart-tabs-list';list.setAttribute('role','tablist');
 plus.type='button';plus.textContent='+';plus.className='mw-chart-tab-add';
 status.className='mw-chart-tab-status';status.setAttribute('role','status');
 wrap.append(list,plus,status);before.before(wrap);
 const panel=wrap.parentElement;
 // Keep the whole active tab, including its close control, inside
 // the strip. scrollIntoView would also move the chart or the page.
 function revealActive(focus=false){
  const button=list.querySelector('[role=tab][aria-selected=true]');
  if(!button)return;
  if(focus)button.focus({preventScroll:true});
  const width=list.clientWidth;
  if(!width||list.scrollWidth<=width)return;
  const strip=list.getBoundingClientRect(),tab=button.parentElement.getBoundingClientRect();
  const left=strip.left+list.clientLeft;
  if(tab.left<left||tab.width>width)list.scrollLeft+=Math.floor(tab.left-left);
  else if(tab.right>left+width)list.scrollLeft+=Math.ceil(tab.right-left-width);
 }
 // The user may have moved into chat or another control during the fetch.
 // Keep the active tab visible without taking the caret back from that control.
 function revealAfterLoad(result,focus){
  const target=doc.activeElement;
  const ownsFocus=focus&&(!target||target===doc.body||wrap.contains(target));
  if(result.kind==='ready'||(ownsFocus&&result.kind!=='obsolete'))revealActive(ownsFocus);
 }
 let lastWidth=0;
 const reserve=()=>{
  panel?.style.setProperty('--mw-tabs-height',wrap.offsetHeight+'px');
  const width=wrap.clientWidth;
  if(width!==lastWidth){lastWidth=width;revealActive();}
 };
 const observer=doc.defaultView.ResizeObserver?new doc.defaultView.ResizeObserver(reserve):null;
 if(observer)observer.observe(wrap);
 else doc.defaultView.addEventListener('resize',reserve);
 reserve();
 let key='',operation=null,installing=false,activeId=tabs.list().find(row=>row.active)?.id;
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
  const nextId=rows.find(row=>row.active)?.id;
  if(nextId!==activeId){activeId=nextId;onActiveChange?.();}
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
   close.addEventListener('click',()=>void closeTab(row.id));

   frame.append(button,close);return frame;
  }));
  if(focus)buttonFor(focus)?.focus({preventScroll:true});
  if(!observer)reserve();
 }
 async function select(id,remove,{focus=true,signal}={}){
  if(!allowed()||signal?.aborted)return {kind:'unavailable'};
  const from=getScope();const pending=transition.pending(),job=operation;
  if(pending&&job?.move?.to===id&&job.remove===remove)return {kind:'already-loading'};
  transition.cancel();tabs.sync(from);
  const move=tabs.stage(id);
  if(!move)return {kind:'unavailable'};
  if(move.to===move.from){revealActive(focus);return {kind:'ready',id};}
  if(['symbol','interval','type'].every(k=>String(from[k])===String(move.view[k]))){
   const committed=tabs.commit(move,from);
   const removed=!remove||committed&&tabs.close(remove);
   refresh();if(committed)revealActive(focus);
   return {kind:committed&&removed?'ready':'unavailable',id};
  }
  const ticket={move,remove};operation=ticket;
  const result=await withTabSignal(ticket,move.view,signal);
  revealAfterLoad(result,focus);
  return {...result,id};
 }
 async function withTabSignal(ticket,scope,signal){
   const abort=()=>{if(operation===ticket){transition.cancel();operation=null;}};
   signal?.addEventListener('abort',abort,{once:true});
   try{return await transition.activate(scope);}
   finally{signal?.removeEventListener('abort',abort);if(operation===ticket)operation=null;}
 }
 async function add(symbol,{interval,focus=true,signal}={}){
  if(!allowed()||tabs.list().length>=8||!symbol||signal?.aborted)return {kind:'unavailable'};
  transition.cancel();const from=getScope(),scope={...from,symbol,interval:String(interval??from.interval)};
  if(symbol===from.symbol&&scope.interval===String(from.interval)){
   const id=tabs.add(from);
   if(id){refresh();revealActive(focus);}
   return {kind:id?'ready':'unavailable',id};
  }
  const ticket={add:true,from};operation=ticket;
  const result=await withTabSignal(ticket,scope,signal);
  revealAfterLoad(result,focus);
  return {...result,id:result.kind==='ready'?tabs.list().find(x=>x.active)?.id:null};
 }
 async function closeTab(id,options={}){
  const {signal,focus=true}=options;
  const rows=tabs.list(),row=rows.find(x=>x.id===id);
  if(!allowed()||!row||rows.length<2||signal?.aborted)return {kind:'unavailable'};
  if(row.active){
    const next=rows.find(other=>other.id!==id);
    return select(next.id,id,options);
  }
  transition.cancel();operation=null;
  const closed=tabs.close(id);
  if(closed){refresh();revealActive(focus);}
  return {kind:closed?'ready':'unavailable'};
 }
 plus.addEventListener('click',()=>{if(allowed()&&tabs.list().length<8)openSearch(add);});
 // Leave shortcuts and composition (including legacy IME key 229) to their owner.
 const plainKey=e=>!e.defaultPrevented&&!e.isComposing&&e.keyCode!==229&&
  !e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey;
 list.addEventListener('keydown',event=>{
  if(!plainKey(event)||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  const rows=tabs.list(),index=rows.findIndex(x=>x.active);
  const next=event.key==='Home'?0:event.key==='End'?rows.length-1:(index+(event.key==='ArrowRight'?1:-1)+rows.length)%rows.length;
  event.preventDefault();void select(rows[next].id);
 });
 wrap.addEventListener('keydown',e=>{if(e.key==='Escape'&&plainKey(e)&&transition.cancel()){e.stopPropagation();revealActive(true);}});
 refresh();
 return {refresh,list:tabs.list,add,select,close:closeTab};
}
