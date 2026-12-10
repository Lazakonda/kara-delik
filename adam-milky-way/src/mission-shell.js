import { mountIdlePreference } from './idle-preference.js?v=95';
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
  const security = header.querySelector('.header-actions');
  const brand = header.querySelector('.brand');
  const dock = make('div','mission-dock');
  const title = make('strong','mission-view-title');
  const workspace = make('details','mission-disclosure','mission-workspace');
  const wsSummary = make('summary','mission-summary');
  const about = make('details','mission-disclosure mission-about','mission-about');
  const aboutSummary = make('summary','mission-summary');
  const aboutBody = make('div','mission-about-body');
  const note = make('p','mission-scene-note');
  let translations=(en)=>en;
  let idle;
  const idlePreference=mountIdlePreference(aboutBody,(...args)=>translations(...args),
    ()=>globalThis.localStorage,disabled=>idle?.setEnabled(!disabled));
  const skip = make('a','mission-skip');
  const theater=make('dialog','mission-theater');
  const theaterClose=make('button','mission-scene-close');
  theaterClose.type='button';
  theater.append(theaterClose);
  document.body.append(theater);
  let returnFocus=null;
  idle=mountIdleScene(document,{delay:idleDelay,enabled:!idlePreference.blocked(),blocked:()=>Boolean(
    document.fullscreenElement || chartPanel.classList.contains('chart-focus') ||
    document.querySelector('dialog[open]') || sceneBusy?.()),
    open:()=>{
      returnFocus=document.activeElement;
      try { theater.showModal(); } catch { return false; }
      document.documentElement.classList.add('mission-theater-open');
      onTheater?.(true);
      return true;
    },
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
    document.documentElement.classList.remove('mission-theater-open');
    onTheater?.(false);
    idle.close();
    const rect=chartPanel.getBoundingClientRect();
    if(rect.bottom<72||rect.top>window.innerHeight-80)
      chartPanel.scrollIntoView({block:'start',behavior:'instant'});
    if(returnFocus instanceof HTMLElement&&returnFocus.isConnected) returnFocus.focus({preventScroll:true});
    returnFocus=null;
  });
  skip.href='#terminal';
  const parent=terminal.parentElement;
  header.before(skip);
  terminal.prepend(dock);
  dock.append(title, nav);
  if (security) header.querySelector('.top')?.append(security);
  if (shortcuts) {
    workspace.append(wsSummary,shortcuts);
    dock.after(workspace);
  }
  about.append(aboutSummary,aboutBody);
  if (brand) aboutBody.append(brand);
  aboutBody.append(note,atlas);
  if (motionControl && !atlas.contains(motionControl)) aboutBody.append(motionControl);
  terminal.after(about);
  document.documentElement.classList.add('mission-shell');
  const openAtlas = () => {
    if (location.hash === '#atlas' || location.hash === '#mission-about') about.open = true;
  };
  openAtlas();
  window.addEventListener('hashchange',openAtlas);
  nav.querySelector('a[href="#atlas"]')?.addEventListener('click',()=>{
    // Setting the disclosure open synchronously lets the browser scroll to the original anchor.
    about.open = true;
  });
  if (parent) parent.classList.add('mission-main');
  const localize = phrase => {
    translations=phrase;idlePreference.render();
    title.textContent=phrase('Market chart','Piyasa grafiği');
    wsSummary.textContent=phrase('Chart workspace','Grafik çalışma alanı');
    aboutSummary.textContent=phrase('Milky Way · About and scene controls','Samanyolu · Hakkında ve sahne ayarları');
    note.textContent=phrase(
      'The scene opens after 90 seconds of inactivity. The motion is accelerated; sizes and distances are not to scale.',
      'Siteyi 90 saniye kullanmazsan sahne otomatik açılır. Hareket hızlandırılmıştır; boyutlar ve uzaklıklar ölçekli değildir.');
    theaterClose.textContent=phrase('Click anywhere to return to the chart','Grafiğe dönmek için herhangi bir yere tıkla');
    theater.setAttribute('aria-label',phrase('Idle scene · The Milky Way','Bekleme sahnesi · Samanyolu'));
    skip.textContent=phrase('Skip to chart','Grafiğe geç');
  };
  return { localize,openAtlas };
}
