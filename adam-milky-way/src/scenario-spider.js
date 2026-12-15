// A short, presentation-only sweep of scenario guides already approved by the chart.
const order=['trigger','entry','target','stop'];
const drawMs=310,travelMs=110;
export function scenarioWeaveRoles(kinds){
  return order.filter(kind=>Array.isArray(kinds)&&kinds.includes(kind));
}
export function scenarioWeaveFrame(kinds,elapsed){
  const roles=scenarioWeaveRoles(kinds);
  const time=Math.max(0,Number.isFinite(elapsed)?elapsed:0);
  let start=0;
  const amounts={};
  for(const [i,role] of roles.entries()){
    const begin=start+(i?travelMs:0), finish=begin+drawMs;
    amounts[role]=Math.max(0,Math.min(1,(time-begin)/drawMs));
    start=finish;
  }
  let head=null;start=0;
  for(const [i,role] of roles.entries()){
    const begin=start+(i?travelMs:0), finish=begin+drawMs;
    if(time<finish){
      const travel=i>0&&time<begin;
      head={role,previous:travel?roles[i-1]:null,
        progress:travel?(time-start)/travelMs:amounts[role]};
      break;
    }
    start=finish;
  }
  return {amounts,head,done:!head};
}
export function scenarioSpiderLocation(frame,points){
  const head=frame?.head;
  if(!head)return null;
  const point=points.find(p=>p.role===head.role);
  if(!point||![point.left,point.right,point.y].every(Number.isFinite))return null;
  const previous=head.previous?points.find(p=>p.role===head.previous):null;
  const left=previous?.right??point.left,top=previous?.y??point.y;
  const right=previous?point.left:point.right,bottom=point.y;
  const t=head.progress;
  return {x:left+(right-left)*t,y:top+(bottom-top)*t,heading:Math.atan2(bottom-top,right-left)*180/Math.PI};
}
export function createScenarioSpider({schedule,cancel,canAnimate,onStart,onStop,onPaint}){
  const shown=new Set();let current=null,frameId=null;
  const stop=()=>{
    if(frameId!==null)cancel(frameId);
    frameId=null;
    if(current){current=null;onStop?.();}
  };
  function present(input,{replay=false}={}){
    const roles=scenarioWeaveRoles(input?.roles);
    if(!input?.key||!roles.length||!canAnimate()){stop();return false;}
    if(current?.key===input.key&&!replay){
      if(roles.length===current.roles.length&&roles.every((role,i)=>role===current.roles[i]))return true;
      // The chart changed which lines exist while the same phase was drawing.
      // Finish the obsolete sweep so all current guides paint immediately.
      stop();return false;
    }
    if(!replay&&shown.has(input.key)){stop();return false;}
    stop();
    shown.add(input.key);
    if(shown.size>80)shown.delete(shown.values().next().value);
    const run=current={key:input.key,roles,start:null,frame:scenarioWeaveFrame(roles,0)};
    const advance=timestamp=>{
      if(current!==run)return;
      frameId=null;
      if(!canAnimate()){stop();onPaint?.();return;}
      run.start??=timestamp;
      run.frame=scenarioWeaveFrame(roles,timestamp-run.start);
      if(run.frame.done){stop();onPaint?.();return;}
      onPaint?.();
      if(current===run)frameId=schedule(advance);
    };
    onStart?.();
    frameId=schedule(advance);
    return true;
  }
  return {present,stop,frame:()=>current?.frame??null};
}
