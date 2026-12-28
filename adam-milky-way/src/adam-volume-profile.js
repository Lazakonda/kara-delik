// Kraken's OHLC volume is base-asset trade volume. Keep this metadata beside
// the verified price tuple, never in backup, CSV or scenario schemas.
const volumeByBar=new WeakMap();
export function attachCandleVolume(bar,vwap,volume){
  if(Array.isArray(bar)&&Number.isFinite(volume)&&volume>=0&&
    (volume===0||(Number.isFinite(vwap)&&vwap>=bar[3]&&vwap<=bar[2])))
    volumeByBar.set(bar,Object.freeze({vwap:volume===0?null:vwap,volume}));
}
export const clearCandleVolume=bar=>volumeByBar.delete(bar);
export const candleVolume=bar=>volumeByBar.get(bar);
export function sameCandleVolume(a,b){
  const x=candleVolume(a),y=candleVolume(b);
  return x?.volume===y?.volume&&x?.vwap===y?.vwap;
}
export function refreshCandleVolumes(before,incoming){
  let changed=false;
  const known=new Map(before.map(bar=>[bar[0],bar]));
  for(const bar of incoming){
    const prior=known.get(bar[0]);
    if(!prior||bar.some((value,i)=>value!==prior[i])||sameCandleVolume(prior,bar))continue;
    const next=candleVolume(bar);
    if(next)volumeByBar.set(prior,next);else clearCandleVolume(prior);
    changed=true;
  }
  return changed;
}
export function readAdamVolumeProfile(value){
  if(typeof value!=='string'||value.length>100||!/^[\p{L}\p{M} .!]+$/u.test(value))return null;
  const text=value.toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/\p{M}/gu,'')
    .trim().replace(/[.!]+$/,'').trim().replace(/ +/g,' ').replace(/^(?:(?:adam|lutfen|bana|please) )+/,'');
  if(/^(?:(?:grafikte )?(?:vp|volume profile|hacim profili(?:ni)?) (?:ciz|goster|ac)|(?:draw|show) (?:the )?volume profile)$/.test(text))return 'show';
  if(/^(?:(?:vp|volume profile|hacim profili(?:ni)?) (?:kapat|gizle|sil)|(?:hide|remove) (?:the )?volume profile)$/.test(text))return 'hide';
  return null;
}
export function buildCandleVolumeProfile(rows,{cadence,now,binCount=24}={}){
  if(!Array.isArray(rows)||rows.length<12||rows.length>720||!Number.isInteger(cadence)||cadence<60||
    !Number.isFinite(now)||!Number.isInteger(binCount)||binCount<4||binCount>64)return {kind:'unavailable'};
  let lo=Infinity,hi=-Infinity;
  const samples=[];
  for(let i=0;i<rows.length;i++){
    const row=rows[i],v=candleVolume(row);
    if(!Array.isArray(row)||!Number.isSafeInteger(row[0])||row[0]<=0||row[0]+cadence>now||
      !row.slice(1,5).every(Number.isFinite)||row[2]<Math.max(row[1],row[4])||row[3]>Math.min(row[1],row[4]))
      return {kind:'unavailable'};
    if(i&&row[0]-rows[i-1][0]!==cadence)return {kind:'gap'};
    if(!v)return {kind:'missing-volume'};
    if(v.volume>0)samples.push(v);
    lo=Math.min(lo,row[3]);hi=Math.max(hi,row[2]);
  }
  const size=(hi-lo)/binCount;
  if(!samples.length||!Number.isFinite(size)||size<=0)return {kind:'empty-volume'};
  const bins=Array(binCount).fill(0);
  // Approximation: place all of a candle's base volume in its VWAP bucket.
  // This cannot recover a trade-by-trade price distribution.
  for(const {vwap,volume} of samples)bins[Math.min(binCount-1,Math.floor((vwap-lo)/size))]+=volume;
  const total=bins.reduce((a,b)=>a+b,0);
  if(!Number.isFinite(total)||total<=0)return {kind:'empty-volume'};
  const peak=Math.max(...bins),poc=bins.indexOf(peak);
  let lower=poc,upper=poc,area=peak;
  while(area<total*.7&&(lower>0||upper<binCount-1)){
    const left=lower>0?bins[lower-1]:-1,right=upper<binCount-1?bins[upper+1]:-1;
    let takeLeft=left>=right;
    if(left===0&&right===0){
      let l=lower-1,r=upper+1;
      while(l>=0&&bins[l]===0)l--;
      while(r<binCount&&bins[r]===0)r++;
      takeLeft=l>=0&&(r===binCount||lower-l<=r-upper);
    }
    if(takeLeft)area+=bins[--lower];else area+=bins[++upper];
  }
  return {kind:'ready',lo,hi,size,bins,peak,total,poc,lower,upper,count:rows.length,
    first:rows[0][0],last:rows.at(-1)[0]+cadence,pocPrice:lo+(poc+.5)*size,
    val:lo+lower*size,vah:lo+(upper+1)*size};
}
export function paintCandleVolumeProfile(ctx,p,{left,right,top,bottom,priceY}){
  if(p?.kind!=='ready'||right-left<80||bottom-top<30)return false;
  const width=Math.min(150,(right-left)*.22);
  let painted=false;
  ctx.save();ctx.beginPath();ctx.rect(left,top,right-left,bottom-top);ctx.clip();
  p.bins.forEach((v,i)=>{
    if(!v)return;
    const y0=priceY(p.lo+(i+1)*p.size),y1=priceY(p.lo+i*p.size);
    if(y0>=bottom||y1<=top||!Number.isFinite(y0)||!Number.isFinite(y1))return;
    const w=width*v/p.peak;
    ctx.fillStyle=i===p.poc?'#f5c16db3':i>=p.lower&&i<=p.upper?'#53c9b887':'#8095b560';
    ctx.fillRect(right-w,y0,w,Math.max(1,y1-y0-1));painted=true;
  });
  if(painted)for(const [value,label,color] of [[p.pocPrice,'POC','#f5c16d'],[p.vah,'VAH','#8bdbd0'],[p.val,'VAL','#8bdbd0']]){
    const y=priceY(value);
    if(!Number.isFinite(y)||y<top+2||y>bottom-2)continue;
    ctx.strokeStyle=color;ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(right-width,y);ctx.lineTo(right,y);ctx.stroke();
    if(y>=top+12){ctx.fillStyle=color;ctx.font='10px ui-monospace, monospace';ctx.fillText(label,right-width+3,y-2);}
  }
  ctx.restore();return painted;
}
