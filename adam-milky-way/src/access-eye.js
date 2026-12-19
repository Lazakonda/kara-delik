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

export function mountAccessEye(canvas,paint,{touchDrag=false}={}){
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

// Vector light and shadow establish the shape; ASCII is the engraving, not the outline.
const SHAPES={
 eye:'M162 256 C231 220 318 206 390 213 C491 225 568 205 694 153 C635 230 579 275 518 300 C424 335 307 328 236 300 C195 284 175 267 162 256 Z',
 upper:'M154 258 C224 211 310 191 398 207 C500 220 580 195 702 146 C656 188 603 221 549 240 C477 266 399 245 335 232 C265 226 211 239 154 258 Z',
 lower:'M161 256 C231 282 281 311 367 319 C469 329 590 276 694 153 C648 224 587 281 514 312 C421 347 311 347 235 312 C199 294 175 270 161 256 Z',
 outerHood:'M48 349 C91 241 115 173 183 109 C255 50 365 41 453 22 C549 37 679 74 747 148 C798 203 815 261 849 343 C779 295 744 246 696 200 C624 129 573 105 477 87 C355 87 270 122 213 178 C154 231 115 311 48 349 Z',
 innerHood:'M103 332 C156 227 176 178 239 138 C312 90 399 78 478 73 C574 92 644 123 713 198 C764 251 784 301 820 340 C761 317 730 268 677 215 C614 154 552 125 473 109 C384 108 296 138 244 190 C183 251 156 293 103 332 Z',
 leftFold:'M44 348 C123 337 184 314 234 295 C285 324 364 350 435 351 C351 370 262 358 204 345 C137 365 90 364 44 348 Z',
 rightFold:'M542 303 C630 269 712 235 783 278 C807 297 831 321 862 345 C787 328 736 322 684 328 C627 333 574 351 493 351 C514 331 531 317 542 303 Z',
 fringeA:'M465 93 C514 116 541 150 549 190 C562 181 586 147 598 135 C607 156 597 202 564 233 C553 213 534 221 522 246 C526 197 493 142 465 93 Z',
 fringeB:'M397 98 C437 126 465 166 462 227 C449 215 436 218 423 232 C432 175 420 136 397 98 Z',
 rimLeft:'M66 332 C114 238 145 164 219 117 C281 75 369 60 451 42',
 rimRight:'M467 41 C566 67 653 98 711 156 C768 211 792 269 829 326',
 upperInk:'M162 256 C231 220 318 206 390 213 C491 225 568 205 694 153',
 lowerInk:'M173 263 C237 314 318 330 382 330 C497 332 603 265 681 169',
 seam:'M164 209 C206 156 252 129 310 111 M643 125 C674 148 695 164 722 198'
};
let vectorPaths;
const glyphs='.:+=*#@';
function noise(x,y){
 let n=Math.imul(x+91,374761393)+Math.imul(y+17,668265263);
 n=Math.imul(n^(n>>>13),1274126177);
 return ((n^(n>>>16))>>>0)/4294967295;
}
function lin(ctx,a,b,stops){
 const g=ctx.createLinearGradient(...a,...b);
 for(const [t,color] of stops)g.addColorStop(t,color);
 return g;
}
function rad(ctx,x,y,r,stops){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 for(const [t,color] of stops)g.addColorStop(t,color);
 return g;
}
function paint(ctx,path,style){ctx.fillStyle=style;ctx.fill(path);}
function stroke(ctx,path,style,width=1){ctx.strokeStyle=style;ctx.lineWidth=width;ctx.stroke(path);}
function disk(ctx,x,y,r,fill){
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
}

export function drawAccessEye(canvas,gaze,rect,scale=1){
 const ctx=canvas?.getContext('2d');
 if(!ctx||!rect?.width||!rect?.height)return;
 vectorPaths??=Object.fromEntries(Object.entries(SHAPES).map(([key,d])=>[key,new Path2D(d)]));
 const p=vectorPaths,pixelRatio=clamp(scale,1,2.5),w=rect.width,h=rect.height;
 const px=Math.round(w*pixelRatio),py=Math.round(h*pixelRatio);
 if(canvas.width!==px||canvas.height!==py){canvas.width=px;canvas.height=py;}
 ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);ctx.clearRect(0,0,w,h);
 const fit=Math.min(w/900,h/420);
 ctx.translate((w-900*fit)/2,(h-420*fit)/2);ctx.scale(fit,fit);
 ctx.lineCap='round';ctx.lineJoin='round';
 const irisX=429+gaze.x*108,irisY=270-gaze.x*11+gaze.y*26;
 // Low violet cool light on folds makes black on black readable.
 ctx.fillStyle=rad(ctx,444,210,400,[[0,'#272330'],[.50,'#181720'],[1,'#15161800']]);
 ctx.fillRect(0,0,900,420);
 paint(ctx,p.outerHood,lin(ctx,[241,47],[534,354],[[0,'#343640'],[.33,'#25262e'],[.63,'#15151a'],[1,'#14151700']]));
 paint(ctx,p.innerHood,lin(ctx,[410,76],[416,325],[[0,'#15151e'],[.50,'#101014'],[1,'#0e0e1300']]));
 paint(ctx,p.leftFold,lin(ctx,[179,292],[331,369],[[0,'#1b1c24'],[1,'#10111700']]));
 paint(ctx,p.rightFold,lin(ctx,[735,272],[645,361],[[0,'#28232e'],[.54,'#171820'],[1,'#11111600']]));
 stroke(ctx,p.rimLeft,lin(ctx,[122,300],[452,45],[[0,'#53506500'],[.45,'#41414f'],[.86,'#777383'],[1,'#47445600']]),2.3);
 stroke(ctx,p.rimRight,lin(ctx,[468,44],[824,330],[[0,'#67627100'],[.37,'#6d6576'],[.71,'#403948'],[1,'#332c3800']]),2.5);
 stroke(ctx,p.seam,'#423e5069',1.35);
 // Small text marks reinforce the etched folds without diluting the eye silhouette.
 ctx.save();ctx.clip(p.outerHood);
 ctx.font='11px ui-monospace,monospace';ctx.textAlign='center';
 for(let y=60;y<350;y+=11)for(let x=56;x<858;x+=9){
   const grain=noise(x,y);if(grain<.50)continue;
   ctx.fillStyle=grain>.88?'#8c829455':'#625c7440';
   ctx.fillText(glyphs[Math.floor(grain*glyphs.length)],x,y);
 }
 ctx.restore();
 disk(ctx,irisX,irisY+13,150,rad(ctx,irisX,irisY+13,150,[[0,'#b719364e'],[.39,'#8a143126'],[1,'#a91d3700']]));
 paint(ctx,p.eye,lin(ctx,[413,177],[460,328],[[0,'#14131a'],[.44,'#262530'],[.77,'#635663'],[1,'#a79aa480']]));
 ctx.save();ctx.clip(p.eye);
 disk(ctx,irisX,irisY,92,rad(ctx,irisX,irisY,92,[[0,'#ff304054'],[.67,'#f3214079'],[1,'#ff133800']]));
 // Iris fibres and wet rim are drawn inside the eye aperture.
 const radius=78;
 disk(ctx,irisX,irisY,radius,rad(ctx,irisX,irisY,radius,[
  [0,'#170613'],[.27,'#3b081d'],[.43,'#9b162c'],[.60,'#e22b3a'],
  [.78,'#a3122d'],[.90,'#66102b'],[.97,'#280711'],[1,'#100914']
 ]));
 ctx.save();
 ctx.beginPath();ctx.arc(irisX,irisY,radius-.6,0,Math.PI*2);ctx.clip();
 ctx.lineWidth=.84;
 for(let i=0;i<172;i++){
   const q=noise(i,279),angle=i/172*Math.PI*2,q2=noise(i,459);
   const inner=25+q*23,outer=59+q2*17;
   const midpoint=(inner+outer)*.55,offset=(q-.5)*.045;
   const x=(a,r)=>irisX+Math.cos(a)*r,y=(a,r)=>irisY+Math.sin(a)*r;
   ctx.beginPath();ctx.moveTo(x(angle,inner),y(angle,inner));
   ctx.quadraticCurveTo(x(angle+offset,midpoint),y(angle+offset,midpoint),x(angle,outer),y(angle,outer));
   ctx.strokeStyle=q>.63?'#ff7c5b9c':q>.31?'#f62d4e9c':'#200713aa';ctx.stroke();
 }
 ctx.font='8px ui-monospace,monospace';ctx.textAlign='center';
 for(let y=-66;y<=66;y+=8)for(let x=-72;x<=72;x+=7){
  const r=Math.hypot(x,y),n=noise(x+100,y+120);
  if(r>35&&r<75&&n>.62){ctx.fillStyle=n>.9?'#ffc28e88':'#2e05149c';ctx.fillText(glyphs[Math.floor(n*glyphs.length)],irisX+x,irisY+y);}
 }
 ctx.beginPath();ctx.arc(irisX,irisY,67,0,Math.PI*2);ctx.lineWidth=1.5;ctx.strokeStyle='#fe4c6587';ctx.stroke();
 disk(ctx,irisX,irisY,28,'#130713');
 disk(ctx,irisX,irisY,22,'#08090d');
 const glintX=irisX-25,glintY=irisY+2;
 disk(ctx,glintX,glintY,10,rad(ctx,glintX,glintY,10,[[0,'#ffc98c'],[.50,'#ffb17e'],[1,'#f2684600']]));
 disk(ctx,glintX-1,glintY-1,5.6,'#ffce99');
 disk(ctx,irisX+22,irisY+18,2.8,'#ffd6ad99');
 ctx.restore();
 paint(ctx,p.upper,lin(ctx,[420,189],[420,254],[[0,'#15141a'],[1,'#120d15e6']]));
 ctx.restore();
 paint(ctx,p.upper,'#110f17');
 paint(ctx,p.lower,lin(ctx,[422,244],[420,351],[[0,'#341c2b00'],[1,'#19161f']]));
 stroke(ctx,p.upperInk,lin(ctx,[169,247],[688,160],[[0,'#514354a8'],[.32,'#8f7c8b'],[.56,'#a58591'],[1,'#52415200']]),2.2);
 stroke(ctx,p.lowerInk,lin(ctx,[175,263],[678,178],[[0,'#6d505a00'],[.46,'#c57987a8'],[.72,'#916878c3'],[1,'#69506000']]),1.75);
 const fringe=lin(ctx,[459,99],[555,264],[[0,'#1a1921'],[.55,'#100e15'],[1,'#0d0b10']]);
 paint(ctx,p.fringeA,fringe);paint(ctx,p.fringeB,fringe);
 stroke(ctx,p.fringeA,'#35304083',1.25);stroke(ctx,p.fringeB,'#34304068',1.1);
}
// A compact crop for the chart's circular shortcut button. Same gaze scheduler,
 // but thicker contours and fewer fibres so the eye reads at a small size.
