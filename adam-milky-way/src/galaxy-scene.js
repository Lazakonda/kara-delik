// Procedural time-compressed illustration, not a physical simulation.
const TAU=2*Math.PI;
const colors=['#877cab','#b8b6dd','#759ccc','#f0c1a0','#fbe3c3','#a78eab'];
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
export function mountGalaxyScene(canvas,{seed=70211,speed=1,onFrame}={}){
  const doc=canvas.ownerDocument, win=doc.defaultView, context=canvas.getContext('2d',{alpha:false});
  if(!context)return {pause(){},resume(){},render(){},destroy(){}};
  const rate=Number.isFinite(speed)?Math.max(0,Math.min(4,speed)):1;
  const random=galaxyRandom(seed+201), media=win.matchMedia?.('(prefers-reduced-motion: reduce)');
  const foreground=Array.from({length:112},()=>[random(),random(),.45+random(),random(),random()]);
  const background=doc.createElement('canvas');
  const backgroundCtx=background.getContext('2d');
  const all=galaxyParticles(seed);
  const groups=colors.map((_,i)=>all.filter(p=>p.color===i));
  const dust=galaxyParticles(seed+23,1700);
  let w=0,h=0,scale=1,af=0,clock=0,previous=0,lastPaint=null,enabled=true,onscreen=true,dead=false;
  function backgroundImage(){
    if(!backgroundCtx)return;
    background.width=canvas.width;background.height=canvas.height;
    backgroundCtx.setTransform(scale,0,0,scale,0,0);
    const glow=backgroundCtx.createRadialGradient(w*.54,h*.48,0,w*.54,h*.48,Math.max(w,h)*.65);
    glow.addColorStop(0,'#181223');glow.addColorStop(.45,'#090d1d');glow.addColorStop(1,'#02040b');
    backgroundCtx.fillStyle=glow;backgroundCtx.fillRect(0,0,w,h);
    const rnd=galaxyRandom(seed+190), n=Math.min(1300,Math.round(w*h/520));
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
    const radius=Math.min(w*.46,h*.85), lean=-.28+Math.sin(clock*.025)*.024;
    const thin=.30+Math.sin(clock*.04)*.025;
    context.save();
    context.translate(w*.5,h*.48);
    context.rotate(lean);
    haze(0,0,radius*1.06,radius*thin*1.57,[[0,'#dfaf7058'],[.23,'#ad767b49'],[.58,'#534b8b40'],[.84,'#31456c22'],[1,'#25233b00']]);
    haze(0,0,radius*.48,radius*.194,[[0,'#fae2baac'],[.22,'#e5ba8a89'],[.51,'#d2906360'],[.78,'#8f5a6b32'],[1,'#49334900']]);
    const skip=w<550?2:1;
    // Draw arms, then translucent dust lanes slightly ahead of the arms.
    for(let k=0;k<groups.length;k++){
      context.fillStyle=colors[k];
      const group=groups[k];
      for(let i=0;i<group.length;i+=skip){
        const p=group[i], a=galaxyAngle(p.r,p.phase,clock), far=Math.sin(a);
        const x=Math.cos(a)*p.r*radius,y=(far*p.r*thin+p.z)*radius;
        context.globalAlpha=p.alpha*(.76+.24*far)*(1-p.r*.36);
        const s=p.size*(radius>400?1.1:.87);
        context.fillRect(x,y,s,s);
      }
    }
    for(let i=0;i<dust.length;i+=skip){
      const p=dust[i], a=galaxyAngle(p.r,p.phase+.18,clock), far=Math.sin(a);
      if(p.r>.93||far<-.55)continue;
      const x=Math.cos(a)*p.r*radius,y=(far*p.r*thin+p.z*.75)*radius;
      const s=(1.2+p.size*p.r*4)*Math.max(.7,radius/460);
      context.globalAlpha=.17*(1-p.r*.65)*Math.max(.2,far+.5);
      context.fillStyle=i%5===0?'#3c2233':'#100e1a';
      context.fillRect(x-s,y-s*.5,s*2,s);
    }
    context.globalAlpha=1;
    // Symbolic accretion region. The real black hole is far too small to see at this scale.
    const core=Math.max(2.8,Math.min(6.2,radius*.01));
    context.save();context.scale(1,.65);context.rotate(.14);
    haze(0,0,core*2.8,core*2.8,[[0,'#eeb78c9e'],[.36,'#ffca91b0'],[.64,'#c47e6947'],[1,'#d9968e00']]);
    context.lineWidth=Math.max(.55,core*.19);context.lineCap='round';
    context.strokeStyle='#fff0c1c9';context.beginPath();context.arc(0,0,core*.86,clock*.25,clock*.25+3.8);context.stroke();
    context.fillStyle='#100b17';context.beginPath();context.arc(0,0,core*.62,0,TAU);context.fill();
    context.restore();context.restore();
    const wrap=(t,m)=>((t%m)+m)%m;
    for(const [u,v,s,d,p] of foreground){
      const x=wrap(u*w+clock*(.95+d*.62),w),y=wrap(v*h+clock*(.12-p*.26),h);
      context.globalAlpha=(.18+d*.56)*(1-.14*Math.sin(clock*.6+p*TAU));
      context.fillStyle=p<.25?'#dfbc9a':'#e3e9ff';context.fillRect(x,y,s,s);
      if(d>.96){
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
    destroy(){dead=true;stop();observer?.disconnect();intersection?.disconnect();
      win.removeEventListener('resize',preference);doc.removeEventListener('visibilitychange',sync);media?.removeEventListener?.('change',preference);}};
}

