// Reuse the terminal's original controls and working panels. No new data sources.
export function mountWorkbench({chart,drawer,replay,reader,watch,phrase,openDrawer,closeDrawer,showAlert,alertElement,symbolList,symbolPin,match}){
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
  const utility=doc.createElement('dialog');
  const header=doc.createElement('header'),title=doc.createElement('h2'),close=doc.createElement('button');
  const body=doc.createElement('div'),status=doc.createElement('p');
  const filter=doc.createElement('input');filter.type='search';filter.className='workbench-watch-filter';
  utility.id='workbench-instrument-panel';utility.className='workbench-instrument-panel';
  title.id='workbench-instrument-title';title.tabIndex=-1;
  close.type='button';close.className='workbench-utility-close';
  body.className='workbench-instrument-body';
  status.setAttribute('role','status');
  utility.setAttribute('aria-labelledby',title.id);
  header.append(title,close);utility.append(header,body,status);doc.body.append(utility);
  let opener=null,utilityOpener=null,utilityKind='',moves=[],monitor=null;
  let alertControl=null,listControl=null,initialAlarmOpen=false;
  const filtered=new Map();
  const syncSide=()=>{
    const open=drawer.parentNode===side||(utility.parentNode===side&&utility.open);
    side.hidden=!open;shell.classList.toggle('workbench-utility-open',open);
  };
  const move=(node)=>{
    if(!node?.parentNode)return;
    const place=doc.createComment('workbench control home');node.before(place);
    moves.push({node,place});body.append(node);
  };
  function filterWatch(){
    let count=0,total=0;
    const want=filter.value.trim().toLowerCase();
    for(const button of symbolList?.querySelectorAll('button')??[]){
      if(!filtered.has(button))filtered.set(button,button.hidden);
      const wasHidden=filtered.get(button);
      if(!wasHidden)total++;
      button.hidden=wasHidden||!button.textContent.toLowerCase().includes(want);
      if(!button.hidden)count++;
    }
    for(const button of filtered.keys())if(!button.isConnected)filtered.delete(button);
    return {count,total};
  }
  const statusForUtility=()=>{
    if(utilityKind==='alerts'){
      const item=alertElement?.();
      status.textContent=!item||item.hidden?phrase('No alarm can be set for this chart yet.','Bu grafik için şu anda alarm kurulamaz.'):'';
    }else{
      const {count,total}=filterWatch();
      status.textContent=count?'':total?phrase('No matching symbol','Eşleşen sembol yok'):
        phrase('No pinned symbols. Add the current chart with the button above.','İzlediğin sembol yok. Yukarıdan açık grafiği ekleyebilirsin.');
    }
    status.hidden=!status.textContent;
  };
  function closeInstrument(focus=true){
    if(!utilityKind)return;
    if(utility.open)utility.close();
    monitor?.disconnect();monitor=null;
    if(utilityKind==='alerts'){
      const alarm=alertElement?.();
      if(alarm&&moves.some(p=>p.node===alarm))alarm.open=initialAlarmOpen;
    }
    for(const {node,place} of moves)place.replaceWith(node);
    for(const [node,hidden] of filtered)node.hidden=hidden;
    filtered.clear();filter.value='';filter.remove();
    moves=[];utilityKind='';
    utilityOpener?.setAttribute('aria-expanded','false');
    doc.body.append(utility);
    syncSide();
    if(focus)utilityOpener?.focus({preventScroll:true});
    utilityOpener=null;
  }
  function openInstrument(kind,control){
    if(utilityKind===kind&&utility.open){closeInstrument();return;}
    closeInstrument(false);
    if(drawer.open){closeDrawer();restore(false);}
    utilityKind=kind;utilityOpener=control;
    control.setAttribute('aria-expanded','true');
    let observed;
    if(kind==='alerts'){
      observed=alertElement?.();
      if(observed){initialAlarmOpen=observed.open;move(observed);observed.open=true;}
    }else{
      body.append(filter);move(symbolPin);move(symbolList);observed=symbolList;
    }
    if(observed&&doc.defaultView.MutationObserver){
      monitor=new doc.defaultView.MutationObserver(statusForUtility);
      if(kind==='alerts')monitor.observe(observed,{attributes:true,attributeFilter:['hidden']});
      else monitor.observe(observed,{childList:true,subtree:true});
    }
    refresh();
    if(wide.matches){side.append(utility);utility.show();syncSide();}
    else utility.showModal();
    title.focus({preventScroll:true});
  }
  filter.addEventListener('input',statusForUtility);
  close.addEventListener('click',()=>closeInstrument());
  utility.addEventListener('cancel',e=>{e.preventDefault();closeInstrument();});
  utility.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!e.isComposing){e.preventDefault();e.stopPropagation();closeInstrument();}
  });
  // Follow visual order even if controls are hidden at a breakpoint.
  for(const nav of [rail,mobile]){
    nav.addEventListener('keydown',event=>{
      if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||event.isComposing)return;
      const keys=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'];
      if(!keys.includes(event.key))return;
      const controls=Array.from(nav.querySelectorAll('button:not(:disabled)'))
        .filter(control=>control.getClientRects().length && control.getAttribute('aria-disabled')!=='true');
      const index=controls.indexOf(event.target);
      if(index<0||controls.length<2)return;
      const delta=['ArrowLeft','ArrowUp'].includes(event.key)?-1:1;
      const next=event.key==='Home'?0:event.key==='End'?controls.length-1:
        (index+delta+controls.length)%controls.length;
      event.preventDefault();
      controls[next].focus();
    });
  }
  const entries=[];
  function button(host,target,en,tr,run){
    const control=doc.createElement('button');
    control.type='button';control.dataset.workbenchTool=target;
    control.addEventListener('click',()=>run(control));
    host.append(control);entries.push([control,en,tr]);
    return control;
  }
  function restore(focus=true){
    if(drawer.open||drawer.parentNode!==side)return;
    home.after(drawer);syncSide();
    if(focus!==false&&opener?.isConnected)opener.focus({preventScroll:true});
    opener=null;
  }
  function openUtility(kind,control){
    closeInstrument(false);
    if(drawer.open && drawer.parentNode===side && drawer.dataset.activePanel===kind){closeDrawer();return;}
    if(!drawer.open && wide.matches){
      side.hidden=false;shell.classList.add('workbench-utility-open');side.append(drawer);
      opener=control;
    }
    openDrawer(kind);
  }
  if(symbolList&&symbolPin)listControl=button(rail,'watchlist','Watchlist','İzleme Listesi',c=>openInstrument('watchlist',c));
  alertControl=button(rail,'alerts','Alerts','Uyarılar',c=>alertElement?openInstrument('alerts',c):showAlert?.());
  for(const control of [listControl,alertControl])if(control){
    control.setAttribute('aria-controls',utility.id);control.setAttribute('aria-expanded','false');
  }
  button(rail,'history','Archive','Arşiv',c=>openUtility('history',c));
  button(rail,'journal','Journal','Günlük',c=>openUtility('journal',c));
  button(rail,'validation','Workshop','Atölye',c=>openUtility('validation',c));
  button(mobile,'chart','Chart','Grafik',()=>{
    if(utility.open)closeInstrument(false);
    if(drawer.open)closeDrawer();
    if(reader.getAttribute('aria-expanded')==='true')reader.click();
    const canvas=chart.querySelector('#chart');
    canvas?.focus({preventScroll:true});canvas?.scrollIntoView({block:'nearest',behavior:'instant'});
  });
  button(mobile,'reader','Chat','Sohbet',()=>{if(utility.open)closeInstrument(false);if(drawer.open)closeDrawer();if(reader.getAttribute('aria-expanded')!=='true')reader.click();});
  button(mobile,'tools','Tools','Araçlar',()=>{
    if(utility.open)closeInstrument(false);
    if(reader.getAttribute('aria-expanded')==='true')reader.click();
    openDrawer('analysis-panel');
  });
  drawer.addEventListener('close',restore);
  drawer.addEventListener('keydown',e=>{
    if(drawer.parentNode===side&&e.key==='Escape'&&!e.isComposing){
      e.preventDefault();e.stopPropagation();closeDrawer();
    }
  });
  wide.addEventListener('change',()=>{
    if(!wide.matches&&drawer.parentNode===side){ if(drawer.open)closeDrawer(); else restore(); }
    if(utility.open)closeInstrument();
  });
  const picker=doc.getElementById?.('workspace-symbol-search');
  const shortcuts=doc.createElement('footer');
  shortcuts.className='symbol-shortcuts';
  if(picker){
    picker.append(shortcuts);
    picker.addEventListener('keydown',event=>{
      if(event.isComposing||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
      if(event.key==='Escape'){
        event.preventDefault();
        event.stopPropagation();
        picker.close();
        return;
      }
      if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
      const groups=Array.from(picker.querySelectorAll('.workspace-symbol-categories button:not(:disabled)'));
      const current=groups.indexOf(event.target);
      if(current<0)return;
      event.preventDefault();
      const target=groups[(current+groups.length+(event.key==='ArrowRight'?1:-1))%groups.length];
      target.focus();
      target.click();
    },true);
  }
  function refreshShortcuts(){
    if(!picker||shortcuts.lang===phrase('en','tr'))return;
    shortcuts.lang=phrase('en','tr');
    const labels=[['↑ ↓','Browse','Gezin'],['Enter','Open chart','Grafiği aç'],['← →','In categories','Kategorilerde geçiş'],['Esc','Close','Kapat']];
    shortcuts.replaceChildren(...labels.map(([key,en,tr])=>{
      const item=doc.createElement('span'),kbd=doc.createElement('kbd');
      kbd.textContent=key;
      item.append(kbd,' '+phrase(en,tr));
      return item;
    }));
  }
  function refresh(){
    refreshShortcuts();
    rail.setAttribute('aria-label',phrase('Workspace panels','Çalışma panelleri'));
    side.setAttribute('aria-label',phrase('Active workspace panel','Açık çalışma paneli'));
    mobile.setAttribute('aria-label',phrase('Chart navigation','Grafik gezintisi'));
    entries.forEach(([control,en,tr])=>{
      const label=phrase(en,tr);if(control.textContent!==label)control.textContent=label;
      control.title=label;
    });
    reader.title=phrase('Chart reading','Grafik Okuma');
    if(watch)watch.title=phrase('Tracked scenarios','Takipteki senaryolar');
    title.textContent=utilityKind==='alerts'?phrase('Alerts','Uyarılar'):phrase('Watchlist','İzleme Listesi');
    close.textContent=phrase('Close','Kapat');
    filter.placeholder=phrase('Search watched symbols','İzlenen sembolleri ara');
    filter.setAttribute('aria-label',filter.placeholder);
    if(utilityKind)statusForUtility();
  }
  refresh();
  return {isDocked:()=>drawer.parentNode===side,refresh,dismissInstrument:()=>closeInstrument(false)};
}
