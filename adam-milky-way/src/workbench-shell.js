import {chartPresentations} from './chart-presentation.js?v=99568';
// Reuse the terminal controls; data loading stays in each panel's adapter.
export function mountWorkbench({chart,drawer,replay,reader,watch,phrase,openDrawer,closeDrawer,showAlert,alertElement,symbolList,symbolPin,refreshWatch,calendar,dataWindow,canCaptureCandle,formatCapturedCandle,objectTree,chartSettings,contextualTools=false,match}){
  const frame=chart?.parentElement;
  if(!frame?.classList.contains('chart-reading-layout')||!drawer?.parentElement||!reader)return null;
  const doc=chart.ownerDocument;
  contextualTools=contextualTools&&typeof doc.defaultView.HTMLElement.prototype.showPopover==='function';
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
  let alertControl=null,listControl=null,initialAlarmOpen=false,calendarPanel=null,candlePanel=null,objectsPanel=null,appearancePanel=null;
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
  const normalizeWatch=value=>value.toLowerCase().replaceAll('ı','i').normalize('NFD').replace(/[^a-z0-9]/g,'');
  const tableView=doc.createElement('section');
  tableView.className='workbench-candles';
  const capture=doc.createElement('button'),clear=doc.createElement('button');
  capture.type=clear.type='button';
  const rows=doc.createElement('div'),saved=[];
  let savedRevision=0,paintedRevision=-1,paintedLocale=null;
  tableView.append(capture,clear,rows);
  function readCandle(){
    const source=doc.getElementById('chart-ohlc');
    if(!source||source.hidden)return null;
    const fields=['open','high','low','close'].map(k=>source.querySelector('#candle-'+k)?.textContent?.trim());
    const stamp=source.querySelector('#candle-reading-context dd')?.textContent;
    const kind=source.querySelector('#candle-reading-context dt')?.textContent;
    // Badge SVGs may contain currency text. Only the direct label names the market.
    const launcher=doc.getElementById('workspace-symbol-launch');
    if(!launcher)return null;
    const symbol=Array.from(launcher.childNodes).filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
    const expected=launcher.dataset.badgeSymbol;
    if(expected===undefined?launcher.childElementCount>0:expected!==symbol)return null;
    const lens=doc.getElementById('lens');
    const period=lens?.selectedOptions?.[0]?.textContent||lens?.value;
    if(!symbol||!stamp||!kind||!period||fields.some(v=>!v||!/[0-9]/.test(v)))return null;
    if(canCaptureCandle){
      const candle=canCaptureCandle(symbol);
      if(!candle||!formatCapturedCandle||candle.symbol!==symbol||String(candle.minutes)!==lens?.value||
         !['Kraken','biquote','CSV'].includes(candle.source))return null;
      const {source,minutes,time,closed,gapBefore}=candle;
      return {key:JSON.stringify(candle),identity:JSON.stringify([symbol,source,minutes,time,closed,gapBefore]),candle};
    }
    // Standalone shells without a chart adapter have only the displayed text.
    const display=[symbol,period,kind,stamp,null,...fields];
    return {key:JSON.stringify(display),display};
  }
  function renderSavedRows(locale){
    rows.replaceChildren();
    const counts=new Map();
    for(const {identity} of saved)counts.set(identity,(counts.get(identity)||0)+1);
    for(const row of saved){
      const revised=counts.get(row.identity)>1;
      if(row.candle&&(row.locale!==locale||row.revised!==revised)){
        row.display=formatCapturedCandle(row.candle,revised);
        row.locale=locale;row.revised=revised;
      }
      const item=row.display;
      const table=doc.createElement('table'),caption=table.createCaption();
      caption.textContent=item.slice(0,5).filter(Boolean).join(' · ');
      const labels=table.insertRow(),values=table.insertRow();
      const names=phrase('Open|High|Low|Close','Açılış|Yüksek|Düşük|Kapanış').split('|');
      names.forEach((name,i)=>{
        const th=doc.createElement('th');th.scope='col';th.textContent=name;labels.append(th);
        values.insertCell().textContent=item[5+i];
      });
      rows.append(table);
    }
  }
  function paintTable(){
    const saveLabel=phrase('Save displayed candle','Gösterilen mumu kaydet'),clearLabel=phrase('Clear','Temizle');
    if(capture.textContent!==saveLabel)capture.textContent=saveLabel;
    if(clear.textContent!==clearLabel)clear.textContent=clearLabel;
    clear.disabled=!saved.length;
    // Changing the active chart does not alter saved prices. Keep text selections intact.
    const locale=phrase('en','tr');
    if(paintedRevision!==savedRevision||paintedLocale!==locale){
      renderSavedRows(locale);
      paintedRevision=savedRevision;paintedLocale=locale;
    }
    const message=saved.length?phrase('Session only · latest 50','Bu oturumda · son 50'):
      phrase('No tables yet. Save the candle shown on the chart.','Henüz tablo yok. Grafikte gösterilen mumu kaydet.');
    if(status.textContent!==message)status.textContent=message;
    status.hidden=false;
  }
  capture.addEventListener('click',()=>{
    const item=readCandle();
    if(!item){status.textContent=phrase('Candle unavailable','Mum verisi alınamadı');return;}
    const i=saved.findIndex(row=>row.key===item.key);
    if(i>=0)saved.splice(i,1);
    saved.unshift(item);saved.length=Math.min(50,saved.length);savedRevision++;paintTable();
  });
  clear.addEventListener('click',()=>{saved.length=0;savedRevision++;paintTable();});
  function filterWatch(){
    let count=0,total=0;
    const want=normalizeWatch(filter.value),visible=new Set();
    const originallyHidden=node=>{
      if(!filtered.has(node))filtered.set(node,node.hidden);
      return filtered.get(node);
    };
    for(const button of symbolList?.querySelectorAll('button')??[]){
      const group=button.closest('[data-watch-group]');
      const wasHidden=originallyHidden(button)||Boolean(group&&originallyHidden(group));
      if(!wasHidden)total++;
      // Quotes and badges change independently; match only one identity field at a time.
      const {watchSymbol,watchCode,watchAlias,watchAlternates,watchSearch}=button.dataset;
      const fields=watchSymbol?[watchSymbol,watchCode,watchAlias]:[button.textContent,button.title,watchSearch];
      if(want&&watchSymbol&&watchAlternates)fields.push(...watchAlternates.split('\n'));
      button.hidden=wasHidden||Boolean(want&&!fields.some(v=>v&&normalizeWatch(v).includes(want)));
      if(!button.hidden){count++;if(watchSymbol)visible.add(watchSymbol);}
    }
    for(const section of symbolList?.querySelectorAll('[data-watch-group]')??[]){
      section.hidden=originallyHidden(section)||!section.querySelector('button:not([hidden])');
      const badge=section.querySelector('.mw-watch-category small');
      if(badge)badge.hidden=originallyHidden(badge)||Boolean(section.querySelector('button[hidden]'));
    }
    for(const summary of symbolList?.querySelectorAll('[data-watch-summary]')??[]){
      summary.hidden=originallyHidden(summary)||!visible.has(summary.dataset.watchSummary);
    }
    for(const node of filtered.keys())if(!node.isConnected)filtered.delete(node);
    return {count,total};
  }
  const statusForUtility=()=>{
    if(utilityKind==='tables'){paintTable();return;}
    if(utilityKind==='details'||utilityKind==='calendar'||utilityKind==='data-window'||utilityKind==='objects'||utilityKind==='chart-settings'){status.hidden=true;return;}
    if(utilityKind==='alerts'){
      const item=alertElement?.();
      status.textContent=!item||item.hidden?phrase('No alarm can be set for this chart yet.','Bu grafik için şu anda alarm kurulamaz.'):'';
    }else{
      const {count,total}=filterWatch();
      status.textContent=count?count+' / '+total+' '+phrase('symbols','sembol'):total?phrase('No matching symbol','Eşleşen sembol yok'):
        phrase('No pinned symbols. Add the current chart with the button above.','İzlediğin sembol yok. Yukarıdan açık grafiği ekleyebilirsin.');
    }
    status.hidden=!status.textContent;
  };
  function closeInstrument(focus=true){
    if(!utilityKind)return;
    if(utility.open)utility.close();
    monitor?.disconnect();monitor=null;
    if(utilityKind==='calendar'){calendarPanel?.close();calendarPanel?.element.remove();}
    if(utilityKind==='data-window'){candlePanel?.close();candlePanel?.element.remove();}
    if(utilityKind==='chart-settings'){appearancePanel?.close();appearancePanel?.element.remove();}
    if(utilityKind==='objects'){objectsPanel?.close();objectsPanel?.element.remove();}
    if(utilityKind==='alerts'){
      const alarm=alertElement?.();
      if(alarm&&moves.some(p=>p.node===alarm))alarm.open=initialAlarmOpen;
    }
    for(const {node,place} of moves)place.replaceWith(node);
    for(const [node,hidden] of filtered)node.hidden=hidden;
    filtered.clear();filter.value='';filter.remove();tableView.remove();
    moves=[];utilityKind='';
    utilityOpener?.setAttribute('aria-expanded','false');
    doc.body.append(utility);
    syncSide();
    if(focus){
      const contextualFocus=utilityOpener?.dataset.workbenchTool==='chart-settings'?chart.querySelector('.mw-contextual-settings'):null;
      const returnTo=utilityOpener?.getClientRects().length?utilityOpener:contextualFocus??mobile.querySelector('[data-workbench-tool=tools]');
      returnTo?.focus({preventScroll:true});
    }
    utilityOpener=null;
  }
  function openInstrument(kind,control){
    if(utilityKind===kind&&utility.open){closeInstrument();return;}
    closeInstrument(false);
    if(drawer.open){closeDrawer();restore(false);}
    utilityKind=kind;utilityOpener=control;
    control.setAttribute('aria-expanded','true');
    let observed;
    if(kind==='details'){
      for(const node of chart.querySelectorAll(':scope > :is(.chart-level-note,.structure-context,.workbench-plot-details,.market-brief,.spider-indicators,.trade-follow,.trade-follow-adaptive,.chart-navigation,.chart-review-bar,.panel-bar.foot,button:not(#compact-chart-exit))'))move(node);
    }else if(kind==='tables'){body.append(tableView);}else if(kind==='calendar'){
      calendarPanel??=calendar?.();
      if(calendarPanel?.element)body.append(calendarPanel.element);
    }else if(kind==='data-window'){
      candlePanel??=dataWindow?.();
      if(candlePanel?.element)body.append(candlePanel.element);
    }else if(kind==='chart-settings'){
      appearancePanel??=chartSettings?.();
      if(appearancePanel?.element)body.append(appearancePanel.element);
    }else if(kind==='objects'){
      objectsPanel??=objectTree?.();
      if(objectsPanel?.element)body.append(objectsPanel.element);
    }else if(kind==='alerts'){
      observed=alertElement?.();
      if(observed){initialAlarmOpen=observed.open;move(observed);observed.open=true;}
    }else{
      refreshWatch?.();body.append(filter);move(symbolPin);move(symbolList);observed=symbolList;
    }
    if(observed&&doc.defaultView.MutationObserver){
      monitor=new doc.defaultView.MutationObserver(statusForUtility);
      if(kind==='alerts')monitor.observe(observed,{attributes:true,attributeFilter:['hidden']});
      else monitor.observe(observed,{childList:true,subtree:true});
    }
    refresh();
    if(wide.matches){side.append(utility);utility.show();syncSide();}
    else utility.showModal();
    if(kind==='calendar')calendarPanel?.open();
    if(kind==='data-window')candlePanel?.open();
    if(kind==='objects')objectsPanel?.open();
    if(kind==='chart-settings')appearancePanel?.open();
    title.focus({preventScroll:true});
  }
  filter.addEventListener('input',statusForUtility);
  close.addEventListener('click',()=>closeInstrument());
  utility.addEventListener('cancel',e=>{e.preventDefault();closeInstrument();});
  utility.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||e.defaultPrevented||e.isComposing||e.keyCode===229)return;
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey){
      // Returning alone lets the browser clear the search box or cancel a
      // modal dialog. Keep the shortcut bubbling, but skip those defaults.
      if(e.target===filter||utility.matches(':modal'))e.preventDefault();
      return;
    }
    e.preventDefault();e.stopPropagation();closeInstrument();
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
  const tables=button(rail,'tables','Tables','Tablolar',c=>openInstrument('tables',c));
  const calendarControl=calendar?button(rail,'calendar','Calendar','Takvim',c=>openInstrument('calendar',c)):null;
  const dataWindowControl=dataWindow?button(rail,'data-window','Data window','Veri penceresi',c=>openInstrument('data-window',c)):null;
  const objectTreeControl=objectTree?button(rail,'objects','Object tree','Nesne ağacı',c=>openInstrument('objects',c)):null;
  const appearanceControl=chartSettings?button(rail,'chart-settings','Chart settings','Grafik ayarları',c=>openInstrument('chart-settings',c)):null;
  alertControl.setAttribute('aria-keyshortcuts','Alt+A');
  doc.addEventListener?.('keydown',event=>{
    if(!event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||event.isComposing||event.defaultPrevented||event.code!=='KeyA')return;
    if(event.target?.closest?.('input,textarea,select,[contenteditable],dialog')||doc.querySelector('dialog[open]'))return;
    if(!chart.getClientRects().length)return;
    event.preventDefault();
    alertControl.click();
    if(utilityKind==='alerts')body.querySelector('input:not([type=checkbox]):not(:disabled)')?.focus();
  });
  for(const control of [listControl,alertControl,tables,calendarControl,dataWindowControl,objectTreeControl,appearanceControl])if(control){
    control.setAttribute('aria-controls',utility.id);control.setAttribute('aria-expanded','false');
  }
  const info=button(rail,'details','Chart details','Grafik ayrıntıları',c=>openInstrument('details',c));
  info.setAttribute('aria-controls',utility.id);info.setAttribute('aria-expanded','false');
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
  const toolsButton=button(mobile,'tools',contextualTools?'Panels':'Tools',contextualTools?'Paneller':'Araçlar',()=>{
    if(contextualTools){chart.dispatchEvent(new doc.defaultView.Event('mw-panel-toggle'));return;}
    if(rail.hasAttribute('popover')){rail.togglePopover();return;}
    if(utility.open)closeInstrument(false);
    if(reader.getAttribute('aria-expanded')==='true')reader.click();
    openDrawer('analysis-panel');
  });
  if(!contextualTools&&typeof rail.togglePopover==='function'){
    const narrow=doc.defaultView.matchMedia('(max-width:760px)');
    const adapt=()=>{
      if(narrow.matches)rail.setAttribute('popover','auto');
      else rail.removeAttribute('popover');
    };
    narrow.addEventListener('change',adapt);adapt();
    rail.addEventListener('toggle',()=>toolsButton.setAttribute('aria-expanded',String(rail.matches(':popover-open'))));
    rail.addEventListener('click',e=>{
      if(e.target.closest('button')&&rail.matches(':popover-open'))rail.hidePopover();
    },true);
    const analysis=button(rail,'analysis','Analysis','Analiz',()=>openDrawer('analysis-panel'));
    const showAnalysis=()=>{analysis.hidden=!narrow.matches;};
    narrow.addEventListener('change',showAnalysis);showAnalysis();
  }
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
      // IME input and shortcuts belong to their original handler, even on Escape.
      if(event.defaultPrevented||event.isComposing||event.keyCode===229||
         event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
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
    reader.title=phrase('ADAM · Chart reading','ADAM · Grafik okuma');
    if(watch)watch.title=phrase('Tracked scenarios','Takipteki senaryolar');
    title.textContent=utilityKind==='details'?phrase('Chart details','Grafik ayrıntıları'):utilityKind==='tables'?phrase('Tables','Tablolar'):utilityKind==='calendar'?phrase('Economic calendar','Ekonomik takvim'):utilityKind==='data-window'?phrase('Data window','Veri penceresi'):utilityKind==='objects'?phrase('Object tree','Nesne ağacı'):utilityKind==='chart-settings'?phrase('Chart settings','Grafik ayarları'):utilityKind==='alerts'?phrase('Alerts','Uyarılar'):phrase('Watchlist','İzleme Listesi');
    close.textContent=phrase('Close','Kapat');
    filter.placeholder=phrase('Search watched symbols','İzlenen sembolleri ara');
    filter.setAttribute('aria-label',filter.placeholder);
    if(utilityKind==='calendar')calendarPanel?.refresh();
    if(utilityKind==='data-window')candlePanel?.refresh();
    if(utilityKind==='objects')objectsPanel?.refresh();
    if(utilityKind==='chart-settings')appearancePanel?.refresh();
    if(utilityKind)statusForUtility();
  }
  refresh();
  const instruments={watchlist:listControl,alerts:alertControl,tables,calendar:calendarControl,
    'data-window':dataWindowControl,objects:objectTreeControl,'chart-settings':appearanceControl};
  function showInstrument(kind){
    if(!Object.hasOwn(instruments,kind))return false;
    const control=instruments[kind];
    if(!control||control.disabled||kind==='alerts'&&!alertElement?.())return false;
    if(utilityKind===kind&&utility.open){title.focus({preventScroll:true});return true;}
    openInstrument(kind,control);
    return utilityKind===kind&&utility.open;
  }
  return {isDocked:()=>drawer.parentNode===side,refresh,showInstrument,openCalendar:()=>showInstrument('calendar'),
    dismissInstrument:()=>closeInstrument(false)};
}

