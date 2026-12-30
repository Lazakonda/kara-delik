// Coordinates are in CSS pixels, just like the canvas frame. Market data
// and the chart's manual price range are never mutated by this module.
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));

// Draw the body in the existing time slot. At close zoom the old 15px
// cap left most of each slot empty. At far zoom never overlap adjacent
// bodies; keep the wick and original timestamp centred in the same place.
export function chartCandleBodyWidth(slot){
  if(!Number.isFinite(slot)||slot<=0)return 0;
  return Math.min(48,slot*.86,Math.max(1.25,slot*.78));
}
export function chartPriceAt(frame,y){
  if(!frame||![frame.min,frame.max,frame.top,frame.bottom,y].every(Number.isFinite)||
     !(frame.max>frame.min&&frame.bottom>frame.top)||y<frame.top||y>frame.bottom)return null;
  return frame.max-(y-frame.top)/(frame.bottom-frame.top)*(frame.max-frame.min);
}

// Preserve the market's normal precision. If adjacent axis ticks would
// collapse into a single printed value at high zoom, increase it locally.
export function chartAxisText(min,step,locale,normal){
  if(!(step>0&&Number.isFinite(step))||!Number.isFinite(min))return normal;
  if(normal(min)!==normal(min+step*.25)&&normal(min+step*.25)!==normal(min+step*.5))return normal;
  const fmt=new Intl.NumberFormat(locale,{maximumFractionDigits:clamp(1-Math.floor(Math.log10(step)),0,12)});
  return v=>Number.isFinite(v)?fmt.format(v):'—';
}

// Prefer the same closed candle under the cursor when the user has
// deliberately left a margin. Other views keep their usual zoom policy.
export function paddedZoom(frame,anchor,x,total,size,open,normalOffset){
  const normal={offset:normalOffset,slots:0};
  if(!frame?.rightSlots||!(frame.plotRight>frame.left)||!Number.isInteger(size)||size<1||total<size)return normal;
  const limit=Math.floor(size*.35);
  if(!anchor||!Number.isInteger(anchor.index)||anchor.index<0||anchor.index>=total){
    return {offset:0,slots:Math.min(frame.rightSlots,limit)};
  }
  const fraction=Number.isFinite(x)?(x-frame.left)/(frame.plotRight-frame.left):
    anchor.fraction*(frame.right-frame.left)/(frame.plotRight-frame.left);
  if(!Number.isFinite(fraction))return normal;
  const f=clamp(fraction,0,1);
  const slots=anchor.index-(total-size)-Math.floor(f*(size+(open?1:0)));
  if(slots>=0)return {offset:0,slots:Math.min(limit,slots)};
  const start=clamp(anchor.index-Math.min(size-1,Math.floor(f*size)),0,total-size);
  return {offset:total-size-start,slots:0};
}

function barX(frame,i){
  return frame.left+(i+.5)*(frame.right-frame.left)/frame.count;
}
function point(frame,x,y,extend=false){
  if(!frame||!Number.isFinite(x)||!Number.isFinite(y)||!(frame.right>frame.left)||
     !frame.closedCount||frame.times?.length!==frame.count||frame.closedCount>frame.count)return null;
  const index=Math.floor((x-frame.left)*frame.count/(frame.right-frame.left));
  if(!extend&&(index<0||index>=frame.closedCount))return null;
  const i=clamp(index,0,frame.closedCount-1);
  const price=chartPriceAt(frame,extend?clamp(y,frame.top,frame.bottom):y);
  return Number.isFinite(price)&&Number.isSafeInteger(frame.times[i])?{time:frame.times[i],price}:null;
}

