import {checkScreenshotFile,checkScreenshotDimensions,screenshotHeaderMatches} from './screenshot-input.js?v=99837';
import {readImageIdentity} from './image-identity.js?v=99148';
import {withinRequestBudget} from './request-budget.js?v=99188';

// Only bind a timeframe found next to an unambiguous catalog ticker.
// Titles, toolbar periods on their own, and conflicting headers need a choice.
export function chartFromHeading(heading,instruments,intervals){
  const found=readImageIdentity(heading,instruments);
  const symbol=found?.instrument?.name??'';
  const interval=intervals.includes(found?.interval)?found.interval:'';
  const code=found?.instrument?.code?.toUpperCase();
  const exact=code&&String(heading).toUpperCase().split(/\r?\n/).some(row=>
    row.replace(/([A-Z]{3})\s*\/\s*([A-Z]{3})/g,'$1$2').split(/[^A-Z0-9]+/).some(word=>word===code||word===code+'M'));
  return {symbol,interval,auto:Boolean(exact&&interval&&!found?.ambiguous&&found?.timeframeReading==='image')};
}

export async function readLocalHeading(file,signal,detect){
  if(checkScreenshotFile(file))throw Error('file');
  const url=URL.createObjectURL(file);
  try{
    const image=new Image();
    image.src=url;
    await withinRequestBudget([signal],8000,()=>image.decode());
    if(checkScreenshotDimensions(image.naturalWidth,image.naturalHeight))throw Error('dimensions');
    return await withinRequestBudget([signal],30000,s=>detect(image,s));
  }finally{URL.revokeObjectURL(url);}
}

// All asynchronous results belong to a single chart and a single file choice.
export function mountImageRoute({pane,phrase,instruments,intervals,detect,owner,open,resolve,read=readLocalHeading}){
  const doc=pane.ownerDocument,make=tag=>doc.createElement(tag);
  const box=make('section'),status=make('span'),controls=make('div'),symbol=make('input'),
    period=make('select'),go=make('button'),close=make('button');
  box.className='adam-image-route';box.hidden=controls.hidden=true;
  status.setAttribute('role','status');
  go.type=close.type='button';close.textContent='×';
  symbol.type='text';symbol.maxLength=32;symbol.autocomplete='off';symbol.placeholder='BTC/USD';
  controls.append(symbol,period,go);box.append(status,close,controls);
  pane.querySelector('.adam-context-row').after(box);
  let job=null,inferredPeriodOwner='';
  // A time read beside one ticker is not evidence for a different ticker.
  function dropInferredPeriod(name){
    if(inferredPeriodOwner&&name!==inferredPeriodOwner){
      period.value='';inferredPeriodOwner='';
    }
  }
  const valid=current=>current===job&&!current.signal.aborted&&!pane.hidden;
  function dismiss(){
    job?.abort();job=null;box.hidden=controls.hidden=true;
    status.textContent=symbol.value=inferredPeriodOwner='';period.replaceChildren();
  }
  function notice(message){status.textContent=message;box.hidden=false;}
  function choose(hint={},message){
    controls.hidden=false;
    const values=intervals();
    period.replaceChildren();
    for(const value of ['',...values]){
      const option=make('option');option.value=value;
      option.textContent=value?value+phrase('m',' dk'):phrase('Period','Süre');period.append(option);
    }
    symbol.value=hint.symbol??'';period.value=hint.interval??'';
    inferredPeriodOwner=period.value?symbol.value:'';
    symbol.setAttribute('aria-label',phrase('Symbol','Sembol'));
    period.setAttribute('aria-label',phrase('Timeframe','Zaman dilimi'));
    go.textContent=phrase('Open chart','Grafiği aç');
    notice(message??phrase('Check the symbol and timeframe.','Sembol ve süreyi kontrol et.'));
  }
  async function route(hint,current){
    if(!valid(current))return;
    const origin=owner();
    controls.hidden=true;
    const label=hint.symbol+' · '+hint.interval+phrase('m',' dk');
    notice(label+phrase(' · Loading candles…',' · Mumlar yükleniyor…'));
    let result;
    try{result=await open(hint,current.signal,()=>valid(current),()=>owner()===origin);}catch{result='failed';}
    if(!valid(current))return;
    if(result==='ready'){
      notice(label+phrase(' · Chart open',' · Grafik açıldı'));
      doc.defaultView.setTimeout(()=>{if(job===current)dismiss();},4500);
    }else choose(hint,result==='changed'?phrase('The chart changed. Confirm the selection.','Grafik değişti. Seçimini kontrol et.'):
      phrase('Candles unavailable. Check the chart and try again.','Mumlar alınamadı. Seçimini kontrol edip tekrar dene.'));
  }
  async function load(file){
    dismiss();
    const current=job=new AbortController(),before=owner();
    close.setAttribute('aria-label',phrase('Cancel image lookup','Görsel aramayı kapat'));
    if(checkScreenshotFile(file)){
      notice(phrase('Choose a supported screenshot up to 12 MB.','En çok 12 MB boyutunda bir grafik görseli seç.'));return;
    }
    notice(phrase('Reading symbol and timeframe locally…','Sembol ve süre cihazda okunuyor…'));
    try{
      const matches=await withinRequestBudget([current.signal],4000,()=>screenshotHeaderMatches(file)).catch(()=>false);
      if(!valid(current))return;
      if(!matches){
        notice(phrase('The file contents do not match a supported image.','Dosya içeriği desteklenen bir görselle eşleşmiyor.'));return;
      }
      const heading=await read(file,current.signal,detect);
      if(!valid(current))return;
      const hint=chartFromHeading(heading,instruments,intervals());
      if(hint.auto&&before===owner())await route(hint,current);
      else choose(hint);
    }catch{
      if(valid(current))choose({},phrase('Couldn’t read the header. Enter the chart details.','Başlık okunamadı. Sembol ve süreyi seç.'));
    }
  }
  function submit(){
    if(controls.hidden||!job)return;
    const name=resolve(symbol.value.trim());
    dropInferredPeriod(name);
    if(!name||!intervals().includes(period.value)){
      notice(phrase('Select a listed symbol and a supported period.','Listede olan bir sembol ve geçerli süre seç.'));
      (!name?symbol:period).focus();return;
    }
    void route({symbol:name,interval:period.value},job);
  }
  symbol.addEventListener('input',()=>dropInferredPeriod(resolve(symbol.value.trim())));
  period.addEventListener('change',()=>{inferredPeriodOwner='';});
  close.addEventListener('click',dismiss);go.addEventListener('click',submit);
  box.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dismiss();}
    if(e.key==='Enter'&&e.target===symbol){e.preventDefault();submit();}
  });
  function receive(event){
    const files=event.clipboardData?.files??event.dataTransfer?.files??[];
    const file=[...files].find(item=>item.type.startsWith('image/'));
    if(!file||pane.hidden)return;
    event.preventDefault();event.stopPropagation();void load(file);
  }
  pane.addEventListener('dragover',e=>{if(e.dataTransfer?.types.includes('Files'))e.preventDefault();});
  pane.addEventListener('drop',receive,true);pane.addEventListener('paste',receive,true);
  const observer=new MutationObserver(()=>{if(pane.hidden)dismiss();});
  observer.observe(pane,{attributes:true,attributeFilter:['hidden']});
  return {load,dismiss};
}
