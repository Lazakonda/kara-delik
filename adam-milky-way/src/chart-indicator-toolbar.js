import {mountIndicatorFavoritePanel} from './adam-indicator-favorite-panel.js?v=99658';
// Distinct glyph families; the existing full label remains the search/a11y name.
const categories=[
  ['all','All categories','Tüm kategoriler',[]],
  ['trend','Trend','Trend',['sma20','sma50','channelWatch']],
  ['structure','Structure','Yapı',['structure','breaks','liquidity','sweep','mss','ob','fvg','gapLife','ote']],
  ['tools','Levels and tools','Seviyeler ve araçlar',['fib','levels','smt','density','sessions','gann','prior']],
  ['other','Other','Diğer',[]],
];
const synonyms={fib:'fibo retracement',ob:'orderblock emir blogu',fvg:'fair value gap adil deger boslugu',
  breaks:'break of structure karakter degisimi kirilim',liquidity:'likidite',channelWatch:'cati zemin kanal',
  gapLife:'fair value gap',sma20:'basit hareketli ortalama simple moving average',sma50:'basit hareketli ortalama simple moving average',
  sessions:'seans oturum',prior:'new york',sweep:'likidite liquidity sweep',mss:'market structure shift',
  ote:'optimal trade entry',levels:'entry stop loss take profit hedef giris'};
const normalizeSearch=value=>String(value).toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD')
  .replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
