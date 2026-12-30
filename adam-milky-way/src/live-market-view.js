import {withinRequestBudget} from './request-budget.js?v=99188';
export function visibleLiveQuoteAge(state,now=Date.now()) {
  const timestamp=state?.lastQuoteAt;
  if(!Number.isFinite(timestamp)||timestamp<=0||timestamp>now+1500)return null;
  return {timestamp,ageMs:Math.max(0,now-timestamp)};
}

export function visibleLiveQuote(state,now=Date.now()) {
  const quote=state?.quote;
  if(!quote||!Number.isFinite(quote.price)||quote.price<=0||!Number.isFinite(quote.timestamp)||quote.timestamp<=0||quote.timestamp>now+1500||now-quote.timestamp>30000)return null;
  return quote;
}

export function visibleOpenCandle(state, closed, minutes, now=Date.now()/1000) {
  const bar=state?.bar;
  if(!Array.isArray(bar)||bar.length!==5||!bar.every(Number.isFinite)||
    bar[2]<Math.max(bar[1],bar[4])||bar[3]>Math.min(bar[1],bar[4])||
    state.kind!=='ready'||!Number.isFinite(state.receivedAt)||state.receivedAt<=0||
    state.receivedAt>now||now-state.receivedAt>30||!closed)return null;
  const span=Number(minutes)*60;
  if(!(span>0)||bar[0]<closed[0]+span||bar[0]>now||bar[0]+span<=now)return null;
  return bar;
}

