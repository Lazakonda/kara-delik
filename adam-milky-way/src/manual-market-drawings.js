import {chartObjects,normalizeChartNote,gannChartObject} from './chart-object-catalog.js?v=99657';
import {fibonacciArcFrame,calibrateGann,gannFanSegments,gannGridSegments} from './chart-object-geometry.js?v=99558';
// Session-only chart marks. Never feed the analysis, watch, alerts or orders.
export function marketDrawingPoint(frame,x,y){
  if(!frame||!Number.isFinite(x)||!Number.isFinite(y)||x<frame.left||x>=frame.right||
    y<frame.top||y>frame.bottom||!(frame.bottom>frame.top)||!(frame.right>frame.left)||
    !(frame.max>frame.min)||!frame.times?.length)return null;
  const i=Math.min(frame.times.length-1,Math.floor((x-frame.left)/(frame.right-frame.left)*frame.times.length));
  return {time:frame.times[i],price:frame.max-(y-frame.top)/(frame.bottom-frame.top)*(frame.max-frame.min)};
}
export function createMarketDrawingState(){
  const scopes=new Map(), hiddenScopes=new Set(), identities=new WeakMap(), localHidden=new WeakSet();
  let objectSerial=0;
  const drawingId=item=>{if(!identities.has(item))identities.set(item,'drawing-'+(++objectSerial));return identities.get(item);};
  let scope='',mode='',anchors=[],note='';
  const hidden=()=>hiddenScopes.has(scope);
  function remember(items){
    scopes.delete(scope);scopes.set(scope,items);
    if(scopes.size>12){const oldest=scopes.keys().next().value;scopes.delete(oldest);hiddenScopes.delete(oldest);}
    hiddenScopes.delete(scope);
  }
  function setScope(next){if(next!==scope){scope=next;mode='';anchors=[];note='';}}
  function select(next,payload=''){
    note=next==='text'?normalizeChartNote(payload):'';
    mode=scope&&chartObjects.some(o=>o.id===next)&&(next!=='text'||note)?next:'';anchors=[];
  }
  function point(point,channelEvidence){
    if(!scope||!mode||!Number.isFinite(point?.price)||!Number.isFinite(point?.time))return false;
    const gann=gannChartObject(mode);
    const definition=chartObjects.find(o=>o.id===mode),first=anchors[0],previous=anchors.at(-1);
    if(first&&gann&&(first.time===point.time||first.price===point.price))return false;
    if(previous&&previous.time===point.time&&previous.price===point.price)return false;
    if(first&&(mode==='trend'||mode==='fibtime'||mode==='fibarcs'||mode==='fibfan'||mode==='cycle')&&first.time===point.time)return false;
    if(first&&(mode==='fib'||mode==='priceRange'||mode==='fibarcs'||mode==='fibfan')&&point.price===first.price)return false;
    if(anchors.length===1&&(['channel','fibchannel'].includes(mode)&&point.time===first.time||
      mode==='fibextension'&&point.price===first.price))return false;
    if(first&&mode==='andrews'&&point.time<=first.time)return false;
    if(previous&&mode.startsWith('elliott')&&point.time<=previous.time)return false;
    let fitted=null;
    if((mode==='regression'||mode==='stddev')&&anchors.length===1){
      fitted=channelEvidence?.({mode,start:anchors[0].time,end:point.time});
      if(!fitted)return false;
    }
    anchors.push({...point});
    if(anchors.length<definition.points)return true;
    const item=fitted?{kind:mode,...fitted}:mode==='horizontal'?{kind:mode,price:point.price}:
      {kind:mode,...(mode==='text'?{text:note}:{}),...Object.fromEntries(anchors.map((value,index)=>['abcdef'[index],value]))};
    const current=scopes.get(scope)??[];
    remember([...current,item].slice(-24));
    mode='';anchors=[];
    return true;
  }
  function removeLatest(kind,expected=scope){
    if(!expected||!chartObjects.some(item=>item.id===kind))return 'unavailable';
    if(expected===scope&&mode===kind){mode='';anchors=[];return 'cancelled';}
    const list=scopes.get(expected);
    if(!list)return 'absent';
    const index=list.findLastIndex(item=>item.kind===kind);
    if(index<0)return 'absent';
    list.splice(index,1);return 'removed';
  }
  function undo(){
    if(anchors.length){anchors.pop();return;}
    const list=scopes.get(scope);if(list?.length)list.pop();
    mode='';anchors=[];
  }
  function restore(expected,items){
    if(!scope||scope!==expected||!Array.isArray(items)||items.length>24)return false;
    remember(items.map(item=>structuredClone(item)));
    mode='';anchors=[];return true;
  }
  function treeItems(expected){
    if(!scope||scope!==expected)return [];
    return (scopes.get(scope)??[]).map(item=>({id:drawingId(item),kind:item.kind,visible:!hidden()&&!localHidden.has(item),locked:hidden()}));
  }
  function setItemVisible(expected,id,visible){
    if(!scope||scope!==expected||hidden()||typeof visible!=='boolean')return false;
    const item=(scopes.get(scope)??[]).find(value=>drawingId(value)===id);
    if(!item||(!localHidden.has(item))===visible)return false;
    if(visible)localHidden.delete(item);else localHidden.add(item);
    return true;
  }
  return {setScope,select,point,undo,removeLatest,restore,treeItems,setItemVisible,
    visibleItems(){return (scopes.get(scope)??[]).filter(item=>!localHidden.has(item));},
    toggle(){if(!scope||!scopes.get(scope)?.length)return;
      if(hidden())hiddenScopes.delete(scope);else hiddenScopes.add(scope);},get(){return {scope,mode,hidden:hidden(),pending:anchors[0]??null,extra:anchors[1]??null,anchors:[...anchors],items:scopes.get(scope)??[]};}};
}
export function paintManualMarketDrawings(ctx,{frame,getBarIndex,first,priceY,position},state){
  if(!frame||!state?.scope||state.hidden||(!state.items.length&&!state.pending))return;
  ctx.save();ctx.beginPath();ctx.rect(frame.left,frame.top,frame.right-frame.left,frame.bottom-frame.top);ctx.clip();
  ctx.strokeStyle='#bec9ca';ctx.fillStyle='#bec9ca';ctx.lineWidth=1.2;
  const at=point=>{const i=getBarIndex(point.time);return i>=0?[position(i-first),priceY(point.price)]:null;};
  const line=(a,b)=>{ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();};
  const horiz=(y)=>line([frame.left,y],[frame.right,y]);
  const vert=(x)=>line([x,frame.top],[x,frame.bottom]);
  const label=(text,x,y)=>{ctx.font='11px system-ui';ctx.fillText(text,x,y,Math.max(10,frame.right-x-3));};
  // Measure only the visible ruler. Panning should move its label with it,
  // not squeeze it against the price scale or leave a value behind.
  const measurementLabel=(text,a,end,box=false)=>{
    const left=Math.min(a[0],end[0]),right=Math.max(a[0],end[0]);
    const top=Math.min(a[1],end[1]),bottom=Math.max(a[1],end[1]);
    const space=frame.right-frame.left-6;
    if(![left,right,top,bottom].every(Number.isFinite)||space<=0||frame.bottom-frame.top<15||
      right<frame.left||left>frame.right||bottom<frame.top||top>frame.bottom)return;
    const spansHeight=top<frame.top&&bottom>frame.bottom;
    const spansWidth=left<frame.left&&right>frame.right;
    if(box&&spansHeight&&spansWidth)return; // All four edges are outside.
    const anchorX=box&&spansHeight&&left<frame.left?right:left;
    const anchorY=box&&spansWidth&&top<frame.top?bottom:top;
    ctx.save();ctx.font='11px system-ui';ctx.textAlign='left';ctx.textBaseline='alphabetic';
    const width=ctx.measureText?.(text)?.width;
    const fit=Math.min(space,Number.isFinite(width)&&width>0?Math.ceil(width):text.length*7);
    const x=Math.max(frame.left+3,Math.min(anchorX+(box?0:4),frame.right-3-fit));
    const y=Math.max(frame.top+12,Math.min(anchorY-4,frame.bottom-3));
    ctx.fillText(text,x,y,frame.right-3-x);
    ctx.restore();
  };
  for(const item of state.items){
    ctx.setLineDash([]);
    if(item.kind==='horizontal'){ctx.setLineDash([5,4]);horiz(priceY(item.price));continue;}
    const a=at(item.a);
    if(!a)continue;
    if(item.kind==='text'){label(item.text,Math.max(frame.left+3,a[0]+5),Math.max(frame.top+12,a[1]-5));continue;}
    if(item.kind==='vertical'){ctx.setLineDash([5,4]);vert(a[0]);continue;}
    const b=at(item.b),c=item.c&&at(item.c);
    if(!b||(item.c&&!c))continue;
    const dx=b[0]-a[0],dy=b[1]-a[1];
    if(item.kind==='regression'||item.kind==='stddev'){
      if(!Number.isFinite(item.width)||item.width<0)continue;
      line(a,b);
      ctx.setLineDash([5,4]);
      if(item.width>0)for(const sign of [-1,1])line(
        [a[0],priceY(item.a.price+sign*item.width)],[b[0],priceY(item.b.price+sign*item.width)]);
    }else if(item.kind.startsWith('elliott')){
      const points=['a','b','c','d','e','f'].filter(key=>item[key]).map(key=>at(item[key]));
      if(points.some(p=>!p))continue;
      const labels=item.kind==='elliott5'?['0','1','2','3','4','5']:['0','A','B','C'];
      points.forEach((p,i)=>{
        if(i)line(points[i-1],p);
        label(labels[i],Math.max(frame.left+2,p[0]+3),Math.max(frame.top+12,p[1]-6));
      });
    }else if(item.kind==='andrews'){
      const endX=(b[0]+c[0])/2,deltaX=endX-a[0],deltaPrice=(item.b.price+item.c.price)/2-item.a.price;
      if(!(deltaX>0))continue;
      for(const [p,anchor] of [[a,item.a],[b,item.b],[c,item.c]]){
        const y=priceY(anchor.price+deltaPrice*(frame.right-p[0])/deltaX);
        line(p,[frame.right,y]);
      }
    }else if(item.kind==='fibtime'||item.kind==='cycle'){
      const delta=b[0]-a[0];
      if(!delta)continue;
      ctx.setLineDash([4,4]);
      const lower=Math.floor(Math.min((frame.left-a[0])/delta,(frame.right-a[0])/delta));
      const upper=Math.ceil(Math.max((frame.left-a[0])/delta,(frame.right-a[0])/delta));
      const ratios=item.kind==='cycle'?Array.from({length:Math.min(160,upper-lower+1)},(_,i)=>i+lower):[0,1,2,3,5,8,13,21,34,55,89,144,233];
      for(const ratio of ratios){
        const x=a[0]+delta*ratio;
        if(x<frame.left||x>frame.right)continue;
        vert(x);label(String(ratio),x+3,frame.top+13);
      }
    }else if(gannChartObject(item.kind)){
      const calibration=calibrateGann({bar:getBarIndex(item.a.time),price:item.a.price},
        {bar:getBarIndex(item.b.time),price:item.b.price});
      const step=position(1)-position(0);
      if(!calibration||!(step>0))continue;
      const barAt=x=>first+(x-position(0))/step;
      const toPoint=p=>[position(p.bar-first),priceY(p.price)];
      if(item.kind==='ganngrid'){
        const grid=gannGridSegments(calibration,{left:barAt(frame.left),right:barAt(frame.right),min:frame.min,max:frame.max},12);
        ctx.save();ctx.globalAlpha*=.45;
        for(const segment of grid)line(toPoint(segment.a),toPoint(segment.b));
        ctx.restore();
      }else if(item.kind==='gannline'){
        line(a,b);
      }else{
        for(const segment of gannFanSegments(calibration,barAt(calibration.dir>0?frame.right:frame.left))){
          ctx.setLineDash(segment.multiple===1?[]:[3,4]);
          line(toPoint(segment.a),toPoint(segment.b));
        }
      }
      if(b[0]>=frame.left&&b[0]<frame.right-70&&b[1]>frame.top+12&&b[1]<frame.bottom)
        label('1×1 · '+Number(calibration.pricePerBar.toPrecision(5))+' / bar',b[0]+4,b[1]-4);
    }else if(item.kind==='fibarcs'){
      if(!dx||!dy)continue;
      line(a,b);ctx.setLineDash([5,3]);
      for(const {ratio,rx,ry,bearing} of fibonacciArcFrame(-dx,-dy)){
        ctx.beginPath();
        ctx.ellipse(b[0],b[1],rx,ry,0,bearing-Math.PI/2,bearing+Math.PI/2);
        ctx.stroke();
        const x=b[0]-dx*ratio,y=b[1]-dy*ratio;
        if(x>=frame.left&&x<=frame.right&&y>=frame.top+12&&y<=frame.bottom)label((ratio*100).toFixed(1)+'%',x+3,y-4);
      }
    }else if(item.kind==='fibfan'){
      if(!dx)continue;
      const edge=dx>0?frame.right:frame.left;
      ctx.setLineDash([5,3]);
      for(const ratio of [.382,.5,.618,.786]){
        const target=item.b.price-(item.b.price-item.a.price)*ratio;
        line(a,[edge,priceY(item.a.price+(target-item.a.price)*(edge-a[0])/dx)]);
        if(b[0]>=frame.left&&b[0]<=frame.right)label((ratio*100).toFixed(1)+'%',b[0]+3,priceY(target)-3);
      }
    }else if(item.kind==='ray'||item.kind==='extended'||item.kind==='channel'||item.kind==='fibchannel'){
      const t=2+Math.max((frame.right-frame.left)/Math.max(Math.abs(dx),1),(frame.bottom-frame.top)/Math.max(Math.abs(dy),1));
      const end=[a[0]+t*dx,a[1]+t*dy];
      const start=item.kind==='ray'?a:[a[0]-t*dx,a[1]-t*dy];
      line(start,end);
      if(c){
        const d=c[1]-(a[1]+(c[0]-a[0])*dy/dx);
        for(const ratio of item.kind==='fibchannel'?[.618,1,1.618,2.618,4.236]:[1])line([start[0],start[1]+d*ratio],[end[0],end[1]+d*ratio]);
      }
    }else if(item.kind==='arrow'){
      line(a,b);const angle=Math.atan2(dy,dx);
      for(const turn of [-.55,.55])line(b,[b[0]-11*Math.cos(angle+turn),b[1]-11*Math.sin(angle+turn)]);
    }else if(item.kind==='triangle'){
      ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...c);ctx.closePath();ctx.stroke();
    }else if(item.kind==='circle'||item.kind==='ellipse'){
      ctx.beginPath();
      if(item.kind==='circle')ctx.arc(...a,Math.hypot(dx,dy),0,Math.PI*2);
      else ctx.ellipse((a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(1,Math.abs(dx)/2),Math.max(1,Math.abs(dy)/2),0,0,Math.PI*2);
      ctx.stroke();
    }else if(item.kind==='rectangle'||item.kind==='datePrice'){
      ctx.strokeRect(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(dx),Math.abs(dy));
      if(item.kind==='datePrice')measurementLabel(formatPriceRange(item)+' · '+formatTimeRange(item),a,b,true);
    }else if(item.kind==='fib'||item.kind==='fibextension'){
      ctx.setLineDash([5,3]);
      const ratios=c?[0,.618,1,1.272,1.618,2,2.618]:[0,.236,.382,.5,.618,.786,1];
      for(const ratio of ratios){
        const y=c?c[1]+dy*ratio:b[1]-dy*ratio;
        horiz(y);label((ratio*100).toFixed(1)+'%',frame.left+5,y-3);
      }
    }else if(item.kind==='priceRange'||item.kind==='timeRange'){
      const price=item.kind==='priceRange',end=price?[a[0],b[1]]:[b[0],a[1]];
      line(a,end);measurementLabel(price?formatPriceRange(item):formatTimeRange(item),a,end);
    }else{line(a,b);}
  }
  ctx.setLineDash([]);
  for(const point of state.anchors??[state.pending,state.extra]){
    const p=point&&at(point);
    if(p){ctx.beginPath();ctx.arc(...p,3,0,Math.PI*2);ctx.fill();}
  }
  ctx.restore();
}
function formatPriceRange({a,b}){
  const delta=b.price-a.price;
  if(!Number.isFinite(delta))return '–';
  const rounded=Number(delta.toPrecision(6));
  const amount=Number.isFinite(rounded)?String(rounded):delta.toExponential(5);
  if(!a.price)return amount;
  const scaled=100*delta;
  const percent=Number.isFinite(scaled)?scaled/a.price:delta/a.price*100;
  if(!Number.isFinite(percent))return amount;
  const rate=percent!==0&&Math.abs(percent)<.005?Number(percent.toPrecision(3)):percent.toFixed(2);
  return amount+' ('+rate+'%)';
}
function formatTimeRange({a,b}){
  const minutes=Math.round(Math.abs(b.time-a.time)/60);
  if(!Number.isFinite(minutes))return '–';
  return minutes>=60?Math.floor(minutes/60)+'h '+(minutes%60)+'m':minutes+'m';
}
export function marketDrawingScope({kind,status,source,symbol,interval,broker,replayBoundary}){
  if(kind!=='bars'||status!=='ready'||!source||!symbol||!interval)return '';
  return JSON.stringify([source,symbol,String(interval),source==='CSV'?broker??'':'',replayBoundary??null]);
}
export function mountMarketDrawingTools({canvas,rail,phrase,getFrame,state,redraw,onNoteReady,channelEvidence}){
  if(!canvas||!rail)return null;
  const doc=canvas.ownerDocument, entries=[];
  const live=doc.createElement('p');
  live.className='plot-drawing-help';live.setAttribute('role','status');live.hidden=true;
  rail.append(live);
  let cursor=null,down=null;
  let noteDialog=null,noteInput=null,noteScope='';
  function chooseMode(id,{focus=true,text=''}={}){
    if(id==='text'&&!normalizeChartNote(text)){
      if(!state.get().scope)return false;
      if(!noteDialog){
        noteDialog=doc.createElement('dialog');noteDialog.className='chart-note-dialog';
        noteDialog.setAttribute('aria-labelledby','chart-note-title');
        const form=doc.createElement('form'),label=doc.createElement('label'),title=doc.createElement('h2');
        const submit=doc.createElement('button'),cancel=doc.createElement('button');
        title.id='chart-note-title';noteInput=doc.createElement('input');noteInput.maxLength=100;noteInput.required=true;
        label.append(title,noteInput);submit.type='submit';cancel.type='button';
        form.append(label,submit,cancel);noteDialog.append(form);doc.body.append(noteDialog);
        cancel.addEventListener('click',()=>noteDialog.close());
        form.addEventListener('submit',event=>{
          event.preventDefault();
          if(state.get().scope!==noteScope||!normalizeChartNote(noteInput.value)){noteDialog.close();return;}
          const value=noteInput.value;
          noteDialog.close();onNoteReady?.();chooseMode('text',{text:value});noteInput.value='';
        });
        noteDialog.addEventListener('close',()=>canvas.focus({preventScroll:true}));
        noteDialog.setLabels=()=>{
          title.textContent=phrase('Add a chart note','Grafiğe not ekle');
          noteInput.placeholder=phrase('Write a note…','Notunu yaz…');
          submit.textContent=phrase('Choose chart position','Grafikte yerini seç');
          cancel.textContent=phrase('Cancel','Vazgeç');
        };
      }
      noteDialog.setLabels();noteScope=state.get().scope;noteInput.value='';
      if(!noteDialog.open)noteDialog.showModal();noteInput.focus();return true;
    }
    state.select(id,text);cursor=null;down=null;refresh();redraw();
    if(focus)canvas.focus({preventScroll:true});
    return state.get().mode===id;
  }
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
    const step=v.anchors.length+1,definition=chartObjects.find(o=>o.id===v.mode);
    const hint=definition?gannChartObject(v.mode)&&step===2?
      phrase(definition.en+' · Choose another candle and price to set 1×1.',definition.tr+' · 1×1 ölçeği için başka bir mum ve fiyat seç.'):
      phrase(definition.en+' · Choose point '+step,definition.tr+' · '+step+'. noktayı seç'):'';
    if(live.textContent!==hint)live.textContent=hint;
    live.hidden=!hint;
  }
  function take(x,y){
    const p=marketDrawingPoint(getFrame(),x,y);
    if(!p)return false;
    const reading=state.get();
    if(!state.point(p,channelEvidence)){
      if(reading.pending&&['regression','stddev'].includes(reading.mode))
        live.textContent=phrase('Choose an endpoint with a continuous run of at least 3 closed candles.',
          'En az üç ardışık kapanmış mum içeren bir bitiş noktası seç.');
      if(reading.pending&&gannChartObject(reading.mode))
        live.textContent=phrase('The second candle and price must both differ.','İkinci nokta farklı bir mumda ve farklı bir fiyatta olmalı.');
      return false;
    }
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
  refresh();return {refresh,paintCursor,chooseMode};
}
