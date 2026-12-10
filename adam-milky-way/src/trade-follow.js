import {closedScenarioTrigger,followScenario,reviewScenarios,scenarioRuleVersion} from './market.js?v=86';

export function freezeTradePlan(symbol,interval,plan,horizon=12) {
  const n=Number(interval);
  if(![6,12,24,48].includes(horizon)||typeof symbol!=='string'||!symbol||!['5','60','240'].includes(String(n))||
    !['biquote','Kraken'].includes(plan?.source)||!Number.isSafeInteger(plan.closedAt)||plan.closedAt-n*60<=0||
    !['breakout','pullback','range-up','range-down'].includes(plan.mode)||
    ![plan.entry,plan.stop,plan.target].every(Number.isFinite)||![-1,1].includes(plan.direction)||
    plan.direction*(plan.entry-plan.stop)<=0||plan.direction*(plan.target-plan.entry)<=0)return null;
  return Object.freeze({symbol,interval:String(n),source:plan.source,closedAt:plan.closedAt,
    mode:plan.mode,entry:plan.entry,stop:plan.stop,target:plan.target,direction:plan.direction,
    horizon,ruleVersion:scenarioRuleVersion});
}

function inTradeChart(plan,{symbol,interval,view='bars',replay=false}) {
  return Boolean(plan&&view==='bars'&&!replay&&plan.symbol===symbol&&plan.interval===String(interval));
}
export function matchingTradePlan(plan,context) {
  return inTradeChart(plan,context)&&plan.source===context.source;
}
export function pinnedTradeView(plan,context,bars,{now=Date.now()/1000}={}) {
  if(!inTradeChart(plan,context))return null;
  if(context.state==='loading')return {status:'loading',canStudy:false};
  if(context.state!=='ready'||!bars.length)return {status:'unavailable',canStudy:false};
  if(!matchingTradePlan(plan,context))return {status:'source-mismatch',canStudy:false};
  const readyBars=bars.filter(c=>c[0]+Number(plan.interval)*60<=now);
  if(!readyBars.length)return {status:'unavailable',canStudy:false};
  const read=followFrozenTrade(plan,readyBars,{now});
  const span=Number(plan.interval)*60;
  const stale=now-readyBars.at(-1)[0]-span>Math.max(900,span*2.5);
  return {...read,canStudy:true,viewingHistory:Boolean(context.panned),feedPaused:Boolean(context.feedPaused)||stale};
}
export function followFrozenTrade(plan,bars,{now=Date.now()/1000}={}) {
  const cadence=Number(plan.interval)*60,anchorTime=plan.closedAt-cadence;
  const ahead=bars.filter(c=>c[0]>anchorTime&&c[0]+cadence<=now);
  // If the first observed candle after the plan is late, the missing window
  // is never treated as a confirmed result.
  const horizon=plan.horizon, chunk=ahead.slice(0,horizon);
  const trigger=closedScenarioTrigger(plan,chunk,{cadence,anchorTime});
  const result=followScenario(plan,chunk,horizon,{cadence,anchorTime,conservativeGaps:true});
  return {...result,status:result.status==='waiting'&&trigger.status==='retested'?'retested':result.status,observed:chunk.length};
}
export function backtestFrozenTrade(plan,bars,costBps) {
  const step=Number(plan.interval)*60;
  const earlier=bars.filter(bar=>bar[0]+step<=plan.closedAt);
  return reviewScenarios(earlier,plan.direction,plan.mode,costBps,step,{horizon:plan.horizon});
}

