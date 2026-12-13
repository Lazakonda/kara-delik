// The saved same-source window must still match every candle, not just its last price.
export function journalArchiveReplay(image, candles, interval) {
  const recorded=image?.candles, cadence=Number(interval)*60;
  if(image?.contextCheck!=='consistent'||image?.provenance!=='same-source'||
    ![1,5,60,240].includes(Number(interval))||!Array.isArray(candles)||
    !Array.isArray(recorded)||recorded.length<12||recorded.length>32)return null;
  if(recorded[0]?.[0]!==image.start||recorded.at(-1)?.[0]!==image.end)return null;
  const first=candles.findIndex(bar=>bar?.[0]===image.start);
  if(first<0||!recorded.every((bar,i)=>{
    const actual=candles[first+i];
    return Array.isArray(bar)&&bar.length===5&&bar[0]===image.start+i*cadence&&
      Array.isArray(actual)&&actual.length===5&&bar.every((value,j)=>Number.isFinite(value)&&value===actual[j]);
  }))return null;
  const end=first+recorded.length;
  const contextStart=Math.max(0,end-481);
  return {series:candles.slice(contextStart,end+239),cursor:end-contextStart};
}