export function drawOrbitEye(canvas,gaze,rect,scale=1){
 const ctx=canvas?.getContext('2d');
 if(!ctx||!rect.width||!rect.height)return;
 const ratio=clamp(scale,1,2.5),w=rect.width,h=rect.height;
 const pw=Math.round(w*ratio),ph=Math.round(h*ratio);
 if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
 const fit=Math.min(w/160,h/82);
 ctx.translate((w-160*fit)*.5,(h-82*fit)*.5);ctx.scale(fit,fit);
 ctx.lineJoin='round';ctx.lineCap='round';
 const shape=miniEye??=new Path2D('M9 47 Q37 23 65 28 Q106 31 151 15 Q126 58 88 67 Q42 74 9 47 Z');
 const x=80+gaze.x*28,y=47+gaze.y*11-gaze.x*2.5;
 disk(ctx,x,y,35,rad(ctx,x,y,35,[[0,'#dc244567'],[.77,'#4c0b2352'],[1,'#5b112600']]));
 paint(ctx,shape,lin(ctx,[70,14],[74,68],[[0,'#1b1d2c'],[.66,'#363342'],[1,'#76626b']]));
 ctx.save();ctx.clip(shape);
 disk(ctx,x,y,25,rad(ctx,x,y,25,[[0,'#1d0712'],[.32,'#640c27'],[.55,'#ff435a'],[.78,'#f32d47'],[.91,'#90152e'],[1,'#240611']]));
 for(let j=0;j<24;j++){
  const a=j/24*Math.PI*2,inner=10+noise(j,4)*5,outer=19+noise(j,8)*4;
  ctx.beginPath();ctx.moveTo(x+Math.cos(a)*inner,y+Math.sin(a)*inner);
  ctx.lineTo(x+Math.cos(a+.035)*outer,y+Math.sin(a+.035)*outer);
  ctx.strokeStyle=j%3?'#ff937e96':'#3b0b1f';ctx.lineWidth=1.2;ctx.stroke();
 }
 disk(ctx,x,y,9.5,'#160913');disk(ctx,x,y,6.5,'#08090e');
 disk(ctx,x-6,y-6,3.7,'#ffce99');
 ctx.restore();
 stroke(ctx,shape,lin(ctx,[9,47],[151,15],[[0,'#6b5160b8'],[.58,'#947785'],[1,'#4e414daa']]),2.8);
}
let miniEye;
const illustration=globalThis.document?.getElementById('access-eye');
if(illustration)mountAccessEye(illustration,(gaze,rect,ratio)=>drawAccessEye(illustration,gaze,rect,ratio));