// A selection is keyed to actual candle timestamps, not screen coordinates.
// If its endpoints slide out of the verified window, discard it.
export function inspectRange(frame,selection,cadence){
  if(!frame||!selection||!(cadence>0)||!Number.isSafeInteger(cadence)||!Array.isArray(frame.times)||
    !Number.isSafeInteger(frame.closedCount)||frame.closedCount<1||frame.closedCount>frame.times.length)return null;
  const {start,end}=selection;
  if(![start?.price,end?.price].every(Number.isFinite)||![start.time,end.time].every(Number.isSafeInteger))return null;
  const a=frame.times.indexOf(start.time),b=frame.times.indexOf(end.time);
  const first=Math.min(a,b),last=Math.max(a,b);
  if(first<0||last>=frame.closedCount)return null;
  let gaps=0;
  for(let i=first;i<=last;i++){
    const t=frame.times[i];
    if(!Number.isSafeInteger(t)||i>first&&t-frame.times[i-1]<cadence)return null;
    if(i>first&&t-frame.times[i-1]>cadence)gaps++;
  }
  const delta=end.price-start.price;
  return {a,b,first,last,from:frame.times[first],to:frame.times[last],count:last-first+1,gaps,
    seconds:frame.times[last]-frame.times[first]+cadence,
    delta,percent:start.price>0?delta/start.price:null};
}

export function rulerCaption(range,t){
  const locale=t('en-US','tr-TR');
  const delta=new Intl.NumberFormat(locale,{maximumSignificantDigits:6,signDisplay:'exceptZero'}).format(range.delta);
  const percentFormat=new Intl.NumberFormat(locale,{
    style:'percent',signDisplay:'exceptZero',maximumFractionDigits:3
  });
  // A sub-resolution movement is not a flat market: preserve direction without
  // inventing display precision. The measurement itself remains unchanged.
  const pct=Number.isFinite(range.percent)?
    range.percent!==0&&Math.abs(range.percent)<.00001?
      (range.percent>0?'+':'−')+'<'+new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:3}).format(.00001):
      percentFormat.format(range.percent):'—';
  const m=range.seconds/60;
  const span=[m>=1440?Math.floor(m/1440)+t('d','g'):'',m%1440>=60?Math.floor(m%1440/60)+t('h','sa'):'',
    m%60?m%60+t('m','dk'):''].filter(Boolean).join(' ');
  return [delta+'  ·  '+pct,range.count+t(' bars',' mum')+'  ·  '+span+(range.gaps?t('  ·  gap','  ·  boşluk'):'')];
}

export function paintRuler(ctx,frame,selection,range,t){
  if(!range||frame.right-frame.left<90||frame.bottom-frame.top<54)return;
  const {left,top,bottom,min,max}=frame,right=frame.plotRight??frame.right;
  const y=p=>top+(max-p)/(max-min)*(bottom-top);
  const x1=barX(frame,range.a),x2=barX(frame,range.b);
  const y1=y(selection.start.price),y2=y(selection.end.price);
  if(![x1,x2,y1,y2].every(Number.isFinite))return;
  const color=range.delta>0?'#48d6bd':range.delta<0?'#fa7483':'#ced4dc';
  const lines=rulerCaption(range,t);
  ctx.save();
  ctx.beginPath();ctx.rect(left,top,right-left,bottom-top);ctx.clip();
  ctx.fillStyle=color+'1c';ctx.fillRect(x1,y1,x2-x1,y2-y1);
  ctx.strokeStyle=color;ctx.lineWidth=1;
  ctx.setLineDash([3,3]);ctx.strokeRect(x1,y1,x2-x1,y2-y1);ctx.setLineDash([]);
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
  for(const [x,py] of [[x1,y1],[x2,y2]]){
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,py,3.4,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#111416';ctx.beginPath();ctx.arc(x,py,1.6,0,Math.PI*2);ctx.fill();
  }
  ctx.font='600 11px system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  const w=Math.min(right-left-8,Math.ceil(Math.max(...lines.map(s=>ctx.measureText(s).width)))+22);
  const h=44,bx=clamp((x1+x2-w)*.5,left+4,right-w-4);
  const above=Math.min(y1,y2)-h-10,below=Math.max(y1,y2)+10;
  const by=clamp(above>=top+4?above:below+h<=bottom-4?below:y2-h/2,top+4,bottom-h-4);
  ctx.fillStyle='#171b1ef7';ctx.strokeStyle=color+'9c';
  ctx.beginPath();ctx.roundRect(bx,by,w,h,6);ctx.fill();ctx.stroke();
  ctx.fillStyle=color;ctx.fillText(lines[0],bx+w/2,by+13,w-12);
  ctx.font='11px system-ui, sans-serif';ctx.fillStyle='#d2d7dc';ctx.fillText(lines[1],bx+w/2,by+30,w-12);
  ctx.restore();
}

