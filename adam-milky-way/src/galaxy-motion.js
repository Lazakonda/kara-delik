const SOURCE={
  full:'https://cdn.eso.org/videos/hd_and_apple/eso50milkywayflythrough.m4v',
  compact:'https://cdn.eso.org/videos/medium_podcast/eso50milkywayflythrough.m4v',
};
const cosmos='https://svs.gsfc.nasa.gov/vis/a010000/a014900/a014950/14950_Galaxies_FlyThrough_';
export const FLIGHT_CREDIT='3D · ESO/M. Kornmesser/L. Calçada';
export const DEEP_CREDIT="NASA’s Goddard Space Flight Center / Conceptual Image Lab";
const START=28.5, END=49;
export function flightMedia({width,pixelRatio=1,saveData=false,effectiveType=''}){
  const fast=!saveData&&!/^(slow-2g|2g|3g)$/.test(effectiveType);
  const milky={phase:'milky',start:START,end:END,credit:FLIGHT_CREDIT,
    url:width>=900&&fast?SOURCE.full:SOURCE.compact,fallback:width>=900&&fast?SOURCE.compact:null,cors:true};
  const pixels=width*pixelRatio;
  const deep=fast&&width>=1150&&pixels>=1800?
    {phase:'deep',start:1.5,end:37.5,credit:DEEP_CREDIT,
      url:cosmos+(pixels>=3000?'4k':'1080')+'.mp4',fallback:pixels>=3000?cosmos+'1080.mp4':null,cors:false}:null;
  return {milky,deep};
}
export function mountFlightFilm(shell,{onPlaying}={}){
  const doc=shell.ownerDocument,win=doc.defaultView;
  const film=doc.createElement('video');
  film.className='photo-sky-film';film.autoplay=false;film.muted=true;film.defaultMuted=true;
  film.playsInline=true;film.preload='none';film.disablePictureInPicture=true;
  film.setAttribute('aria-hidden','true');
  shell.append(film);
  let active=false,visible=false,started=false,dead=false,request=0,wanted=false,media=null,chapter=null,deepFailed=false,timer=0;
  function clearDeadline(){if(timer)win.clearTimeout?.(timer);timer=0;}
  function show(next){
    if(visible===next)return;
    visible=next;shell.classList.toggle('photo-sky--film',next);
    onPlaying?.(next,chapter);
  }
  function stop(){
    active=false;started=false;request++;clearDeadline();film.pause();show(false);
    film.preload='none';
    if(film.hasAttribute('src')){film.removeAttribute('src');film.load();}
  }
  function open(next){
    request++;active=true;started=false;clearDeadline();film.pause();show(false);chapter=next;
    film.preload='auto';
    // NASA's public video does not provide cross-origin pixel access for this
    // site. We only play it normally, never reading pixels or processing it.
    if(next.cors)film.crossOrigin='anonymous';else film.removeAttribute('crossorigin');
    film.src=next.url;film.load();
    const epoch=request;
    timer=win.setTimeout?.(()=>{if(active&&!visible&&epoch===request)failed();},8500)||0;
  }
  function nextShot(){
    if(chapter.phase==='milky'&&media.deep&&!deepFailed){open(media.deep);return;}
    if(chapter.phase==='deep'){open(media.milky);return;}
    film.currentTime=chapter.start;
  }
  function loop(){
    if(!active||!started||film.seeking||!chapter)return;
    if(film.currentTime>=Math.min(chapter.end,film.duration-.15))nextShot();
  }
  function begin(){
    if(!active||started||film.seeking)return;
    started=true;const epoch=request;
    film.play()?.catch(()=>{if(active&&request===epoch)failed();});
  }
  function metadata(){
    if(!active||!chapter)return;
    if(!(film.duration>chapter.start+2)){failed();return;}
    if(Math.abs(film.currentTime-chapter.start)>.2)film.currentTime=chapter.start;else begin();
  }
  function playing(){if(active&&started&&chapter&&film.currentTime>=chapter.start-.12){clearDeadline();show(true);}}
  function failed(){
    if(!active)return;
    if(chapter?.fallback){
      const fallback={...chapter,url:chapter.fallback,fallback:null};
      if(chapter.phase==='milky')media.milky=fallback;
      open(fallback);return;
    }
    if(chapter?.phase==='deep'&&!deepFailed){deepFailed=true;open(media.milky);return;}
    stop();
  }
  film.addEventListener('loadedmetadata',metadata);film.addEventListener('seeked',begin);
  film.addEventListener('playing',playing);film.addEventListener('timeupdate',loop);film.addEventListener('error',failed);
  return {setActive(enable){
      if(dead||enable===wanted)return;
      wanted=enable;
      if(!enable){stop();return;}
      media=flightMedia({width:win.innerWidth,pixelRatio:win.devicePixelRatio,
        saveData:win.navigator?.connection?.saveData,effectiveType:win.navigator?.connection?.effectiveType});
      deepFailed=false;open(media.milky);
    },destroy(){if(dead)return;dead=true;stop();film.remove();}};
}

