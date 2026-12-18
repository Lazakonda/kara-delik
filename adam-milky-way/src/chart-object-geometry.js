// Geometry is anchored in candle time and price, not display pixels.
const fibTime=[0,1,2,3,5,8,13,21,34,55,89,144,233,377,610];
const retrace=[.382,.5,.618,.786];
const fanRates=[.125,.25,1/3,.5,1,2,3,4,8];
const good=p=>Number.isFinite(p?.time)&&Number.isFinite(p?.price);
export function fibTimeZones(a,b){
  if(!good(a)||!good(b)||a.time===b.time)return [];
  return fibTime.map(r=>({time:a.time+(b.time-a.time)*r,ratio:r}));
}
export function fibFanRays(a,b){
  if(!good(a)||!good(b)||a.time===b.time||a.price===b.price)return [];
  return retrace.map(r=>({a:{...a},b:{time:b.time,price:b.price-(b.price-a.price)*r},ratio:r}));
}
export function pitchfork(a,b,c){
  if(!good(a)||!good(b)||!good(c)||Math.min(b.time,c.time)<=a.time)return [];
  const t=b.time+(c.time-b.time)/2,p=b.price+(c.price-b.price)/2;
  const deltaT=t-a.time,deltaP=p-a.price;
  return [a,b,c].map(point=>({a:{...point},b:{time:point.time+deltaT,price:point.price+deltaP}}));
}
export function priceTimeFan(a,b){
  if(!good(a)||!good(b)||a.time===b.time||a.price===b.price)return [];
  return fanRates.map(r=>({a:{...a},b:{time:b.time,price:a.price+(b.price-a.price)*r},ratio:r}));
}
export function regressionChannel(rows,{kind='stddev',deviations=2,cutoff,cadence}={}){
  if(!Array.isArray(rows)||rows.length<3||rows.length>5000||
    !Number.isFinite(cutoff)||!(cadence>0)||!(deviations>0&&deviations<=10)||
    !['stddev','max'].includes(kind))return null;
  const begin=rows[0]?.[0],n=rows.length,mid=(n-1)/2;
  let total=0,cov=0,variance=0;
  for(let i=0;i<n;i++){
    const [t,o,h,l,close]=rows[i]??[];
    if(![t,o,h,l,close].every(Number.isFinite)||Math.abs(t-(begin+i*cadence))>1e-6||
      t+cadence>cutoff||h<l||close<l||close>h||o<l||o>h)return null;
    const x=i-mid;total+=close;cov+=x*close;variance+=x*x;
  }
  const slope=cov/variance,center=total/n;
  let max=0,square=0;
  for(let i=0;i<n;i++){
    const d=rows[i][4]-(center+slope*(i-mid));max=Math.max(max,Math.abs(d));square+=d*d;
  }
  const distance=kind==='max'?max:deviations*Math.sqrt(square/n);
  const out=[0,distance,-distance].map(d=>({
    a:{time:begin,price:center-slope*mid+d},
    b:{time:rows[n-1][0],price:center+slope*mid+d}
  }));
  return {out,kind,distance,sample:n,cutoff};
}

export function freezeRegressionSelection(rows,{start,end,interval,cutoff,mode}){
  if(!Array.isArray(rows)||!Number.isFinite(start)||!Number.isFinite(end)||start===end||!['regression','stddev'].includes(mode))return null;
  const lo=Math.min(start,end),hi=Math.max(start,end);
  const selected=rows.filter(bar=>bar[0]>=lo&&bar[0]<=hi);
  if(selected[0]?.[0]!==lo||selected.at(-1)?.[0]!==hi)return null;
  const reading=regressionChannel(selected,{kind:mode==='regression'?'max':'stddev',cadence:Number(interval)*60,cutoff});
  if(!reading)return null;
  return {...reading.out[0],width:reading.distance};
}

/** Project a data-calibrated semicircle through each baseline subdivision.
 * dx/dy describe the vector from the second anchor back to the first in
 * the current chart transform. One normalized unit is the absolute span
 * on that axis, so the draw remains anchored across independent scaling.
 */
export function fibonacciArcFrame(dx,dy){
  if(!Number.isFinite(dx)||!Number.isFinite(dy)||!dx||!dy)return [];
  const bearing=Math.atan2(Math.sign(dy),Math.sign(dx));
  return [.382,.5,.618].map(ratio=>({
    ratio,rx:Math.SQRT2*Math.abs(dx)*ratio,ry:Math.SQRT2*Math.abs(dy)*ratio,bearing
  }));
}
const rates=[[1,8],[1,4],[1,3],[1,2],[1,1],[2,1],[3,1],[4,1],[8,1]];
const finite=Number.isFinite;
export function calibrateGann(a,b){
  if(![a?.bar,a?.price,b?.bar,b?.price].every(finite)||a.bar===b.bar||a.price===b.price)return null;
  const dx=b.bar-a.bar,dy=b.price-a.price;
  const spacing=Math.abs(dx),step=Math.abs(dy);
  return finite(step/spacing)?{a,b,dir:Math.sign(dx),spacing,step,pricePerBar:dy/dx}:null;
}
export function gannFanSegments(cal,toBar){
  if(!cal||!finite(toBar)||(toBar-cal.a.bar)*cal.dir<=0)return [];
  return rates.map(([p,q])=>{
    const multiple=p/q,y=cal.a.price+(toBar-cal.a.bar)*cal.pricePerBar*multiple;
    return {a:cal.a,b:{bar:toBar,price:y},multiple,label:p+'×'+q};
  }).filter(line=>finite(line.b.price));
}
export function gannGridSegments(cal,view,cap=48){
  if(!cal||![view?.left,view?.right,view?.min,view?.max].every(finite)||
     view.left>=view.right||view.min>=view.max||!Number.isInteger(cap)||cap<2||cap>96)return [];
  const [l,r]=[view.left,view.right].map(x=>(x-cal.a.bar)/cal.spacing);
  const [lo,hi]=[view.min,view.max].map(y=>(y-cal.a.price)/cal.step);
  if(![l,r,lo,hi].every(finite))return [];
  const out=[];
  for(const sign of [-1,1]){
    const offsets=[lo-sign*l,hi-sign*l,lo-sign*r,hi-sign*r];
    const min=Math.ceil(Math.min(...offsets)),max=Math.floor(Math.max(...offsets));
    if(!Number.isSafeInteger(min)||!Number.isSafeInteger(max))continue;
    const stride=Math.max(1,Math.ceil((max-min+1)/cap));
    let k=Math.ceil(min/stride)*stride;
    for(let i=0;i<cap&&k<=max;i++,k+=stride){
      const points=[{bar:view.left,price:cal.a.price+(sign*l+k)*cal.step},
        {bar:view.right,price:cal.a.price+(sign*r+k)*cal.step}];
      if(points.every(p=>finite(p.price)))out.push({a:points[0],b:points[1],sign,offset:k});
    }
  }
  return out;
}