// Capture Shift-drag before the plot begins panning. On touch the first
// pointer still reaches the pinch controller, even after a long press.
export function mountChartRuler(canvas,{getFrame,getCadence,scope,getCursor,getClose,claim,redraw,announce,t}){
  let selection=null,active=null,pending=null;
  function stopTimer(){
    if(pending)clearTimeout(pending.timer);
    pending=null;
  }
  function reset(){
    stopTimer();
    active=null;
    if(!selection)return;
    selection=null;
    announce('');
    redraw();
  }
  function current(frame){
    if(!selection||selection.owner!==scope())return null;
    return inspectRange(frame,selection,getCadence());
  }
  function publish(){
    const range=current(getFrame());
    if(!range){reset();return;}
    announce(rulerCaption(range,t).join(' · '));
    redraw();
  }
  function coords(e){
    const rect=canvas.getBoundingClientRect();
    return [e.clientX-rect.left,e.clientY-rect.top];
  }
  function eat(e){e.preventDefault();e.stopImmediatePropagation();}
  function begin(id,start,owner){
    if(owner!==scope()||!getFrame()?.times.includes(start.time))return;
    claim();
    active=id;
    selection={start,end:start,owner};
    try{canvas.setPointerCapture(id);}catch{}
    redraw();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    if(!e.isPrimary){reset();return;}
    const frame=getFrame();
    const start=point(frame,...coords(e));
    if(!start){stopTimer();return;}
    const owner=scope();
    if(e.shiftKey){
      eat(e);
      stopTimer();
      canvas.focus({preventScroll:true});
      begin(e.pointerId,start,owner);
      return;
    }
    reset();
    if(e.pointerType!=='touch')return;
    const timer=setTimeout(()=>{
      pending=null;
      begin(e.pointerId,start,owner);
    },430);
    pending={id:e.pointerId,timer,x:e.clientX,y:e.clientY};
  },true);
  function extend(e){
    const frame=getFrame();
    const end=point(frame,...coords(e),true);
    if(!end||!current(frame)){reset();return;}
    selection.end=end;
    redraw();
  }
  canvas.addEventListener('pointermove',e=>{
    if(pending?.id===e.pointerId&&Math.hypot(e.clientX-pending.x,e.clientY-pending.y)>=5)stopTimer();
    if(active!==e.pointerId)return;
    eat(e);extend(e);
  },true);
  function finish(e){
    if(pending?.id===e.pointerId)stopTimer();
    if(active!==e.pointerId)return;
    if(e.type!=='pointerup'){reset();return;}
    if(e.pointerType!=='touch')eat(e);
    extend(e);
    active=null;
    publish();
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,finish,true);
  canvas.addEventListener('contextmenu',e=>{if(active!==null||pending)eat(e);},true);
  canvas.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&(selection||pending)){eat(e);reset();return;}
    if(active!==null||!e.shiftKey||e.ctrlKey||e.altKey||e.metaKey||
      !['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    const frame=getFrame();
    if(!frame?.closedCount)return;
    const last=frame.closedCount-1,prior=current(frame);
    const focus=frame.times.indexOf(getCursor());
    const i=prior?.b??(focus>=0&&focus<=last?focus:last);
    const j=e.key==='Home'?0:e.key==='End'?last:clamp(i+(e.key==='ArrowLeft'?-1:1),0,last);
    const close=k=>({time:frame.times[k],price:getClose(frame.first+k)});
    eat(e);
    selection={start:prior?selection.start:close(i),end:close(j),owner:scope()};
    claim();
    publish();
  },true);
  return {
    read:()=>active===null?current(getFrame()):null,
    paint(ctx){
      if(!selection)return;
      const frame=getFrame(),range=current(frame);
      if(range)paintRuler(ctx,frame,selection,range,t);
      else{selection=null;active=null;announce('');}
    },
    clear:reset
  };
}

