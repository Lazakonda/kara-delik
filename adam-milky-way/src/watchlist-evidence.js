// Only present values supported by the matching instrument/provider and their timestamps.
export function privateWatchSummary({symbol,provider,now,snapshot,closed,range}={}){
 if(typeof symbol!=='string'||!symbol||!['Kraken','biquote'].includes(provider)||!Number.isFinite(now))return null;
 const identity=x=>x?.symbol===symbol&&x.provider===provider&&Number.isFinite(x.at)&&x.at>0&&x.at<=now;
 const price=x=>Number.isFinite(x)&&x>0;
 const q=identity(snapshot)&&price(snapshot.mid)?snapshot:null;
 const tail=identity(closed)&&price(closed.close)?closed:null;
 const value=q??tail;
 const status=q?.state==='closed'?'closed':q?.stale||value&&now-value.at>300?'older':q?.state==='open'?'open':'unknown';
 const day=identity(range)&&[range.open,range.high,range.low].every(price)&&range.low<=range.open&&range.open<=range.high?
   {open:range.open,high:range.high,low:range.low,volume:Number.isFinite(range.volume)&&range.volume>=0?range.volume:null}:null;
 const change=q&&!q.stale&&now-q.at<=300&&q.state==='open'&&Number.isFinite(q.dayPercent)?q.dayPercent:null;
 return {symbol,provider,value:value?(q?q.mid:tail.close):null,kind:q?'quote':tail?'closed-candle':'empty',
   at:value?.at??null,status,day,change};
}
export function watchSparkline(bars,{cutoff,step,limit=24}={}){
 if(!Array.isArray(bars)||!Number.isFinite(cutoff)||!Number.isFinite(step)||step<=0)return [];
 const rows=bars.filter(bar=>Number.isFinite(bar?.time)&&bar.time+step<=cutoff&&Number.isFinite(bar.close)&&bar.close>0).slice(-Math.max(2,Math.min(48,limit)));
 const parts=[];let prev=null;
 for(const bar of rows){
  if(prev&&bar.time<=prev.time)return [];
  if(!prev||bar.time-prev.time!==step)parts.push([]);
  parts.at(-1).push([bar.time,bar.close]);prev=bar;
 }
 return parts.filter(s=>s.length>1);
}
