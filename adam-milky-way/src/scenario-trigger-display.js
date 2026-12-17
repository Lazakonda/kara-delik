import {pendingScenarioStep} from './scenario-plan-view.js?v=99342';
import {scenarioExecutionMath} from './scenario-execution-math.js?v=99126';
import {measuredScenarioCopy} from './scenario-structures.js?v=99184';
// A presentation of the accepted chart decision, not a second signal engine.
const pending=new Set(['waiting','retested']);
const positive=n=>Number.isFinite(n)&&n>0;
export function scenarioTriggerDisplay({plan,decision,adaptiveTrigger,openCandle,validUntil,now,automatic=false,cost=0}={}){
  const step=Number(plan?.interval)*60;
  if(![300,3600,14400].includes(step)||![1,-1].includes(plan.direction)||
    !Number.isFinite(now)||!Number.isSafeInteger(plan.closedAt)||!Number.isSafeInteger(plan.horizon)||
    now<plan.closedAt||now>=plan.closedAt+step*plan.horizon||!decision)return null;
  const mode=plan.mode,direction=plan.direction,source=plan.source;
  const levels=decision.levels;
  if(levels){
    const managed=levels.management===true;
    const verifiedManagement=managed&&decision.kind==='adaptive'&&decision.reason==='observed'&&decision.trial==='managed';
    if(!Number.isFinite(validUntil)||now>=validUntil||
      ![levels.entry,levels.target,levels.stop].every(positive)||
      direction*(levels.target-levels.entry)<=0||direction*(levels.target-levels.stop)<=0||
      (!verifiedManagement&&direction*(levels.entry-levels.stop)<=0))return null;
    // A protective stop may cross the historical entry after a verified close.
    // It belongs to exit management, never to a new entry.
    const trigger=decision.kind==='adaptive'?adaptiveTrigger:decision.trigger;
    return {stage:managed?'managed':'confirmed',mode,direction,source,...(plan.pattern?{pattern:plan.pattern}:{}),automatic,experimental:decision.kind==='adaptive',
      trigger:positive(trigger)?trigger:null,levels:{entry:levels.entry,target:levels.target,stop:levels.stop}};
  }
  const reason=decision.kind==='adaptive'&&decision.reason==='observed'?decision.trial:decision.reason;
  const trigger=decision.trigger;
  if(!pending.has(reason)||!positive(trigger)||
    ['risk','window','confirmation-risk','candle-gap'].includes(decision.decisionReason))return null;
  const [stamp,open,high,low,close]=Array.isArray(openCandle)?openCandle:[];
  const touched=Number.isSafeInteger(stamp)&&stamp>=plan.closedAt&&stamp<=now&&now<stamp+step&&
    [open,high,low,close].every(positive)&&high>=Math.max(open,close)&&low<=Math.min(open,close)&&
    low<=trigger&&trigger<=high;
  const reference=decision.kind==='adaptive'?decision.pendingBracket:plan;
  const bracket=pendingScenarioBracket(reference,plan,trigger,cost);
  return {stage:touched?'touched':reason,pendingStatus:reason,mode,direction,source,
    ...(plan.pattern?{pattern:plan.pattern,minBody:plan.minBody,minClearance:plan.minClearance}:{}),trigger,levels:null,bracket,automatic,experimental:decision.kind==='adaptive'};
}
// A conditional outline, explicitly separate from drawable live levels.
export function pendingScenarioBracket(reference,plan,trigger,cost){
  const {direction}=plan;
  if(reference?.entry!==trigger||![trigger,reference?.stop,reference?.target].every(positive))return null;
  const outline={entry:trigger,stop:reference.stop,target:reference.target,direction};
  const clearance=Number.isFinite(plan.minClearance)&&plan.minClearance>0?plan.minClearance:0;
  const floor=trigger+direction*clearance;
  const math=scenarioExecutionMath(outline,floor,cost);
  if(!math||!(math.reward>math.risk))return null;
  return {floor,stop:outline.stop,target:outline.target,clearance};
}

