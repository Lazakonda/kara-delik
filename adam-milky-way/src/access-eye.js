const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
const INTRO_MS=1480, TILT=-.235;
const sine=Math.sin(-TILT),cosine=Math.cos(-TILT);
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

export function mountAccessEye(canvas,paint,{touchDrag=false}={}){
 const doc=canvas?.ownerDocument,win=doc?.defaultView;
 if(!win||typeof paint!=='function')return null;
 const reduce=win.matchMedia('(prefers-reduced-motion: reduce)');
 const unavailable=win.matchMedia('(forced-colors: active)');
 const lifetime=new win.AbortController();
 const opts={signal:lifetime.signal,passive:true};
 let frame=0,rect=null,pointer=null,goal=neutral,current=neutral,last=0,openedAt=null,paintedRatio=0;
 const stop=()=>{if(frame)win.cancelAnimationFrame(frame);frame=0;last=0;};
 const destroy=()=>{stop();observer?.disconnect();documentObserver?.disconnect();lifetime.abort();};
 function active(){return canvas.isConnected&&!doc.hidden&&!unavailable.matches&&!!rect?.width&&!!rect?.height;}
 function draw(time){
   frame=0;
   if(!active()){last=0;return;}
   openedAt??=time;
   const elapsed=reduce.matches?INTRO_MS:Math.min(INTRO_MS,time-openedAt);
   const dt=last?clamp(time-last,1,60):16;
   const ease=reduce.matches?1:1-Math.exp(-dt/56);
   const nx=current.x+(goal.x-current.x)*ease,ny=current.y+(goal.y-current.y)*ease;
   const done=Math.abs(nx-goal.x)<.007&&Math.abs(ny-goal.y)<.007;
   current=done?goal:{x:nx,y:ny};
   paintedRatio=win.devicePixelRatio||1;
   paint(current,rect,paintedRatio,elapsed);
   const settled=done&&elapsed>=INTRO_MS;
   last=settled?0:time;
   if(!settled)frame=win.requestAnimationFrame(draw);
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
 function resize(event){
   if(!canvas.isConnected){destroy();return;}
   const previous=rect;
   rect=canvas.getBoundingClientRect();
   goal=pointer&&!reduce.matches?accessEyeGaze(pointer.x,pointer.y,rect):neutral;
   // Scrolling moves the canvas, not its pixels. Keep the new pointer bounds
   // but leave a settled eye alone. Never cancel an in-flight animation.
   if(event?.type==='scroll'&&previous?.width===rect.width&&previous.height===rect.height&&
      paintedRatio===(win.devicePixelRatio||1)&&goal.x===current.x&&goal.y===current.y)return;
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
 doc.addEventListener('pointermove',event=>{if(event.pointerType!=='touch'||touchDrag)receive(event);},opts);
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


// Both surfaces use the same opening, iris recoil and diagonal light sweep.
const easeOut=t=>1-(1-clamp(t,0,1))**3;
const smooth=(n,a,b)=>{const t=clamp((n-a)/(b-a),0,1);return t*t*(3-2*t);};
export function shadowEyeFrame(elapsed=INTRO_MS){
 const t=clamp(elapsed,0,INTRO_MS);
 const snap=easeOut((t-225)/405);
 const recoil=t<560?0:Math.sin(Math.min(1,(t-560)/290)*Math.PI)*.12;
 return {
  opening:Math.max(.018,snap-recoil),
  irisScale:1.05-.11*smooth(t,360,640)+.06*smooth(t,640,930),
  sweep:smooth(t,429,1160),
  light:smooth(t,445,710)*(1-smooth(t,850,1240)),
  ring:.72*(1-smooth(t,460,990))
 };
}
function grad(ctx,x,y,r,stops){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 for(const [at,color] of stops)g.addColorStop(at,color);
 return g;
}
function fill(ctx,d,color){ctx.fillStyle=color;ctx.fill(d);}
function stroke(ctx,d,color,width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(d);}
function disk(ctx,x,y,r,color){
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
}
function irisCrescent(ctx,x,y,r,from,to,width,color){
 const shape=new Path2D();
 for(let j=0;j<=36;j++){
  const t=j/36,a=from+(to-from)*t,h=width*Math.pow(Math.sin(Math.PI*t),.47)*.5;
  const xx=x+(r+h)*Math.cos(a),yy=y+(r+h)*Math.sin(a);
  if(j===0)shape.moveTo(xx,yy);else shape.lineTo(xx,yy);
 }
 for(let j=36;j>=0;j--){
  const t=j/36,a=from+(to-from)*t,h=width*Math.pow(Math.sin(Math.PI*t),.47)*.5;
  shape.lineTo(x+(r-h)*Math.cos(a),y+(r-h)*Math.sin(a));
 }
 shape.closePath();fill(ctx,shape,color);
}
function arc(ctx,x,y,r,start,end,width,color){
 ctx.beginPath();ctx.arc(x,y,r,start,end);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
}
const vector={
 brow:'M102 160 C187 108 241 62 313 54 C419 35 510 62 606 127 C557 111 501 96 442 96 C322 85 236 113 102 160Z',
 lower:'M115 219 Q222 281 379 283 Q506 270 606 217 Q527 290 385 297 Q231 295 115 219Z',
 crease:'M144 247 Q241 293 311 296 Q256 303 191 283Z',
 hair:'M0 8 L58 0 C50 66 68 136 98 189 C98 133 101 57 126 0 L156 0 C137 66 139 131 129 180 C118 221 106 265 82 310 C87 273 91 244 81 223 C61 242 46 247 28 253 C44 228 47 202 39 170 C18 145 9 119 0 100 C27 128 38 142 61 148 C48 106 12 51 0 8Z M142 0 L318 0 C271 25 237 50 190 103 Q208 68 207 47 C183 65 164 87 149 111 C158 80 166 38 142 0Z M476 0 L522 0 Q550 24 562 63 Q562 28 546 0 L581 0 C600 18 611 57 620 89 Q633 45 629 0 L654 0 C668 37 665 84 658 123 C653 155 641 187 628 209 C630 163 621 138 602 109 C586 93 574 82 547 76 Q554 55 476 0Z',
 hairDetail:'M24 15 Q45 69 63 110 M111 26 Q102 91 106 139 M175 18 Q182 40 176 60 M585 19 Q604 48 614 68 M649 42 Q646 98 641 116',
 lidLight:'M116 194 C221 126 281 111 359 100 C463 85 545 137 590 163 M194 252 C257 274 318 284 376 275 C438 272 496 249 528 234',
 fineVeins:'M168 198 L185 212 L196 214 M237 232 L244 242 L253 244 M547 171 L558 159 L576 156 M561 211 L569 222 L582 222 M275 137 L286 139 M452 250 L453 259 L461 267',
 topShade:'M95 202 Q259 58 454 76 Q538 86 614 175 Q518 109 409 113 Q243 103 95 202Z',
 veins:'M122 198 L180 198 L194 181 L215 181 M166 236 L228 235 L249 225 L293 225 M211 257 L246 243 L259 243 M251 117 L276 136 L283 154 M301 100 L321 122 L323 144 M497 106 L476 132 L464 137 M592 169 L556 174 L543 169 L518 182 M599 200 L560 210 L545 203 L495 221 M487 254 L455 247 L431 258'
};
let paths;
function eyeShape(opening){
 const d=new Path2D();
 d.moveTo(103,202);
 d.bezierCurveTo(177,202-66*opening,256,202-95*opening,356,202-101*opening);
 d.bezierCurveTo(463,202-105*opening,561,202-60*opening,613,191);
 d.bezierCurveTo(586,201+32*opening,462,202+70*opening,346,202+69*opening);
 d.bezierCurveTo(235,202+76*opening,147,202+49*opening,103,202);
 d.closePath();
 return d;
}
function drawShadowEye(canvas,gaze,rect,device,elapsed,mini){
 const ctx=canvas?.getContext('2d');
 if(!ctx||!rect?.width||!rect?.height)return;
 const frame=shadowEyeFrame(elapsed),p=paths??=Object.fromEntries(Object.entries(vector).map(([key,d])=>[key,new Path2D(d)]));
 const scale=clamp(device,1,2.5),w=rect.width,h=rect.height;
 const pixW=Math.round(w*scale),pixH=Math.round(h*scale);
 if(canvas.width!==pixW||canvas.height!==pixH){canvas.width=pixW;canvas.height=pixH;}
 ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,w,h);
 const fit=mini?Math.min(w/580,h/321):Math.min(w/710,h/365);
 ctx.translate((w-710*fit)/2,(h-365*fit)/2);ctx.scale(fit,fit);
 ctx.lineCap='round';ctx.lineJoin='round';
 if(!mini){
  ctx.fillStyle=grad(ctx,354,184,364,[[0,'#fb252d'],[.43,'#dc101f'],[.65,'#870919'],[.94,'#2a0b1000']]);
  ctx.fillRect(0,0,710,365);
  const blush=grad(ctx,419,230,229,[[0,'#ff332a76'],[.62,'#f2191b28'],[1,'#f2191b00']]);
  ctx.fillStyle=blush;ctx.fillRect(90,35,565,330);
 }else{
  ctx.fillStyle=grad(ctx,359,185,247,[[0,'#b70b2ebd'],[.68,'#83192bb0'],[1,'#68202c00']]);
  ctx.fillRect(0,0,710,365);
 }
 ctx.save();ctx.translate(355,190);ctx.rotate(TILT);ctx.translate(-355,-190);
 const opening=frame.opening,aperture=eyeShape(opening);
 if(!mini){
  fill(ctx,p.brow,'#100c15');
  if(opening>.66){
   ctx.save();ctx.globalAlpha=smooth(opening,.66,1);fill(ctx,p.lower,'#170d19');fill(ctx,p.crease,'#55101e');ctx.restore();
  }
 }
 fill(ctx,p.topShade,mini?'#6d1127':'#8f132b');
 fill(ctx,aperture,'#fff8f3');
 ctx.save();ctx.clip(aperture);
 const shade=ctx.createLinearGradient(325,99,337,275);
 shade.addColorStop(0,'#c45266');shade.addColorStop(.17,'#f1c8cd');
 shade.addColorStop(.34,'#fff8f1');shade.addColorStop(.80,'#fffcf7');shade.addColorStop(1,'#e3dbe8');
 ctx.fillStyle=shade;ctx.fillRect(80,75,560,220);
 if(!mini){
  stroke(ctx,p.veins,'#4d396eb8',2.55);
  stroke(ctx,p.fineVeins,'#76548d88',1.7);
 }
 // Convert the screen-space target into the tilted drawing's coordinates.
 const gx=73*clamp(gaze.x,-1,1),gy=36*clamp(gaze.y,-1,1);
 const ix=359+gx*cosine-gy*sine,iy=182+gx*sine+gy*cosine;
 const r=105*frame.irisScale;
 disk(ctx,ix,iy,r,'#160f1b');
 if(!mini)arc(ctx,ix,iy,r*.961,3.14,5.46,2.3,'#57243b');
 disk(ctx,ix,iy,r*.84,grad(ctx,ix,iy,r*.86,[[0,'#3e0717'],[.30,'#a20d28'],[.64,'#e1243d'],[1,'#8a122d']]));
 if(!mini){
  for(let j=0;j<46;j++){
   const a=j*.139,b=a+.044*Math.sin(j*2.43);
   const dot=(angle,radius)=>[ix+Math.cos(angle)*radius,iy+Math.sin(angle)*radius];
   ctx.beginPath();ctx.moveTo(...dot(a,r*(.71+.027*Math.cos(j*1.61))));
   ctx.lineTo(...dot(b,r*.82));
   ctx.lineWidth=j%5===0?1.6:.85;ctx.strokeStyle=j%3?'#ff45694d':'#360619b8';ctx.stroke();
  }
  irisCrescent(ctx,ix,iy,r*.59,-.24-frame.ring,Math.PI*1.76-frame.ring,r*.26,'#fff8f2');
  irisCrescent(ctx,ix,iy,r*.407,.08-frame.ring,2.38-frame.ring,r*.066,'#fff1ee');
 }else{
  arc(ctx,ix,iy,r*.59,-.17-frame.ring,Math.PI*1.74-frame.ring,r*.24,'#fff9f0');
 }
 disk(ctx,ix,iy,r*(mini?.19:.134),'#1a0a18');
 disk(ctx,ix-1,iy-1,r*(mini?.115:.063),'#ffd1a0');
 if(opening>.55){
  ctx.save();
  ctx.translate(ix+(frame.sweep-1)*240,iy+6);ctx.rotate(-.28);
  ctx.globalAlpha=(.75+frame.light*.25)*smooth(opening,.54,.9);
  const lightShape=new Path2D('M24 3 Q75 -9 130 -9 Q174 -9 211 -4 Q155 4 117 7 Q61 8 24 3Z M-26 3 Q-77 10 -120 12 L-182 10 Q-120 1 -86 0 Q-53 -1 -26 3Z');
  if(!mini){ctx.shadowColor='#fff6e9a0';ctx.shadowBlur=4;}
  fill(ctx,lightShape,'#fffdf8');
  if(!mini){ctx.shadowBlur=0;stroke(ctx,lightShape,'#7d596f84',1.25);}
  ctx.restore();
 }
 ctx.restore();
 stroke(ctx,aperture,'#180f1b',mini?11:8);
 if(!mini){
  ctx.save();ctx.globalAlpha=smooth(opening,.35,1);
  stroke(ctx,p.lidLight,'#d2304780',2.3);ctx.restore();
  const hair=ctx.createLinearGradient(0,22,653,260);
  hair.addColorStop(0,'#140912');hair.addColorStop(.46,'#0d0a14');hair.addColorStop(1,'#260a13');
  fill(ctx,p.hair,hair);stroke(ctx,p.hairDetail,'#67203780',2.1);
 }
 ctx.restore();
 if(!mini){
  const edge=ctx.createLinearGradient(0,0,0,365);
  for(const [at,opacity] of [[0,0],[.10,1],[.90,1],[1,0]])edge.addColorStop(at,'rgba(0,0,0,'+opacity+')');
  ctx.save();ctx.globalCompositeOperation='destination-in';ctx.fillStyle=edge;
  ctx.fillRect(0,0,710,365);ctx.restore();
 }
}
export function drawAccessEye(canvas,gaze,rect,ratio=1,elapsed=INTRO_MS){
 drawShadowEye(canvas,gaze,rect,ratio,elapsed,false);
}
export function drawOrbitEye(canvas,gaze,rect,ratio=1,elapsed=INTRO_MS){
 drawShadowEye(canvas,gaze,rect,ratio,elapsed,true);
}
const illustration=globalThis.document?.getElementById('access-eye');
if(illustration)mountAccessEye(illustration,(gaze,rect,ratio,elapsed)=>drawAccessEye(illustration,gaze,rect,ratio,elapsed),{touchDrag:true});
