// Reuse the terminal's original controls and working panels. No new data sources.
export function mountWorkbench({chart,drawer,replay,reader,watch,phrase,openDrawer,closeDrawer,showAlert,match}){
  const frame=chart?.parentElement;
  if(!frame?.classList.contains('chart-reading-layout')||!drawer?.parentElement||!reader)return null;
  const doc=chart.ownerDocument;
  const wide=match??doc.defaultView.matchMedia('(min-width:1280px)');
  const shell=Object.assign(doc.createElement('div'),{className:'workbench-shell'});
  const rail=Object.assign(doc.createElement('nav'),{className:'workbench-rail'});
  const side=Object.assign(doc.createElement('aside'),{id:'workbench-utility',className:'workbench-utility',hidden:true});
  const mobile=Object.assign(doc.createElement('nav'),{className:'workbench-mobile'});
  const bottom=Object.assign(doc.createElement('div'),{className:'workbench-bottom'});
  const home=doc.createComment('chart-drawer home');
  drawer.before(home); frame.before(shell); shell.append(frame,side,rail,mobile);
  const plot=chart.querySelector('.workspace-plot');
  if(plot && replay && chart.contains(replay)){plot.after(bottom);bottom.append(replay);}
  if(watch)rail.append(watch);
  rail.prepend(reader);
  let opener=null;
  const entries=[];
  function button(host,target,en,tr,run){
    const control=doc.createElement('button');
    control.type='button';control.dataset.workbenchTool=target;
    control.addEventListener('click',()=>run(control));
    host.append(control);entries.push([control,en,tr]);
    return control;
  }
  function restore(){
    if(drawer.open||drawer.parentNode!==side)return;
    home.after(drawer);side.hidden=true;shell.classList.remove('workbench-utility-open');
    if(opener?.isConnected)opener.focus({preventScroll:true});
    opener=null;
  }
  function openUtility(kind,control){
    if(drawer.open && drawer.parentNode===side && drawer.dataset.activePanel===kind){closeDrawer();return;}
    if(!drawer.open && wide.matches){
      side.hidden=false;shell.classList.add('workbench-utility-open');side.append(drawer);
      opener=control;
    }
    openDrawer(kind);
  }
  button(rail,'alerts','Alerts','Uyarılar',()=>showAlert());
  button(rail,'history','Archive','Arşiv',c=>openUtility('history',c));
  button(rail,'journal','Journal','Günlük',c=>openUtility('journal',c));
  button(rail,'validation','Workshop','Atölye',c=>openUtility('validation',c));
  button(mobile,'chart','Chart','Grafik',()=>{
    if(reader.getAttribute('aria-expanded')==='true')reader.click();
    const canvas=chart.querySelector('#chart');
    canvas?.focus({preventScroll:true});canvas?.scrollIntoView({block:'nearest',behavior:'instant'});
  });
  button(mobile,'reader','Assistant','Asistan',()=>{if(reader.getAttribute('aria-expanded')!=='true')reader.click();});
  button(mobile,'tools','Tools','Araçlar',()=>openDrawer('analysis-panel'));
  drawer.addEventListener('close',restore);
  drawer.addEventListener('keydown',e=>{
    if(drawer.parentNode===side&&e.key==='Escape'&&!e.isComposing){
      e.preventDefault();e.stopPropagation();closeDrawer();
    }
  });
  wide.addEventListener('change',()=>{
    if(!wide.matches&&drawer.parentNode===side){ if(drawer.open)closeDrawer(); else restore(); }
  });
  function refresh(){
    rail.setAttribute('aria-label',phrase('Workspace panels','Çalışma panelleri'));
    side.setAttribute('aria-label',phrase('Active workspace panel','Açık çalışma paneli'));
    mobile.setAttribute('aria-label',phrase('Chart navigation','Grafik gezintisi'));
    entries.forEach(([control,en,tr])=>{
      const label=phrase(en,tr);if(control.textContent!==label)control.textContent=label;
      control.title=label;
    });
    reader.title=phrase('Chart reading','Grafik Okuma');
    if(watch)watch.title=phrase('Watchlist','Takiptekiler');
  }
  refresh();
  return {isDocked:()=>drawer.parentNode===side,refresh};
}