// A label describes the existing price boundary; it never changes confirmation math.
export function scenarioBoundaryName(model,phrase=en=>en){
  if(![1,-1].includes(model?.direction))return phrase('Watch level','İzleme seviyesi');
  const up=model.direction===1;
  if(model.mode==='pullback'){
    if(model.pattern==='shelf-retest')return up?phrase('Roof retest','Çatı geri testi'):phrase('Floor retest','Zemin geri testi');
    return phrase('Retest level','Geri test seviyesi');
  }
  if(!['breakout','range-up','range-down'].includes(model.mode))return phrase('Watch level','İzleme seviyesi');
  return up?phrase('Roof','Çatı'):phrase('Floor','Zemin');
}
function triggerCopy(model,phrase){
  const name=scenarioBoundaryName(model,phrase);
  const reference=phrase(name+' reference',name+' referansı');
  if(model.stage==='managed')return {
    caption:reference,
    open:reference+phrase(': show exit management at ',': çıkış yönetimini gör: '),
    close:reference+phrase(': hide exit management at ',': çıkış yönetimini gizle: '),
    details:reference+phrase(' · exit management',' · çıkış yönetimi'),
  };
  if(model.stage==='confirmed')return {
    caption:reference,
    open:reference+phrase(': show confirmation details at ',': teyit ayrıntısını gör: '),
    close:reference+phrase(': hide confirmation details at ',': teyit ayrıntısını gizle: '),
    details:reference+phrase(' · confirmation details',' · teyit ayrıntısı'),
  };
  return {
    caption:name,
    open:name+phrase(': show scenarios at ',': şu seviyedeki ihtimalleri gör: '),
    close:name+phrase(': hide scenarios at ',': şu seviyedeki ihtimalleri gizle: '),
    details:name+phrase(' · see scenarios',' · ihtimalleri gör'),
  };
}

