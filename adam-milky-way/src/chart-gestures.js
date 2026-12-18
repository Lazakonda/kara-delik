const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));

export function chartGestureZone(frame,x,y){
  if(!frame||!Number.isFinite(x)||!Number.isFinite(y))return null;
  if(x>=frame.right&&y>=frame.top&&y<=frame.bottom)return 'price';
  if(y>=frame.bottom&&x>=frame.left&&x<frame.right)return 'time';
  return x>=frame.left&&x<frame.right&&y>=frame.top&&y<frame.bottom?'plot':null;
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
export function mountChartGestures(canvas,{getFrame,getWindow,getAnchor,onTime,onPrice,onReset,onClaim}){
  const touches=new Map();
  let axis=null,pinch=null,swallowTouches=false;
  const position=e=>{const rect=canvas.getBoundingClientRect();return [e.clientX-rect.left,e.clientY-rect.top];};
  const claim=(event)=>{event.preventDefault();event.stopImmediatePropagation();};
  const capture=id=>{try{canvas.setPointerCapture(id);}catch{}};
  const pair=()=>{const [a,b]=[...touches.values()];return a&&b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}:null;};
  canvas.addEventListener('pointerdown',event=>{
    const frame=getFrame();
    if(!frame||event.button!==0)return;
    const [x,y]=position(event),zone=chartGestureZone(frame,x,y);
    if(event.pointerType==='touch'){
      if(zone!=='plot'&&!touches.size)return;
      touches.set(event.pointerId,{x,y});
      if(touches.size>=2){
        claim(event);
        if(touches.size!==2||swallowTouches)return;
        const p=pair();
        swallowTouches=true; onClaim?.();
        for(const id of touches.keys())capture(id);
        if(p?.d>=6)pinch={d:p.d,window:getWindow(),anchor:getAnchor(p.x,p.y)};
      }
      return;
    }
    if(!event.isPrimary||(zone!=='price'&&zone!=='time'))return;
    claim(event); onClaim?.(); capture(event.pointerId);
    axis={id:event.pointerId,zone,x,y,frame,window:getWindow(),
      anchor:getAnchor(Math.min(x,frame.right-1),frame.bottom-1)};
    canvas.style.cursor=zone==='price'?'ns-resize':'ew-resize';
  },true);
  canvas.addEventListener('pointermove',event=>{
    const [x,y]=position(event);
    if(event.pointerType==='touch'&&touches.has(event.pointerId)){
      touches.set(event.pointerId,{x,y});
      if(swallowTouches){
        claim(event);
        const p=pair();
        if(pinch&&p?.d>=6)onTime(pinch.window*pinch.d/p.d,pinch.anchor,p.x);
      }
      return;
    }
    if(axis?.id===event.pointerId){
      claim(event);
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
      claim(event);pinch=null;
      if(!touches.size)swallowTouches=false;
    }
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,finish,true);
  canvas.addEventListener('dblclick',event=>{
    const zone=chartGestureZone(getFrame(),...position(event));
    if(zone==='time'||zone==='price'){claim(event);onReset(zone);}
  },true);
}
