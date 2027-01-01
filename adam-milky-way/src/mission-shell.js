import {isWorkspaceLinkActivation} from './workspace-nav.js?v=100002';
import {mountExperienceAtlas} from './experience-design.js?v=99580';
import {mountGalaxyScene} from './galaxy-scene.js?v=99186';
import {idleFlightBudget} from './galaxy-flight.js?v=99172';
import { mountIdlePreference } from './idle-preference.js?v=99244';
import {mountIdleScene,idleSceneDelay} from './idle-scene.js?v=95';
const make = (tag, className, id) => {
  const element = document.createElement(tag);
  element.className = className;
  if (id) element.id = id;
  return element;
};

// Reparent the sealed shell's existing controls. Their IDs, event listeners,
// deep links and stored preferences stay the same; no tools are duplicated.
export function installMissionShell({ header, terminal, atlas, nav, shortcuts, chartPanel, motionControl, onTheater, sceneBusy, idleDelay=idleSceneDelay }) {
  if (!header || !terminal || !atlas || !nav || !chartPanel) return { localize() {}, openAtlas() {} };
  const presentAtlas=mountExperienceAtlas(atlas);
  const security = header.querySelector('.header-actions');
  const brand = header.querySelector('.brand');
  const dock = make('div','mission-dock');
  const title = make('h2','mission-view-title');
  const workspace = make('details','mission-disclosure','mission-workspace');
  const wsSummary = make('summary','mission-summary');
  const wsContent = make('div','mission-workspace-content');
  const about = make('details','mission-disclosure mission-about','mission-about');
  const aboutSummary = make('summary','mission-summary');
  const aboutBody = make('div','mission-about-body');
  const note = make('p','mission-scene-note');
  const preview = make('button','mission-scene-preview'), feedback=make('p','mission-scene-feedback');
  preview.type='button';preview.setAttribute('aria-haspopup','dialog');
  feedback.setAttribute('role','status');
  let translations=(en)=>en;
  let idle;
  const idlePreference=mountIdlePreference(aboutBody,(...args)=>translations(...args),
    ()=>globalThis.localStorage,disabled=>{idle?.setEnabled(!disabled);presentSceneNote();});
  const skip = make('a','mission-skip');
  const theater=make('dialog','mission-theater');
  const theaterClose=make('button','mission-scene-close');
  theaterClose.type='button';
  theaterClose.autofocus=true;
  theater.append(theaterClose);
  document.body.append(theater);
  let returnFocus=null,returnScroll=null,returnAnchor=null,flight=null,flightCanvas=null;
  const forcedColors=window.matchMedia?.('(forced-colors: active)');
  const coarsePointer=window.matchMedia?.('(pointer: coarse)');
  const connection=window.navigator.connection;
  let activeBudgetKey=null,flightSyncFrame=0;
  function closeFlight(){
    flight?.destroy();flight=null;flightCanvas?.remove();flightCanvas=null;activeBudgetKey=null;
  }
  function openFlight(renderBudget,kind){
    activeBudgetKey=kind;
    flightCanvas=make('canvas','mission-theater-canvas');
    flightCanvas.setAttribute('aria-hidden','true');
    theater.prepend(flightCanvas);
    flight=mountGalaxyScene(flightCanvas,{preferPhoto:false,renderBudget});
    flight.setCinematic(true);
    if(document.documentElement.classList.contains('motion-paused'))flight.pause();
  }
  function syncFlightPreference(){
    if(!theater.open||forcedColors?.matches){closeFlight();return;}
    if(document.hidden)return;
    const budget=idleFlightBudget({width:window.innerWidth,coarse:coarsePointer?.matches,
      saveData:connection?.saveData,effectiveType:connection?.effectiveType});
    const kind=budget?JSON.stringify(budget):'default';
    if(flight&&activeBudgetKey===kind)return;
    // Stop the previous renderer before entering the new power/size tier.
    closeFlight();openFlight(budget,kind);
  }
  function queueFlightPreference(){
    if(!theater.open)return;
    if(document.hidden){
      if(flightSyncFrame)window.cancelAnimationFrame(flightSyncFrame);
      flightSyncFrame=0;syncFlightPreference();return;
    }
    if(!flightSyncFrame)flightSyncFrame=window.requestAnimationFrame(()=>{
      flightSyncFrame=0;syncFlightPreference();
    });
  }
  function watchFlightPreferences(enabled){
    const method=enabled?'addEventListener':'removeEventListener';
    for(const target of [forcedColors,coarsePointer,connection])target?.[method]?.('change',queueFlightPreference);
    window[method]('resize',queueFlightPreference);
    document[method]('visibilitychange',queueFlightPreference);
    if(!enabled&&flightSyncFrame){
      window.cancelAnimationFrame(flightSyncFrame);flightSyncFrame=0;
    }
  }
  const sceneBlocked=()=>Boolean(
    document.hidden || document.fullscreenElement || chartPanel.classList.contains('chart-focus') ||
    document.querySelector('dialog[open]') ||
    document.activeElement?.closest?.('input:not([type="button"]):not([type="checkbox"]):not([type="radio"]),textarea,select,[contenteditable]:not([contenteditable="false"])') ||
    sceneBusy?.());
  function rememberSceneOrigin(){
    returnFocus=document.activeElement;
    returnScroll={left:window.scrollX,top:window.scrollY,behavior:'instant'};
    returnAnchor=null;
    for(const anchor of [returnFocus,chartPanel]){
      if(!(anchor instanceof HTMLElement)||anchor===document.body||!anchor.getClientRects().length)continue;
      const rect=anchor.getBoundingClientRect();
      if(rect.top>=0&&rect.top<window.innerHeight&&rect.height>0){
        returnAnchor={node:anchor,top:rect.top,width:window.innerWidth,height:window.innerHeight};
        break;
      }
    }
  }
  function openScene(){
    if(sceneBlocked())return false;
    // Until the queued close runs, the launcher is still hidden by CSS.
    // Keep the original scroll and focus, not the temporary document body.
    const reopening=Boolean(returnScroll);
    if(!reopening)rememberSceneOrigin();
    try { theater.showModal(); } catch {
      if(!reopening)returnFocus=returnScroll=returnAnchor=null;
      return false;
    }
    if(!reopening){
      document.documentElement.classList.add('mission-theater-open');
      onTheater?.(true);
      watchFlightPreferences(true);
    }
    syncFlightPreference();
    return true;
  }
  idle=mountIdleScene(document,{delay:idleDelay,enabled:!idlePreference.blocked(),blocked:()=>true,open:openScene});
  preview.addEventListener('click',()=>{
    // Touch browsers do not necessarily focus a button before activating it.
    preview.focus({preventScroll:true});
    feedback.textContent=openScene()?'':translations('The chart is busy. Try again when it finishes.','Grafik şu anda meşgul. İş bitince tekrar dene.');
  });
  theater.addEventListener('click',()=>theater.close());
  theater.addEventListener('keydown',event=>{
    event.stopPropagation();
    if(event.key==='Tab'||event.key==='Escape'||event.ctrlKey||event.metaKey||event.altKey)return;
    if(event.key==='Shift'||event.key==='Control'||event.key==='Meta'||event.key==='Alt')return;
    event.preventDefault();
    theater.close();
  });
  theater.addEventListener('close',()=>{
    // A previous close event can arrive after the same dialog reopens.
    if(theater.open||!returnScroll)return;
    document.documentElement.classList.remove('mission-theater-open');
    watchFlightPreferences(false);
    closeFlight();
    onTheater?.(false);
    idle.close();
    // Use exact scroll without a resize; after a rotation pin the same visible
    // chart/launcher to its previous position within the new viewport.
    if(returnScroll){
      if(returnAnchor?.node.isConnected&&returnAnchor.node.getClientRects().length&&
          (returnAnchor.width!==window.innerWidth||returnAnchor.height!==window.innerHeight)){
        const rect=returnAnchor.node.getBoundingClientRect();
        const visibleHeight=Math.min(rect.height,44);
        const top=Math.max(0,Math.min(returnAnchor.top,window.innerHeight-visibleHeight-8));
        returnScroll.top=window.scrollY+rect.top-top;
      }
      window.scrollTo(returnScroll);
    }
    returnScroll=returnAnchor=null;
    if(returnFocus instanceof HTMLElement&&returnFocus.isConnected) returnFocus.focus({preventScroll:true});
    returnFocus=null;
  });
  skip.href='#terminal';
  skip.addEventListener('click',event=>{
    if(!isWorkspaceLinkActivation(event,skip))return;
    // Keep native fragment navigation; once it completes, move keyboard focus too.
    requestAnimationFrame(()=>{
      if(location.hash!=='#terminal'||document.querySelector('dialog[open]'))return;
      const chart=chartPanel.querySelector('#chart');
      const target=chart?.getClientRects().length?chart:terminal;
      if(!target.hasAttribute('tabindex'))target.tabIndex=-1;
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'nearest',behavior:'instant'});
    });
  });
  const parent=terminal.parentElement;
  header.before(skip);
  terminal.prepend(dock);
  dock.append(title, nav);
  if (security) header.querySelector('.top')?.append(security);
  const identity=make('a','mission-workbench-brand');
  identity.href='#terminal';identity.textContent='Samanyolu';
  identity.setAttribute('aria-label','Samanyolu · Grafik');
  header.querySelector('.top')?.prepend(identity);

  if (shortcuts) wsContent.append(shortcuts);
  workspace.append(wsSummary,wsContent);
  const top=header.querySelector('.top');
  if(top)top.insertBefore(workspace,security?.parentElement===top?security:null);
  else dock.after(workspace);
  workspace.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&workspace.open){e.stopPropagation();e.preventDefault();workspace.open=false;wsSummary.focus();}
  });
  about.append(aboutSummary,aboutBody);
  if (brand) aboutBody.append(brand);
  aboutBody.append(note,preview,feedback,atlas);
  if (motionControl && !atlas.contains(motionControl)) aboutBody.append(motionControl);
  // Legacy controls are still initialized by the terminal. Keep them in the
  // document but outside the visible and interactive workspace.
  about.hidden=true;
  about.inert=true;
  document.body.append(about);
  document.documentElement.classList.add('mission-shell');
  // Never swap out the chart. Old scene bookmarks return to the terminal;
  // the existing scene animation remains available only by an explicit click.
  const openAtlas = () => {
    if(['#atlas','#mission-about'].includes(location.hash)){
      window.history.replaceState(window.history.state,'','#terminal');
    }
  };
  openAtlas();
  window.addEventListener('hashchange',openAtlas);
  nav.querySelector('a[href="#atlas"]')?.addEventListener('click',event=>{
    if(!isWorkspaceLinkActivation(event,event.currentTarget))return;
    event.preventDefault();
    openScene();
  });
  if (parent) parent.classList.add('mission-main');
  function presentSceneNote(){
    note.textContent=idlePreference.blocked()?
      translations('Automatic opening is off. The preview still works. Sizes and distances are not to scale.',
        'Otomatik açılış kapalı. Sahneyi yine de açabilirsin. Boyutlar ve uzaklıklar ölçekli değildir.'):
      translations('The scene opens after 90 seconds of inactivity. Sizes and distances are not to scale.',
        'Siteyi 90 saniye kullanmazsan sahne otomatik açılır. Boyutlar ve uzaklıklar ölçekli değildir.');
  }
  const localize = phrase => {
    translations=phrase;idlePreference.render();presentAtlas(phrase);
    identity.setAttribute('aria-label',phrase('Milky Way · Chart','Samanyolu · Grafik'));
    title.textContent=phrase('Market chart','Piyasa grafiği');
    wsSummary.textContent=phrase('Workspace','Çalışma alanı');
    aboutSummary.textContent=phrase('Milky Way · About and scene controls','Samanyolu · Hakkında ve sahne ayarları');
    presentSceneNote();
    preview.textContent=phrase('Open Milky Way scene','Samanyolu sahnesini aç');
    theaterClose.textContent=phrase('Close scene','Sahneyi kapat');
    theater.setAttribute('aria-label',phrase('Idle scene · The Milky Way','Bekleme sahnesi · Samanyolu'));
    skip.textContent=phrase('Skip to chart','Grafiğe geç');
  };
  return { localize,openAtlas,workspace };
}
