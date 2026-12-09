const inImage=n=>Number.isFinite(n)&&n>=0&&n<=1;
const yOrder=c=>c.upper<=c.bodyTop&&c.bodyTop<=c.bodyBottom&&c.bodyBottom<=c.lower;

// These describe observed wicks, not targets, breakout forecasts, or order levels.
export function findObservedChartLines(candles,structure) {
  if(!structure?.hasWickCoverage || !Array.isArray(candles)) return [];
  const visible=candles.filter(c=>c && [c.left,c.right,c.upper,c.lower,c.bodyTop,c.bodyBottom].every(inImage)
    && c.left<=c.right && yOrder(c)).sort((a,b)=>a.left-b.left);
  // Last visible candle might still be forming.
  const sample=visible.slice(0,-1).slice(-32);
  if(sample.length<11)return [];
  const left=sample[0].left, right=visible.at(-1).right;
  if(right-left<.055)return [];
  const high=sample.reduce((a,b)=>a.upper<=b.upper?a:b);
  const low=sample.reduce((a,b)=>a.lower>=b.lower?a:b);
  if(low.lower-high.upper<.015)return [];
  const wickCenter=c=>(c.left+c.right)/2;
  return [{kind:'high',x:left,end:right,y:high.upper,wickX:wickCenter(high)},
    {kind:'low',x:left,end:right,y:low.lower,wickX:wickCenter(low)}];
}

export function projectObservedChartLines(levels,bounds,viewport,{priceAt=()=>null,format=String,phrase=(en)=>en}={}) {
  const [left,top,width,height]=bounds, [cw,ch]=viewport;
  if(![left,top,width,height,cw,ch].every(Number.isFinite)||!(width>0&&height>0&&cw>0&&ch>0))return [];
  const x0=Math.max(0,left),x2=Math.min(cw,left+width);
  const y0=Math.max(0,top),y2=Math.min(ch,top+height);
  if(x2-x0<30||y2-y0<20)return [];
  return levels.flatMap(({kind,x,end,y,wickX})=>{
    if(!['high','low'].includes(kind)||![x,end,y].every(inImage)) return [];
    let start=Math.max(x0+3,left+x*width), right=Math.min(x2-3,left+end*width);
    const vertical=top+y*height;
    const anchor=inImage(wickX)?left+wickX*width:null;
    const anchorVisible=anchor!==null&&anchor>=x0+3&&anchor<=x2-3;
    if(vertical<y0+2||vertical>y2-2)return [];
    if(right-start<28){
      // A tightly packed screenshot on a phone can project an entire sample
      // to a few pixels. Keep a short guide at the measured wick, never off-image.
      if(!anchorVisible)return [];
      const length=Math.min(32,x2-x0-6);
      start=Math.min(Math.max(x0+3,anchor-length/2),x2-3-length);
      right=start+length;
    }
    const value=priceAt(y);
    const label=kind==='high'?phrase('Visible high','Görünen tepe'):phrase('Visible low','Görünen dip');
    return [[start,vertical,right,kind==='high'?'#ffdaa3':'#98ffee',label+(Number.isFinite(value)?' ≈ '+format(value):''),
      vertical,anchor!==null&&anchor>=start&&anchor<=right?anchor:null]];
  });
}
