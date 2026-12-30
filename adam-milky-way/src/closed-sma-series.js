export function closedSmaSeries(bars,{period,cadence,now}={}){
 if(!Array.isArray(bars)||![20,50].includes(period)||!Number.isSafeInteger(cadence)||cadence<=0||
   !Number.isFinite(now))return [];
 const out=new Array(bars.length).fill(null),queue=[];
 let sum=0,last=null,same=0;
 for(let i=0;i<bars.length;i++){
  const [at,o,h,l,c]=Array.isArray(bars[i])?bars[i]:[];
  const valid=Number.isSafeInteger(at)&&at>0&&at+cadence<=now&&[o,h,l,c].every(Number.isFinite)&&
    l<=Math.min(o,c)&&h>=Math.max(o,c);
  if(!valid||last!==null&&at-last!==cadence){queue.length=0;sum=0;last=null;}
  if(!valid)continue;
  same=queue.length&&queue[queue.length-1]===c?same+1:1;
  last=at;queue.push(c);sum+=c;
  if(queue.length>period)sum-=queue.shift();
  if(queue.length===period&&Number.isFinite(sum))out[i]=same>=period?c:sum/period;
 }
 return out;
}
export function paintClosedSmaLine(context,points,{x,y,left,right,top,bottom,color,dashed=false}){
 if(!context||!Array.isArray(points)||typeof x!=='function'||typeof y!=='function'||
   ![left,right,top,bottom].every(Number.isFinite)||right<=left||bottom<=top)return false;
 context.save();context.beginPath();context.rect(left,top,right-left,bottom-top);context.clip();
 context.strokeStyle=color;context.lineWidth=1.35;context.setLineDash(dashed?[5,4]:[]);context.beginPath();
 let previous=false,any=false;
 for(let i=0;i<points.length;i++){
  if(!Number.isFinite(points[i])){previous=false;continue;}
  const px=x(i),py=y(points[i]);if(!Number.isFinite(px)||!Number.isFinite(py)){previous=false;continue;}
  if(previous){context.lineTo(px,py);any=true;}else context.moveTo(px,py);
  previous=true;
 }
 if(any)context.stroke();context.restore();
 return any;
}