function presentMarker(button,expanded){
  button.setAttribute('aria-expanded',String(expanded));
  button.textContent=button.dataset.caption+(expanded?' ▴':' ▾');
  button.setAttribute('aria-label',expanded?button.dataset.closeLabel:button.dataset.openLabel);
}
export function mountScenarioTriggerMarker(canvas,toggle){
  const doc=canvas.ownerDocument,button=doc.createElement('button');
  button.type='button';button.className='chart-trigger-marker';button.hidden=true;
  canvas.after(button);
  button.addEventListener('click',()=>toggle?.(button));
  return (marker,phrase=en=>en,price=String)=>{
    const {model,top,id,expanded}=marker??{};
    if(!Number.isFinite(top)||!positive(model?.trigger)||!id){
      if(doc.activeElement===button)canvas.focus({preventScroll:true});
      button.hidden=true;return;
    }
    button.style.top=top+'px';
    button.setAttribute('aria-controls',id);
    const level=price(model.trigger),copy=triggerCopy(model,phrase);
    button.dataset.caption=copy.caption+' '+level;
    button.dataset.openLabel=copy.open+level;
    button.dataset.closeLabel=copy.close+level;
    presentMarker(button,expanded);
    button.hidden=false;
  };
}
const colors={trigger:'#ffd58e',entry:'#7bd7fa',stop:'#ff9da7',target:'#8fe2be'};
export function scenarioTriggerGuides(model){
  if(!model)return [];
  const levels=model.levels?['entry','stop','target'].map(kind=>({kind,price:model.levels[kind],color:colors[kind]})):[];
  if(positive(model.trigger)&&!levels.some(mark=>mark.price===model.trigger)){
    levels.push({kind:'trigger',price:model.trigger,color:colors.trigger});
  }
  return levels;
}
export function scenarioTriggerLabel(kind,phrase=en=>en,model){
  switch(kind){
    case 'trigger':return triggerCopy(model,phrase).caption;
    case 'entry':return model.stage==='managed'?phrase('Initial close','İlk teyit'):phrase('Entry','Giriş');
    case 'stop':return 'SL';
    case 'target':return 'TP';
    default:return '';
  }
}
export function mountScenarioTriggerStrip(anchor,{returnToChart}={}){
  const doc=anchor.ownerDocument, box=doc.createElement('section'), title=doc.createElement('strong');
  const state=doc.createElement('p'), guides=doc.createElement('dl');
  const items=Object.fromEntries(['trigger','entry','target','stop'].map(kind=>{
    const group=doc.createElement('div'), label=doc.createElement('dt'), value=doc.createElement('dd');
    group.dataset.level=kind;
    group.append(label,value);guides.append(group);
    return [kind,{group,label,value}];
  }));
  box.className='chart-trigger-strip';state.className='chart-trigger-status';
  state.setAttribute('role','status');
  const toggle=doc.createElement('button'),detail=doc.createElement('div'),head=doc.createElement('strong');
  const explain=doc.createElement('p'), otherwise=doc.createElement('p'),facts=doc.createElement('div');
  const close=doc.createElement('button');close.type='button';close.className='chart-trigger-close';
  toggle.type='button';toggle.className='chart-trigger-disclose';
  detail.id='chart-trigger-possibilities';detail.className='chart-trigger-possibilities';detail.tabIndex=-1;
  detail.setAttribute('role','region');detail.setAttribute('aria-labelledby',detail.id+'-title');
  head.id=detail.id+'-title';facts.className='chart-trigger-bracket';
  const rows=['entry','target','stop'].map(kind=>{
    const tile=doc.createElement('div'),label=doc.createElement('small'),value=doc.createElement('b');
    tile.dataset.preview=kind;tile.append(label,value);facts.append(tile);return {label,value};
  });
  detail.append(head,facts,explain,otherwise,close);
  toggle.setAttribute('aria-controls',detail.id);
  box.hidden=detail.hidden=true;box.append(title,state,guides,detail);anchor.append(box);
  let lastKey=null,activeKey=null,opened=false,hasDetails=false,marker=null,openedFrom=null;
  function expand(next,focus=false,from=toggle){
    opened=next&&hasDetails;openedFrom=opened?from:null;detail.hidden=!opened;toggle.setAttribute('aria-expanded',String(opened));
    const chartMarker=marker??doc.querySelector('.chart-trigger-marker');
    if(chartMarker?.dataset.caption)presentMarker(chartMarker,opened);
    if(!opened&&focus)(from&&!from.hidden?from:toggle).focus({preventScroll:true});
    if(opened&&focus){detail.focus({preventScroll:true});detail.scrollIntoView({block:'nearest'});}
  }
  toggle.addEventListener('click',()=>expand(!opened,true));
  function closeDetails(){
    const from=openedFrom;
    expand(false);
    const target=from?.isConnected&&!from.hidden?from:
      toggle.isConnected&&!toggle.hidden?toggle:returnToChart;
    target?.focus({preventScroll:true});
    target?.scrollIntoView?.({block:'nearest',behavior:'instant'});
  }
  close.addEventListener('click',closeDetails);
  detail.addEventListener('keydown',event=>{
    if(event.key==='Escape'){
      event.preventDefault();closeDetails();
    }
  });
  function update(model,phrase=(en)=>en,price=String,identity=null){
    if(!model){
      if(box.contains(doc.activeElement))returnToChart?.focus({preventScroll:true});
      box.hidden=true;lastKey=activeKey=null;hasDetails=false;expand(false);return;
    }
    const newKey=JSON.stringify([identity,model.source,model.experimental,model.mode,model.direction,model.trigger]);
    hasDetails=positive(model.trigger);
    if(newKey!==activeKey||!hasDetails){
      if(detail.contains(doc.activeElement)||!hasDetails&&doc.activeElement===toggle){
        (hasDetails?toggle:returnToChart)?.focus({preventScroll:true});
      }
      expand(false);activeKey=newKey;
    }
    toggle.hidden=!hasDetails;
    toggle.textContent=triggerCopy(model,phrase).details;
    close.textContent=phrase('Close level details','Seviye ayrıntısını kapat');
    const content=model.stage==='managed'?
      phrase('Managing existing levels; not a new entry.','Mevcut plan izleniyor; yeni giriş değil.'):
      model.stage==='confirmed'?phrase('Confirmed by a closed candle. Entry uses the confirming close, not the trigger.',
        'Mum kapanışı teyit etti. Giriş, izlenen seviye değil teyit kapanışı.'):
      pendingScenarioStep({...model,status:model.pendingStatus??model.stage,
        touched:model.stage==='touched'},phrase);
    const names=Object.keys(items).map(kind=>scenarioTriggerLabel(kind,phrase,model));
    const amounts=Object.keys(items).map(kind=>{
      const amount=kind==='trigger'?model.trigger:model.levels?.[kind];
      return positive(amount)?price(amount):null;
    });
    const label=model.stage==='managed'?phrase('Existing scenario','Mevcut senaryo'):
      model.stage==='confirmed'?(model.automatic?phrase('Confirmed automatic scenario','Teyitli otomatik senaryo'):phrase('Confirmed scenario','Teyitli senaryo')):
      model.automatic?phrase('Automatic scenario watch','Otomatik senaryo izlemesi'):phrase('Scenario watch','Senaryo izlemesi');
    const heading=label+' · '+(model.direction===1?
      phrase('upside','yukarı yön'):phrase('downside','aşağı yön'))+
      (model.experimental?' · '+phrase('experimental','deneme'):'')+
      (model.pattern?' · '+measuredScenarioCopy(model.pattern,phrase):'');
    const b=model.bracket;
    const key=JSON.stringify([model.stage,heading,content,names,amounts,b,identity]);
    if(key===lastKey)return;
    lastKey=key;box.hidden=false;box.dataset.stage=model.stage;
    title.textContent=heading;state.textContent=content;
    const approved=model.levels,conditional=!approved,managed=model.stage==='managed';
    head.textContent=conditional?phrase('If confirmed · draft, not active','Teyit gelirse · taslak, aktif değil'):
      managed?phrase('Existing plan · exit management','Mevcut plan · çıkış yönetimi'):
        phrase('Confirmation observed','Teyit görüldü');
    detail.dataset.kind=conditional?'draft':managed?'managed':'confirmed';
    const values=approved?[price(approved.entry),price(approved.target),price(approved.stop)]:b?[
      (b.clearance?(model.direction===1?'≥ ':'≤ '):(model.direction===1?'> ':'< '))+price(b.floor),price(b.target),price(b.stop)
    ]:[];
    facts.hidden=!values.length;
    [conditional?phrase('Entry condition','Giriş koşulu'):managed?phrase('Initial confirming close','İlk teyit kapanışı'):phrase('Entry','Giriş'),'TP', 'SL'].forEach((name,i)=>{
      rows[i].label.textContent=name;rows[i].value.textContent=values[i]??'';
    });
    explain.textContent=conditional?(b?
      phrase('Entry is not known yet. The actual confirming close and costs determine whether these levels can become active.',
        'Giriş fiyatı henüz belli değil. Seviyelerin açılıp açılmayacağını gerçek teyit kapanışı ve masraf belirler.'):
      phrase('There is not enough verified room to show a draft after costs.',
        'Masraf sonrası doğrulanabilir alan yetersiz; taslak seviyeler gösterilmiyor.')):
      managed?phrase('TP and SL belong to the existing plan; this is not a new entry.',
        'TP ve SL mevcut plana aittir; yeni giriş değildir.'):
        phrase('Entry uses the observed close, not the watch level.','Giriş, izleme seviyesi değil görülen teyit kapanışıdır.');
    otherwise.textContent=conditional?(model.mode==='pullback'&&(model.pendingStatus??model.stage)!=='retested'?
      phrase('If it does not retest and confirm on a separate close, no entry.','Seviyeye dönüş ve ayrı bir teyit kapanışı gelmezse giriş yok.'):
      phrase('If confirmation fails or the setup expires, there is no entry.','Teyit gelmezse veya senaryo geçersiz olursa giriş yok.')):'';
    otherwise.hidden=!conditional;
    for(const [i,{group,label,value}] of Object.values(items).entries()){
      group.hidden=amounts[i]===null;
      if(i===0&&hasDetails){
        if(toggle.parentElement!==label)label.replaceChildren(toggle);
      }else label.textContent=names[i];
      value.textContent=amounts[i]??'';
    }
  }
  update.toggleFrom=button=>{marker=button;expand(!opened,true,button);};
  update.markerState=()=>({id:detail.id,expanded:opened});
  return update;
}
