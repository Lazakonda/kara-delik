import {mountFlightFilm,mountEntranceDepth,FLIGHT_CREDIT} from './galaxy-motion.js?v=99143';
// The two sources are photographs, not a sky simulation or a copy of a video.
// Camera motion only changes the transform of an already decoded image layer.
export const photoShot=entry=>entry?{
  name:'M100',credit:'NASA, ESA',preview:'m100-preview.webp',detail:'https://cdn.esahubble.org/archives/images/large/potw1850a.jpg',
  idle:['translate3d(-50%,-50%,0) rotate(-1.1deg) scale(.89)','translate3d(-49%,-51%,0) rotate(.6deg) scale(1.12)'],
  approach:['translate3d(-50%,-50%,0) scale(.95)','translate3d(-49%,-50%,0) scale(1.10)'],
}:{
  name:'Milky Way / Samanyolu',credit:'ESO/S. Brunier',preview:'milky-way-preview.webp',detail:'https://cdn.eso.org/images/publicationjpg/eso0932a.jpg',
  idle:['translate3d(-50%,-50%,0) scale(1.06)','translate3d(-49%,-50%,0) scale(1.10)'],
  approach:['translate3d(-50%,-50%,0) scale(1.03)','translate3d(-45%,-48%,0) scale(1.48)'],
};
export function mountPhotoGalaxy(canvas,{onFallback,onFrame,withFlight=true}={}){
  const doc=canvas.ownerDocument,win=doc.defaultView;
  if(!canvas.isConnected||!canvas.insertAdjacentElement||!doc.head||!win?.HTMLImageElement)return null;
  const entry=canvas.id==='access-galaxy';
  const shot=photoShot(entry),query=win.matchMedia?.('(prefers-reduced-motion: reduce)');
  const shell=doc.createElement('div'),plate=doc.createElement('div'),image=doc.createElement('img'),credit=doc.createElement('span');
  shell.className='photo-sky photo-sky--'+(entry?'m100':'galactic');
  shell.dataset.galaxyRenderer='photo';shell.hidden=true;
  shell.setAttribute('aria-hidden','true');
  plate.className='photo-sky-plate';
  image.alt='';image.decoding='async';image.draggable=false;
  const stylesheetId='adam-photographic-sky-style';
  if(!doc.getElementById(stylesheetId)){
    const link=doc.createElement('link');link.id=stylesheetId;link.rel='stylesheet';
    link.href=new URL('./galaxy-photo.css?v=99150',import.meta.url).href;doc.head.append(link);
  }
  credit.className='photo-sky-credit';credit.textContent=shot.name+'  ·  '+shot.credit;
  plate.append(image);shell.append(plate,credit);canvas.insertAdjacentElement('afterend',shell);
  let dead=false,ready=false,motion=null,cinematic=false,paused=false,inView=true,loading=0,highStarted=false,stage=null,filmShowing=false;
  let transitionFrom=null;
  const connection=win.navigator?.connection;
  const depth=withFlight?mountEntranceDepth(shell,entry?plate:null):null;
  const film=!entry&&withFlight?mountFlightFilm(shell,{onPlaying(show,chapter){
    filmShowing=show;
    const tr=doc.documentElement.lang==='tr';
    const stage=chapter?.phase==='deep'?(tr?'Galaksiler arası':'Intergalactic')+' · ':'';
    credit.textContent=show?stage+(chapter?.credit||FLIGHT_CREDIT):shot.name+'  ·  '+shot.credit;
    sync();
  }}):null;
  function stop(){motion?.cancel();motion=null;}
  function sync(){
    if(dead||!ready)return;
    // Start on the small image; only prepare detail for a large output when
    // visible. Keep showing the small image if detail is slow or unavailable.
    if(!highStarted&&inView&&!doc.hidden&&(entry||(cinematic&&!withFlight))&&
      !connection?.saveData&&!/^(slow-2g|2g)$/.test(connection?.effectiveType||'')&&
      win.innerWidth*(win.devicePixelRatio||1)>=2400){
      highStarted=true;stage=doc.createElement('img');
      stage.alt='';stage.draggable=false;stage.crossOrigin='anonymous';stage.referrerPolicy='no-referrer';stage.decoding='async';
      stage.src=shot.detail;
      stage.decode().then(()=>{if(!dead&&stage?.naturalWidth){plate.replaceChildren(stage);shell.dataset.detail='yes';}}).catch(()=>{});
    }
    const run=!paused&&inView&&!doc.hidden&&!query?.matches;
    depth?.setActive(run&&(entry||cinematic&&!filmShowing));
    const demand=run&&cinematic&&!connection?.saveData&&!/^(slow-2g|2g)$/.test(connection?.effectiveType||'');
    film?.setActive(demand);
    if(filmShowing){transitionFrom=null;stop();return;}
    if(!run){if(query?.matches){transitionFrom=null;stop();}else motion?.pause();return;}
    if(motion){if(motion.playState==='paused')motion.play();return;}
    if(!plate.animate)return;
    const transform=cinematic?shot.approach:shot.idle;
    if(transitionFrom){
      const previous=transitionFrom;transitionFrom=null;
      const tween=motion=plate.animate([{transform:previous},{transform:transform[0]}],
        {duration:700,easing:'cubic-bezier(.24,.75,.27,1)',fill:'both'});
      tween.onfinish=()=>{if(motion===tween){stop();sync();}};
      return;
    }
    motion=plate.animate(transform.map(x=>({transform:x})),{
      easing:'cubic-bezier(.39,.05,.29,.97)',duration:cinematic?18000:entry&&withFlight?15000:22000,
      iterations:Infinity,direction:'alternate',fill:'both',
    });
  }
  function loaded(){
    if(dead||ready||image.naturalWidth<1)return;
    if(loading)win.clearTimeout(loading);
    ready=true;shell.hidden=false;canvas.dataset.photoReady='yes';onFrame?.(0);sync();
  }
  function failed(){if(dead)return;destroy();onFallback?.();}
  function observerCallback([e]){inView=e.isIntersecting;sync();}
  const observer=win.IntersectionObserver?new win.IntersectionObserver(observerCallback):null;
  function destroy(){
    if(dead)return;
    dead=true;stop();depth?.destroy();film?.destroy();stage=null;if(loading)win.clearTimeout(loading);observer?.disconnect();
    image.removeEventListener('load',loaded);image.removeEventListener('error',failed);
    query?.removeEventListener?.('change',sync);connection?.removeEventListener?.('change',sync);doc.removeEventListener('visibilitychange',sync);
    delete canvas.dataset.photoReady;shell.remove();
  }
  image.addEventListener('load',loaded);image.addEventListener('error',failed);
  observer?.observe(canvas);query?.addEventListener?.('change',sync);connection?.addEventListener?.('change',sync);doc.addEventListener('visibilitychange',sync);
  loading=win.setTimeout(failed,12000);
  image.src=new URL('../media/'+shot.preview+'?v=99121',import.meta.url).href;
  if(image.complete&&image.naturalWidth)loaded();
  return {pause(){paused=true;sync();},resume(){paused=false;sync();},render(){if(image.complete&&image.naturalWidth)loaded();},
    setCinematic(mode){if(cinemaEqual(mode))return;
      if(ready&&!query?.matches&&!paused&&!filmShowing&&win.getComputedStyle)transitionFrom=win.getComputedStyle(plate).transform;
      cinematic=Boolean(mode);shell.classList.toggle('photo-sky--cinematic',cinematic);stop();sync();},destroy};
  function cinemaEqual(value){return dead||cinematic===Boolean(value);}
}