export function createLiveMarketView(load,onChange,{
  delay=12000,timeout=9500,setTimer=setTimeout,cancelTimer=clearTimeout,now=Date.now,connect,loadStatus,onQuoteSample,onQuoteStreamEnd,
}={}){
  let target=null,timer=null,job=null,failures=0,empties=0,lastState={kind:'idle'};
  let endStream=null,reconnect=null,streamAt=null,streamBar=null,streamFailures=0,quote=null,lastQuoteAt=null,suspended=false;
  let marketStatus=null,statusDue=0,statusJob=null,activeStream=null,lastAlarmQuoteAt=0;
  const publish=state=>{
    lastState={...state};
    if(quote)lastState.quote=quote;else delete lastState.quote;
    if(lastQuoteAt!==null)lastState.lastQuoteAt=lastQuoteAt;else delete lastState.lastQuoteAt;
    if(marketStatus)lastState.marketStatus=marketStatus;else delete lastState.marketStatus;
    onChange(lastState);
  };
  const same=(a,b)=>a?.key===b?.key;
  // A recently received Kraken update is not fresh once its candle has
  // closed. Keep the existing REST polling cadence across that boundary.
  const currentStreamBar=(scope,bar,at)=>{
    if(!scope?.symbol?.[1])return true;
    const span=Number(scope.interval)*60,opened=bar?.[0],seconds=at/1000;
    return Number.isFinite(span)&&span>0&&Number.isFinite(opened)&&opened<=seconds&&seconds<opened+span;
  };
  const streamFresh=()=>streamAt!==null&&now()-streamAt<22000&&currentStreamBar(target,streamBar,now());
  function notifyQuoteStreamEnd(scope){
    if(scope?.symbol&&!scope.symbol[1])onQuoteStreamEnd?.(scope);
  }
  function stop(){
    if(timer!==null)cancelTimer(timer);
    if(reconnect!==null)cancelTimer(reconnect);
    const ended=activeStream;
    activeStream=null;
    if(ended)notifyQuoteStreamEnd(target);
    job?.abort();statusJob?.abort();endStream?.();
    statusJob=null;marketStatus=null;statusDue=0;
    timer=null;job=null;reconnect=null;endStream=null;streamAt=null;streamBar=null;failures=0;empties=0;streamFailures=0;quote=null;
  }
  function schedule(ms){
    if(timer!==null)cancelTimer(timer);
    timer=setTimer(()=>{timer=null;poll();},ms);
  }
  function startStream(){
    if(!target||suspended||!connect||endStream)return;
    const captured=target;
    const token={};
    activeStream=token;
    endStream=connect(captured,bar=>{
      if(target!==captured||activeStream!==token)return;
      const at=now();
      if(!currentStreamBar(captured,bar,at))return;
      streamAt=at;streamBar=bar;failures=0;empties=0;streamFailures=0;
      publish({kind:'ready',bar,receivedAt:streamAt/1000,key:captured.key,mode:'stream'});
    },()=>{
      if(target!==captured||activeStream!==token)return;
      activeStream=null;endStream=null;streamAt=null;streamBar=null;
      notifyQuoteStreamEnd(captured);
      const hadQuote=quote!==null;quote=null;
      if(lastState.mode==='stream')publish({kind:'loading',key:captured.key});
      else if(hadQuote)publish(lastState);
      if(!job)schedule(0);
      if(reconnect!==null)cancelTimer(reconnect);
      const pause=Math.min(90000,15000*2**Math.min(3,streamFailures++));
      reconnect=setTimer(()=>{reconnect=null;startStream();},pause);
    },next=>{
      if(target!==captured||activeStream!==token||!Number.isFinite(next?.price)||next.price<=0||
        !Number.isFinite(next?.timestamp)||next.timestamp<=0||next.timestamp>now()+1500||now()-next.timestamp>30000||
        (lastQuoteAt!==null&&(next.timestamp<lastQuoteAt||(!quote&&next.timestamp===lastQuoteAt))))return;
      quote=next;lastQuoteAt=next.timestamp;streamFailures=0;
      if(marketStatus?.kind==='closed')marketStatus=null;
      publish(lastState);
    },onQuoteSample?next=>{
      const time=now();
      if(target!==captured||activeStream!==token||suspended||
        !Number.isFinite(next?.price)||next.price<=0||
        !Number.isSafeInteger(next?.timestamp)||next.timestamp<=lastAlarmQuoteAt||
        next.timestamp>time||time-next.timestamp>15000)return;
      // Reconnects may start with the previous provider snapshot. A new
      // connection is not a new observation of the same chart timestamp.
      lastAlarmQuoteAt=next.timestamp;
      onQuoteSample(next,captured,token);
    }:undefined);
  }
  async function refreshStatus(){
    if(!loadStatus||!target?.symbol||target.symbol[1]||statusJob||
        now()<statusDue||(quote&&now()-quote.timestamp<30000))return;
    const captured=target,started=now(),controller=statusJob=new AbortController();
    statusDue=started+60000;
    try{
      const result=await withinRequestBudget([controller.signal], timeout, active=>loadStatus(captured,active));
      if(controller!==statusJob||target!==captured)return;
      // A recent tick received while this request was in flight wins.
      marketStatus=quote&&now()-quote.timestamp<30000?null:result;
      publish(lastState);
    }catch{
      if(controller!==statusJob||target!==captured||!marketStatus)return;
      marketStatus=null;
      publish(lastState);
    }finally{
      if(controller===statusJob)statusJob=null;
    }
  }
  async function poll(){
    if(!target||suspended||job)return;
    refreshStatus();
    if(streamFresh()){schedule(delay);return;}
    const captured=target,started=now();
    const controller=job=new AbortController();
    try{
      const bar=await withinRequestBudget([controller.signal], timeout, active=>load(captured,active));
      if(job!==controller||target!==captured)return;
      failures=0;
      if(streamFresh()&&streamAt>=started)return;
      empties=bar?0:empties+1;
      publish(bar?{kind:'ready',bar,receivedAt:now()/1000,key:captured.key,mode:'poll'}:{kind:'waiting',key:captured.key});
    }catch(error){
      if(job!==controller||target!==captured||streamFresh())return;
      failures++;
      publish({kind:'unavailable',key:captured.key});
    }finally{
      if(job===controller){
        job=null;
        schedule(failures?Math.min(120000,60000*failures):empties>=3?Math.max(delay,60000):delay);
      }
    }
  }
  return {
    set(next,{suspended:pause=false}={}){
      const sameScope=same(target,next);
      pause=Boolean(next&&pause);
      if(sameScope&&suspended===pause)return;
      stop();
      if(!sameScope){lastQuoteAt=null;lastAlarmQuoteAt=0;}
      // A new identity fences pending callbacks even if the same key is resumed.
      target=next?{...next}:null;suspended=pause;
      publish(next?{kind:pause?'suspended':'loading',key:next.key}:{kind:'idle'});
      if(next&&!pause){startStream();poll();}
    },
    state:()=>lastState,
  };
}
