import {measuredScenarioCopy} from './scenario-structures.js?v=99184';
// A presentation of the accepted chart decision, not a second signal engine.
const pending=new Set(['waiting','retested']);
const positive=n=>Number.isFinite(n)&&n>0;
export function scenarioTriggerDisplay({plan,decision,adaptiveTrigger,openCandle,validUntil,now,automatic=false}={}){
  const step=Number(plan?.interval)*60;
  if(![300,3600,14400].includes(step)||![1,-1].includes(plan.direction)||
    !Number.isFinite(now)||!Number.isSafeInteger(plan.closedAt)||!Number.isSafeInteger(plan.horizon)||
    now<plan.closedAt||now>=plan.closedAt+step*plan.horizon||!decision)return null;
  const mode=plan.mode,direction=plan.direction,source=plan.source;
  const levels=decision.levels;
  if(levels){
    if(!Number.isFinite(validUntil)||now>=validUntil||
      ![levels.entry,levels.target,levels.stop].every(positive)||
      direction*(levels.entry-levels.stop)<=0||direction*(levels.target-levels.entry)<=0)return null;
    const trigger=decision.kind==='adaptive'?adaptiveTrigger:decision.trigger;
    return {stage:levels.management?'managed':'confirmed',mode,direction,source,...(plan.pattern?{pattern:plan.pattern}:{}),automatic,experimental:decision.kind==='adaptive',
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
  return {stage:touched?'touched':reason,mode,direction,source,...(plan.pattern?{pattern:plan.pattern}:{}),trigger,levels:null,automatic,experimental:decision.kind==='adaptive'};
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
    case 'trigger':return phrase('Trigger','Tetik');
    case 'entry':return model.stage==='managed'?phrase('Initial close','İlk teyit'):phrase('Entry','Giriş');
    case 'stop':return 'SL';
    case 'target':return 'TP';
    default:return '';
  }
}
export function mountScenarioTriggerStrip(anchor){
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
  box.hidden=true;box.append(title,state,guides);anchor.append(box);
  let lastKey=null;
  return (model,phrase=(en)=>en,price=String)=>{
    if(!model){box.hidden=true;lastKey=null;return;}
    const labels=model.stage==='managed'?
      ['Managing existing levels; not a new entry.','Mevcut plan izleniyor; yeni giriş değil.']:
      model.stage==='confirmed'?['Confirmed by a closed candle. Entry uses the confirming close, not the trigger.',
        'Mum kapanışı teyit etti. Giriş, tetik fiyatı değil teyit kapanışı.']:
      model.stage==='touched'?['The open candle touched the trigger. Entry, TP and SL still require a confirming close.',
        'Açık mum tetiğe değdi. Giriş, TP ve SL için kapanış teyidi bekleniyor.']:
      model.stage==='retested'?['Retest seen. A separate directional close is needed.',
        'Geri test görüldü. Ayrı bir yönlü kapanış bekleniyor.']:
      model.mode==='pullback'?['Waiting for a retest, then a separate confirming close.',
        'Önce geri test, ardından ayrı bir teyit kapanışı bekleniyor.']:
      model.direction===1?['Waiting for a bullish close above the trigger.','Tetiğin üstünde yükseliş mumu kapanışı bekleniyor.']:
        ['Waiting for a bearish close below the trigger.','Tetiğin altında düşüş mumu kapanışı bekleniyor.'];
    const content=phrase(...labels);
    const names=Object.keys(items).map(kind=>scenarioTriggerLabel(kind,phrase,model));
    const amounts=Object.keys(items).map(kind=>{
      const amount=kind==='trigger'?model.trigger:model.levels?.[kind];
      return positive(amount)?price(amount):null;
    });
    const heading=(model.automatic?phrase('Automatic scenario trigger','Otomatik senaryo tetiği'):phrase('Scenario trigger','Senaryo tetiği'))+' · '+(model.direction===1?
      phrase('upside','yukarı yön'):phrase('downside','aşağı yön'))+
      (model.experimental?' · '+phrase('experimental','deneme'):'')+
      (model.pattern?' · '+measuredScenarioCopy(model.pattern,phrase):'');
    const key=JSON.stringify([model.stage,heading,content,names,amounts]);
    if(key===lastKey)return;
    lastKey=key;box.hidden=false;box.dataset.stage=model.stage;
    title.textContent=heading;state.textContent=content;
    for(const [i,{group,label,value}] of Object.values(items).entries()){
      group.hidden=amounts[i]===null;label.textContent=names[i];value.textContent=amounts[i]??'';
    }
  };
}
