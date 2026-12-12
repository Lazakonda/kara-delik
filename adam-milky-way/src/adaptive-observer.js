import {scenarioExecutionMath} from './scenario-execution-math.js?v=99126';
import {manageExperimentalPlan} from './experimental-management.js?v=99184';
import {closedWindow} from './closed-window.js?v=99113';
import {scenarioFor,closedScenarioRules} from './market.js?v=99184';
import {inspectLiveAdaptiveRegime} from './adaptive-regime-live.js?v=99167';
import {contextualScenario} from './scenario-regime.js?v=99135';
import {adaptResearchLevels} from './adaptive-research-levels.js?v=99130';
import {pinnedTradeView} from './trade-follow.js?v=99185';
import {confirmedChartDecision,confirmedEntryExpiresAt} from './confirmed-chart-levels.js?v=99184';

export function adaptiveObservation(plan,context,bars,{now,cost,baseline,latestContext}={}){
  if(!plan||!baseline?.canStudy)return null;
  const state=(kind)=>({kind,baseline:baseline.status});
  if(!baseline.fresh||baseline.viewingHistory||context.panned||context.feedPaused)return state('paused');
  if(context.state!=='ready'||context.source!==plan.source||context.symbol!==plan.symbol||
    String(context.interval)!==String(plan.interval)||context.view!=='bars'||context.replay)return state('paused');
  if(!closedScenarioRules.includes(plan.ruleVersion)||!Number.isFinite(now)||now<plan.closedAt)return state('unavailable');
  const step=Number(plan.interval)*60;
  const prior=closedWindow(bars,step,plan.closedAt,24);
  if(prior.length!==24||prior.at(-1)[0]+step!==plan.closedAt)return state('unavailable');
  const base=scenarioFor(prior,plan.mode,{cadence:step,ruleVersion:plan.ruleVersion});
  // A revised price feed may no longer agree with the fixed original.
  // Never silently replace the anchor, symbol or original levels.
  if(!base?.setup||['entry','stop','target','direction','pattern','minBody','minClearance'].some(k=>base[k]!==plan[k]))return state('unavailable');
  const {regime,contextSource,coverage}=inspectLiveAdaptiveRegime(bars,context,plan.closedAt);
  if(!regime)return {...state('no-context'),coverage};
  const adjusted=adaptResearchLevels(base,regime);
  if(!adjusted)return state('skipped');
  const candidate={...plan,entry:adjusted.entry,stop:adjusted.stop,target:adjusted.target};
  const simulated=pinnedTradeView(candidate,context,bars,{now});
  if(!simulated)return state('unavailable');
  // These prices are read only by the experimental display, not by the
  // saved plan, alert pipeline or historical fixed-outcome model.
  const decision=confirmedChartDecision(candidate,simulated,null,cost);
  const managed=manageExperimentalPlan(candidate,simulated,bars,{now,cost});
  if(!managed&&['waiting','retested','active'].includes(simulated.status)){
    const latest=closedWindow(bars,step,now,24), end=latest.at(-1)?.[0]+step;
    if(latest.length!==24||latest.some((bar,i)=>i>0&&bar[0]-latest[i-1][0]!==step))return state('candle-gap');
    const checked=end===plan.closedAt?{regime}:latestContext??inspectLiveAdaptiveRegime(bars,context,end);
    if(!checked.regime)return {...state('no-context'),coverage:checked.coverage};
    const fit=contextualScenario(candidate,checked.regime);
    if(fit!=='matches')return state(fit==='transition'?'transition':'regime-mismatch');
  }
  const ceiling=['waiting','retested'].includes(simulated?.status)?scenarioExecutionMath(candidate,candidate.entry,cost):null;
  return {...state('observed'),contextSource,trial:managed?.status??simulated.status,reason:decision.reason,
    ...(ceiling?{pendingCostFit:ceiling.reward>ceiling.risk,
      ...(ceiling.reward>ceiling.risk?{pendingBracket:{entry:candidate.entry,target:candidate.target,stop:candidate.stop}}:{})}:{}),
    levels:managed?managed.levels:decision.levels,trigger:candidate.entry,
    ...(managed&&['target','stop'].includes(managed.status)?{modelTouch:{kind:managed.status,time:managed.outcomeTime,
      confirmationTime:simulated.triggerTime}}:{}),
    ...(managed?{}:{confirmationTime:simulated.triggerTime,expiry:decision.levels?confirmedEntryExpiresAt(candidate,simulated):null,remainingRatio:decision.execution?.ratio})};
}

