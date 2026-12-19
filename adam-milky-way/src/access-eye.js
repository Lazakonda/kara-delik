const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
const neutral=Object.freeze({x:0,y:0});

// Coordinates stay in this closure. The eye does not read fields, save or send input.
export function accessEyeGaze(clientX,clientY,rect){
 if(!rect||![clientX,clientY,rect.left,rect.top,rect.width,rect.height].every(Number.isFinite)||
    rect.width<=0||rect.height<=0)return neutral;
 let x=(clientX-rect.left-rect.width*.5)/(rect.width*.48);
 let y=(clientY-rect.top-rect.height*.51)/(rect.height*.85);
 const length=Math.max(1,Math.hypot(x,y));
 return {x:clamp(x/length,-1,1),y:clamp(y/length,-1,1)};
}

export function mountAccessEye(canvas,paint){
 const doc=canvas?.ownerDocument,win=doc?.defaultView;
 if(!win||typeof paint!=='function')return null;
 const reduce=win.matchMedia('(prefers-reduced-motion: reduce)');
 const unavailable=win.matchMedia('(forced-colors: active)');
 const lifetime=new win.AbortController();
 const opts={signal:lifetime.signal,passive:true};
 let frame=0,rect=null,pointer=null,goal=neutral,current=neutral,last=0;
 const stop=()=>{if(frame)win.cancelAnimationFrame(frame);frame=0;last=0;};
 const destroy=()=>{stop();observer?.disconnect();documentObserver?.disconnect();lifetime.abort();};
 function active(){return canvas.isConnected&&!doc.hidden&&!unavailable.matches&&!!rect?.width&&!!rect?.height;}
 function draw(time){
   frame=0;
   if(!active()){last=0;return;}
   const dt=last?clamp(time-last,1,60):16;
   const ease=reduce.matches?1:1-Math.exp(-dt/56);
   const nx=current.x+(goal.x-current.x)*ease,ny=current.y+(goal.y-current.y)*ease;
   const done=Math.abs(nx-goal.x)<.007&&Math.abs(ny-goal.y)<.007;
   current=done?goal:{x:nx,y:ny};
   paint(current,rect,win.devicePixelRatio||1);
   last=done?0:time;
   if(!done)frame=win.requestAnimationFrame(draw);
 }
 function queue(){if(!frame&&active())frame=win.requestAnimationFrame(draw);}
 function receive(event){
   if(!canvas.isConnected){destroy();return;}
   if(reduce.matches||unavailable.matches)return;
   pointer={x:event.clientX,y:event.clientY};
   goal=accessEyeGaze(pointer.x,pointer.y,rect);
   queue();
 }
 function center(){
   pointer=null;
   goal=neutral;
   queue();
 }
 function resize(){
   if(!canvas.isConnected){destroy();return;}
   rect=canvas.getBoundingClientRect();
   goal=pointer&&!reduce.matches?accessEyeGaze(pointer.x,pointer.y,rect):neutral;
   queue();
 }
 function preference(){
   stop();
   if(reduce.matches){pointer=null;goal=current=neutral;}
   resize();
 }
 function visibility(){
   if(doc.hidden){stop();pointer=null;goal=current=neutral;}
   else resize();
 }
 const observer=typeof win.ResizeObserver==='function'?new win.ResizeObserver(resize):null;
 const documentObserver=typeof win.MutationObserver==='function'?new win.MutationObserver(()=>{
   if(!canvas.isConnected)destroy();
 }):null;
 observer?.observe(canvas);documentObserver?.observe(doc,{childList:true});
 doc.addEventListener('pointermove',event=>{if(event.pointerType!=='touch')receive(event);},opts);
 doc.addEventListener('pointerdown',receive,opts);
 doc.documentElement.addEventListener('pointerleave',event=>{if(event.pointerType!=='touch')center();},opts);
 doc.addEventListener('pointercancel',center,opts);
 doc.addEventListener('visibilitychange',visibility,opts);
 win.addEventListener('resize',resize,opts);
 win.addEventListener('scroll',resize,opts);
 win.addEventListener('pagehide',event=>{if(event.persisted)stop();else destroy();},opts);
 win.addEventListener('pageshow',resize,opts);
 reduce.addEventListener('change',preference,opts);
 unavailable.addEventListener('change',preference,opts);
 resize();
 return {destroy};
}

// Original glyph illustration: a narrow anime eye, crimson iris and hood seams.
// Fine texture is deterministic so subsequent frames move the iris, not the grain.
const glyphs='·.:;+=*#%@';
const mix=(a,b,t)=>a+(b-a)*t;
const dist=(x,y)=>Math.hypot(x,y);
function noise(col,row){
 let n=Math.imul(col+91,374761393)+Math.imul(row+17,668265263);
 n=Math.imul(n^(n>>>13),1274126177);
 return ((n^(n>>>16))>>>0)/4294967295;
}
function intensityColor(warm,value){
 const t=clamp(value,0,1);
 const group=warm?[[53,11,25],[149,30,48],[245,75,83],[255,221,207]]:
   [[27,28,37],[80,80,91],[153,150,162],[236,232,237]];
 const q=Math.min(2.999,t*3),i=Math.floor(q);
 const rgb=group[i].map((v,c)=>Math.round(mix(v,group[i+1][c],q-i)));
 return 'rgb('+rgb.join(',')+')';
}

