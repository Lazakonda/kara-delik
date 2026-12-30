// One candle, one scope. Candles built from pictures or display transformations are not eligible.
export function chartDataWindow(expected,observed){
 if(!expected||!observed||!['Kraken','biquote','CSV'].includes(expected.source)||expected.view!=='bars'||
   ['symbol','source','interval','view'].some(k=>String(expected[k])!==String(observed[k])))return null;
 const [time,open,high,low,close]=Array.isArray(observed.ohlc)?observed.ohlc:[];
 const minutes=Number(expected.interval),cutoff=Number(observed.cutoff);
 if(!Number.isSafeInteger(time)||time<=0||!Number.isSafeInteger(minutes)||minutes<=0||!Number.isFinite(cutoff)||
   time>cutoff||![open,high,low,close].every(x=>Number.isFinite(x)&&x>0)||
   high<Math.max(open,close)||low>Math.min(open,close))return null;
 const closed=time+minutes*60<=cutoff&&observed.closed===true;
 const volume=closed&&expected.source==='Kraken'&&Number.isFinite(observed.verifiedVolume)&&observed.verifiedVolume>=0?observed.verifiedVolume:null;
 return {time,closed,open,high,low,close,volume,source:expected.source,symbol:expected.symbol,minutes};
}
