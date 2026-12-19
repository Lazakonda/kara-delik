import {mountIndicatorFavoritePanel} from './adam-indicator-favorite-panel.js?v=99474';
// Distinct glyph families; the existing full label remains the search/a11y name.
const indicatorCards=Object.freeze({
 fib:['Fibonacci','Fibonacci','fib'],fvg:['FVG','FVG','zone'],ob:['Order block','Emir bloğu','zone'],
 structure:['Structure','Yapı','trend'],breaks:['BOS / CHoCH','BOS / CHoCH','break'],liquidity:['Liquidity','Likidite','dots'],
 levels:['Entry / SL / TP','Giriş / SL / TP','target'],smt:['SMT','SMT','trend'],density:['Touches','Temaslar','dots'],
 channelWatch:['Channels','Kanallar','parallel'],sma20:['SMA 20','SMA 20','trend'],sma50:['SMA 50','SMA 50','trend'],
 sweep:['Sweep','Süpürme','break'],mss:['MSS','MSS','break'],gapLife:['FVG status','FVG durumu','zone'],
 ote:['OTE','OTE','target'],sessions:['Sessions','Seanslar','clock'],gann:['Gann fan','Gann fanı','fib'],prior:['NY range','NY aralığı','clock']
});
function decorateLayerControl(button,phrase){
 const full=button.textContent.trim();
 const layer=button.dataset.layer,known=Object.hasOwn(indicatorCards,layer)?indicatorCards[layer]:null;
 if(!known||!full)return;
 button.dataset.shortIndicator=phrase(known[0],known[1]);button.dataset.indicatorIcon=known[2];
 button.setAttribute('aria-label',full);button.title=full;
}
// A compact chart toolbar. Its controls and indicator buttons keep their original handlers.
export function mountChartIndicatorToolbar({chart,header,layerButtons,presets,types,compare,fullscreen,replay,phrase,onOpen,primaryLaunch=true,indicatorChanges}){
  if(!chart||!header||!layerButtons||!presets)return null;
  const doc=chart.ownerDocument,make=tag=>doc.createElement(tag);
  const strip=make('div');
  strip.className='workbench-chart-strip';
  header.append(strip);
  if(types)strip.append(types);
  const launch=make('button'),dlg=make('dialog'),bar=make('header'),title=make('h2'),close=make('button');
  const search=make('input'),body=make('div'),status=make('p'),presetsBox=make('details'),presetsTitle=make('summary');
  presetsBox.className='mw-indicator-presets';presetsBox.append(presetsTitle);
  launch.type=close.type='button';launch.className='workbench-indicator-launch';
  dlg.id='chart-indicator-browser';title.id='chart-indicator-title';
  dlg.setAttribute('aria-labelledby',title.id);
  launch.setAttribute('aria-haspopup','dialog');
  launch.setAttribute('aria-controls',dlg.id);
  search.type='search';status.setAttribute('role','status');
  const tabs=make('div'),allTab=make('button'),favoritesTab=make('button');
  [allTab,favoritesTab].forEach(tab=>{tab.type='button';});
  tabs.className='indicator-favorite-tabs';tabs.append(allTab,favoritesTab);
  let storage;try{storage=doc.defaultView.localStorage;}catch{}
  const favorites=mountIndicatorFavoritePanel({document:doc,phrase,layerButtons,storage});
  let showFavorites=false,restoreTo=null;
  const historyBar=make('div'),note=make('output'),actions=[];
  historyBar.className='mw-layer-actions';
  note.setAttribute('role','status');
  const builder=make('details'),builderTitle=make('summary'),builderRow=make('div'),kindField=make('select');
  const periodA=make('input'),periodB=make('input'),apply=make('button'),hint=make('p');
  if(indicatorChanges){
    builder.className='mw-average-builder';
    for(const value of ['EMA','SMA']){
      const option=make('option');option.value=option.textContent=value;kindField.append(option);
    }
    for(const field of [periodA,periodB]){
      field.type='number';field.min='2';field.max='200';field.inputMode='numeric';field.step='1';
    }
    periodA.value='9';periodA.required=true;periodB.value='21';apply.type='button';
    builderRow.append(kindField,periodA,periodB,apply);
    builder.append(builderTitle,hint,builderRow);
    function readBuilder(){
      if(!periodA.reportValidity()||!periodB.reportValidity())return;
      const periods=[Number(periodA.value)];
      if(periodB.value!=='')periods.push(Number(periodB.value));
      const result=indicatorChanges.edit({kind:'custom',type:kindField.value,periods});
      note.textContent=result.text;
      if(result.changed){
        const current=indicatorChanges.state().current;
        if(current){periodA.value=String(current.periods[0]);periodB.value=String(current.periods[1]??'');}
        builder.open=false;
      }
      syncChanges();
    }
    apply.addEventListener('click',readBuilder);
    builderRow.addEventListener('keydown',event=>{
      if(event.key==='Enter'&&event.target.tagName==='INPUT'&&!event.isComposing&&!apply.disabled){event.preventDefault();readBuilder();}
    });
    for(const [kind,en,tr] of [['all','Enable all','Tümünü kur'],['none','Hide all','Tümünü kapat'],['undo','↶ Undo','↶ Geri al'],['redo','↷ Redo','↷ Yinele']]){
      const btn=make('button');btn.type='button';btn.dataset.indicatorEdit=kind;
      btn.addEventListener('click',()=>{
        note.textContent=indicatorChanges.edit({kind}).text;
        syncChanges();
      });
      actions.push({btn,kind,en,tr});historyBar.append(btn);
    }
    historyBar.append(note);body.append(historyBar,builder);
    layerButtons.addEventListener('click',()=>{note.textContent='';syncChanges();});
    presets.addEventListener('click',()=>{note.textContent='';syncChanges();});
  }
  function syncChanges(){
    if(!indicatorChanges||!dlg.open)return;
    const state=indicatorChanges.state();
    const label=state.current?state.current.type+' '+state.current.periods.join(' / '):'';
    builderTitle.textContent=phrase('Custom indicator','Özel gösterge')+(label?' · '+label:'');
    hint.textContent=phrase('Use 2–200 periods. Leave the second blank for one line. A new study replaces the custom layer.',
      '2–200 dönem seç. Tek çizgi için ikinci alanı boş bırak. Yeni seçim özel katmanı değiştirir.');
    kindField.setAttribute('aria-label',phrase('Average type','Ortalama türü'));
    periodA.setAttribute('aria-label',phrase('First period','İlk dönem'));
    periodB.setAttribute('aria-label',phrase('Second period, optional','İkinci dönem, isteğe bağlı'));
    periodB.placeholder=phrase('Optional','İsteğe bağlı');
    apply.textContent=phrase('Apply','Uygula');apply.disabled=!state.custom;
    for(const {btn,kind,en,tr} of actions){
      btn.textContent=phrase(en,tr);btn.disabled=!state[kind];
      btn.title=['all','none'].includes(kind)?phrase('All indicators except trade levels','İşlem seviyeleri hariç tüm göstergeler'):btn.textContent;
    }
  }
  const groups=[['all','All categories','Tüm kategoriler',[]],['trend','Trend','Trend',['sma20','sma50','channelWatch']],['structure','Structure','Yapı',['structure','breaks','liquidity','sweep','mss','ob','fvg','gapLife','ote']],['tools','Levels and tools','Seviyeler ve araçlar',['fib','levels','smt','density','sessions','gann','prior']],['other','Other','Diğer',[]]],category=make('select');category.className='workbench-indicator-category';for(const [id,en,tr] of groups){const option=make('option');option.value=id;option.textContent=phrase(en,tr);category.append(option);}category.setAttribute('aria-label',phrase('Indicator category','İndikatör kategorisi'));category.addEventListener('change',filter);
  bar.append(title,close);dlg.append(bar,tabs,search,category,body,status,favorites.element);
  if(primaryLaunch)strip.append(launch);if(compare)strip.append(compare);
  const replayLaunch=replay?make('button'):null;
  if(replayLaunch){
    replayLaunch.type='button';replayLaunch.className='workbench-replay-launch';
    if(replay.id)replayLaunch.setAttribute('aria-controls',replay.id);
    replayLaunch.addEventListener('click',()=>{
      if(replay.hidden)return;
      replay.open=!replay.open;
      if(replay.open)replay.scrollIntoView({block:'nearest',behavior:'instant'});
      refreshReplay();
    });
    replay.addEventListener('toggle',refreshReplay);
    if(doc.defaultView.MutationObserver)new doc.defaultView.MutationObserver(refreshReplay)
      .observe(replay,{attributes:true,attributeFilter:['hidden']});
    strip.append(replayLaunch);
  }
  if(fullscreen)strip.append(fullscreen);
  function refreshReplay(){
    if(!replayLaunch)return;
    replayLaunch.hidden=replay.hidden;
    replayLaunch.setAttribute('aria-expanded',String(replay.open));
    replayLaunch.textContent=phrase('Replay','Tekrar');
  }
  chart.append(dlg);
  const holders=[layerButtons,presets].map(node=>{const home=doc.createComment('indicator control home');node.before(home);return {node,home};});
  const originallyHidden=new Map();
  function filter(){
    syncChanges();
    allTab.setAttribute('aria-pressed',String(!showFavorites));
    favoritesTab.setAttribute('aria-pressed',String(showFavorites));
    search.hidden=category.hidden=body.hidden=showFavorites;
    favorites.element.hidden=!showFavorites;
    if(showFavorites){status.hidden=true;favorites.refresh();return;}
    const q=search.value.trim().toLocaleLowerCase(doc.documentElement.lang||'en');
    let shown=0;
    for(const button of layerButtons.querySelectorAll('button')){
      decorateLayerControl(button,phrase);
      if(!originallyHidden.has(button))originallyHidden.set(button,button.hidden);
      const key=button.dataset.layer,selected=groups.find(([id])=>id===category.value),listed=groups.some(([id,,,keys])=>id!=='all'&&id!=='other'&&keys.includes(key));button.hidden=originallyHidden.get(button)||Boolean(category.value!=='all'&&(category.value==='other'?listed:!selected?.[3]?.includes(key)))||Boolean(q&&!button.textContent.toLocaleLowerCase(doc.documentElement.lang||'en').includes(q));
      if(!button.hidden)shown++;
    }
    status.textContent=shown?'':phrase('No matching indicators','Eşleşen indikatör yok');
    status.hidden=Boolean(shown);
  }
  function refresh(){
    launch.textContent=title.textContent=phrase('Indicators','İndikatörler');
    launch.setAttribute('aria-label',title.textContent);
    close.textContent=phrase('Close','Kapat');
    allTab.textContent=phrase('All indicators','Tümü');
    favoritesTab.textContent=phrase('Favorites','Favoriler');
    search.placeholder=phrase('Search indicators','İndikatör ara');
    search.setAttribute('aria-label',search.placeholder);category.setAttribute('aria-label',phrase('Indicator category','İndikatör kategorisi'));groups.forEach(([,en,tr],i)=>{category.options[i].textContent=phrase(en,tr);});
    presetsTitle.textContent=phrase('Presets','Hazır görünümler');
    refreshReplay();
    if(dlg.open)filter();
  }
  function restore(){
    if(dlg.open)return;
    search.value='';note.textContent='';builder.open=false;category.value='all';
    for(const [button,hidden] of originallyHidden)button.hidden=hidden;
    originallyHidden.clear();
    for(const {home,node} of holders)home.after(node);
    (restoreTo?.isConnected?restoreTo:launch).focus({preventScroll:true});
    restoreTo=null;showFavorites=false;
  }
  function open(favoritesFirst=false,returnTo=null){
    if(dlg.open)return;
    // Move the layer controls, not the whole parent dialog or analysis state.
    onOpen?.();showFavorites=favoritesFirst;restoreTo=returnTo;
    presetsBox.open=false;presetsBox.append(presets);body.append(presetsBox,layerButtons);
    dlg.showModal();filter();
    if(showFavorites)favorites.focus();
    else if(doc.defaultView.matchMedia('(pointer:coarse), (max-width:600px)').matches)close.focus({preventScroll:true});
    else search.focus();
    return true;
  }
  launch.addEventListener('click',()=>open());
  allTab.addEventListener('click',()=>{showFavorites=false;filter();});
  favoritesTab.addEventListener('click',()=>{showFavorites=true;filter();});
    search.addEventListener('input',filter);
  close.addEventListener('click',()=>dlg.close());
  dlg.addEventListener('close',restore);
  function openBuilder(restore){
    if(!indicatorChanges||!open(false,restore))return;
    builder.open=true;
    const current=indicatorChanges.state().current;
    if(current){kindField.value=current.type;periodA.value=String(current.periods[0]);periodB.value=String(current.periods[1]??'');}
    builderTitle.focus();builder.scrollIntoView({block:'nearest'});
  }
  refresh();return {refresh,syncChanges,openBuilder,openCatalog:restore=>open(false,restore),openFavorites:restore=>open(true,restore)};
}

// Keep the candle canvas first while preserving every original data/status node.
export function mountChartPlotDetails({plot,context,ohlc,provenance,upload,phrase}){
  const chart=plot?.parentElement;
  if(!chart||!context||!chart.contains(context))return null;
  const doc=plot.ownerDocument;
  const details=doc.createElement('details'),title=doc.createElement('summary'),row=doc.createElement('div');
  details.className='workbench-plot-details';row.className='workbench-ohlc-row';
  plot.before(row);
  plot.after(details);details.append(title);
  for(const node of [upload,ohlc])if(node&&chart.contains(node))row.append(node);
  const meta=context.closest('.chart-meta');
  if(meta&&chart.contains(meta)&&!meta.contains(plot)&&!meta.contains(row))details.append(meta);
  else details.append(context);
  if(provenance&&chart.contains(provenance)&&!details.contains(provenance))details.append(provenance);
  const refresh=()=>{
    title.textContent=phrase('Source and chart details','Veri kaynağı ve grafik ayrıntıları');
  };
  refresh();
  return {refresh,details};
}
