// Session-only chart marks. Never feed the analysis, watch, alerts or orders.
export function marketDrawingPoint(frame,x,y){
  if(!frame||!Number.isFinite(x)||!Number.isFinite(y)||x<frame.left||x>=frame.right||
    y<frame.top||y>frame.bottom||!(frame.bottom>frame.top)||!(frame.right>frame.left)||
    !(frame.max>frame.min)||!frame.times?.length)return null;
  const i=Math.min(frame.times.length-1,Math.floor((x-frame.left)/(frame.right-frame.left)*frame.times.length));
  return {time:frame.times[i],price:frame.max-(y-frame.top)/(frame.bottom-frame.top)*(frame.max-frame.min)};
}
export function createMarketDrawingState(){
  const scopes=new Map();
  let scope='',mode='',pending=null,hidden=false;
  function setScope(next){
    if(next!==scope){scope=next;mode='';pending=null;}
  }
  function select(next){mode=scope&&['horizontal','trend'].includes(next)?next:'';pending=null;}
  function point(point){
    if(!scope||!mode||!Number.isFinite(point?.price)||!Number.isFinite(point?.time))return false;
    if(mode==='trend'&&!pending){pending=point;return true;}
    if(mode==='trend'&&pending.time===point.time)return false;
    const current=scopes.get(scope)??[];
    const item=mode==='horizontal'?{kind:mode,price:point.price}:{kind:mode,a:pending,b:point};
    scopes.delete(scope);scopes.set(scope,[...current,item].slice(-24));
    if(scopes.size>12)scopes.delete(scopes.keys().next().value);
    mode='';pending=null;hidden=false;
    return true;
  }
  function undo(){
    if(pending){pending=null;return;}
    const list=scopes.get(scope);
    if(list?.length)list.pop();
    mode='';pending=null;
  }
  return {setScope,select,point,undo,toggle(){hidden=!hidden;},get(){return {scope,mode,hidden,pending,items:scopes.get(scope)??[]};}};
}
export function paintManualMarketDrawings(ctx,{frame,getBarIndex,first,priceY,position},state){
  if(!frame||!state?.scope||state.hidden||(!state.items.length&&!state.pending))return;
  ctx.save();ctx.beginPath();ctx.rect(frame.left,frame.top,frame.right-frame.left,frame.bottom-frame.top);ctx.clip();
  ctx.strokeStyle='#94baf9';ctx.fillStyle='#94baf9';ctx.lineWidth=1.2;
  const at=point=>{const i=getBarIndex(point.time);return i>=0?[position(i-first),priceY(point.price)]:null;};
  for(const item of state.items){
    if(item.kind==='horizontal'){
      const y=priceY(item.price);ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(frame.left,y);ctx.lineTo(frame.right,y);ctx.stroke();
    }else{
      const a=at(item.a),b=at(item.b);
      if(!a||!b)continue;
      ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();
    }
  }
  const p=state.pending&&at(state.pending);
  if(p){ctx.beginPath();ctx.arc(...p,3,0,Math.PI*2);ctx.fill();}
  ctx.restore();
}
export function marketDrawingScope({kind,status,source,symbol,interval,broker,replayBoundary}){
  if(kind!=='bars'||status!=='ready'||!source||!symbol||!interval)return '';
  return JSON.stringify([source,symbol,String(interval),source==='CSV'?broker??'':'',replayBoundary??null]);
}
export function mountMarketDrawingTools({canvas,rail,phrase,getFrame,state,redraw}){
  if(!canvas||!rail)return null;
  const doc=canvas.ownerDocument, entries=[];
  const live=doc.createElement('p');
  live.className='plot-drawing-help';live.setAttribute('role','status');live.hidden=true;
  rail.append(live);
  let cursor=null,down=null;
  function add(id,en,tr,act){
    const button=doc.createElement('button');button.type='button';button.dataset.plotDrawing=id;
    button.addEventListener('click',()=>{
      act();cursor=null;refresh();redraw();
      if(['cursor','horizontal','trend'].includes(id))canvas.focus({preventScroll:true});
    });
    rail.insertBefore(button,live);entries.push([button,en,tr]);
  }
  add('cursor','Cursor','İmleç',()=>state.select(''));
  add('horizontal','Horizontal line','Yatay çizgi',()=>state.select('horizontal'));
  add('trend','Trend line','Trend çizgisi',()=>state.select('trend'));
  add('undo','Undo last drawing','Son çizimi geri al',()=>state.undo());
  add('visibility','Show or hide drawings','Çizimleri göster veya gizle',()=>state.toggle());
  function refresh(){
    const v=state.get();
    for(const [button,en,tr] of entries){
      const label=phrase(en,tr),id=button.dataset.plotDrawing;
      if(button.textContent!==label)button.textContent=label;
      button.title=label;
      button.disabled=id==='cursor'?!v.mode:id==='undo'?!(v.items.length||v.pending):
        id==='visibility'?!v.items.length:!v.scope;
      if(id==='horizontal'||id==='trend'||id==='visibility')
        button.setAttribute('aria-pressed',String(id==='visibility'?v.hidden:v.mode===id));
    }
    canvas.classList.toggle('drawing-cursor',Boolean(v.mode));
    const hint=!v.mode?'':v.pending?phrase('Choose a second candle','İkinci mumu seç'):
      v.mode==='trend'?phrase('Choose the first trend point','İlk trend noktasını seç'):
      phrase('Choose a price level','Bir fiyat seviyesi seç');
    if(live.textContent!==hint)live.textContent=hint;
    live.hidden=!hint;
  }
  function take(x,y){
    const p=marketDrawingPoint(getFrame(),x,y);
    if(!p||!state.point(p))return false;
    refresh();redraw();return true;
  }
  canvas.addEventListener('pointerdown',e=>{
    down=state.get().mode&&e.isPrimary&&e.button===0?{x:e.clientX,y:e.clientY}:null;
  },true);
  canvas.addEventListener('pointercancel',()=>{down=null;},true);
  canvas.addEventListener('click',e=>{
    if(!state.get().mode)return;
    const valid=down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<8;
    down=null;if(!valid)return;
    const r=canvas.getBoundingClientRect();
    take(e.clientX-r.left,e.clientY-r.top);
  },true);
  canvas.addEventListener('keydown',e=>{
    if(!state.get().mode||e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();state.select('');cursor=null;refresh();redraw();return;}
    const frame=getFrame();
    if(!frame||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return;
    e.preventDefault();e.stopImmediatePropagation();
    const step=(frame.right-frame.left)/frame.times.length;
    if(!(step>0))return;
    cursor??=[(frame.left+frame.right)/2,(frame.top+frame.bottom)/2];
    if(e.key==='Enter'||e.key===' '){take(...cursor);return;}
    cursor[0]=Math.max(frame.left,Math.min(frame.right-.001,cursor[0]+(e.key==='ArrowLeft'?-step:e.key==='ArrowRight'?step:0)));
    cursor[1]=Math.max(frame.top,Math.min(frame.bottom,cursor[1]+(e.key==='ArrowUp'?-8:e.key==='ArrowDown'?8:0)));
    const p=marketDrawingPoint(frame,...cursor);
    redraw();
    if(p)live.textContent=phrase('Marking price ','İşaretlenen fiyat ')+Number(p.price.toPrecision(9));
  },true);
  function paintCursor(ctx){
    if(!cursor||!state.get().mode)return;
    const [x,y]=cursor;
    const frame=getFrame();
    if(!marketDrawingPoint(frame,x,y))return;
    ctx.save();ctx.strokeStyle='#c3d4f7';ctx.lineWidth=1;ctx.beginPath();
    ctx.moveTo(x-6,y);ctx.lineTo(x+6,y);ctx.moveTo(x,y-6);ctx.lineTo(x,y+6);ctx.stroke();ctx.restore();
  }
  refresh();return {refresh,paintCursor};
}
