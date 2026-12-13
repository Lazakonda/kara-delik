const clamp=(value,lo,hi)=>Math.min(hi,Math.max(lo,value));

export function chartDiscontinuities(bars,minutes){
  const span=Number(minutes)*60,result=[];
  if(!(span>0)||!Number.isFinite(span))return result;
  // A time break is not necessarily a bad feed (weekend/maintenance can be valid).
  // Tolerate timestamp rounding; do not invent candles between the real rows.
  const tolerance=Math.max(1,span*.12);
  for(let i=1;i<bars.length;i++){
    const elapsed=bars[i]?.[0]-bars[i-1]?.[0];
    if(Number.isFinite(elapsed)&&elapsed>span+tolerance)result.push(i);
  }
  return result;
}

export function drawSegmentedClose(context,bars,position,priceY,bottom,breakBefore){
  if(!bars.length)return;
  const starts=[0,...breakBefore,bars.length];
  context.save();
  context.lineWidth=1.8;
  context.strokeStyle='#a8c5ff';
  const fill=context.createLinearGradient(0,14,0,bottom);
  fill.addColorStop(0,'#7da7ee53');fill.addColorStop(1,'#7da7ee03');
  context.fillStyle=fill;
  for(let k=1;k<starts.length;k++){
    const first=starts[k-1],end=starts[k]-1;
    if(first===end){
      context.beginPath();context.arc(position(first),priceY(bars[first][4]),1.9,0,Math.PI*2);
      context.fillStyle='#a8c5ff';context.fill();context.fillStyle=fill;continue;
    }
    context.beginPath();
    context.moveTo(position(first),priceY(bars[first][4]));
    for(let i=first+1;i<=end;i++)context.lineTo(position(i),priceY(bars[i][4]));
    context.stroke();
    context.lineTo(position(end),bottom);context.lineTo(position(first),bottom);
    context.closePath();context.fill();
  }
  context.restore();
}

export function candleIndexAt(frame,x){
  if(!frame||!Number.isFinite(x)||x<frame.left||x>frame.right||!(frame.count>0)||!(frame.right>frame.left))return -1;
  return Math.min(frame.count-1,Math.floor((x-frame.left)/(frame.right-frame.left)*frame.count));
}

export function candleZoomAnchor(frame,x,y){
  if(!frame||y<frame.top||y>frame.bottom||!Number.isFinite(y))return null;
  const index=candleIndexAt(frame,x);
  if(index<0||index>=frame.closedCount)return null;
  return {index:frame.first+index,fraction:(x-frame.left)/(frame.right-frame.left)};
}

export function anchoredChartOffset(anchor,total,newWindow,{mayShowOpen=false}={}){
  if(!anchor||!Number.isInteger(anchor.index)||!Number.isFinite(anchor.fraction)||
      !Number.isInteger(total)||total<1||!Number.isFinite(newWindow)||anchor.index<0||anchor.index>=total)return null;
  const window=clamp(Math.round(newWindow),1,total);
  const fraction=clamp(anchor.fraction,0,1);
  // At the live edge an extra forming bar can change the density by one slot.
  // Protect the exact closed candle; if the anchor falls beyond available bars,
  // clamp to the nearest real edge and do not synthesize data.
  const local=clamp(Math.floor(fraction*window),0,window-1);
  const first=clamp(anchor.index-local,0,total-window);
  if(mayShowOpen){
    const liveSlot=anchor.index-(total-window);
    if(liveSlot>=0&&Math.floor(fraction*(window+1))===liveSlot)return 0;
  }
  return total-window-first;
}

export function panIntent(dx,dy,touch){
  if(!Number.isFinite(dx)||!Number.isFinite(dy))return 'wait';
  if(!touch)return Math.abs(dx)>4?'pan':'wait';
  const ax=Math.abs(dx),ay=Math.abs(dy);
  if(ax<8&&ay<8)return 'wait';
  if(ax>=ay*1.25)return 'pan';
  if(ay>=ax*1.12)return 'scroll';
  return 'wait';
}

export function distinctTagY(cursor,lastY,{top,bottom,gap=19}){
  if(![cursor,lastY,top,bottom,gap].every(Number.isFinite)||bottom<top||gap<0)return null;
  const fitted=clamp(cursor,top,bottom);
  if(Math.abs(fitted-lastY)>=gap)return fitted;
  const candidates=[lastY-gap,lastY+gap].filter(v=>v>=top&&v<=bottom);
  return candidates.sort((a,b)=>Math.abs(a-cursor)-Math.abs(b-cursor))[0]??null;
}


// Keyboard reading never steps onto the still-open candle, even when it is drawn.
export function keyboardCandleChoice(frame,current,key){
  const first=frame?.first,count=frame?.closedCount;
  if(!Number.isSafeInteger(first)||first<0||!Number.isSafeInteger(count)||count<1)return -1;
  const last=first+count-1;
  if(key==='Home')return first;
  if(key==='End')return last;
  if(key!=='ArrowLeft'&&key!=='ArrowRight')return -1;
  if(!Number.isInteger(current)||current<first||current>last)return last;
  return clamp(current+(key==='ArrowLeft'?-1:1),first,last);
}


// The revealed series may already be limited by replay. Panning can only
// move the cutoff earlier; it never revives candles beyond that series.
export function chartHistoryPrefix(revealed,offset=0){
  if(!Array.isArray(revealed))return [];
  const skip=Number.isSafeInteger(offset)&&offset>0?offset:0;
  return skip?revealed.slice(0,Math.max(0,revealed.length-skip)):revealed;
}
