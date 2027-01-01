import {createTabAlarmEvents,priceAlarmCard} from './price-alarm-activity.js?v=99570';
import {mountPriceAlarmDashboard} from './price-alarm-dashboard.js?v=100021';
import {closedAlarmReference} from './adam-alert-preview-reference.js?v=99520';
import {captureAlarmFormScope,differentAlarmFormScope,staleUntouchedAlarmCopy} from './adam-alert-form-scope.js?v=99517';
import {summarizePriceAlertStatus} from './adam-alert-status.js?v=99512';
import {armPriceAlert,resumePriceAlert,evaluatePriceAlert} from './price-alert-shadow.js?v=99434';
import {createPriceAlertTone} from './price-alert-tone.js?v=99434';

export function mountPriceAlertPanel(anchor,{phrase,format=String,formatTime=at=>new Date(at).toISOString(),tone=createPriceAlertTone()}={}){
  const doc=anchor.ownerDocument;
  const make=(tag,parent)=>{const el=doc.createElement(tag);parent?.append(el);return el;};
  const panel=make('details',anchor);panel.className='price-alert';panel.hidden=true;
  const summary=make('summary',panel),form=make('form',panel);
  const field=(tag)=>{const label=make('label',form),caption=make('span',label);return [make(tag,label),caption];};
  const [level,levelCaption]=field('input'),[mode,modeCaption]=field('select'),[direction,dirCaption]=field('select');
  level.type='text';level.inputMode='decimal';level.required=true;level.maxLength=32;
  const option=(select,value)=>{const opt=make('option',select);opt.value=value;return opt;};
  const close=option(mode,'close'),touch=option(mode,'touch'),up=option(direction,'up'),down=option(direction,'down');
  const [sound,soundCaption]=field('input');sound.type='checkbox';sound.checked=true;
  const priceError=make('small',form);
  priceError.id='price-alarm-level-error';priceError.hidden=true;priceError.setAttribute('role','alert');
  level.setAttribute('aria-errormessage',priceError.id);
  let levelProblem='';
  const bounds=make('div',form),roof=make('button',bounds),floor=make('button',bounds);
  roof.type=floor.type='button';bounds.hidden=true;
  const help=make('small',form),buttons=make('div',form),arm=make('button',buttons),remove=make('button',buttons);
  const undo=make('button',buttons),draftNotice=make('small',form),originNotice=make('small',form);
  undo.type='button';undo.hidden=true;
  draftNotice.setAttribute('role','status');draftNotice.hidden=true;
  originNotice.setAttribute('role','status');originNotice.hidden=true;
  arm.type='submit';remove.type='button';
  const output=make('output',panel);output.setAttribute('aria-live','polite');
  let formDraftRevision=0,undoCopy=null,ownedCopy=null,manualOrigin=null;
  let confirmation=null,removal=null,lastQuote=null,lastQuoteStream=null;
  let chart=null,current=null, fired=null, unavailableTone=false, stream=null, locale=null,armVersion=0,band=null;
  const set=(node,msg)=>{if(node.textContent!==msg)node.textContent=msg;};
  const alarmEvents=createTabAlarmEvents();
  const dashboard=mountPriceAlarmDashboard(form,{phrase,format,formatTime,onNew(){
    panel.open=true;level.focus({preventScroll:true});level.scrollIntoView({block:'nearest',behavior:'instant'});
  }});
  const matching=()=>chart&&current&&['symbol','interval','source'].every(k=>chart[k]===current[k]);
  // The output describes the active alarm. A rejected edit is a separate
  // field message, so a chart refresh or actual crossing cannot erase it.
  function showPriceError(problem){
    levelProblem=problem;
    level.setAttribute('aria-invalid',String(Boolean(problem)));
    priceError.hidden=!problem;
    set(priceError,!problem?'':problem==='size'?
      phrase('This level exceeds 32 characters. Enter a price manually or choose another level.',
        'Bu seviye 32 karakteri aşıyor. Fiyatı elle gir veya başka bir seviye seç.'):
      phrase('Enter one positive price without a thousands separator.','Binlik ayırıcı kullanmadan pozitif bir fiyat gir.'));
  }
  function labels(){
    showPriceError(levelProblem);
    set(summary,phrase('Price alarm','Fiyat alarmı'));
    set(levelCaption,phrase('Price','Fiyat'));
    set(modeCaption,phrase('Condition','Koşul'));
    set(dirCaption,phrase('Direction','Yön'));
    set(close,phrase('On candle close','Mum kapanışında öt'));
    set(touch,phrase('On touch','Temasta öt'));
    set(up,phrase('Upwards','Yukarı'));
    set(down,phrase('Downwards','Aşağı'));
    set(soundCaption,phrase('Play sound','Ses çalsın'));
    set(remove,phrase('Delete alarm','Alarmı sil'));
    set(undo,phrase('Undo copied settings','Aktarımı geri al'));
    set(help,phrase('One shot. Works only while this chart is open and active.','Tek seferlik. Yalnız bu grafik açık ve etkin kalırken çalışır.'));
  }
  function matchesUndo(){
    return Boolean(undoCopy&&chart?.ready&&!current&&chart.key===undoCopy.key&&
      formDraftRevision===undoCopy.revision&&level.value===undoCopy.price&&
      mode.value===undoCopy.mode&&direction.value===undoCopy.direction);
  }
  function clearDraftUndo(){
    undoCopy=null;undo.hidden=true;draftNotice.hidden=true;set(draftNotice,'');
  }
  const formOrigin=()=>manualOrigin??ownedCopy?.scope;
  const staleFormOrigin=()=>Boolean(level.value.trim()&&differentAlarmFormScope(formOrigin(),chart));
  function renderFormOrigin(){
    const stale=staleFormOrigin(),origin=formOrigin();
    arm.disabled=!chart?.ready||stale||levelProblem==='size';
    originNotice.hidden=!stale;
    set(originNotice,stale?phrase('This price was entered on a different chart. Enter a price for this chart to set the alarm.',
      'Bu fiyat başka bir grafikte girildi. Alarmı kurmak için bu grafikte fiyatı yeniden gir.')+' · '+
      [origin.symbol,origin.interval+phrase('m',' dk'),origin.source].join(' · '):'');
  }
  function redraw(){
    renderFormOrigin();
    if(!matchesUndo()&&undoCopy)clearDraftUndo();
    undo.hidden=!matchesUndo();
    const permitted=Boolean(chart?.ready);
    panel.hidden=!chart&&!current;
    const touchEnabled=Boolean(chart?.source==='biquote');
    touch.disabled=!touchEnabled;
    if(!touchEnabled&&mode.value==='touch')mode.value='close';
    remove.disabled=!current;
    bounds.hidden=!permitted||!band;
    if(band){
      set(roof,phrase('Use roof','Çatıyı seç')+' · '+format(band.roof));
      set(floor,phrase('Use floor','Zemini seç')+' · '+format(band.floor));
    }
    set(arm,current?phrase('Set again','Yeniden kur'):phrase('Set alarm','Alarmı kur'));
    const where=current?current.symbol+' · '+current.interval+phrase('m',' dk')+' · '+format(current.level,current.symbol):'';
    const message=!current?'':fired?
      phrase('Alarm fired: ','Alarm çaldı: ')+where+(unavailableTone?phrase(' (visual only)',' (yalnız görsel)'):''):
      !matching()||!permitted?phrase('Alarm paused: ','Alarm bekliyor: ')+where:phrase('Alarm set: ','Alarm kurulu: ')+where+
        (unavailableTone?phrase(' (visual only)',' (yalnız görsel)'):'');
    set(output,message);
    dashboard.update({ready:permitted,current:priceAlarmCard(current,chart,fired,{visualOnly:unavailableTone}),records:alarmEvents.read()});
  }
  async function activate(raw,selected,side,wantsSound,baseline=selected==='close'?chart?.baseline:freshAlarmBaseline({mode:'touch'},Date.now())){
    if(!chart?.ready)return null;
    if(!/^\d+(?:[.,]\d+)?$/.test(raw)||!Number.isFinite(Number(raw.replace(',','.')))||Number(raw.replace(',','.'))<=0){
      showPriceError('invalid');
      return;
    }
    if(selected==='touch'&&chart.source!=='biquote')return;
    const candidate=armPriceAlert({symbol:chart.symbol,source:chart.source,interval:chart.interval,
      basis:selected==='touch'?'mid':'provider-close',mode:selected,level:Number(raw.replace(',','.')),direction:side},
      Date.now(),baseline);
    if(!candidate)return;
    showPriceError('');
    confirmation=null;ownedCopy=null;clearDraftUndo();
    const version=++armVersion;current=candidate;fired=null;unavailableTone=!wantsSound;
    // The first quote after arming may cross the last verified price. Only
    // use that prior sample on its own live stream; reconnects start afresh.
    stream=selected==='touch'&&baseline===lastQuote?lastQuoteStream:null;
    tone.mute();
    const permission=wantsSound?tone.enable():false;
    redraw();
    if(wantsSound&&!await permission&&version===armVersion){
      unavailableTone=true;redraw();
    }
  }
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(staleFormOrigin()||levelProblem==='size'){renderFormOrigin();return;}
    void activate(level.value.trim(),mode.value,direction.value,sound.checked);
  });
  function removeCurrent(){
    confirmation=null;removal=null;ownedCopy=null;clearDraftUndo();
    armVersion++;current=null;fired=null;tone.mute();redraw();
  }
  remove.addEventListener('click',removeCurrent);
  undo.addEventListener('click',()=>{
    if(!matchesUndo()){clearDraftUndo();return;}
    level.value='';showPriceError('');mode.value='close';direction.value='up';
    formDraftRevision++;ownedCopy=null;manualOrigin=null;clearDraftUndo();renderFormOrigin();
    set(draftNotice,phrase('Copied settings cleared. No alarm was changed.','Aktarılan ayarlar geri alındı. Alarm değiştirilmedi.'));
    draftNotice.hidden=false;
    level.focus();
  });
  function update(next,{language}={}){
    const before=chart;chart=next;
    if(!next?.ready||before?.key!==next.key){band=null;confirmation=null;removal=null;lastQuote=null;lastQuoteStream=null;clearDraftUndo();}
    if(locale!==language){locale=language;labels();}
    if(!current&&staleUntouchedAlarmCopy(ownedCopy,next,{revision:formDraftRevision,price:level.value,
      mode:mode.value,direction:direction.value})){
      level.value='';showPriceError('');mode.value='close';direction.value='up';
      formDraftRevision++;ownedCopy=null;manualOrigin=null;clearDraftUndo();
      set(draftNotice,phrase('Copied settings were cleared because the chart changed. No alarm was changed.',
        'Grafik değiştiği için aktarılan ayarlar temizlendi. Alarm değiştirilmedi.'));
      draftNotice.hidden=false;
    }
    if(current?.state==='armed'&&before?.ready&&(!chart?.ready||chart.key!==before.key)){
      current=resumePriceAlert(current,Date.now());stream=null;
    }
    redraw();
  }
  function forgetQuoteReference(key){
    if(chart?.key!==key||chart.source!=='biquote')return;
    lastQuote=null;lastQuoteStream=null;
    // Once the quote stream ends, only a new touch preview can be confirmed.
    // Closed candles and already-armed alerts are independent.
    if(confirmation?.mode==='touch')confirmation=null;
  }
  function feed(sample,streamToken){
    if(streamToken&&chart?.ready&&sample?.key===chart.key&&sample?.kind==='quote'&&sample?.verified===true&&
       sample.online!==false&&!sample.replay&&sample.basis==='mid'&&sample.symbol===chart.symbol&&
       sample.source===chart.source&&sample.interval===chart.interval&&Number.isSafeInteger(sample.at)&&
       Number.isFinite(sample.price)&&sample.price>0){
      if(!lastQuote||sample.at>lastQuote.at){lastQuote=sample;lastQuoteStream=streamToken;}
      if(confirmation?.mode==='touch'&&sample.at>=confirmation.baselineAt&&!eligibleSide(sample,confirmation))confirmation=null;
    }
    if(!chart?.ready||current?.state!=='armed'||!matching()||sample.key!==chart.key||sample.kind!==(current.mode==='touch'?'quote':'closed'))return;
    if(sample.kind==='quote'){
      if(!streamToken)return;
      if(stream&&stream!==streamToken)current=resumePriceAlert(current,sample.at-1);
      stream=streamToken;
    }
    const result=evaluatePriceAlert(current,sample,Date.now());
    current=result.alert;
    if(result.event){
      fired=result.event;unavailableTone=!tone.play();
      alarmEvents.record(priceAlarmCard(current,chart,fired,{visualOnly:unavailableTone}));
      redraw();
    }
  }
  function draftSlot(scope){
    if(!scope||!chart?.ready||panel.hidden||current||levelProblem||!chart.key||
      ['symbol','interval','source'].some(key=>chart[key]!==scope[key])||
      level.value!==''||mode.value!=='close'||direction.value!=='up')return null;
    return JSON.stringify([chart.key,formDraftRevision]);
  }
  for(const control of [level,mode,direction]){
    for(const event of ['input','change'])control.addEventListener(event,()=>{
      const priceEdited=control===level&&event==='input';
      if(priceEdited)showPriceError('');
      if(!level.value.trim())manualOrigin=null;
      else if(priceEdited||!manualOrigin)manualOrigin=priceEdited?
        captureAlarmFormScope(chart):ownedCopy?.scope??captureAlarmFormScope(chart);
      formDraftRevision++;ownedCopy=null;clearDraftUndo();renderFormOrigin();
    });
  }
  sound.addEventListener('change',()=>{confirmation=null;formDraftRevision++;});
  function freshAlarmBaseline(preview,now){
    const sample=preview.mode==='close'?chart?.baseline:lastQuoteStream?lastQuote:null;
    const span=Number(chart?.interval)*60000;
    if(!sample||!Number.isSafeInteger(sample.at)||sample.at<=0||sample.at>now||
       !Number.isFinite(sample.price)||sample.price<=0||
       (preview.mode==='close'?sample.kind!=='closed'||sample.basis!=='provider-close'||
       sample.accepted!==true||sample.verified!==true||sample.discontinuous!==false||sample.at%span!==0||
       now-sample.at>span+75000:now-sample.at>15000))return null;
    if(sample.key!==chart.key||sample.symbol!==chart.symbol||sample.interval!==chart.interval||
       sample.source!==chart.source)return null;
    return sample;
  }
  const eligibleSide=(sample,preview)=>preview.direction==='up'?sample.price<preview.level:sample.price>preview.level;
  const alarmSignature=(preview)=>JSON.stringify([preview.symbol,preview.source,preview.interval,
    preview.mode,preview.direction,preview.level,preview.asInput]);
  function prepareConfirmation(scope,slot,preview){
    confirmation=null;
    if(!slot||draftSlot(scope)!==slot||!validDraft(preview))return null;
    const now=Date.now(),reference=freshAlarmBaseline(preview,now);
    if(!reference||!eligibleSide(reference,preview))return null;
    const ticket={};confirmation={ticket,slot,signature:alarmSignature(preview),at:now,
      baselineAt:reference.at,baselinePrice:reference.price,sound:sound.checked,armVersion,
      mode:preview.mode,direction:preview.direction,level:preview.level};
    return ticket;
  }
  function confirmPreview(scope,ticket,preview){
    const saved=confirmation;
    confirmation=null;
    const now=Date.now();
    if(!ticket||ticket!==saved?.ticket||now<saved.at||now-saved.at>90000||saved.armVersion!==armVersion||
       sound.checked!==saved.sound||draftSlot(scope)!==saved.slot||!validDraft(preview)||
       alarmSignature(preview)!==saved.signature)return {kind:'changed'};
    const reference=freshAlarmBaseline(preview,now);
    if(!reference||reference.at!==saved.baselineAt||reference.price!==saved.baselinePrice){
      // New same-side quotes are routine; a changed close requires a new preview.
      if(preview.mode!=='touch'||!reference||reference.at<saved.baselineAt||!eligibleSide(reference,preview))
        return {kind:'reference-changed'};
    }
    if(!eligibleSide(reference,preview))return {kind:'reference-changed'};
    const before=armVersion;
    void activate(preview.asInput,preview.mode,preview.direction,saved.sound,reference);
    const verified=summarizePriceAlertStatus(chart,current,scope,{visualOnly:unavailableTone});
    if(armVersion!==before+1||verified.kind!=='armed'||verified.level!==preview.level||
       verified.mode!==preview.mode||verified.direction!==preview.direction)return {kind:'changed'};
    level.value=preview.asInput;mode.value=preview.mode;direction.value=preview.direction;
    formDraftRevision++;manualOrigin=captureAlarmFormScope(chart);renderFormOrigin();
    return {kind:'armed',status:verified,scope};
  }
  function removalStatus(scope){
    if(!scope||!chart?.key||!chart.ready||panel.hidden||remove.disabled||!matching()||
       ['symbol','interval','source'].some(key=>chart[key]!==scope[key]))return null;
    const status=summarizePriceAlertStatus(chart,current,scope,{visualOnly:unavailableTone});
    return status.kind==='armed'?status:null;
  }
  const removeIdentity=status=>JSON.stringify([status.level,status.mode,status.direction]);
  function prepareRemoval(scope){
    removal=null;
    const status=removalStatus(scope);
    if(!status)return null;
    const ticket={};
    removal={ticket,key:chart.key,version:armVersion,identity:removeIdentity(status),at:Date.now()};
    return {ticket,status};
  }
  function confirmRemoval(scope,ticket){
    const saved=removal;
    removal=null;
    const now=Date.now(),status=removalStatus(scope);
    if(!ticket||ticket!==saved?.ticket||!status||chart.key!==saved.key||armVersion!==saved.version||
       removeIdentity(status)!==saved.identity||now<saved.at||now-saved.at>90000)return false;
    removeCurrent();
    return current===null&&remove.disabled;
  }
  function validDraft(preview){
    return preview&&['touch','close'].includes(preview.mode)&&['up','down'].includes(preview.direction)&&
      (preview.mode!=='touch'||chart?.source==='biquote')&&typeof preview.asInput==='string'&&
      /^\d{1,12}(?:\.\d{1,8})?$/.test(preview.asInput)&&Number.isFinite(preview.level)&&
      preview.level>0&&Number(preview.asInput)===preview.level;
  }
  function transferDraft(scope,token,preview){
    if(typeof token!=='string'||token!==draftSlot(scope)||!validDraft(preview))return false;
    confirmation=null;
    level.value=preview.asInput;
    mode.value=preview.mode;
    direction.value=preview.direction;
    formDraftRevision++;
    panel.open=true;
    const copied=level.value===preview.asInput&&mode.value===preview.mode&&direction.value===preview.direction;
    if(copied){
      showPriceError('');
      undoCopy={key:chart.key,revision:formDraftRevision,price:level.value,mode:mode.value,direction:direction.value};
      ownedCopy={...undoCopy,scope:captureAlarmFormScope(chart)};manualOrigin=null;renderFormOrigin();
      draftNotice.hidden=true;set(draftNotice,'');undo.hidden=false;
    }
    return copied;
  }
  function choose(price,side){
    if(chart?.ready&&Number.isFinite(price)&&price>0){
      // The manual parser deliberately refuses exponents and grouping. Never
      // truncate a preset or arm the previous draft after a failed copy.
      const raw=price.toLocaleString('en-US',{notation:'standard',useGrouping:false,maximumSignificantDigits:17});
      confirmation=null;
      if(raw.length>level.maxLength||Number(raw)!==price){
        showPriceError('size');renderFormOrigin();level.focus();return;
      }
      formDraftRevision++;ownedCopy=null;clearDraftUndo();showPriceError('');
      level.value=raw;direction.value=side;manualOrigin=captureAlarmFormScope(chart);
      renderFormOrigin();panel.open=true;level.focus();
    }
  }
  roof.addEventListener('click',()=>choose(band?.roof,'up'));
  floor.addEventListener('click',()=>choose(band?.floor,'down'));
  return {element:panel,update,feed,forgetQuoteReference,draftSlot,transferDraft,prepareConfirmation,confirmPreview,prepareRemoval,confirmRemoval,previewReference(scope,preview){
    return chart?.ready&&scope&&['symbol','interval','source'].every(key=>scope[key]===chart[key])?
      closedAlarmReference(scope,preview,chart.baseline,{now:Date.now()}):null;
  },readStatus(scope,readable){
    return summarizePriceAlertStatus(chart,current,scope,{visualOnly:unavailableTone,readable});
  },boundaries(value){band=chart?.ready&&value&&Number.isFinite(value.roof)&&
    Number.isFinite(value.floor)&&value.roof>value.floor&&value.floor>0?value:null;redraw();}};
}