export function mountTradeFollow(anchor,phrase,{formatPrice,formatTime,clear,study}) {
  const doc=anchor.ownerDocument, make=(tag,cls)=>{const n=doc.createElement(tag);if(cls)n.className=cls;return n;};
  const box=make('section','trade-follow');box.hidden=true;
  const heading=make('strong'), time=make('small'), status=make('p'), levels=make('p');
  const test=make('button'), remove=make('button'), tools=make('div','trade-follow-tools'), output=make('p','trade-follow-evidence');
  test.type=remove.type='button';tools.append(test,remove);
  status.setAttribute('role','status');output.setAttribute('aria-live','polite');
  box.append(heading,time,status,levels,tools,output);anchor.after(box);
  let current=null, research=null;
  const states={
    loading:['Loading original-source candles. Saved levels are shown below.','Asıl kaynağın mumları yükleniyor. Kayıtlı seviyeler aşağıda.'],
    unavailable:['Market candles unavailable. Saved levels are not a verified outcome.','Mum verisine ulaşılamadı. Seviyeler kayıtlı, sonuç doğrulanmadı.'],
    'source-mismatch':['Different feed. The saved scenario’s lines and outcome do not apply to this chart.','Veri kaynağı farklı. Kayıtlı planın çizgileri bu grafiğe uygulanmadı; sonuç doğrulanmadı.'],
    waiting:['Waiting for a closed-candle trigger','Mum kapanışı bekleniyor'],
    retested:['Retest observed · waiting for a later close','Geri çekilme görüldü · sonraki kapanış bekleniyor'],
    active:['Confirmed by a closed candle','Mum kapanışıyla teyit edildi'],
    cancelled:['Invalidated before confirmation','Teyitten önce geçersiz oldu'],
    ambiguous:['Sequence uncertain · no confirmed outcome','Sıra belirsiz · doğrulanmış sonuç yok'],
    gap:['Missing candles · outcome unknown','Mum boşluğu var · sonuç bilinmiyor'],
    expired:['Window ended without confirmation','Süre doldu · tetik yok'],
    unresolved:['Window ended without target or invalidation','Süre doldu · hedef veya geçersizlik yok'],
    target:['Target reached after confirmation','Teyitten sonra hedef görüldü'],
    stop:['Invalidation reached after confirmation','Teyitten sonra geçersizlik görüldü'],
  };
  function labels(){
    if(!current)return;
    const {plan,result}=current;
    const display=n=>formatPrice(n,plan.symbol,n);
    heading.textContent=phrase('Pinned scenario · ','Sabit senaryo · ')+plan.symbol;
    time.textContent=formatTime(plan.closedAt)+' · '+plan.source+' · '+plan.horizon+phrase(' candles',' mum');
    const statusText=phrase(...(states[result.status]||['Cannot verify outcome','Sonuç doğrulanamıyor']))+
      (Number.isFinite(result.triggerPrice)?' · '+phrase('confirmation close ','teyit kapanışı ')+display(result.triggerPrice):'')+
      (result.feedPaused?' · '+phrase('Feed paused or stale','Veri akışı duraklatılmış veya eski'):'')+
      (result.viewingHistory?' · '+phrase('Status from last available close, not the candle in view','Durum baktığın mumdan değil, eldeki son kapanıştan'):'');
    if(status.textContent!==statusText)status.textContent=statusText;
    levels.textContent=phrase('Trigger ','Tetik ')+display(plan.entry)+' · '+phrase('Invalidation ','Geçersizlik ')+display(plan.stop)+' · '+phrase('Target ','Hedef ')+display(plan.target);
    test.textContent=phrase('Test this model','Bu modeli geçmişte test et');test.disabled=result.canStudy===false;
    remove.textContent=phrase('Unpin','Sabitlemeyi kaldır');
    if(test.disabled||!research){output.textContent='';return;}
    const {sample,cost}=research;
    const fmt=n=>new Intl.NumberFormat(phrase('en-US','tr-TR'),{maximumFractionDigits:2}).format(n);
    output.textContent=phrase('Before the scenario: ','Senaryodan önce: ')+sample.candles+phrase(' candles · ',' mum · ')+
      sample.total+phrase(' cases · ',' örnek · ')+sample.resolved+phrase(' resolved · ',' sonuçlandı · ')+
      fmt(cost)+phrase(' bps cost · ',' bp masraf · ')+
      (Number.isFinite(sample.meanNet)?phrase('Average net result: ','Ortalama net sonuç: ')+fmt(sample.meanNet)+' R.':
        phrase('No resolved outcomes.','Sonuçlanan örnek yok.'))+
      (sample.resolved<30?' '+phrase('Small sample, not evidence of reliability.','Örnek az; güvenilirlik kanıtı değil.'):'');
  }
  test.addEventListener('click',()=>{if(current&&current.result.canStudy!==false){research=study(current.plan);labels();}});
  remove.addEventListener('click',clear);
  return (plan,result)=>{
    if(plan&&current?.plan!==plan)research=null;
    current=plan?{plan,result}:null;
    box.hidden=!current;labels();
  };
}
