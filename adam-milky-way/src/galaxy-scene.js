import {mountPhotoGalaxy} from './galaxy-photo.js?v=99150';
import {mountGpuGalaxy} from './galaxy-gpu.js?v=99186';
import {easeFlight,flightPose,diskSlice,createFlightStars,projectFlightStar,renderScale,renderInterval} from './galaxy-flight.js?v=99172';
import {makeGalaxyDisk} from './galaxy-disk.js?v=99174';
import {createPlanetFlyby} from './galaxy-planet.js?v=98';
import {createGalaxyLens} from './galaxy-lens.js?v=98';
import {makeGalaxyTexture} from './galaxy-texture.js?v=79';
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
  if(!cinematic) return {zoom:1.065+Math.sin(time*.09)*.026,tilt:Math.sin(time*.10)*.045,
    x:Math.sin(time*.19)*.037,y:Math.sin(time*.13)*.024,approach:0};
  const t=time%27;
  const approach=smooth((t-1.1)/9)*smooth((26-t)/12);
  const glide=Math.sin(t*Math.PI/13.5);
  return {zoom:1+approach*2.25,tilt:approach*.45+glide*.09,x:glide*.13,y:approach*.08,approach};
}
// Foreground knots cross near the edges of the moving frame, not through the lens.
export function galaxyFlythrough(seed=70211,count=57){
  const rnd=galaxyRandom(seed+25197);
  return Array.from({length:count},(_,i)=>{
    const lane=i%3, u=rnd(), spread=rnd()-.5;
    return {x:(u-.5)*2.2,y:(lane-1)*.58+Math.sin(u*Math.PI*2+lane)*.24+spread*.18,
      z:.26+rnd()*.74, width:.042+rnd()*.10, phase:rnd()*TAU, tone:i%5===0?3:lane===0?2:1};
  });
}
export function projectGalaxyFlythrough(knot, time, approach){
  // Deliberately decorative depth units. Dolly changes distance, camera track shifts the near layers most.
  const depth=Math.max(.18,knot.z+.42-approach*.55);
  const shift=Math.sin(time*.16+knot.phase)*.076;
  const x=(knot.x+shift-approach*.10)/depth;
  const y=(knot.y+.08*Math.sin(time*.12)+.04*Math.sin(knot.phase+time*.23))/depth;
  return {x,y,scale:knot.width/depth,opacity:smooth((approach-.13)/.53)*(.45+.55*(1-knot.z))
    *smooth((1.48-Math.max(Math.abs(x),Math.abs(y)))/.65)
    *smooth((Math.hypot(x,y)-.30)/.49)};
}
// A coherent spiral dust lane. Seeded width/clumps soften it into a filament rather
// than an overlaid vector spiral. Far lanes are behind the disk; near lanes cross it.
export function galaxyDustLane(seed=70211, count=30) {
  const r=galaxyRandom(seed+5737);
  return Array.from({length:count*3},(_,i)=>{
    const arm=Math.floor(i/count), q=(i%count+.5)/count, radius=.24+.77*q;
    return {arm,radius,phase:arm*TAU/3+1.61*Math.log(radius+.095)+.22+.035*Math.sin(q*25+arm),
      width:.04+.04*r(),density:(.62+.38*r())*smooth((1.03-radius)/.22)*smooth((radius-.21)/.17)};
  });
}
export function projectDustLane(knot,time,thin) {
  const r=knot.radius, a=armAngle(r,knot.phase,time), c=Math.cos(a), s=Math.sin(a);
  const gradient=1.61*r/(r+.095);
  return {x:c*r,y:s*r*thin,angle:Math.atan2((s+gradient*c)*thin,c-gradient*s),depth:s};
}
// A separate foreground star sheet in perspective. No stars are drawn at the
// center or teleported across screen edges when they leave the camera frustum.
export function galaxyParallaxField(seed=70211, count=144) {
  const rnd=galaxyRandom(seed+46743);
  return Array.from({length:count},(_,i)=>{
    const a=rnd()*TAU, r=.16+1.28*Math.sqrt(rnd());
    return {x:Math.cos(a)*r,y:Math.sin(a)*r*.77,z:.58+rnd()*1.62,
      size:.58+Math.pow(rnd(),4)*1.66,light:.2+.8*rnd(),tone:i%8===0?'#ffd7aa':i%3===0?'#a9c8fa':'#edf2ff'};
  });
}
export function projectGalaxyParallax(point,camera,time) {
  const depth=point.z-camera.approach*.68;
  if(depth<=.13)return null;
  const x=(point.x-camera.x*.39+Math.sin(time*.23)*.025)/depth;
  const y=(point.y-camera.y*.20+.028*Math.cos(time*.20))/depth;
  const edge=smooth((1.16-Math.max(Math.abs(x),Math.abs(y)))/.23);
  const clear=smooth((Math.hypot(x,y)-.17)/.42);
  const alpha=edge*clear*smooth((depth-.13)/.22)*smooth((camera.approach-.04)/.32)*point.light;
  return {x,y,alpha,depth,size:Math.min(2.9,point.size*(.55+.52/depth))};
}
const armAngle=(r,a,t)=>a+t*.027+Math.sin(t*.12/(.37+r))*(.04+.07*r);
export function mountGalaxyScene(canvas,options={}){
  const {seed=70211,speed=1,onFrame,preferGpu=true,allowSoftware=false,preferPhoto=true,withFlight=true,renderBudget=null}=options;
  if(preferPhoto){
    let paused=false,cinematic=false,next;
    const photo=mountPhotoGalaxy(canvas,{onFrame,withFlight,onFallback(){
      next=mountGalaxyScene(canvas,{...options,preferPhoto:false});
      next.setCinematic(cinematic);
      if(paused)next.pause();
    }});
    if(photo){
      next=photo;
      return {pause(){paused=true;next.pause();},resume(){paused=false;next.resume();},render(){next.render();},
        setCinematic(value){cinematic=Boolean(value);next.setCinematic(cinematic);},destroy(){next.destroy();}};
    }
  }
  if(preferGpu){
    let paused=false,cinematic=false,next;
    const gpu=mountGpuGalaxy(canvas,{seed,speed,onFrame,allowSoftware,renderBudget,onFallback(){
      next=mountGalaxyScene(canvas,{...options,preferGpu:false});
      next.setCinematic(cinematic);
      if(paused)next.pause();
    }});
    if(gpu){
      next=gpu;
      return {pause(){paused=true;next.pause();},resume(){paused=false;next.resume();},render(){next.render();},
        setCinematic(value){cinematic=Boolean(value);next.setCinematic(cinematic);},destroy(){next.destroy();}};
    }
  }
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
  const nearby=galaxyFlythrough(seed).sort((a,b)=>b.z-a.z);
  const parallax=galaxyParallaxField(seed);
  const flightStars=createFlightStars(galaxyRandom(seed+312113));
  const lanes=galaxyDustLane(seed);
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
  const field=doc.createElement('canvas').getContext('2d');
  const supportsTextures=Boolean(field?.createImageData?.(1,1)?.data);
  const sprites=gases.map((color,i)=>supportsTextures?makeGalaxyTexture(doc,{kind:'cloud',color,seed:seed+137*i,size:88}):glowSprite(color));
  const shadow=supportsTextures?makeGalaxyTexture(doc,{kind:'dust',color:'#06081a',seed:seed+421,size:90}):glowSprite('#050716',true);
  const starGlow=glowSprite('#badcff');
  const lens=createGalaxyLens(doc);
  let planet=null,disk=null,diskDetail=0,spinFrame=-1;
  const spin=doc.createElement('canvas'), spinCtx=spin.getContext('2d');
  const warp=doc.createElement('canvas'), warpCtx=warp.getContext('2d');
  const perf=typeof win.performance?.now==='function'?win.performance:null;
  let quality=1,cap=perf?60:30,averageMs=0,samples=0;
  let w=0,h=0,scale=1,af=0,clock=0,previous=null,nextPaint=null,needsMeasure=true,cinematic=false,cinemaSince=0,enabled=true,onscreen=true,dead=false;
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
    if(width<2||height<2)return null;
    const pixelRatio=renderScale(width,height,win.devicePixelRatio,quality,renderBudget);
    if(width===w&&height===h&&pixelRatio===scale)return false;
    w=width;h=height;scale=pixelRatio;
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    backgroundImage();
    return true;
  }
  function haze(cx,cy,rx,ry,stops){
    context.save();context.translate(cx,cy);context.scale(rx,ry);
    const glow=context.createRadialGradient(0,0,0,0,0,1);
    for(const [a,c] of stops)glow.addColorStop(a,c);
    context.fillStyle=glow;context.fillRect(-1,-1,2,2);context.restore();
  }
  function paint(resizeOnly=false){
    // Observer-driven sizing avoids a synchronous layout read on every frame.
    if(needsMeasure||!win.ResizeObserver){
      const changed=resize();if(changed===null)return;
      needsMeasure=false;
      if(resizeOnly&&!changed)return;
    }
    context.setTransform(scale,0,0,scale,0,0);
    if(backgroundCtx)context.drawImage(background,0,0,w,h);
    else {context.fillStyle='#040612';context.fillRect(0,0,w,h);}
    const mobile=w<550;
    const radius=Math.min(w*(mobile?.56:.49),h*.84);
    const movieTime=clock-cinemaSince;
    const resting=galaxyCamera(clock);
    const fixed=galaxyCamera(movieTime,cinematic);
    const intro=cinematic?smooth(movieTime/1.8):0;
    const camera=Object.fromEntries(Object.keys(resting).map(k=>[k,resting[k]+(fixed[k]-resting[k])*intro]));
    const flight=flightPose(movieTime);
    const steer=intro*(supportsTextures?1:0);
    const lean=((mobile?-.58:-.37)+camera.tilt)*(1-steer)+flight.lean*steer;
    const pitch=Math.acos(.45+Math.sin(clock*.053)*.034)*(1-steer)+flight.pitch*steer;
    const thin=Math.cos(pitch), bend=.13+steer*(flight.perspective-.13);
    const zoom=camera.zoom+(flight.zoom-camera.zoom)*steer;
    const diskSize=mobile?416:canvas.width>=2560?1024:768;
    if(supportsTextures&&diskDetail!==diskSize){
      disk=makeGalaxyDisk(doc,seed,diskSize);diskDetail=diskSize;
      spin.width=spin.height=diskSize;spinFrame=-1;
      warp.width=Math.round(diskSize*2.14);warp.height=Math.round(diskSize*1.35);
    }
    context.save();
    const cx=w*((mobile?.55:.58)+(.52-(mobile?.55:.58))*intro+camera.x*(1-steer)+flight.x*steer);
    const cy=h*((mobile?.43:.46)+camera.y*(1-steer)+flight.y*steer);
    context.translate(cx,cy);
    context.rotate(lean);
    context.scale(zoom,zoom);
    haze(0,0,radius*1.14,radius*thin*1.14,[[0,'#dad0ff22'],[.23,'#9d8ae12b'],[.59,'#514b9d2d'],[.83,'#2f478829'],[1,'#25233b00']]);
    haze(0,0,radius*.48,radius*.26,[[0,'#ffdbacaa'],[.20,'#ffc9938b'],[.48,'#d7756b50'],[.75,'#8c5d9936'],[1,'#49334900']]);
    // A broader, much fainter cool envelope separates the disk from the star field.
    if(cinematic)haze(0,0,radius*1.40,radius*thin*1.40,[[0,'#07112300'],[.42,'#405da925'],[.73,'#54479325'],[1,'#243d7200']]);

    const drawCloud=(p,sprite,a,opacity,widthScale)=>{
      if(!sprite)return;
      const far=Math.sin(a);
      const x=Math.cos(a)*p.r*radius, y=(far*p.r*thin+(p.depth-.5)*.035)*radius;
      const sx=(p.size*radius)*widthScale, sy=sx*(.43+.40*p.depth);
      context.globalAlpha=opacity;
      context.drawImage(sprite,x-sx,y-sy,sx*2,sy*2);
    };
    const lanesInFrame=[];
    for(let i=0;i<lanes.length;i+=mobile?2:1){
      const knot=lanes[i], p=projectDustLane(knot,clock,thin);
      lanesInFrame.push({knot,...p});
    }
    const drawLanes=near=>{
      if(!shadow||!sprites[2])return;
      for(const p of lanesInFrame){
        // Crossfade across the disk edge instead of changing order abruptly.
        const side=smooth((p.depth*(near?1:-1)+.13)/.38);
        if(side<.008||p.knot.density<.008)continue;
        const length=radius*p.knot.width*1.45, width=length*(near?.24:.31), alpha=side*p.knot.density;
        context.save();
        context.translate(p.x*radius,p.y*radius);
        context.rotate(p.angle);
        context.globalCompositeOperation='screen';
        context.globalAlpha=alpha*(near?.32:.44);
        context.drawImage(sprites[2],-length,-width*1.65,2*length,2*width);
        context.globalCompositeOperation='source-over';
        context.globalAlpha=alpha*(near?.77:.38);
        context.drawImage(shadow,-length,-width*.54,2*length,2*width);
        context.restore();
      }
    };
    if(disk&&spinCtx&&warpCtx){
      const stamp=Math.floor(clock*24);
      if(spinFrame!==stamp){
        spinCtx.clearRect(0,0,diskDetail,diskDetail);
        spinCtx.save();spinCtx.translate(diskDetail*.5,diskDetail*.5);
        spinCtx.rotate(clock*.027-.62);
        spinCtx.drawImage(disk,-diskDetail*.5,-diskDetail*.5);
        spinCtx.restore();spinFrame=stamp;
      }
      const bands=mobile?28:44, d=2.36*radius;
      // Assemble adjacent rows at integer pixel boundaries before rotating.
      // Painting translucent strips individually onto the rotated main canvas
      // leaves visible bright seams where the antialiased edges overlap.
      warpCtx.clearRect(0,0,warp.width,warp.height);
      for(let i=0;i<bands;i++){
        const lo=Math.floor(i*diskDetail/bands),hi=Math.floor((i+1)*diskDetail/bands);
        const slice=diskSlice(2*lo/diskDetail-1,2*hi/diskDetail-1,pitch,bend);
        const top=Math.round(warp.height*.5+slice.top*diskDetail*.5);
        const bottom=Math.round(warp.height*.5+slice.bottom*diskDetail*.5);
        const width=Math.round(diskDetail*slice.scale);
        if(bottom>top)warpCtx.drawImage(spin,0,lo,diskDetail,hi-lo,Math.round((warp.width-width)*.5),top,width,bottom-top);
      }
      context.globalAlpha=cinematic?.97:.86;
      const pw=d*warp.width/diskDetail,ph=d*warp.height/diskDetail;
      context.drawImage(warp,-pw*.5,-ph*.5,pw,ph);
      context.globalAlpha=1;
    }else drawLanes(false);
    context.globalCompositeOperation='screen';
    // Screen-blended cloud stamps cost far more than point stars.
    // Alternate knots on all screens and compensate density on desktop.
    for(let i=0;i<clouds.length;i+=disk?(cinematic?7:12):2){
      const p=clouds[i], a=armAngle(p.r,p.phase,clock);
      drawCloud(p,sprites[p.color],a,Math.min(.72,p.alpha*(1-p.r*.38)*(cinematic?1.14:1.02)*(mobile?1:1.24)*(disk?.29:1)),1.19);
    }
    context.globalCompositeOperation='source-over';
    // Dust passes in front of the clouds on the near side only, with soft edges.
    for(let i=0;!disk&&i<dust.length;i+=2) {
      const p=dust[i], a=armAngle(p.r,p.phase+.24,clock), far=Math.sin(a);
      if(p.r>.96||far<-.04)continue;
      drawCloud(p,shadow,a,Math.min(.75,p.alpha*(.49+.59*far)*(mobile?1:1.18)),1.14);
    }

    const step=disk?(mobile?4:3):(mobile?2:1);
    for(let k=0;k<groups.length;k++){
      context.fillStyle=colors[k];
      const group=groups[k];
      for(let i=0;i<group.length;i+=step){
        const p=group[i], a=galaxyAngle(p.r,p.phase,clock), far=Math.sin(a);
        const x=Math.cos(a)*p.r*radius,y=(far*p.r*thin+p.z)*radius;
        context.globalAlpha=p.alpha*(.78+.22*far)*(1-p.r*.43)*(disk?.56:1);
        const size=p.size*(radius>400?1.24:.90)/(camera.zoom**.65);
        context.fillRect(x,y,size,size);
      }
    }
    context.globalAlpha=1;
    if(!disk)drawLanes(true);

    const core=Math.max(8.6,Math.min(19,radius*.022))*(.72+intro*.28+camera.approach*1.34);
    haze(0,0,core*5.2,core*3.1,[[0,'#ffdbac4f'],[.25,'#e8a4762d'],[.58,'#b85e7017'],[1,'#5f487e00']]);
    if(lens){
      context.globalAlpha=cinematic?1:.94;
      lens(context,0,0,core,clock);
      context.globalAlpha=1;
    } else {
      context.fillStyle='#02040e';context.beginPath();context.arc(0,0,core*.79,0,TAU);context.fill();
    }
    context.restore();
    if(cinematic&&!disk&&camera.approach>.04){
      // Sample a short earlier shutter position for camera-driven glints.
      // True perspective (near points move faster), not randomized screen streaks.
      const priorTime=Math.max(0,movieTime-.20);
      const priorCamera=galaxyCamera(priorTime,true);
      context.save();
      context.lineCap='round';
      for(let i=0;i<parallax.length;i+=mobile?2:1){
        const star=parallax[i], p=projectGalaxyParallax(star,camera,movieTime);
        if(!p||p.alpha<.02)continue;
        const x=w*(.52+p.x*.48), y=h*(.47+p.y*.51);
        context.fillStyle=star.tone;
        context.globalAlpha=p.alpha*.76;
        context.fillRect(x-p.size*.5,y-p.size*.5,p.size,p.size);
        const before=projectGalaxyParallax(star,priorCamera,priorTime);
        if(!before||p.depth>.86||p.alpha<.20)continue;
        const dx=w*(before.x-p.x)*.48, dy=h*(before.y-p.y)*.51;
        const length=Math.hypot(dx,dy);
        if(length<1.3)continue;
        const cap=Math.min(1,(mobile?8:17)/length);
        context.strokeStyle=star.tone;
        context.lineWidth=Math.min(.9,p.size*.50);
        context.globalAlpha=p.alpha*.37;
        context.beginPath();
        context.moveTo(x,y);context.lineTo(x+dx*cap,y+dy*cap);context.stroke();
      }
      context.restore();
    }
    if(cinematic&&disk&&steer>.04){
      const fade=steer*(.30+.70*easeFlight(flight.approach*1.8));
      const near=flightPose(Math.max(0,movieTime-.14));
      context.save();
      context.lineCap='round';
      for(let i=0;i<flightStars.length;i+=(mobile?2:1)){
        const star=flightStars[i], p=projectFlightStar(star,flight);
        if(!p||p.alpha<.025)continue;
        const x=w*(.52+p.x*.54),y=h*(.46+p.y*.56);
        const clearing=easeFlight((Math.hypot(x-cx,y-cy)/Math.min(w,h)-.048)/.13);
        if(clearing<.01)continue;
        const color=['#f5eeff','#a9c7ff','#ffd8a8'][star.tint];
        const highlight=Math.min(2.8,star.size*(.45+.85/p.depth));
        const alpha=p.alpha*fade*clearing;
        context.fillStyle=color;context.globalAlpha=alpha*.79;
        context.fillRect(x-highlight*.5,y-highlight*.5,highlight,highlight);
        if(p.depth<.85&&alpha>.11){
          const prev=projectFlightStar(star,near);
          if(!prev)continue;
          const dx=(prev.x-p.x)*w*.54,dy=(prev.y-p.y)*h*.56;
          const length=Math.hypot(dx,dy), clip=Math.min(1,15/length);
          if(length<1.7)continue;
          context.globalAlpha=alpha*.38;context.strokeStyle=color;context.lineWidth=.78;
          context.beginPath();context.moveTo(x+dx*clip,y+dy*clip);context.lineTo(x,y);context.stroke();
        }
      }
      context.restore();
    }
    if(cinematic&&camera.approach>.13){
      // Near-side dust occludes the far structure; cooler ionized rims pass at a different depth.
      const step=mobile?2:1;
      for(let i=0;i<nearby.length;i+=step){
        const knot=nearby[i], f=projectGalaxyFlythrough(knot,movieTime,camera.approach);
        if(f.opacity<=.003)continue;
        const s=f.scale*Math.min(w,h), x=w*(.5+f.x*.48), y=h*(.48+f.y*.48);
        context.save();
        context.translate(x,y);
        context.rotate(-.39+.23*Math.sin(knot.phase+movieTime*.11));
        context.globalAlpha=f.opacity*.36;
        context.drawImage(shadow,-s*1.90,-s*.44,s*3.8,s*.88);
        context.globalCompositeOperation='screen';
        context.globalAlpha=f.opacity*.32;
        context.drawImage(sprites[knot.tone],-s*1.54,-s*.44,s*3.1,s*.51);
        context.restore();
      }
    }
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
    if(cinematic){
      planet??=createPlanetFlyby(doc,{size:mobile?176:284})||false;
      if(planet)planet(context,w,h,movieTime);
    }
    onFrame?.(clock);
  }
  const visible=()=>onscreen&&!dead&&!doc.hidden;
  const active=()=>enabled&&visible()&&!media?.matches&&rate>0;
  function stop(){
    if(af)win.cancelAnimationFrame(af);
    af=0;previous=null;nextPaint=null;
  }
  function frame(at){
    af=0;
    if(!visible()){stop();return;}
    if(!active()){
      previous=null;nextPaint=null;
      if(needsMeasure)paint(true);
      return;
    }
    if(previous!==null)clock+=Math.max(0,Math.min(80,at-previous))*rate/1000;
    previous=at;
    // Retain an absolute deadline across refreshes, including modest jitter.
    const interval=renderInterval(Math.min(cap,renderBudget?.maxFps??250));
    nextPaint??=at;
    if(at+0.15>=nextPaint){
      const start=perf?.now();
      paint();
      if(perf&&Number.isFinite(start)){
        const elapsed=Math.max(.1,perf.now()-start);
        averageMs=samples===0?elapsed:averageMs*.94+elapsed*.06;
        if(++samples>=32){
          // Leave room for input/compositing; actual repaint is still paced by
          // the display's RAF. Reduce backing pixels only under sustained load.
          const next=averageMs>17?30:averageMs>10?48:averageMs>6?60:averageMs>3.7?90:averageMs>2.1?144:250;
          if(next<=48&&quality>.58){quality=Math.max(.58,quality*.86);needsMeasure=true;}
          cap=next;samples=0;
        }
      }
      nextPaint+=interval*Math.max(1,1+Math.floor((at-nextPaint)/interval));
    }
    if(active()&&!af)af=win.requestAnimationFrame(frame);
  }
  function sync(){
    if(!visible()||(!active()&&!needsMeasure)){stop();return;}
    if(!af)af=win.requestAnimationFrame(frame);
  }
  function preference(){if(visible())paint();sync();}
  // ResizeObserver and viewport events may both fire in one browser frame.
  // Active scenes keep their render cadence; static scenes paint only a changed size.
  function measure(){needsMeasure=true;sync();}
  const observer=win.ResizeObserver?new win.ResizeObserver(measure):null;
  const intersection=win.IntersectionObserver?new win.IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;sync();}):null;
  observer?.observe(canvas);intersection?.observe(canvas);
  win.addEventListener('resize',measure);doc.addEventListener('visibilitychange',sync);
  media?.addEventListener?.('change',preference);
  paint();sync();
  return {pause(){enabled=false;sync();},resume(){enabled=true;sync();},render(){if(!dead)paint();},
    setCinematic(mode){if(dead||cinematic===Boolean(mode))return;cinematic=Boolean(mode);cinemaSince=clock;paint();sync();},
    destroy(){dead=true;stop();observer?.disconnect();intersection?.disconnect();
      win.removeEventListener('resize',measure);doc.removeEventListener('visibilitychange',sync);media?.removeEventListener?.('change',preference);}};
}

