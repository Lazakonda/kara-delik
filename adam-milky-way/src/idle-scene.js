export const idleSceneDelay = 90000;

export function createIdleSceneClock({ open, blocked=()=>false, delay=idleSceneDelay,
  now=()=>performance.now(), set=setTimeout, clear=clearTimeout, enabled=true }={}) {
  let timer=null, deadline=now()+delay, visible=true, showing=false, stopped=false;
  const cancel=()=>{if(timer!==null)clear(timer);timer=null;};
  function schedule(ms) {
    if(stopped||!enabled||!visible||showing||timer!==null)return;
    timer=set(tick,Math.max(0,ms));
  }
  function tick() {
    timer=null;
    if(stopped||!enabled||!visible||showing)return;
    const remaining=deadline-now();
    if(remaining>0){schedule(remaining);return;}
    if(blocked()){schedule(5000);return;}
    showing=Boolean(open?.());
    if(!showing)schedule(5000);
  }
  function input() {
    if(stopped||showing)return;
    deadline=now()+delay;
    schedule(delay);
  }
  function visibility(on) {
    visible=Boolean(on);cancel();
    if(visible)input();
  }
  function close() {
    if(stopped)return;
    showing=false;cancel();input();
  }
  function setEnabled(value){
    const next=Boolean(value);if(stopped||enabled===next)return;
    enabled=next;cancel();if(enabled)input();
  }
  schedule(delay);
  return { input, visibility, close, setEnabled, stop(){stopped=true;cancel();} };
}

export function mountIdleScene(doc, {open, blocked, delay=idleSceneDelay,enabled=true}={}) {
  const win=doc.defaultView;
  const clock=createIdleSceneClock({open,blocked,delay,enabled,now:()=>win.performance.now(),
    set:win.setTimeout.bind(win),clear:win.clearTimeout.bind(win)});
  const events=['pointerdown','pointermove','touchstart','wheel','keydown','scroll','input'];
  const bump=event=>{if(event.isTrusted)clock.input();};
  const visibility=()=>clock.visibility(!doc.hidden);
  for(const name of events)doc.addEventListener(name,bump,{capture:true,passive:true});
  doc.addEventListener('visibilitychange',visibility);
  visibility();
  return { close:clock.close,setEnabled:clock.setEnabled, stop(){
    clock.stop();doc.removeEventListener('visibilitychange',visibility);
    for(const name of events)doc.removeEventListener(name,bump,true);
  }};
}
