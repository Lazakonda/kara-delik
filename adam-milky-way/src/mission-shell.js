const make = (tag, className, id) => {
  const element = document.createElement(tag);
  element.className = className;
  if (id) element.id = id;
  return element;
};

// Reparent the sealed shell's existing controls. Their IDs, event listeners,
// deep links and stored preferences stay the same; no tools are duplicated.
export function installMissionShell({ header, terminal, atlas, nav, shortcuts, chartPanel, motionControl }) {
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
  const skip = make('a','mission-skip');
  const theaterOpen=make('button','mission-scene-open');
  const theater=make('dialog','mission-theater');
  const theaterClose=make('button','mission-scene-close');
  const theaterNote=make('p','mission-scene-note');
  theaterOpen.type=theaterClose.type='button';
  theater.append(theaterClose,theaterNote);
  document.body.append(theater);
  theaterOpen.addEventListener('click',()=>{
    theater.showModal();
    document.documentElement.classList.add('mission-theater-open');
  });
  theaterClose.addEventListener('click',()=>theater.close());
  theater.addEventListener('close',()=>{
    document.documentElement.classList.remove('mission-theater-open');
    theaterOpen.focus({preventScroll:true});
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
  aboutBody.append(note,theaterOpen,atlas);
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
    title.textContent=phrase('Market chart','Piyasa grafiği');
    wsSummary.textContent=phrase('Chart workspace','Grafik çalışma alanı');
    aboutSummary.textContent=phrase('Milky Way · About and scene controls','Samanyolu · Hakkında ve sahne ayarları');
    note.textContent=phrase(
      'Procedural scene inspired by the Milky Way. Orbital motion is accelerated, and sizes and distances are not to scale.',
      'Samanyolu’ndan esinlenen, anlık çizilen sahne. Yörünge hareketleri hızlandırılmıştır; boyutlar ve uzaklıklar ölçekli değildir.');
    theaterOpen.textContent=phrase('Watch the galaxy','Samanyolu’nu izle');
    theaterClose.textContent=phrase('Back to workspace','Çalışma alanına dön');
    theater.setAttribute('aria-label',phrase('Animated galaxy','Hareketli Samanyolu'));
    theaterNote.textContent=note.textContent;
    skip.textContent=phrase('Skip to chart','Grafiğe geç');
  };
  return { localize,openAtlas };
}