function random(seed){
  let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
}
export function entranceStars(seed=36841,count=192){
  const r=random(seed);
  return Array.from({length:count},(_,i)=>({
    x:(r()-.5)*2.15,y:(r()-.5)*1.44,z:.65+r()*5.7,
    glow:.32+r()*.68,tint:i%11===0?'#edc8a7':i%3===0?'#a9c6eb':'#edf3ff',
  }));
}
export function projectEntranceStar(star,time,offsetX=0,offsetY=0){
  // World points wrap only behind the camera's soft visibility boundary.
  // Translate the camera in X/Y/Z: near stars grow and move more than far ones.
  const z=.22+((star.z-.22-(time*.42)%6+6)%6);
  const x=(star.x-.085*Math.sin(time*.41)-offsetX*.12)/z;
  const y=(star.y-.046*Math.sin(time*.51)-offsetY*.082)/z;
  const cone=Math.max(Math.abs(x),Math.abs(y));
  const ramp=t=>Math.min(1,Math.max(0,t));
  const a=ramp((z-.24)/.47)*ramp((5.98-z)/1.15)*ramp((1.06-cone)/.24)*star.glow;
  return {x,y,z,a,size:Math.min(2.4,.43+.77/z)};
}
export function mountEntranceDepth(shell,plate){
  const doc=shell.ownerDocument,win=doc.defaultView,layer=doc.createElement('canvas');
  const ctx=layer.getContext('2d');if(!ctx)return null;
  layer.className='photo-sky-depth';layer.hidden=true;layer.setAttribute('aria-hidden','true');shell.append(layer);
  const points=entranceStars();
  let id=0,prior=null,painted=-Infinity,time=0,run=false,w=0,h=0,dirty=true;
  let ox=0,oy=0,targetX=0,targetY=0;
  const limit=t=>Math.max(-1,Math.min(1,t));
  function point(e){
    if(!run||!w||!h||e.pointerType==='touch')return;
    targetX=limit(e.clientX/w*2-1);targetY=limit(e.clientY/h*2-1);
  }
  function reset(){targetX=targetY=0;}
  win.addEventListener('pointermove',point,{passive:true});
  win.addEventListener('blur',reset);
  function project(){
    if(dirty||!win.ResizeObserver){
      const b=shell.getBoundingClientRect();w=Math.round(b.width);h=Math.round(b.height);
      if(w<2||h<2)return;
      const ppm=Math.min(win.devicePixelRatio||1,1.5,Math.sqrt(1800000/(w*h)));
      layer.width=Math.round(w*ppm);layer.height=Math.round(h*ppm);
      ctx.setTransform(ppm,0,0,ppm,0,0);dirty=false;
    }
    if(!w||!h)return;
    ctx.clearRect(0,0,w,h);
    const mobile=w<670, x0=w*(mobile?.58:.65),y0=h*(mobile?.33:.48);
    for(let i=0;i<points.length;i+=mobile?2:1){
      const star=points[i], p=projectEntranceStar(star,time,ox,oy);
      const x=x0+p.x*w*.56,y=y0+p.y*h*.66;
      if(p.a<.035||x<0||x>w||y<0||y>h)continue;
      const mask=mobile?Math.max(0,Math.min(1,(h*.60-y)/(h*.13))):Math.max(0,Math.min(1,(x-w*.23)/(w*.20)));
      if(!mask)continue;
      ctx.fillStyle=star.tint;ctx.globalAlpha=p.a*mask*.81;
      ctx.beginPath();ctx.arc(x,y,p.size,0,Math.PI*2);ctx.fill();
      if(p.z<.80&&p.a>.19){
        const tail=projectEntranceStar(star,Math.max(0,time-.105),ox,oy);
        if(tail.z<p.z+.25){
          ctx.globalAlpha=p.a*mask*.24;ctx.strokeStyle=star.tint;ctx.lineWidth=.65;
          ctx.beginPath();ctx.moveTo(x0+tail.x*w*.56,y0+tail.y*h*.66);ctx.lineTo(x,y);ctx.stroke();
        }
      }
    }
    ctx.globalAlpha=1;
  }
  function tick(at){
    id=0;if(!run)return;
    const dt=prior===null?0:Math.max(0,Math.min(55,at-prior));
    time+=dt/1000;prior=at;
    const damp=1-Math.exp(-dt/260);
    ox+=(targetX-ox)*damp;oy+=(targetY-oy)*damp;
    if(at-painted>=1000/(w&&w<670?30:60)-1){
      if(plate)plate.style.translate=Math.round(-ox*9)+'px '+Math.round(-oy*6)+'px';
      project();painted=at;
    }
    if(run)id=win.requestAnimationFrame(tick);
  }
  const resize=win.ResizeObserver?new win.ResizeObserver(()=>{dirty=true;if(!run)project();}):null;
  resize?.observe(shell);
  function setActive(next){
    layer.hidden=!next;
    if(run===Boolean(next))return;
    run=Boolean(next);prior=null;painted=-Infinity;
    if(run&&!id)id=win.requestAnimationFrame(tick);
    else if(!run){
      if(id){win.cancelAnimationFrame(id);id=0;}
      reset();ox=oy=0;if(plate)plate.style.removeProperty('translate');
    }
  }
  return {setActive,destroy(){setActive(false);resize?.disconnect();win.removeEventListener('pointermove',point);win.removeEventListener('blur',reset);layer.remove();}};
}
