export function visibleOpenCandle(state, closed, minutes, now=Date.now()/1000) {
  const bar=state?.bar;
  if(!bar || state.kind!=='ready'||state.receivedAt>now||now-state.receivedAt>30||!closed)return null;
  const span=Number(minutes)*60;
  if(!(span>0)||bar[0]<closed[0]+span||bar[0]>now||bar[0]+span<=now)return null;
  return bar;
}

export function createLiveMarketView(load,onChange,{delay=12000,timeout=9500,setTimer=setTimeout,cancelTimer=clearTimeout,now=Date.now}={}){
  let target=null,timer=null,job=null,failures=0,lastState={kind:'idle'};
  const publish=state=>{lastState=state;onChange(state);};
  const same=(a,b)=>a?.key===b?.key;
  function stop(){
    if(timer!==null)cancelTimer(timer);
    job?.abort();
    timer=null;job=null;failures=0;
  }
  async function poll(){
    if(!target||job)return;
    const captured=target;
    const controller=job=new AbortController();
    try{
      const bar=await load(captured,AbortSignal.any([controller.signal,AbortSignal.timeout(timeout)]));
      if(job!==controller||target!==captured)return;
      failures=0;
      publish(bar?{kind:'ready',bar,receivedAt:now()/1000,key:captured.key}:{kind:'waiting',key:captured.key});
    }catch(error){
      if(job!==controller||target!==captured)return;
      failures++;
      publish({kind:'unavailable',key:captured.key});
    }finally{
      if(job===controller){
        job=null;
        timer=setTimer(()=>{timer=null;poll();},failures?Math.min(120000,60000*failures):delay);
      }
    }
  }
  return {
    set(next){
      if(same(target,next))return;
      stop();target=next;
      publish(next?{kind:'loading',key:next.key}:{kind:'idle'});
      if(next)poll();
    },
    state:()=>lastState,
  };
}
