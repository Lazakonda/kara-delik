const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));

export function chartGestureZone(frame,x,y){
  if(!frame||!Number.isFinite(x)||!Number.isFinite(y))return null;
  if(x>=(frame.plotRight??frame.right)&&y>=frame.top&&y<=frame.bottom)return 'price';
  if(y>=frame.bottom&&x>=frame.left&&x<(frame.plotRight??frame.right))return 'time';
  return x>=frame.left&&x<(frame.plotRight??frame.right)&&y>=frame.top&&y<frame.bottom?'plot':null;
}

// Derive both translations from the original pointer-down frame. A drag
// back to the origin must not compound scale or lose sub-candle movement.
export function chartPan(frame,offset,dx,dy){
  if(!frame||![frame.top,frame.bottom,frame.min,frame.max,frame.left,frame.right,dx,dy,offset].every(Number.isFinite)||
      frame.bottom<=frame.top||frame.max<=frame.min||frame.right<=frame.left||!(frame.count>0))return null;
  const step=(frame.right-frame.left)/frame.count;
  const originalSlots=frame.rightSlots??0;
  const n=offset-originalSlots+Math.round(dx/step);
  const slots=clamp(-n,0,Math.floor((frame.count+originalSlots)*.35));
  const shift=dy*(frame.max-frame.min)/(frame.bottom-frame.top);
  const min=frame.min+shift,max=frame.max+shift;
  if(!Number.isFinite(min)||!Number.isFinite(max)||max<=min)return null;
  return {offset:Math.max(0,n),slots:slots||0,range:{min,max}};
}

export function scaleChartPrices(frame,y,factor){
  if(!frame||![frame.min,frame.max,frame.top,frame.bottom,y,factor].every(Number.isFinite)||
     !(frame.max>frame.min)||!(frame.bottom>frame.top)||!(factor>0))return null;
  const share=clamp((y-frame.top)/(frame.bottom-frame.top),0,1);
  const span=frame.max-frame.min, anchor=frame.max-span*share;
  const width=span*clamp(factor,.2,5);
  const min=anchor-width*(1-share),max=anchor+width*share;
  return Number.isFinite(min)&&Number.isFinite(max)&&max>min?{min,max}:null;
}

// Capture only gestures owned by the chart. Unclaimed single touches and
// clicks continue to the candle reader, drawing tools, and page scrolling.
export function mountChartGestures(canvas,{getFrame,getScope=()=>null,getWindow,getAnchor,onTime,onPrice,onReset,onClaim}){
  const touches=new Map();
  let axis=null,pinch=null,swallowTouches=false,touchScope=null;
  const stillOwned=scope=>Boolean(getFrame())&&getScope()===scope;
  const position=e=>{const rect=canvas.getBoundingClientRect();return [e.clientX-rect.left,e.clientY-rect.top];};
  const claim=(event)=>{event.preventDefault();event.stopImmediatePropagation();};
  const capture=id=>{try{canvas.setPointerCapture(id);}catch{}};
  const pair=()=>{const [a,b]=[...touches.values()];return a&&b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}:null;};
  canvas.addEventListener('pointerdown',event=>{
    const frame=getFrame();
    if(pinch&&(!frame||pinch.scope!==getScope()))pinch=null;
    if(!frame||event.button!==0)return;
    const [x,y]=position(event),zone=chartGestureZone(frame,x,y);
    if(event.pointerType==='touch'){
      if(zone!=='plot'&&!touches.size)return;
      if(!touches.size)touchScope=getScope();
      touches.set(event.pointerId,{x,y});
      if(touches.size>=2){
        claim(event);
        if(touches.size!==2||swallowTouches)return;
        const p=pair();
        swallowTouches=true; onClaim?.();
        for(const id of touches.keys())capture(id);
        // Only the original pair drives zoom. Other contacts stay swallowed
        // until all fingers lift, but do not interrupt the pair.
        if(p?.d>=6&&stillOwned(touchScope))pinch={ids:new Set(touches.keys()),d:p.d,
          window:getWindow(),anchor:getAnchor(p.x,p.y),scope:touchScope};
      }
      return;
    }
    if(!event.isPrimary||(zone!=='price'&&zone!=='time'))return;
    claim(event); onClaim?.(); capture(event.pointerId);
    axis={id:event.pointerId,zone,x,y,frame,scope:getScope(),window:getWindow(),
      anchor:getAnchor(Math.min(x,frame.right-1),frame.bottom-1)};
    canvas.style.cursor=zone==='price'?'ns-resize':'ew-resize';
  },true);
  canvas.addEventListener('pointermove',event=>{
    const [x,y]=position(event);
    if(event.pointerType==='touch'&&touches.has(event.pointerId)){
      touches.set(event.pointerId,{x,y});
      if(swallowTouches){
        claim(event);
        if(pinch&&!stillOwned(pinch.scope))pinch=null;
        if(!pinch?.ids.has(event.pointerId))return;
        const p=pair();
        if(p?.d>=6)onTime(pinch.window*pinch.d/p.d,pinch.anchor,p.x);
      }
      return;
    }
    if(axis?.id===event.pointerId){
      claim(event);
      if(axis.cancelled||!stillOwned(axis.scope)){axis.cancelled=true;return;}
      if(axis.zone==='price')onPrice(scaleChartPrices(axis.frame,axis.y,Math.exp((y-axis.y)/160)));
      else onTime(axis.window*Math.exp((x-axis.x)/160),axis.anchor,axis.x);
    }else if(event.pointerType!=='touch'){
      const zone=chartGestureZone(getFrame(),x,y);
      canvas.style.cursor=zone==='price'?'ns-resize':zone==='time'?'ew-resize':'';
    }
  },true);
  function finish(event){
    if(axis?.id===event.pointerId){claim(event);axis=null;canvas.style.cursor='';}
    if(touches.delete(event.pointerId)&&swallowTouches){
      claim(event);
      if(pinch&&(pinch.ids.has(event.pointerId)||!stillOwned(pinch.scope)))pinch=null;
      if(!touches.size){swallowTouches=false;touchScope=null;}
    }
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,finish,true);
  canvas.addEventListener('dblclick',event=>{
    const zone=chartGestureZone(getFrame(),...position(event));
    if(zone==='time'||zone==='price'){claim(event);onReset(zone);}
  },true);
}