export const chartBrandTitle='ADAM — Milky Way';

// Show only the current public market. Do not publish archive prices, a
// replay cursor, screenshots, stale values or account data in the tab.
export function chartMarketTabTitle({symbol,view,source,state,paired,replay,offset,warning,offline,
  last,cadence,now,quote,price}={}){
  if(view!=='bars'||paired||typeof symbol!=='string'||!symbol.trim()||source==='CSV')return chartBrandTitle;
  const plain=symbol+' · '+chartBrandTitle;
  if(state!=='ready'||replay||offset||warning||offline||!['Kraken','biquote'].includes(source)||
     typeof price!=='function')return plain;
  const valid=n=>Number.isFinite(n)&&n>0;
  if(valid(quote?.price))return symbol+' '+price(quote.price)+' · '+chartBrandTitle;
  if(!Array.isArray(last)||!valid(cadence)||!valid(now)||
     !valid(last[0])||!last.slice(1,5).every(valid)||last.length<5||
     last[2]<Math.max(last[1],last[4])||last[3]>Math.min(last[1],last[4])||
     now<last[0]+cadence||now-last[0]-cadence>cadence+120)return plain;
  return symbol+' '+price(last[4])+' · '+chartBrandTitle;
}

export function marketCandleStyle(type,forming,open,close){
  return {color:close>=open?'#0ba994':'#f34d5d',hollow:!forming&&type==='hollow'&&close>=open};
}

// When history is in view a live candle belongs outside its time axis.
// Show the same candle in a clearly separate corner preview, never as a
// historical bar, a chart marker, a quote, or a closed signal.
export function paintLiveCandlePreview(ctx,bar,box,{label,price}){
  if(!Array.isArray(bar)||bar.length!==5||!bar.every(Number.isFinite)||!box||
    typeof price!=='function'||typeof label!=='string')return false;
  const [left,top,right,bottom]=box;
  if(right-left<105||bottom-top<80)return false;
  const [,open,high,low,close]=bar;
  if(high<Math.max(open,close)||low>Math.min(open,close))return false;
  ctx.save();ctx.font='500 11px system-ui';
  const detail=label+' · '+price(close);
  const width=Math.min(right-left-12,Math.ceil(ctx.measureText(detail).width)+30);
  const x=right-width-6,y=top+7,h=26;
  ctx.beginPath();ctx.rect(x,y,width,h);ctx.clip();
  ctx.fillStyle='#181b20';ctx.fillRect(x,y,width,h);
  ctx.strokeStyle='#373d47';ctx.strokeRect(x+.5,y+.5,width-1,h-1);
  const scale=v=>y+5+(high-v)/(high-low||1)*16;
  ctx.fillStyle=marketCandleStyle('candles',true,open,close).color;
  ctx.fillRect(x+12,scale(high),1,Math.max(1,scale(low)-scale(high)));
  ctx.fillRect(x+9,scale(Math.max(open,close)),7,Math.max(2,Math.abs(scale(open)-scale(close))));
  ctx.fillStyle='#e3e7ef';ctx.textAlign='left';ctx.textBaseline='middle';
  ctx.fillText(detail,x+22,y+h/2,width-26);ctx.restore();
  return true;
}
