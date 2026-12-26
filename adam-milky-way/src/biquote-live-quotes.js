const separator='\u001e';
const primary='wss://biquote.io/hubs/tick';
const alternate='wss://api.biquote.io/hubs/tick';
const maxRecord=128000;

export function readBiquoteTick(tick,code,now=Date.now()){
  if(tick?.symbol!==code || ![tick.bid,tick.ask].every(Number.isFinite) || tick.bid<=0 || tick.ask<tick.bid)return null;
  const price=(tick.bid+tick.ask)/2;
  if(!Number.isFinite(price)||Number.isFinite(tick.mid)&&Math.abs(price-tick.mid)>Math.max(.00001,price*1e-8))return null;
  const timestamp=Date.parse(tick.timestamp);
  if(!Number.isFinite(timestamp)||timestamp<=0||timestamp>now+1500||now-timestamp>30000)return null;
  return {price:Number.isFinite(tick.mid)?tick.mid:price,timestamp};
}

export function subscribeBiquoteQuotes({symbol,interval},onQuote,onDisconnect,{
  socket=globalThis.WebSocket,now=Date.now,setTimer=setTimeout,cancelTimer=clearTimeout,host=primary,onSample,
}={}){
  const code=symbol?.[3]||symbol?.[0]?.replace('/','');
  if(symbol?.[1]||!code||!/^[A-Z0-9]{3,20}$/.test(code)||![5,60,240].includes(Number(interval))||
    !socket||![primary,alternate].includes(host))return null;
  let ws,record='',closed=false,wired=false,stamp=0,price=null,seen=null,drawnAt=0;
  let deadline=null,quoteDeadline=null,keepAlive=null,paint=null;
  function stop(){
    if(closed)return;
    closed=true;
    for(const timer of [deadline,quoteDeadline,keepAlive,paint])if(timer!==null)cancelTimer(timer);
    if(ws)try{ws.close();}catch{}
  }
  const fail=()=>{if(!closed){stop();onDisconnect();}};
  const send=value=>{try{ws.send(JSON.stringify(value)+separator);}catch{fail();}};
  function arm(ms){if(deadline!==null)cancelTimer(deadline);deadline=setTimer(fail,ms);}
  function ping(){
    if(closed)return;
    send({type:6});
    if(!closed)keepAlive=setTimer(ping,15000);
  }
  function push(){
    paint=null;
    if(closed||!seen)return;
    drawnAt=now();onQuote(seen);
  }
  try{ws=new socket(host);}catch{queueMicrotask(fail);return stop;}
  arm(8000);
  ws.onopen=()=>{if(!closed)send({protocol:'json',version:1});};
  ws.onmessage=({data})=>{
    if(closed||typeof data!=='string')return;
    const receivedAt=now();
    if(record.length+data.length>maxRecord){fail();return;}
    const chunks=(record+data).split(separator);
    record=chunks.pop();
    for(const raw of chunks){
      if(closed||!raw)continue;
      let message;try{message=JSON.parse(raw);}catch{fail();return;}
      if(!wired){
        if(message.error||message.type!==undefined){fail();return;}
        wired=true;
        arm(45000);
        send({type:1,invocationId:'1',target:'Subscribe',arguments:[[code]]});
        if(!closed)keepAlive=setTimer(ping,15000);
        continue;
      }
      if(message.type===7||(message.type===3&&message.invocationId==='1'&&message.error)){fail();return;}
      arm(45000);
      if(message.type!==1||String(message.target).toLowerCase()!=='receivetick')continue;
      const next=readBiquoteTick(message.arguments?.[0],code,receivedAt);
      if(!next||next.timestamp<stamp||(next.timestamp===stamp&&next.price===price))continue;
      // Heartbeats prove the socket is reachable, not that this symbol is updating.
      // Arm only after a real quote; a closed or quiet market need not send an initial one.
      if(next.timestamp>stamp){
        if(quoteDeadline!==null)cancelTimer(quoteDeadline);
        quoteDeadline=setTimer(fail,45000);
      }
      const newer=next.timestamp>stamp;
      // Store the receipt of this quote, not a heartbeat or the later paint tick.
      stamp=next.timestamp;price=next.price;seen={...next,receivedAt};
      // A short crossing can be hidden by the visual throttle. This tap does not
      // change painting, subscriptions, or how same-time corrections render.
      if(newer&&onSample)try{onSample(next);}catch{/* Alerts must not interrupt chart updates. */}
      if(closed)break;
      const remaining=drawnAt?300-(now()-drawnAt):0;
      if(remaining>0){if(paint===null)paint=setTimer(push,remaining);}
      else{if(paint!==null)cancelTimer(paint);push();}
    }
  };
  ws.onerror=fail;
  ws.onclose=fail;
  return stop;
}