// Mount after the legacy toolbar and the scanner. All actions retain their original handlers.
export function mountChartWorkspace({chart,phrase,getStatus,openSavedDrawings,openIndicators,openDrawingTools,contextualTools=false,adamOwnsPanels=false}){
  const doc=chart.ownerDocument;
  contextualTools=contextualTools&&typeof doc.defaultView.HTMLElement.prototype.showPopover==='function';
  const root=doc.documentElement, one=sel=>doc.querySelector(sel);
  const head=chart.querySelector('.terminal-header'),top=one('.site-header .top');
  const shell=chart.closest('.workbench-shell'),workspace=one('#mission-workspace');
  const content=workspace?.querySelector('.mission-workspace-content');
  const strip=head?.querySelector('.workbench-chart-strip');
  if(!strip||!shell||!top||!content)return;
  const make=(tag,cls)=>Object.assign(doc.createElement(tag),{className:cls});
  const button=cls=>Object.assign(make('button',cls),{type:'button'});
  const set=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
  const mobile=doc.defaultView.matchMedia('(max-width:760px)');
  const dock=one('.mission-dock'),desk=dock?.querySelector('.trade-desk-launch');
  if(dock)content.prepend(dock);
  const scan=button('mw-scan');
  if(desk&&!adamOwnsPanels){
    workspace.before(scan);
    scan.addEventListener('click',()=>{workspace.open=false;desk.click();});
    scan.setAttribute('aria-haspopup','dialog');
  }
  const outside=e=>{if(workspace.open&&!workspace.contains(e.target))workspace.open=false;};
  doc.addEventListener('pointerdown',outside);
  content.addEventListener('click',e=>{
    if(e.target.closest('a,.trade-desk-launch'))workspace.open=false;
  });
  const workspaceSummary=workspace.querySelector('summary');
  const workspaceClose=button('mw-workspace-close');
  const replayLaunch=one('.workbench-replay-launch'),upload=one('#quick-image');
  if(upload)upload.hidden=true;
  if(replayLaunch)content.prepend(replayLaunch);
  content.prepend(workspaceClose);
  function closeWorkspace(returnToTools=false){
    workspace.open=false;
    if(returnToTools)mobileTools?.focus({preventScroll:true});
  }
  workspaceClose.addEventListener('click',()=>closeWorkspace(true));
  replayLaunch?.addEventListener('click',()=>{if(workspace.open)closeWorkspace();});
  workspace.addEventListener('keydown',event=>{
    if(!mobile.matches||event.key!=='Escape'||event.isComposing)return;
    event.preventDefault();event.stopPropagation();closeWorkspace(true);
  });
  const rail=shell.querySelector('.workbench-rail');
  const nav=shell.querySelector('.workbench-mobile');
  const reader=rail.querySelector('.chart-reading-launch'),indicator=one('.workbench-indicator-launch');
  const panel=one('#replay'),bottom=shell.querySelector('.workbench-bottom');
  // Playback stays out of the document flow. It is only presented on explicit activation.
  const exit=button('mw-end-playback');
  if(bottom&&panel){
    bottom.prepend(exit);
    bottom.hidden=true;
    const sync=()=>{bottom.hidden=!panel.open||panel.hidden;};
    panel.open=false;
    panel.addEventListener('toggle',sync);
    new MutationObserver(sync).observe(panel,{attributes:true,attributeFilter:['hidden']});
    exit.addEventListener('click',()=>{
      panel.open=false;sync();(mobile.matches?one('[data-workbench-tool=tools]'):workspaceSummary)?.focus({preventScroll:true});
    });
    sync();
  }
  const feed=button('mw-feed'), auto=one('#auto-follow'), edge=one('#chart-edge');
  const ohlc=shell.querySelector('.workbench-ohlc-row');
  if(ohlc)ohlc.prepend(feed);
  feed.addEventListener('click',()=>{
    const state=getStatus();
    if(state.mode==='past')one('#latest')?.click();
    else if(state.mode==='panned')edge?.click();
    else if(state.mode==='paused'&&auto)auto.click();
    else rail.querySelector('[data-workbench-tool=details]')?.click();
  });
  // Native select remains accessible. A short, visible label keeps the toolbar on one line.
  const lens=one('#lens'),label=lens?.closest('label'),time=make('span','mw-period');
  if(label){time.setAttribute('aria-hidden','true');label.append(time);}
  const mobileGraph=nav.querySelector('[data-workbench-tool=chart]'),mobileChat=nav.querySelector('[data-workbench-tool=reader]');
  const mobileTools=nav.querySelector('[data-workbench-tool=tools]');
  const mobileExtra=make('div','mw-tool-options'),toolTitle=make('header','mw-tool-title');
  const toolText=make('strong',''),toolBack=button('mw-back');
  toolTitle.append(toolText,toolBack);if(!contextualTools)rail.prepend(toolTitle,mobileExtra);
  const shortcuts=[],groups=[];
  function group(en,tr){
    const details=make('details','mw-tool-group'),summary=make('summary',''),content=make('div','mw-tool-group-items');
    details.append(summary,content);mobileExtra.append(details);
    groups.push({details,summary,content,en,tr});return content;
  }
  const viewGroup=group('Chart view','Grafik görünümü');
  const drawingGroup=group('Drawing controls','Çizim araçları');
  const workspaceGroup=adamOwnsPanels?null:group('Workspace','Çalışma alanı');
  const researchGroup=adamOwnsPanels?null:group('Analysis and records','Analiz ve kayıtlar');
  const utilityTargets=['watchlist','alerts','calendar','data-window','objects'];
  const utilityGroup=adamOwnsPanels&&utilityTargets.some(id=>rail.querySelector('[data-workbench-tool='+id+']'))?group('Side panels','Yan paneller'):researchGroup;
  const savedOption=openSavedDrawings?button('mw-tool-option mw-saved-drawings-launch'):null;
  const savedDesktop=openSavedDrawings?button('mw-saved-drawings-workspace'):null;
  if(savedOption&&savedDesktop){
    mobileExtra.prepend(savedOption);content.append(savedDesktop);
    function openSaved(returnFocus){
      if(rail.matches(':popover-open'))rail.hidePopover();
      closeWorkspace();
      openSavedDrawings(returnFocus);
    }
    savedOption.addEventListener('click',()=>openSaved(mobileTools));
    savedDesktop.addEventListener('click',()=>openSaved(workspaceSummary));
  }
  function shortcut(target,en,tr,container=viewGroup){
    if(!target||!container)return;
    const c=button('mw-tool-option');
    c.addEventListener('click',()=>{
      if(reader.getAttribute('aria-expanded')==='true')reader.click();
      if(!target.disabled)target.click();
    });
    container.append(c);shortcuts.push({target,en,tr,c});
  }
  const workspaceOption=button('mw-tool-option');
  workspaceOption.setAttribute('aria-controls','mission-workspace');
  workspaceOption.addEventListener('click',()=>{
    if(reader.getAttribute('aria-expanded')==='true')reader.click();
    workspace.open=true;workspaceClose.focus({preventScroll:true});
  });
  workspaceGroup?.append(workspaceOption);
  if(!adamOwnsPanels)shortcut(one('#open-chart-drawer'),'Chart tools','Grafik araçları');
  for(const control of shell.querySelectorAll('.workspace-rail button[data-plot-drawing]'))shortcut(control,undefined,undefined,drawingGroup);
  const indicatorOption=openIndicators&&!contextualTools?button('mw-tool-option'):null;
  if(indicatorOption){
    indicatorOption.setAttribute('aria-haspopup','dialog');
    indicatorOption.setAttribute('aria-controls','chart-indicator-browser');
    indicatorOption.addEventListener('click',()=>{
      if(reader.getAttribute('aria-expanded')==='true')reader.click();
      openIndicators(mobileTools);
    });
    viewGroup.append(indicatorOption);
  }else shortcut(indicator,'Indicators','İndikatörler');
  shortcut(one('#open-pair-chart'),'Compare','Eş grafik');
  for(const control of one('#chart-types')?.querySelectorAll('button')||[]){
    const presentation=chartPresentations.find(([id])=>id===control.dataset.chartType);
    if(presentation)shortcut(control,presentation[1],presentation[2]);
  }
  shortcut(one('#chart-fullscreen'),'Full screen','Tam ekran');
  shortcut(replayLaunch,'Candle replay','Mum tekrarı',workspaceGroup);
  shortcut(desk,'Market scanner','Piyasa tarayıcısı',workspaceGroup);
  for(const id of ['details','watchlist','alerts','calendar','data-window','objects','chart-settings','tables','analysis','history','journal','validation']){
    const original=rail.querySelector('[data-workbench-tool="'+id+'"]');
    if(original){original.classList.add('mw-grouped-rail-control');
      if(adamOwnsPanels&&['details','analysis'].includes(id))original.hidden=true;
      else shortcut(original,undefined,undefined,id==='chart-settings'?viewGroup:utilityTargets.includes(id)?utilityGroup:researchGroup);
    }
  }

  const compactMenus=[];
  function compactMenu(id,labelEn,labelTr,trigger,items,placement){
    const popup=make('section','mw-contextual-menu mw-contextual-'+placement);
    popup.id=id;popup.setAttribute('popover','auto');popup.setAttribute('role','region');
    trigger.setAttribute('aria-controls',id);
    trigger.setAttribute('aria-expanded','false');
    const choices=[];
    for(const [target,en,tr,operation] of items){
      if(!target&&!operation)continue;
      const entry=button('mw-contextual-item');
      entry.addEventListener('click',()=>{
        if(popup.matches(':popover-open'))popup.hidePopover();
        if(operation)operation(trigger);else if(!target.disabled)target.click();
      });
      popup.append(entry);choices.push({entry,target,en,tr,operation});
    }
    shell.append(popup);
    const tabStops=()=>choices.map(row=>row.entry).filter(entry=>
      !entry.hidden&&!entry.disabled&&entry.tabIndex>=0&&entry.getClientRects().length&&
      doc.defaultView.getComputedStyle(entry).visibility==='visible');
    popup.addEventListener('toggle',()=>{
      const isOpen=popup.matches(':popover-open');trigger.setAttribute('aria-expanded',String(isOpen));
      if(isOpen)tabStops()[0]?.focus({preventScroll:true});
      syncNav();
    });
    popup.addEventListener('keydown',event=>{
      if(event.defaultPrevented||event.isComposing||event.altKey||event.ctrlKey||event.metaKey||
         !popup.matches(':popover-open'))return;
      // Interior Tab stays native. At either edge close the detached popup
      // and return to its opener, so the next Tab continues on the toolbar.
      if(event.key==='Tab'){
        const stops=tabStops();
        if(event.target!==(event.shiftKey?stops[0]:stops.at(-1)))return;
      }else if(event.key!=='Escape')return;
      event.preventDefault();event.stopPropagation();popup.hidePopover();
      const opener=trigger.isConnected&&!trigger.disabled&&trigger.getClientRects().length?trigger:one('#chart');
      opener?.focus({preventScroll:true});
    });
    function paint(){
      popup.setAttribute('aria-label',phrase(labelEn,labelTr));
      for(const {entry,target,en,tr} of choices){
        entry.hidden=Boolean(target?.hidden);entry.disabled=Boolean(target?.disabled);
        set(entry,en?phrase(en,tr):(target?.getAttribute('aria-label')||target?.textContent||''));
      }
    }
    compactMenus.push({popup,paint});return popup;
  }
  let compactPanels=null, settingsTrigger=null, drawingTrigger=null;
  if(contextualTools&&typeof doc.defaultView.HTMLElement.prototype.showPopover==='function'){
    shell.classList.add('mw-contextual-layout');
    const getRail=id=>rail.querySelector('[data-workbench-tool="'+id+'"]');
    compactPanels=compactMenu('mw-contextual-panels','Panels','Paneller',mobileTools,[
      [getRail('watchlist')],[getRail('alerts')],[getRail('calendar')],[getRail('objects')],[getRail('data-window')],
      [rail.querySelector('.trade-watch-launch')],[getRail('tables')]
    ],'panels');
    chart.addEventListener('mw-panel-toggle',()=>compactPanels.togglePopover());
    settingsTrigger=button('mw-contextual-trigger mw-contextual-settings');settingsTrigger.textContent='⚙';strip.append(settingsTrigger);
    const appearance=compactMenu('mw-contextual-chart','Chart settings and controls','Grafik ayarları ve kontrolleri',settingsTrigger,[
      [getRail('chart-settings')],[one('#open-pair-chart'),'Compare charts','Eş grafik'],
      [one('#chart-fullscreen'),'Full screen','Tam ekran'],[replayLaunch,'Candle replay','Mum tekrarı']
    ],'chart');
    settingsTrigger.addEventListener('click',()=>appearance.togglePopover());
    if(openDrawingTools){
      drawingTrigger=button('mw-contextual-trigger mw-contextual-drawing');drawingTrigger.textContent='╱';strip.prepend(drawingTrigger);
      drawingTrigger.addEventListener('click',()=>openDrawingTools(drawingTrigger));
    }
    for(const control of [mobileGraph,mobileChat])control.addEventListener('click',()=>{
      if(compactPanels.matches(':popover-open'))compactPanels.hidePopover();
    });
    mobile.addEventListener('change',()=>{
      if(!mobile.matches&&compactPanels.matches(':popover-open'))compactPanels.hidePopover();
    });
  }

  function syncNav(){
    const toolsOpen=compactPanels?compactPanels.matches(':popover-open'):(rail.hasAttribute('popover')&&rail.matches(':popover-open'))||(mobile.matches&&workspace.open);
    const chat=reader.getAttribute('aria-expanded')==='true';
    for(const [control,selected] of [[mobileGraph,!toolsOpen&&!chat],[mobileChat,!toolsOpen&&chat],[mobileTools,toolsOpen]]){
      if(selected)control.setAttribute('aria-current','page');else control.removeAttribute('aria-current');
    }
    workspaceOption.setAttribute('aria-expanded',String(workspace.open));
    for(const {target,c,en,tr} of shortcuts){
      c.hidden=target.hidden||!!target.closest('#chart-types[hidden]');
      c.disabled=target.disabled;
      const pressed=target.getAttribute('aria-pressed');
      if(pressed!==null)c.setAttribute('aria-pressed',pressed);
      set(c,en?phrase(en,tr):target.textContent);
    }

  }
  new MutationObserver(syncNav).observe(reader,{attributes:true,attributeFilter:['aria-expanded']});
  rail.addEventListener('toggle',e=>{syncNav();if(e.newState==='open')toolBack.focus({preventScroll:true});});
  toolBack.addEventListener('click',()=>mobileTools.focus({preventScroll:true}));
  workspace.addEventListener('toggle',syncNav);
  one('#chart-drawer')?.addEventListener('close',()=>{
    if(mobile.matches&&(doc.activeElement===doc.body||!doc.activeElement?.getClientRects().length))mobileTools.focus({preventScroll:true});
  });
  mobileTools.addEventListener('click',()=>{if(workspace.open)closeWorkspace();});
  const left=shell.querySelector('.workspace-rail');
  function fit(){
    const height=top.parentElement.offsetHeight+nav.offsetHeight;
    const chrome=head.offsetHeight+(ohlc?.offsetHeight||0);
    shell.style.setProperty('--mw-edge',height+'px');
    shell.style.setProperty('--mw-inset',chrome+'px');
  }
  function refresh(){
    set(scan,phrase('Scanner','Tarayıcı'));
    set(toolText,phrase('Tools','Araçlar'));
    set(toolBack,phrase('Back','Geri'));
    for(const menu of compactMenus)menu.paint();
    if(settingsTrigger){const label=phrase('Chart controls','Grafik kontrolleri');settingsTrigger.setAttribute('aria-label',label);settingsTrigger.title=label;}
    if(drawingTrigger){const label=phrase('Drawings','Çizimler');drawingTrigger.setAttribute('aria-label',label);drawingTrigger.title=label;}
    if(indicatorOption)set(indicatorOption,phrase('Indicators','İndikatörler'));
    set(exit,phrase('Close','Kapat'));
    set(workspaceOption,phrase('Open workspace','Çalışma alanını aç'));
    for(const {summary,en,tr} of groups)set(summary,phrase(en,tr));
    if(savedOption&&savedDesktop){
      const label=phrase('Saved drawings','Kayıtlı Çizimler');
      set(savedOption,label);set(savedDesktop,label);
    }
    set(workspaceClose,phrase('Close workspace','Çalışma alanını kapat'));
    if(lens)set(time,({'1':'1m','5':'5m','60':'1h','240':'4h'})[lens.value]||lens.value+'m');
    const {mode,caption,hint}=getStatus();
    feed.dataset.mode=mode;set(feed,caption);feed.title=hint;feed.setAttribute('aria-label',hint);
    syncNav();
  }
  mobile.addEventListener('change',()=>{closeWorkspace();fit();});
  const sizes=doc.defaultView.ResizeObserver?new doc.defaultView.ResizeObserver(fit):null;
  for(const node of [top.parentElement,head,ohlc,nav,left])if(node)sizes?.observe(node);
  lens?.addEventListener('change',refresh);
  root.classList.add('mw-focus');
  if(!('ResizeObserver' in doc.defaultView))doc.defaultView.addEventListener('resize',fit);
  refresh();fit();
  return {refresh};
}