export function drawAccessEye(canvas,gaze,rect,scale=1){
 const ctx=canvas?.getContext('2d');
 if(!ctx||!rect?.width||!rect?.height)return;
 const pixelRatio=clamp(scale,1,2);
 const px=Math.round(rect.width*pixelRatio),py=Math.round(rect.height*pixelRatio);
 if(canvas.width!==px||canvas.height!==py){canvas.width=px;canvas.height=py;}
 const w=rect.width,h=rect.height;
 ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
 ctx.clearRect(0,0,w,h);
 const cell=clamp(w/82,3.5,8.5),rowHeight=cell*1.36;
 const cols=Math.floor(w/cell),rows=Math.floor(h/rowHeight);
 ctx.font='600 '+(cell*1.39)+'px ui-monospace, "Courier New", monospace';
 ctx.textBaseline='middle';ctx.textAlign='center';
 const cx=w*.50,cy=h*.52;
 const span=w*.405,sy=h*.46;
 const ix=.015+gaze.x*.33,iy=-.09+gaze.y*.19;
 const radius=.335;
 const irisGlow=ctx.createRadialGradient(cx+ix*span,cy+iy*sy,1,cx+ix*span,cy+iy*sy,span*.49);
 irisGlow.addColorStop(0,'rgba(191,23,51,.18)');
 irisGlow.addColorStop(.47,'rgba(116,13,36,.09)');
 irisGlow.addColorStop(1,'rgba(92,10,34,0)');
 ctx.fillStyle=irisGlow;ctx.fillRect(0,0,w,h);
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  const u=(col+.5)*cell+(w-cols*cell)*.5,v=(row+.5)*rowHeight+(h-rows*rowHeight)*.5;
  const x=(u-cx)/span,y=(v-cy)/sy;
  const seed=noise(col,row);
  const xn=clamp(x,-1,1),arch=Math.sqrt(1-xn*xn);
  const upper=-arch*(.39-.09*xn)+.22*xn;
  const lower=arch*(.25-.055*xn)+.22*xn;
  // Oblique black fringe takes a notch out of the upper right of the eye.
  const fringe=x>.39&&x<.87&&y<upper+.22*(1-Math.abs(x-.59)/.25);
  const inner=Math.abs(x)<1&&y>upper&&y<lower&&!fringe;
  const dx=(x-ix)*1.17,dy=(y-iy)*1.0;
  const iris=dist(dx,dy),angle=Math.atan2(dy,dx);
  let light=0,warm=false;
  const crease=Math.abs(y-(upper-.14-.14*arch));
  const hood=Math.abs(y-(-.97+.72*Math.abs(x+.30)+.24*x));
  const fold=Math.abs(y-(-.77+.96*Math.abs(x+.53)+.18*x));
  if(Math.abs(x)<1.18){
   light=Math.max(0,.57-hood*3.6)*(1-Math.abs(x)*.44)*(.47+.53*seed);
   light=Math.max(light,Math.max(0,.37-fold*2.7)*(1-Math.abs(x)*.53)*(.45+.55*seed));
   if(x<.75)light=Math.max(light,Math.max(0,.34-crease*2.05)*arch*(.38+.62*seed));
  }
  const edge=Math.min(Math.abs(y-upper),Math.abs(y-lower));
  if(!fringe&&Math.abs(x)<1.025&&edge<.094)light=Math.max(light,(.68-edge*4.0)*(.48+.52*seed));
  if(inner){
   light=Math.max(light,(.56-.23*Math.abs(x))*(.62+seed*.30));warm=false;
   if(iris<radius){
    warm=true;
    const edgeI=iris/radius,streak=(Math.sin(angle*27)+Math.sin(angle*17+1.4)+2)/4;
    light=.57+streak*.18+seed*.10+(1-edgeI)*.15;
    if(edgeI>.84)light-=.26*(edgeI-.84)/.16;
    if(iris<.152)light=.05+seed*.045;
    if(dist(dx+.10,dy+.105)<.067) light=.99;
    if(dist(dx-.12,dy-.08)<.024)light=.91;
   }
   if(y<upper+.09&&iris>.17)light*=.77;
  }
  if(light>.105){
    const ch=glyphs[Math.min(glyphs.length-1,Math.floor(light*glyphs.length))];
    ctx.fillStyle=intensityColor(warm,light);
    ctx.fillText(ch,u,v);
  }
 }
}
const illustration=globalThis.document?.getElementById('access-eye');
if(illustration)mountAccessEye(illustration,(gaze,rect,ratio)=>drawAccessEye(illustration,gaze,rect,ratio));
