export function visibleLiveQuote(state,now=Date.now()) {
  const quote=state?.quote;
  if(!quote||!Number.isFinite(quote.price)||!Number.isFinite(quote.timestamp)||quote.timestamp>now+1500||now-quote.timestamp>30000)return null;
  return quote;
}

export function visibleOpenCandle(state, closed, minutes, now=Date.now()/1000) {
  const bar=state?.bar;
  if(!bar || state.kind!=='ready'||state.receivedAt>now||now-state.receivedAt>30||!closed)return null;
  const span=Number(minutes)*60;
  if(!(span>0)||bar[0]<closed[0]+span||bar[0]>now||bar[0]+span<=now)return null;
  return bar;
}

export function createLiveMarketView(load,onChange,{
  delay=12000,timeout=9500,setTimer=setTimeout,cancelTimer=clearTimeout,now=Date.now,connect,
}={}){
  let target=null,timer=null,job=null,failures=0,empties=0,lastState={kind:'idle'};
  let endStream=null,reconnect=null,streamAt=null,streamFailures=0,quote=null;
  const publish=state=>{lastState=quote?{...state,quote}:{...state};if(!quote)delete lastState.quote;onChange(lastState);};
  const same=(a,b)=>a?.key===b?.key;
  const streamFresh=()=>streamAt!==null&&now()-streamAt<22000;
  function stop(){
    if(timer!==null)cancelTimer(timer);
    if(reconnect!==null)cancelTimer(reconnect);
    job?.abort();endStream?.();
    timer=null;job=null;reconnect=null;endStream=null;streamAt=null;failures=0;empties=0;streamFailures=0;quote=null;
  }
  function schedule(ms){
    if(timer!==null)cancelTimer(timer);
    timer=setTimer(()=>{timer=null;poll();},ms);
  }
  function startStream(){
    if(!target||!connect||endStream)return;
    const captured=target;
    endStream=connect(captured,bar=>{
      if(target!==captured)return;
      streamAt=now();failures=0;empties=0;streamFailures=0;
      publish({kind:'ready',bar,receivedAt:streamAt/1000,key:captured.key,mode:'stream'});
    },()=>{
      if(target!==captured)return;
      endStream=null;streamAt=null;
      const hadQuote=quote!==null;quote=null;
      if(lastState.mode==='stream')publish({kind:'loading',key:captured.key});
      else if(hadQuote)publish(lastState);
      if(!job)schedule(0);
      if(reconnect!==null)cancelTimer(reconnect);
      const pause=Math.min(90000,15000*2**Math.min(3,streamFailures++));
      reconnect=setTimer(()=>{reconnect=null;startStream();},pause);
    },next=>{
      if(target!==captured || (quote&&next.timestamp<quote.timestamp))return;
      quote=next;streamFailures=0;
      publish(lastState);
    });
  }
  async function poll(){
    if(!target||job)return;
    if(streamFresh()){schedule(delay);return;}
    const captured=target,started=now();
    const controller=job=new AbortController();
    try{
      const bar=await load(captured,AbortSignal.any([controller.signal,AbortSignal.timeout(timeout)]));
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
    set(next){
      if(same(target,next))return;
      stop();target=next;
      publish(next?{kind:'loading',key:next.key}:{kind:'idle'});
      if(next){startStream();poll();}
    },
    state:()=>lastState,
  };
}