const messages={
  waiting:['waiting for a closed candle','kapanış bekleniyor'],retested:['retest seen; second close needed','geri test görüldü; ayrı kapanış bekleniyor'],
  managed:['experimental exit management','deneme çıkış yönetimi'],
  active:['closing confirmation seen','kapanış teyidi görüldü'],target:['model target touched','model hedefine değdi'],
  stop:['model stop touched','model stopuna değdi'],cancelled:['invalidated before confirmation','teyitten önce geçersiz'],
  expired:['expired without confirmation','teyitsiz sona erdi'],unresolved:['no outcome before expiry','süre içinde sonuç yok'],
  gap:['unknown due to a gap','veri boşluğu nedeniyle belirsiz'],ambiguous:['intrabar order unknown','mum içi sıralama belirsiz'],
};
const unavailable={
  paused:['Paused; use the fresh chart on the original source.','Duraklatıldı; aynı kaynağın güncel grafiği gerekiyor.'],
  unavailable:['The original setup cannot be reconstructed from these candles.','Özgün kurulum bu mumlardan yeniden doğrulanamadı.'],
  'no-context':['Not enough consecutive higher-timeframe candles at the original anchor.','Kurulum anında ardışık üst zaman dilimi mumları yetersiz.'],
  'candle-gap':['Recent candles are interrupted.','Son mum dizisi kesintili.'],
  transition:['The latest higher-timeframe direction is unclear.','Üst zaman diliminin son yönü belirsiz.'],
  'regime-mismatch':['The latest higher timeframe no longer supports this setup.','Üst zaman dilimi artık bu senaryoyu desteklemiyor.'],
  skipped:['The experimental rule skipped this setup: mode or level distance did not fit.','Deneme kuralı bu kurulumu atladı: piyasa modu veya seviyelere uzaklık uygun değildi.'],
};

export function mountAdaptiveObserver(anchor,{phrase,price}){
  const doc=anchor.ownerDocument,details=doc.createElement('details'),title=doc.createElement('summary');
  const note=doc.createElement('p'),line=doc.createElement('p');
  details.className='panel trade-follow-adaptive';details.hidden=true;
  details.append(title,note,line);anchor.after(details);
  let input=null;
  const update=()=>{
    title.textContent=phrase('Adaptive shadow test','Uyarlamalı gölge testi');
    note.textContent=phrase('Same setup time and closed candles. Experimental, no orders and no change to chart levels.',
      'Aynı kurulum anı ve kapanmış mumlar. Bu bir deneme; emir göndermez, ana grafik seviyelerini değiştirmez.');
    details.hidden=!input?.options?.baseline?.canStudy||!input?.plan;
    if(details.hidden||!details.open){line.textContent='';return;}
    const obs=adaptiveObservation(input.plan,input.context,input.bars,input.options);
    if(!obs){line.textContent='';return;}
    const label=s=>phrase(...(messages[s]??['unavailable','değerlendirilemedi']));
    const main=phrase('Existing rule: ','Mevcut kural: ')+label(obs.baseline)+'. ';
    const trial=obs.kind==='observed'?phrase('Experiment: ','Deneme: ')+label(obs.trial)+'. ':phrase(...unavailable[obs.kind]);
    let suffix='';
    if(obs.levels){
      suffix=phrase('Simulated confirmation close: ','Deneme teyit kapanışı: ')+price(obs.levels.entry)+
        ' · TP '+price(obs.levels.target)+' · SL '+price(obs.levels.stop)+'.';
    }else if(obs.trial==='active'){
      suffix=obs.reason==='risk'?phrase('Levels hidden: not enough room after costs.','Seviyeler gizli: masraf sonrası yeterli alan yok.'):
        phrase('No current valid experimental levels.','Güncel geçerli deneme seviyesi yok.');
    }
    line.textContent=main+trial+(suffix?' '+suffix:'');
  };
  details.addEventListener('toggle',update);
  return (plan,context,bars,options)=>{input={plan,context,bars,options};update();};
}