// The plot keeps native vertical scrolling. Start the vertical price drag on
// its own hit area so the browser does not claim it as a page-scroll gesture.
export function mountTouchPriceAxis(canvas,{getFrame,getScope=()=>null,onPrice,onReset,onClaim}){
  const rail=canvas.ownerDocument.createElement('div');
  rail.className='chart-touch-price-axis';
  rail.setAttribute('aria-hidden','true');
  rail.hidden=true;
  canvas.after(rail);
  let drag=null, lastTap=null;
  const localY=event=>event.clientY-canvas.getBoundingClientRect().top;
  rail.addEventListener('pointerdown',event=>{
    const frame=getFrame();
    if(!frame||event.button!==0||!event.isPrimary||drag)return;
    event.preventDefault();
    event.stopPropagation();
    drag={id:event.pointerId,frame,scope:getScope(),y:localY(event),moved:false};
    try{rail.setPointerCapture(event.pointerId);}catch{}
    onClaim?.();
  });
  rail.addEventListener('pointermove',event=>{
    if(drag?.id!==event.pointerId)return;
    if(drag.cancelled||!getFrame()||drag.scope!==getScope()){drag.cancelled=true;lastTap=null;return;}
    const delta=localY(event)-drag.y;
    if(!drag.moved&&Math.abs(delta)<4)return;
    event.preventDefault();
    drag.moved=true;lastTap=null;
    onPrice(scaleChartPrices(drag.frame,drag.y,Math.exp(delta/160)));
  });
  function finish(event){
    if(drag?.id!==event.pointerId)return;
    const scope=drag.scope;
    const cleanTap=event.type==='pointerup'&&!drag.moved&&!drag.cancelled&&Boolean(getFrame())&&scope===getScope();
    drag=null;
    if(!cleanTap){lastTap=null;return;}
    const y=localY(event);
    if(lastTap&&lastTap.scope===scope&&event.timeStamp-lastTap.at<350&&Math.abs(y-lastTap.y)<28){
      lastTap=null;
      onReset();
    }else lastTap={at:event.timeStamp,y,scope};
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])rail.addEventListener(type,finish);
  rail.addEventListener('wheel',event=>{
    const frame=getFrame();
    if(!frame||!event.deltaY||event.altKey||event.metaKey)return;
    event.preventDefault();
    const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?180:1);
    onPrice(scaleChartPrices(frame,localY(event),Math.exp(clamp(delta*.0018,-.45,.45))));
  },{passive:false});
  return {
    sync(frame=getFrame()){
      rail.hidden=!frame;
      if(drag&&(!frame||drag.scope!==getScope()))drag.cancelled=true;
      if(lastTap&&(!frame||lastTap.scope!==getScope()))lastTap=null;
      if(!frame)return;
      rail.style.left=(frame.plotRight??frame.right)+'px';
      rail.style.top=frame.top+'px';
      rail.style.height=(frame.bottom-frame.top)+'px';
    },
  };
}
