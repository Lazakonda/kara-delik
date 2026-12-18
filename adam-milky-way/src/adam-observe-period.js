import {combineChartBars} from './chart-periods.js?v=99454';
import {validBar} from './market.js?v=99341';
const higher={'15':60,'30':120,'120':240,'480':1440,'720':1440,'1440':null};
export function observeChartOnlyPeriod({bars,interval,now=Date.now()/1000}={}){
  const key=String(interval);
  if(!Object.hasOwn(higher,key))return null;
  const cadence=Number(key)*60,period=higher[key];
  const source=(Array.isArray(bars)?bars:[]).filter(bar=>validBar(bar)&&
    Number.isInteger(bar[0])&&bar[0]%cadence===0&&bar[0]+cadence<=now);
  const last=source.at(-1);
  if(!last)return {kind:'empty',period,candles:0};
  const fresh=now-(last[0]+cadence)<=cadence+120;
  const values=period?combineChartBars(source,Number(interval),period).slice(-3):[];
  const span=Number(period)*60;
  const timely=Boolean(span&&values.length&&values.at(-1)[0]+span===Math.floor((last[0]+cadence)/span)*span);
  const complete=timely&&values.length===3&&values.slice(1).every((bar,i)=>bar[0]-values[i][0]===span);
  const close=values.map(b=>b[4]);
  const direction=!complete?null:close[0]<close[1]&&close[1]<close[2]?'up':
    close[0]>close[1]&&close[1]>close[2]?'down':'mixed';
  return {kind:fresh?'ready':'stale',period,candles:source.length,last,lastClose:last[0]+cadence,
    direction,upperClose:direction?values.at(-1)[0]+span:null,higherCandles:complete?3:0};
}
