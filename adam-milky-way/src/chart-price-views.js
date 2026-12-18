// Presentation only. Analysis/alerts/replay continue to consume the untouched OHLC.
const known=new Set(['markers','stepped','baseline','columns']);
const [up,down,neutral,accent]=['#21ba9e','#ec6877','#a4abb9','#b4d2f6'];
export function priceViewGeometry(mode,bars,{closedCount,breaks=[],position,priceY,step}={}){
 if(!known.has(mode)||!bars?.length||typeof position!=='function'||typeof priceY!=='function')return null;
 const points=bars.map((x,i)=>[position(i),priceY(x[4])]);
 if(points.some(row=>row.some(x=>!Number.isFinite(x))))return null;
 const edges=new Set(breaks);
 const closed=Number.isInteger(closedCount)?Math.max(0,Math.min(bars.length,closedCount)):bars.length;
 const base=closed>0?points[0][1]:null;
 const out={mode,anchor:base===null?null:bars[0][4],base,extent:[points[0][0],points.at(-1)[0]],strokes:[],areas:[],markers:[],columns:[]};
 for(let i=0;i<points.length;i++){
  const p=points[i],old=points[i-1],forming=i>=closed;
  if(mode==='markers')out.markers.push([p,forming]);
  if(mode==='columns'&&base!==null){
   const width=Math.max(1,Math.min(17,Number.isFinite(step)?step*.62:4));
   if(p[1]!==base)out.columns.push([p[0]-width/2,Math.min(base,p[1]),width,Math.max(1,Math.abs(base-p[1])),p[1]<base,forming]);
  }
  if(!old||edges.has(i)||mode==='columns')continue;
  if(mode==='stepped'){out.strokes.push([[old,[p[0],old[1]],p],accent,forming]);continue;}
  if(mode==='markers'){out.strokes.push([[old,p],accent,forming]);continue;}
  if(base===null)continue;
  const sa=Math.sign(base-old[1]),sb=Math.sign(base-p[1]),side=sa||sb;
  const pieces=sa&&sb&&sa!==sb?
   [[old,[old[0]+(p[0]-old[0])*(base-old[1])/(p[1]-old[1]),base],sa],
    [[old[0]+(p[0]-old[0])*(base-old[1])/(p[1]-old[1]),base],p,sb]]:
   [[old,p,side]];
  for(const [a,b,sign] of pieces){
   const color=sign>0?up:sign<0?down:neutral;
   if(sign&&!forming)out.areas.push([[a,b,[b[0],base],[a[0],base]],color]);
   out.strokes.push([[a,b],color,forming]);
  }
 }
 return out;
}
export function paintPriceView(context,layout){
 if(!layout)return false;
 const line=(points)=>{
  context.beginPath();context.moveTo(...points[0]);
  for(const p of points.slice(1))context.lineTo(...p);
 };
 context.save();
 try{
  if(['baseline','columns'].includes(layout.mode)&&layout.base!==null){
   const [start,end]=layout.extent;
   if(start!==end){context.strokeStyle='#a4abb970';context.lineWidth=1;context.setLineDash([3,4]);line([[start,layout.base],[end,layout.base]]);context.stroke();}
  }
  context.setLineDash([]);
  for(const [polygon,color] of layout.areas){
   context.fillStyle=color+'29';line(polygon);context.closePath();context.fill();
  }
  const paths=new Map();
  for(const [path,color,forming] of layout.strokes){
   const key=color+(forming?'dash':'solid');
   if(!paths.has(key))paths.set(key,{color,forming,parts:[]});
   paths.get(key).parts.push(path);
  }
  for(const {color,forming,parts} of paths.values()){
   context.strokeStyle=color;context.lineWidth=1.8;context.setLineDash(forming?[4,3]:[]);context.beginPath();
   for(const path of parts){context.moveTo(...path[0]);for(const point of path.slice(1))context.lineTo(...point);}
   context.stroke();
  }
  context.setLineDash([]);
  if(layout.markers.length)for(const forming of [false,true]){
   const points=layout.markers.filter(item=>item[1]===forming);
   if(!points.length)continue;
   context.beginPath();
   for(const [[x,y]] of points){context.moveTo(x+2.3,y);context.arc(x,y,2.3,0,2*Math.PI);}
   if(forming){context.strokeStyle=accent;context.lineWidth=1.4;context.stroke();}
   else{context.fillStyle=accent;context.fill();}
  }
  for(const [x,y,w,h,positive,forming] of layout.columns){
   const color=positive?up:down;
   if(forming){context.strokeStyle=color;context.lineWidth=1.2;context.strokeRect(x,y,w,h);}
   else{context.fillStyle=color+'99';context.fillRect(x,y,w,h);}
  }
 }finally{context.restore();}
 return true;
}
