// Procedural time-compressed illustration, not a physical simulation.
const TAU=2*Math.PI;
const colors=['#9fafff','#dce6ff','#84beff','#ffb78e','#ffebc8','#dea3d9'];
const gases=['#6c88f0','#a46de5','#77b9fa','#f19e80','#f9ce9d','#e083c3'];

export function galaxyRandom(seed=70211){
  let state=Number(seed)>>>0;
  return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
}
export function galaxyAngle(radius, angle, seconds){
  // Softened center avoids a singularity; outer disk moves more slowly.
  return angle+(seconds*.072)/Math.sqrt(.032+radius*radius);
}
export function galaxyParticles(seed=70211,count=2850){
  const rand=galaxyRandom(seed), norm=()=>rand()+rand()+rand()+rand()-2;
  return Array.from({length:count},(_,i)=>{
    const arm=i%4, r=.035+.965*Math.pow(rand(),1.22);
    const phase=arm*TAU/4 + 1.62*Math.log(r+.095)+norm()*(.17+.34*r);
    return {r,phase,z:norm()*(.025+.025*r),size:.43+Math.pow(rand(),6)*1.3,alpha:.14+rand()*.68,
      color:i%13===0?4:i%9===0?3:i%7===0?2:i%4===0?5:i%3===0?1:0};
  });
}
// Seeded knots follow the galaxy's density arms. Variation in radius,
// angle, colour and breadth builds irregular clouds instead of uniform rings.
export function galaxyClouds(seed=70211,count=440) {
  const random=galaxyRandom(seed+604);
  return Array.from({length:count},(_,i)=>{
    const arm=i%4, r=.075+.93*Math.pow(random(),.87);
    const ripple=Math.sin(r*31+arm*2.4)*.05+Math.cos(r*59+arm)*.025;
    const noise=(random()+random()+random()-1.5)*(.12+.15*r);
    const phase=arm*TAU/4+1.62*Math.log(r+.095)+ripple+noise;
    const color=r<.29?(i%3?4:3):i%14===0?5:i%9===0?3:i%3===0?2:i%3===1?0:1;
    return {r,phase,color,size:.028+Math.pow(random(),1.6)*.086,depth:random(),alpha:.18+random()*.38};
  });
}
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function galaxyCamera(seconds, cinematic=false) {
  const time=Math.max(0,Number.isFinite(seconds)?seconds:0);
  if(!cinematic) return {zoom:1+Math.sin(time*.09)*.026,tilt:Math.sin(time*.10)*.045,
    x:Math.sin(time*.19)*.037,y:Math.sin(time*.13)*.024,approach:0};
  const t=time%27;
  const approach=smooth((t-1.1)/9)*smooth((26-t)/12);
  const glide=Math.sin(t*Math.PI/13.5);
  return {zoom:1+approach*2.25,tilt:approach*.45+glide*.09,x:glide*.13,y:approach*.08,approach};
}
const armAngle=(r,a,t)=>a+t*.027+Math.sin(t*.12/(.37+r))*(.04+.07*r);
export function mountGalaxyScene(canvas,{seed=70211,speed=1,onFrame}={}){
  const doc=canvas.ownerDocument, win=doc.defaultView, context=canvas.getContext('2d',{alpha:false});
  if(!context)return {pause(){},resume(){},render(){},setCinematic(){},destroy(){}};
  const rate=Number.isFinite(speed)?Math.max(0,Math.min(4,speed)):1;
  const random=galaxyRandom(seed+201), media=win.matchMedia?.('(prefers-reduced-motion: reduce)');
  const foreground=Array.from({length:112},()=>[random(),random(),.45+random(),random(),random()]);
  const background=doc.createElement('canvas');
  const backgroundCtx=background.getContext('2d');
  const all=galaxyParticles(seed);
  const groups=colors.map((_,i)=>all.filter(p=>p.color===i));
  const clouds=galaxyClouds(seed), dust=galaxyClouds(seed+23,390);
  // Cache tiny soft gradients; the animated frame just moves and scales them.
  const glowSprite=(color, dark=false)=>{
    const sprite=doc.createElement('canvas'); sprite.width=sprite.height=64;
    const ctx=sprite.getContext('2d');
    if(!ctx)return null;
    const g=ctx.createRadialGradient(32,32,0,32,32,32);
    for(const [at,alpha] of (dark?[[0,'dd'],[.29,'a6'],[.64,'37'],[1,'00']]:[[0,'a4'],[.19,'78'],[.48,'31'],[.78,'0c'],[1,'00']]))
      g.addColorStop(at,color+alpha);
    ctx.fillStyle=g;ctx.fillRect(0,0,64,64);return sprite;
  };
  const sprites=gases.map(color=>glowSprite(color)), shadow=glowSprite('#050716',true);
  const starGlow=glowSprite('#badcff');
  let w=0,h=0,scale=1,af=0,clock=0,previous=0,lastPaint=null,cinematic=false,cinemaSince=0,enabled=true,onscreen=true,dead=false;
  function backgroundImage(){
    if(!backgroundCtx)return;
    background.width=canvas.width;background.height=canvas.height;
    backgroundCtx.setTransform(scale,0,0,scale,0,0);
    const glow=backgroundCtx.createRadialGradient(w*.54,h*.48,0,w*.54,h*.48,Math.max(w,h)*.65);
    glow.addColorStop(0,'#15102c');glow.addColorStop(.49,'#090e21');glow.addColorStop(1,'#02040b');
    backgroundCtx.fillStyle=glow;backgroundCtx.fillRect(0,0,w,h);
    const rnd=galaxyRandom(seed+190), n=Math.min(1800,Math.round(w*h/420));
    for(let i=0;i<n;i++){
      const x=rnd()*w,y=rnd()*h, a=.08+Math.pow(rnd(),3)*.46, s=.33+Math.pow(rnd(),6)*1.03;
      backgroundCtx.fillStyle=i%7===0?'#efc5a3':i%5===0?'#a4b3f6':'#e9e8f6';
      backgroundCtx.globalAlpha=a;backgroundCtx.fillRect(x,y,s,s);
    }
    backgroundCtx.globalAlpha=1;
  }
  function resize(){
    const b=canvas.getBoundingClientRect(), width=Math.round(b.width), height=Math.round(b.height);
    if(width<2||height<2)return false;
    const pixelRatio=Math.min(1.75,win.devicePixelRatio||1,Math.sqrt(2100000/(width*height)));
    if(width!==w||height!==h||pixelRatio!==scale){
      w=width;h=height;scale=pixelRatio;
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
      backgroundImage();
    }
    return true;
  }
  function haze(cx,cy,rx,ry,stops){
    context.save();context.translate(cx,cy);context.scale(rx,ry);
    const glow=context.createRadialGradient(0,0,0,0,0,1);
    for(const [a,c] of stops)glow.addColorStop(a,c);
    context.fillStyle=glow;context.fillRect(-1,-1,2,2);context.restore();
  }
  function paint(){
    if(!resize())return;
    context.setTransform(scale,0,0,scale,0,0);
    if(backgroundCtx)context.drawImage(background,0,0,w,h);
    else {context.fillStyle='#040612';context.fillRect(0,0,w,h);}
    const mobile=w<550;
    const radius=Math.min(w*(mobile?.56:.49),h*.84);
    const camera=galaxyCamera(cinematic?clock-cinemaSince:clock,cinematic);
    const lean=(mobile?-.58:-.37)+camera.tilt;
    const thin=.53+Math.sin(clock*.053)*.055-camera.approach*.22;
    context.save();
    context.translate(w*(.52+camera.x),h*((mobile?.45:.47)+camera.y));
    context.rotate(lean);
    context.scale(camera.zoom,camera.zoom);
    haze(0,0,radius*1.14,radius*thin*1.14,[[0,'#dad0ff36'],[.23,'#9d8ae13e'],[.59,'#514b9d40'],[.83,'#2f478833'],[1,'#25233b00']]);
    haze(0,0,radius*.48,radius*.26,[[0,'#ffdbacaa'],[.20,'#ffc9938b'],[.48,'#d7756b50'],[.75,'#8c5d9936'],[1,'#49334900']]);

    const drawCloud=(p,sprite,a,opacity,widthScale)=>{
      if(!sprite)return;
      const far=Math.sin(a);
      const x=Math.cos(a)*p.r*radius, y=(far*p.r*thin+(p.depth-.5)*.035)*radius;
      const sx=(p.size*radius)*widthScale, sy=sx*(.43+.40*p.depth);
      context.globalAlpha=opacity;
      context.drawImage(sprite,x-sx,y-sy,sx*2,sy*2);
    };
    context.globalCompositeOperation='screen';
    for(let i=0;i<clouds.length;i+=mobile?2:1){
      const p=clouds[i], a=armAngle(p.r,p.phase,clock);
      drawCloud(p,sprites[p.color],a,p.alpha*(1-p.r*.51),1.15);
    }
    context.globalCompositeOperation='source-over';
    // Dust passes in front of the clouds on the near side only, with soft edges.
    for(let i=0;i<dust.length;i+=mobile?2:1) {
      const p=dust[i], a=armAngle(p.r,p.phase+.24,clock), far=Math.sin(a);
      if(p.r>.96||far<-.04)continue;
      drawCloud(p,shadow,a,p.alpha*(.40+.45*far),1.08);
    }

    const step=mobile?2:1;
    for(let k=0;k<groups.length;k++){
      context.fillStyle=colors[k];
      const group=groups[k];
      for(let i=0;i<group.length;i+=step){
        const p=group[i], a=galaxyAngle(p.r,p.phase,clock), far=Math.sin(a);
        const x=Math.cos(a)*p.r*radius,y=(far*p.r*thin+p.z)*radius;
        context.globalAlpha=p.alpha*(.78+.22*far)*(1-p.r*.43);
        const size=p.size*(radius>400?1.24:.90)/(camera.zoom**.65);
        context.fillRect(x,y,size,size);
      }
    }
    context.globalAlpha=1;

    // An illustrative lens: two asymmetrical photon arcs flank a dark
    // silhouette and a separate, moving accretion disk passes in front.
    const core=Math.max(7.4,Math.min(19,radius*.027))*(1+camera.approach*1.36);
    haze(0,0,core*6,core*3.7,[[0,'#ffe4bfbb'],[.17,'#ffc89392'],[.45,'#ed805652'],[.73,'#80589a23'],[1,'#5f487e00']]);
    context.lineCap='round';
    const orbit=clock*.43;
    function ring(rx,ry,y,a,b,color,stroke) {
      context.beginPath();context.ellipse(0,y,core*rx,core*ry,0,a,b);
      context.strokeStyle=color;context.lineWidth=core*stroke;context.stroke();
    }
    ring(1.14,1.13,.074*core,Math.PI*.98,Math.PI*2.06,'#ec7f4e55',.34);
    ring(1.13,1.12,.067*core,Math.PI*1.06,Math.PI*1.97,'#ffbc78cc',.14);
    ring(1.06,1.03,.075*core,Math.PI*1.22,Math.PI*1.94,'#ffefc8',.061);
    ring(1.06,.98,-.08*core,.12,Math.PI*.85,'#eea57490',.105);
    context.fillStyle='#02040e';context.beginPath();context.arc(0,0,core*.79,0,TAU);context.fill();
    context.lineWidth=core*.04;context.strokeStyle='#ffc18694';context.stroke();

    // Brighter approaching side and softer receding side, animated knots in
    // each ring. Detail increases only during the full-screen flythrough.
    const bands=cinematic&&!mobile?17:10;
    for(let i=0;i<bands;i++) {
      const f=i/(bands-1), wobble=Math.sin(orbit+i*.63);
      const rx=1.06+f*1.35,ry=.26+f*.34-camera.approach*.10;
      ring(rx,ry,.14*core,0,Math.PI,'#f0997032',.095-f*.030);
      ring(rx,ry,.14*core,.10+wobble*.09,1.38+wobble*.14,
        f<.34?'#ffe1acac':f<.70?'#ffc381a3':'#e6865b6d',.080-f*.024);
      const start=orbit*(1.25-f*.32)+i*2.399;
      ring(rx,ry,.14*core,start,start+.38-f*.16,f<.51?'#fff0d0c9':'#f9b57c95',.045);
    }
    context.restore();
    const wrap=(t,m)=>((t%m)+m)%m;
    for(const [u,v,s,d,p] of foreground){
      const x=wrap(u*w+clock*(.95+d*.62)-camera.x*w*d*.8-camera.approach*d*w*.045,w),
        y=wrap(v*h+clock*(.12-p*.26)-camera.y*h*d*.62,h);
      context.globalAlpha=(.18+d*.56)*(1-.14*Math.sin(clock*.6+p*TAU));
      context.fillStyle=p<.25?'#dfbc9a':'#e3e9ff';context.fillRect(x,y,s,s);
      if(d>.96){
        if(starGlow){
          context.globalAlpha*=.35;
          context.drawImage(starGlow,x-7,y-7,15,15);
        }
        context.globalAlpha*=.25;
        context.fillRect(x-2,y+s*.32,s+4,.65);context.fillRect(x+s*.33,y-2,.65,s+4);
      }
    }
    context.globalAlpha=1;
    onFrame?.(clock);
  }
  const active=()=>enabled&&onscreen&&!dead&&!doc.hidden&&!media?.matches&&rate>0;
  function stop(){
    if(af)win.cancelAnimationFrame(af);
    af=0;previous=0;lastPaint=null;
  }
  function frame(at){
    af=0;
    if(!active()){stop();return;}
    if(previous)clock+=Math.min(80,at-previous)*rate/1000;
    previous=at;
    if(lastPaint===null||at-lastPaint>=32){paint();lastPaint=at;}
    if(active()&&!af)af=win.requestAnimationFrame(frame);
  }
  function sync(){if(active()){if(!af)af=win.requestAnimationFrame(frame);}else stop();}
  function preference(){paint();sync();}
  const observer=win.ResizeObserver?new win.ResizeObserver(()=>{paint();sync();}):null;
  const intersection=win.IntersectionObserver?new win.IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;sync();}):null;
  observer?.observe(canvas);intersection?.observe(canvas);
  win.addEventListener('resize',preference);doc.addEventListener('visibilitychange',sync);
  media?.addEventListener?.('change',preference);
  paint();sync();
  return {pause(){enabled=false;stop();},resume(){enabled=true;sync();},render(){if(!dead)paint();},
    setCinematic(mode){if(dead||cinematic===Boolean(mode))return;cinematic=Boolean(mode);cinemaSince=clock;paint();sync();},
    destroy(){dead=true;stop();observer?.disconnect();intersection?.disconnect();
      win.removeEventListener('resize',preference);doc.removeEventListener('visibilitychange',sync);media?.removeEventListener?.('change',preference);}};
}

