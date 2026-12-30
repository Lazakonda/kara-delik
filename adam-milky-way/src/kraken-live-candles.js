import {parseOhlcNumber, parseOhlcTime, validBar} from './market.js?v=99958';

const supported = new Set(['BTC/USD','ETH/USD','SOL/USD']);
const intervals = [5,15,30,60,240,1440];

export function parseKrakenLiveFrame(packet,symbol,interval,now=Date.now()/1000){
  const minutes=Number(interval);
  if(!supported.has(symbol)||!intervals.includes(minutes)||packet?.channel!=='ohlc'||
    !['snapshot','update'].includes(packet.type)||!Array.isArray(packet.data))return null;
  const candidates=packet.data.flatMap(row=>{
    if(row?.symbol!==symbol||row.interval!==minutes)return [];
    const bar=[parseOhlcTime(row.interval_begin),...[row.open,row.high,row.low,row.close].map(value=>parseOhlcNumber(value))];
    if(!validBar(bar)||bar[0]%(minutes*60)!==0||bar[0]>now||now>=bar[0]+minutes*60)return [];
    return [{bar,trades:Number.isSafeInteger(row.trades)&&row.trades>=0?row.trades:null}];
  });
  return candidates.sort((a,b)=>b.bar[0]-a.bar[0]||(b.trades??-1)-(a.trades??-1))[0]??null;
}

export function subscribeKrakenCandles({symbol,interval},onBar,onDisconnect,{
 socket=globalThis.WebSocket,now=Date.now,setTimer=setTimeout,cancelTimer=clearTimeout,
}={}){
  const name=symbol?.[0],minutes=Number(interval);
  if(!symbol?.[1]||!supported.has(name)||!intervals.includes(minutes)||!socket)return null;
  let ws,closed=false,seen=null,pushedAt=0;
  // Bound opening or silent/half-open connections without relying on background timers.
  let timer=null, trailing=null;
  function stop(){
    if(closed)return;
    closed=true;
    if(timer!==null)cancelTimer(timer);
    if(trailing!==null)cancelTimer(trailing);
    if(ws)try{ws.close();}catch{}
  }
  const fail=()=>{if(!closed){stop();onDisconnect();}};
  function watch(ms){if(timer!==null)cancelTimer(timer);timer=setTimer(fail,ms);}
  try{ws=new socket('wss://ws.kraken.com/v2');}
  catch{queueMicrotask(fail);return stop;}
  watch(8000);
  ws.onopen=()=>{
    if(closed)return;
    try{ws.send(JSON.stringify({method:'subscribe',params:{channel:'ohlc',symbol:[name],interval:minutes,snapshot:true},req_id:1}));}
    catch{fail();}
  };
  ws.onmessage=({data})=>{
    if(closed||typeof data!=='string'||data.length>1e6)return;
    let message;try{message=JSON.parse(data);}catch{return;}
    if(message?.method==='subscribe'&&message.req_id===1&&message.success===false){fail();return;}
    if(message?.channel==='heartbeat'&&seen){watch(45000);return;}
    const next=parseKrakenLiveFrame(message,name,minutes,now()/1000);
    if(!next)return;
    if(seen&&(next.bar[0]<seen.bar[0]||(next.bar[0]===seen.bar[0]&&next.trades!==null&&seen.trades!==null&&next.trades<seen.trades)))return;
    seen=next;watch(45000);
    // Cap canvas updates even during a burst of trades.
    const current=now();
    const push=()=>{
      trailing=null;
      if(closed||!seen)return;
      const at=now();
      // A throttled callback may run after the next interval begins.
      // Never advertise the last interval as a fresh forming candle.
      if(seen.bar[0]>at/1000||seen.bar[0]+minutes*60<=at/1000)return;
      pushedAt=at;onBar(seen.bar);
    };
    if(pushedAt!==0&&current-pushedAt<220){
      if(trailing===null)trailing=setTimer(push,220-(current-pushedAt));
      return;
    }
    if(trailing!==null)cancelTimer(trailing);
    push();
  };
  ws.onerror=fail;
  ws.onclose=fail;
  return stop;
}