export function matchesCatalog(id,label,category,query){
  const group=categories.find(([,,,keys])=>keys.includes(id))?.[0]??'other';
  if(category!=='all'&&group!==category)return false;
  const names=[id,label,...(indicatorCards[id]?.slice?.(0,2)??[])].map(normalizeSearch);
  const words=[...names,normalizeSearch(synonyms[id]??'')].join(' ');
  // Compact named labels only; joining all keywords made ‘MSS market’ match SMA.
  return normalizeSearch(query).split(' ').every(token=>words.includes(token)||names.some(name=>name.replaceAll(' ','').includes(token)));
}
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
    for(const value of ['EMA','SMA','BB']){
      const option=make('option');option.value=value;option.textContent=value==='BB'?'Bollinger':value;kindField.append(option);
    }
    for(const field of [periodA,periodB]){
      field.type='number';field.min='2';field.max='200';field.inputMode='numeric';field.step='1';
    }
    periodA.value='9';periodA.required=true;periodB.value='21';apply.type='button';
    builderRow.append(kindField,periodA,periodB,apply);
    builder.append(builderTitle,hint,builderRow);
    let savedPeriods=null;
    kindField.addEventListener('change',()=>{
      if(kindField.value==='BB'){
        savedPeriods=[periodA.value,periodB.value];
        periodA.value='20';periodB.value='';periodB.disabled=true;periodB.hidden=true;
      }else if(savedPeriods){
        [periodA.value,periodB.value]=savedPeriods;
        savedPeriods=null;periodB.disabled=false;periodB.hidden=false;
      }
      syncChanges();
    });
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
        const filtered=category.value!=='all'||search.value.trim();
        const batch=filtered&&['all','none'].includes(kind);
        const ids=batch?visibleIds():[];
        if(batch&&!ids.length)return;
        note.textContent=indicatorChanges.edit(batch?{kind:'group',ids,enabled:kind==='all'}:{kind}).text;
        syncChanges();
      });
      actions.push({btn,kind,en,tr});historyBar.append(btn);
    }
    historyBar.append(note);body.append(historyBar,builder);
    layerButtons.addEventListener('click',()=>{note.textContent='';syncChanges();});
    presets.addEventListener('click',()=>{note.textContent='';syncChanges();});
  }
  function visibleButtons(){
    return [...layerButtons.querySelectorAll('button[data-layer]')].filter(b=>!b.hidden);
  }
  function visibleIds(){
    return visibleButtons().filter(b=>!b.disabled&&b.dataset.layer!=='levels'&&
      Object.hasOwn(indicatorCards,b.dataset.layer)).map(b=>b.dataset.layer);
  }
  function updateCount(){
    const visible=visibleButtons();
    count.textContent=visible.length+phrase(' results · ',' sonuç · ')+
      visible.filter(b=>b.getAttribute('aria-pressed')==='true').length+phrase(' active',' açık');
    reset.hidden=category.value==='all'&&!search.value.trim();
  }
  function syncChanges(){
    if(dlg.open)updateCount();
    if(!indicatorChanges||!dlg.open)return;
    const state=indicatorChanges.state();
    const label=state.current?state.current.type+' '+state.current.periods.join(' / '):'';
    builderTitle.textContent=phrase('Custom indicator','Özel gösterge')+(label?' · '+label:'');
    hint.textContent=phrase('Use 2–200 periods. Leave the second blank for one line. A new study replaces the custom layer.',
      '2–200 dönem seç. Tek çizgi için ikinci alanı boş bırak. Yeni seçim özel katmanı değiştirir.');
    if(kindField.value==='BB')hint.textContent=phrase('Bollinger bands · SMA ±2 standard deviations. Replaces the custom layer.',
      'Bollinger bantları · SMA ±2 standart sapma. Özel katmanın yerine geçer.');
    kindField.setAttribute('aria-label',phrase('Indicator type','Gösterge türü'));
    periodA.setAttribute('aria-label',phrase('First period','İlk dönem'));
    periodB.setAttribute('aria-label',phrase('Second period, optional','İkinci dönem, isteğe bağlı'));
    periodB.placeholder=phrase('Optional','İsteğe bağlı');
    apply.textContent=phrase('Apply','Uygula');apply.disabled=!state.custom;
    for(const {btn,kind,en,tr} of actions){
      btn.textContent=phrase(en,tr);btn.disabled=!state[kind];
      if(['all','none'].includes(kind)&&(category.value!=='all'||search.value.trim())){
        const enable=kind==='all',ids=visibleIds();
        btn.textContent=enable?phrase('Enable results','Sonuçları kur'):phrase('Hide results','Sonuçları kapat');
        btn.disabled=!state.custom||!visibleButtons().some(b=>ids.includes(b.dataset.layer)&&
          (b.getAttribute('aria-pressed')==='true')!==enable);
        btn.title=phrase('Only filtered indicators. Trade levels stay unchanged.',
          'Yalnızca eşleşen göstergeler. İşlem seviyeleri korunur.');
        continue;
      }
      btn.title=['all','none'].includes(kind)?phrase('All indicators except trade levels','İşlem seviyeleri hariç tüm göstergeler'):btn.textContent;
    }
  }
  const filters=make('div'),category=make('select'),count=make('span'),reset=make('button');
  filters.className='mw-indicator-filters';category.className='workbench-indicator-category';
  count.setAttribute('role','status');count.setAttribute('aria-atomic','true');reset.type='button';
  for(const [id] of categories){
    const option=make('option');option.value=id;category.append(option);
  }
  category.addEventListener('change',()=>{note.textContent='';filter();});
  reset.addEventListener('click',()=>{
    search.value='';category.value='all';note.textContent='';filter();search.focus();
  });
  filters.append(search,category,count,reset);
  bar.append(title,close);dlg.append(bar,tabs,filters,body,status,favorites.element);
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
    allTab.setAttribute('aria-pressed',String(!showFavorites));
    favoritesTab.setAttribute('aria-pressed',String(showFavorites));
    filters.hidden=search.hidden=category.hidden=body.hidden=showFavorites;
    favorites.element.hidden=!showFavorites;
    if(showFavorites){status.hidden=true;favorites.refresh();return;}
    const q=search.value.trim().toLocaleLowerCase(doc.documentElement.lang||'en');
    let shown=0;
    for(const button of layerButtons.querySelectorAll('button')){
      decorateLayerControl(button,phrase);
      if(!originallyHidden.has(button))originallyHidden.set(button,button.hidden);
      button.hidden=originallyHidden.get(button)||!matchesCatalog(button.dataset.layer,button.textContent,category.value,q);
      if(!button.hidden)shown++;
    }
    if(indicatorChanges)syncChanges();else updateCount();
    status.textContent=shown?'':phrase('No matching indicators','Eşleşen indikatör yok');
    status.hidden=Boolean(shown);
  }
  function refresh(){
    launch.textContent=title.textContent=phrase('Indicators','İndikatörler');
    launch.setAttribute('aria-label',title.textContent);
    close.textContent=phrase('Close','Kapat');
    allTab.textContent=phrase('All indicators','Tümü');
    favoritesTab.textContent=phrase('Favorites','Favoriler');
    reset.textContent=phrase('Reset filters','Filtreleri temizle');
    search.placeholder=phrase('Search indicators','İndikatör ara');
    search.setAttribute('aria-label',search.placeholder);category.setAttribute('aria-label',phrase('Indicator category','İndikatör kategorisi'));categories.forEach(([,en,tr],i)=>{category.options[i].textContent=phrase(en,tr);});
    presetsTitle.textContent=phrase('Presets','Hazır görünümler');
    refreshReplay();
    if(dlg.open)filter();
  }
  function restore(){
    if(dlg.open)return;
    search.value='';note.textContent='';builder.open=false;category.value='all';
    for(const [button,hidden] of originallyHidden)button.hidden=hidden;
    originallyHidden.clear();
    if(dlg.parentNode!==chart)chart.append(dlg);
    for(const {home,node} of holders)home.after(node);
    (restoreTo?.isConnected?restoreTo:launch).focus({preventScroll:true});
    restoreTo=null;showFavorites=false;
  }
  function open(favoritesFirst=false,returnTo=null){
    if(dlg.open)return;
    // Move the layer controls, not the whole parent dialog or analysis state.
    onOpen?.();showFavorites=favoritesFirst;restoreTo=returnTo;
    presetsBox.open=false;presetsBox.append(presets);body.append(presetsBox,layerButtons);
    // On a phone, the active conversation hides the entire chart. A modal
    // inside that hidden subtree can capture focus without being visible.
    if(chart.closest('.reader-open')&&doc.defaultView.matchMedia('(max-width:760px)').matches)
      (chart.closest('.workbench-shell')??doc.body).append(dlg);
    dlg.showModal();filter();
    if(showFavorites)favorites.focus();
    else if(doc.defaultView.matchMedia('(pointer:coarse), (max-width:600px)').matches)close.focus({preventScroll:true});
    else search.focus();
    return true;
  }
  launch.addEventListener('click',()=>open());
  allTab.addEventListener('click',()=>{showFavorites=false;filter();});
  favoritesTab.addEventListener('click',()=>{showFavorites=true;filter();});
  search.addEventListener('input',()=>{note.textContent='';filter();});
  close.addEventListener('click',()=>dlg.close());
  dlg.addEventListener('close',restore);
  function filterCatalog(request,restore){
    if(!request||!['search','category','reset'].includes(request.kind)||
       request.kind==='search'&&(typeof request.query!=='string'||!request.query.trim()||request.query.length>50)||
       request.kind==='category'&&!categories.some(([id])=>id===request.category))return null;
    if(request.kind==='reset'&&!dlg.open)return {cleared:true};
    if(!dlg.open&&!open(false,restore))return null;
    showFavorites=false;
    if(request.kind==='search')search.value=request.query;
    else if(request.kind==='category')category.value=request.category;
    else{search.value='';category.value='all';}
    note.textContent='';filter();
    return dlg.open&&!body.hidden?{count:visibleButtons().length,cleared:request.kind==='reset'}:null;
  }
  function openBuilder(restore){
    if(!indicatorChanges||!open(false,restore))return;
    builder.open=true;
    const current=indicatorChanges.state().current;
    if(current){kindField.value=current.type;periodA.value=String(current.periods[0]);periodB.value=String(current.periods[1]??'');}
    builderTitle.focus();builder.scrollIntoView({block:'nearest'});
  }
  refresh();return {refresh,syncChanges,openBuilder,filterCatalog,listFavorites:favorites.list,editFavorite:favorites.edit,openCatalog:restore=>open(false,restore),openFavorites:restore=>open(true,restore)};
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
