const SOURCE={
  full:'https://cdn.eso.org/videos/hd_and_apple/eso50milkywayflythrough.m4v',
  compact:'https://cdn.eso.org/videos/medium_podcast/eso50milkywayflythrough.m4v',
};
export const FLIGHT_CREDIT='3D · ESO/M. Kornmesser/L. Calçada';
const START=28.5, END=49;
export function mountFlightFilm(shell,{onPlaying}={}){
  const doc=shell.ownerDocument,win=doc.defaultView;
  const film=doc.createElement('video');
  film.className='photo-sky-film';film.autoplay=false;film.muted=true;film.defaultMuted=true;
  film.playsInline=true;film.preload='none';film.disablePictureInPicture=true;
  film.setAttribute('aria-hidden','true');film.crossOrigin='anonymous';
  shell.append(film);
  let active=false,visible=false,started=false,dead=false,request=0,wanted=false;
  function show(next){if(visible===next)return;visible=next;shell.classList.toggle('photo-sky--film',next);onPlaying?.(next);}
  function stop(){
    active=false;started=false;request++;film.pause();show(false);
    film.preload='none';
    if(film.hasAttribute('src')){film.removeAttribute('src');film.load();}
  }
  function loop(){
    if(!active||film.seeking)return;
    if(film.currentTime>=Math.min(END,film.duration-.15))film.currentTime=START;
  }
  function begin(){
    if(!active||started||film.seeking)return;
    started=true;const epoch=request;
    film.play()?.catch(()=>{if(active&&request===epoch)stop();});
  }
  function metadata(){
    if(!active)return;
    if(!(film.duration>START+2)){stop();return;}
    if(Math.abs(film.currentTime-START)>.2)film.currentTime=START;else begin();
  }
  function playing(){if(active&&started&&film.currentTime>=START-.12)show(true);}
  function failed(){if(active)stop();}
  film.addEventListener('loadedmetadata',metadata);film.addEventListener('seeked',begin);
  film.addEventListener('playing',playing);film.addEventListener('timeupdate',loop);film.addEventListener('error',failed);
  return {setActive(enable){
      if(dead||enable===wanted)return;
      wanted=enable;
      if(!enable){stop();return;}
      active=true;request++;
      film.preload='auto';
      const connection=win.navigator?.connection;
      film.src=win.innerWidth>=900&&!connection?.saveData?SOURCE.full:SOURCE.compact;
      film.load();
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
export function projectEntranceStar(star,time){
  // World points wrap only behind the camera's soft visibility boundary.
  // Translate the camera in X/Y/Z: near stars grow and move more than far ones.
  const z=.22+((star.z-.22-(time*.42)%6+6)%6);
  const x=(star.x-.085*Math.sin(time*.41))/z;
  const y=(star.y-.046*Math.sin(time*.51))/z;
  const cone=Math.max(Math.abs(x),Math.abs(y));
  const ramp=t=>Math.min(1,Math.max(0,t));
  const a=ramp((z-.24)/.47)*ramp((5.98-z)/1.15)*ramp((1.06-cone)/.24)*star.glow;
  return {x,y,z,a,size:Math.min(2.4,.43+.77/z)};
}
export function mountEntranceDepth(shell){
  const doc=shell.ownerDocument,win=doc.defaultView,layer=doc.createElement('canvas');
  const ctx=layer.getContext('2d');if(!ctx)return null;
  layer.className='photo-sky-depth';layer.setAttribute('aria-hidden','true');shell.append(layer);
  const points=entranceStars();
  let id=0,prior=null,painted=-Infinity,time=0,run=false,w=0,h=0,dirty=true;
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
      const star=points[i], p=projectEntranceStar(star,time);
      const x=x0+p.x*w*.56,y=y0+p.y*h*.66;
      if(p.a<.035||x<0||x>w||y<0||y>h)continue;
      const mask=mobile?Math.max(0,Math.min(1,(h*.60-y)/(h*.13))):Math.max(0,Math.min(1,(x-w*.23)/(w*.20)));
      if(!mask)continue;
      ctx.fillStyle=star.tint;ctx.globalAlpha=p.a*mask*.81;
      ctx.beginPath();ctx.arc(x,y,p.size,0,Math.PI*2);ctx.fill();
      if(p.z<.80&&p.a>.19){
        const tail=projectEntranceStar(star,Math.max(0,time-.105));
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
    if(prior!==null)time+=Math.max(0,Math.min(55,at-prior))/1000;
    prior=at;
    if(at-painted>=1000/48-1){project();painted=at;}
    if(run)id=win.requestAnimationFrame(tick);
  }
  const resize=win.ResizeObserver?new win.ResizeObserver(()=>{dirty=true;if(!run)project();}):null;
  resize?.observe(shell);
  function setActive(next){
    if(run===Boolean(next))return;
    run=Boolean(next);prior=null;painted=-Infinity;
    if(run&&!id)id=win.requestAnimationFrame(tick);
    else if(!run&&id){win.cancelAnimationFrame(id);id=0;}
  }
  return {setActive,destroy(){setActive(false);resize?.disconnect();layer.remove();}};
}
