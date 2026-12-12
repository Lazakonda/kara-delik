import {measuredPatterns,measuredScenarioCopy} from './scenario-structures.js?v=99184';
import {adaptiveDisplayMessage} from './chart-level-display.js?v=99185';
import {chartEntryLine} from './chart-entry-status.js?v=99186';
import { confirmedChartDecision } from './confirmed-chart-levels.js?v=99186';
import {scenarioCandidateKey} from './scenario-selection.js?v=99186';
import {scenarioBranch,tradingWindowText,formatHistoricalEvidence} from './scenario-plan-view.js?v=99184';
import {closedScenarioTrigger,followScenario,reviewScenarios,scenarioRuleVersion,closedScenarioRules} from './market.js?v=99184';

export function freezeTradePlan(symbol,interval,plan,horizon=12) {
  const n=Number(interval);
  if((plan?.ruleVersion!==undefined&&!closedScenarioRules.includes(plan.ruleVersion))||
    ![6,12,24,48].includes(horizon)||typeof symbol!=='string'||!symbol||!['5','60','240'].includes(String(n))||
    !['biquote','Kraken'].includes(plan?.source)||!Number.isSafeInteger(plan.closedAt)||plan.closedAt-n*60<=0||
    !['breakout','pullback','range-up','range-down'].includes(plan.mode)||
    ![plan.entry,plan.stop,plan.target].every(Number.isFinite)||![-1,1].includes(plan.direction)||
    plan.direction*(plan.entry-plan.stop)<=0||plan.direction*(plan.target-plan.entry)<=0)return null;
  if(Object.hasOwn(plan,'pattern')&&(!Object.hasOwn(measuredPatterns,plan.pattern)||
     (plan.ruleVersion??scenarioRuleVersion)!==scenarioRuleVersion||![plan.minBody,plan.minClearance].every(n=>Number.isFinite(n)&&n>0)))return null;
  return Object.freeze({symbol,interval:String(n),source:plan.source,closedAt:plan.closedAt,
    mode:plan.mode,entry:plan.entry,stop:plan.stop,target:plan.target,direction:plan.direction,
    horizon,ruleVersion:plan.ruleVersion??scenarioRuleVersion,
    ...((plan.ruleVersion??scenarioRuleVersion)===scenarioRuleVersion&&Object.hasOwn(measuredPatterns,plan.pattern)&&
      [plan.minBody,plan.minClearance].every(x=>Number.isFinite(x)&&x>0)?
      {pattern:plan.pattern,minBody:plan.minBody,minClearance:plan.minClearance}:{}),
    ...(['atr','swing'].includes(plan.stopBasis)&&['projection','swing'].includes(plan.targetBasis)?{stopBasis:plan.stopBasis,targetBasis:plan.targetBasis}:{})});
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
  const paused=Boolean(context.feedPaused)||stale;
  return {...read,canStudy:true,viewingHistory:Boolean(context.panned),feedPaused:paused,
    checkedAt:Math.floor(now),lastClose:readyBars.at(-1)[4],fresh:!paused&&!context.panned};
}
export function followFrozenTrade(plan,bars,{now=Date.now()/1000}={}) {
  const cadence=Number(plan.interval)*60,anchorTime=plan.closedAt-cadence;
  const ahead=bars.filter(c=>c[0]>anchorTime&&c[0]+cadence<=now);
  // If the first observed candle after the plan is late, the missing window
  // is never treated as a confirmed result.
  const horizon=plan.horizon, chunk=ahead.slice(0,horizon);
  const trigger=closedScenarioTrigger(plan,chunk,{cadence,anchorTime});
  const result=followScenario(plan,chunk,horizon,{cadence,anchorTime,ruleVersion:plan.ruleVersion,conservativeGaps:true});
  return {...result,status:result.status==='waiting'&&trigger.status==='retested'?'retested':result.status,observed:chunk.length};
}
export function backtestFrozenTrade(plan,bars,costBps) {
  const step=Number(plan.interval)*60;
  const earlier=bars.filter(bar=>bar[0]+step<=plan.closedAt);
  return reviewScenarios(earlier,plan.direction,plan.mode,costBps,step,{horizon:plan.horizon,ruleVersion:plan.ruleVersion});
}

export function mountTradeFollow(anchor,phrase,{formatPrice,formatTime,clear,study,autoEvidence=false,currentCost,selectCandidate}) {
  const doc=anchor.ownerDocument, make=(tag,cls)=>{const n=doc.createElement(tag);if(cls)n.className=cls;return n;};
  const box=make('section','trade-follow');box.hidden=true;
  const heading=make('strong'), time=make('small'), status=make('p'), levels=make('p');
  const math=make('small','trade-follow-math'), explanation=make('small','trade-follow-exits');
  const branchInfo=make('p','trade-follow-rule'), windowCopy=make('p','trade-follow-window'), next=make('p','trade-follow-next'), indicators=make('small','trade-follow-context');
  const test=make('button'), remove=make('button'), tools=make('div','trade-follow-tools'), output=make('p','trade-follow-evidence');
  const candidateList=make('ul','trade-follow-candidates');
  test.type=remove.type='button';tools.append(test,remove);
  status.setAttribute('role','status');output.setAttribute('aria-live','polite');
  box.append(heading,time,status,levels,math,explanation,branchInfo,windowCopy,next,indicators,tools,candidateList,output);anchor.after(box);
  let current=null, research=null, job=null, failed=false, attempted=false;
  const states={
    loading:['Loading original-source candles.','Asıl kaynağın mumları yükleniyor.'],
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
    const {plan,result,display:chartDisplay}=current;
    const display=n=>formatPrice(n,plan.symbol,n);
    heading.textContent=(chartDisplay?phrase('Adaptive scenario · ','Uyarlamalı senaryo · '):phrase('Pinned scenario · ','Sabit senaryo · '))+plan.symbol;
    const branch=scenarioBranch(plan,result,phrase);
    time.textContent=formatTime(plan.closedAt)+' · '+plan.source;
    branchInfo.textContent=branch?[measuredScenarioCopy(plan.pattern,phrase),branch.branch,branch.rule].filter(Boolean).join(' · '):'';
    windowCopy.textContent=tradingWindowText(branch?.clock,phrase);
    next.textContent=branch?.next??'';
    branchInfo.hidden=windowCopy.hidden=next.hidden=Boolean(chartDisplay);
    const metrics=result.indicators;
    indicators.textContent=metrics?[
      metrics.agreement==='aligned'?phrase('SMA + ICT support this direction','SMA + ICT bu yönü destekliyor'):
        metrics.agreement==='conflict'?phrase('SMA / ICT disagree','SMA / ICT çelişiyor'):
          phrase('SMA / ICT confirmation is incomplete','SMA / ICT teyidi eksik'),
      Number.isFinite(metrics.rsi)?'RSI '+new Intl.NumberFormat(phrase('en-US','tr-TR'),{maximumFractionDigits:1}).format(metrics.rsi):'',
      Number.isFinite(metrics.atr)?'ATR '+display(metrics.atr):'',
      phrase('Context, not a trigger or probability','Bağlamdır, tetik veya olasılık değildir'),
    ].filter(Boolean).join(' · '):'';
    const statusText=phrase(...(states[result.status]||['Cannot verify outcome','Sonuç doğrulanamıyor']))+
      (Number.isFinite(result.triggerPrice)?' · '+phrase('confirmation close ','teyit kapanışı ')+display(result.triggerPrice):'')+
      (result.feedPaused?' · '+phrase('Feed paused or stale','Veri akışı duraklatılmış veya eski'):'')+
      (result.viewingHistory?' · '+phrase('Status from last available close, not the candle in view','Durum baktığın mumdan değil, eldeki son kapanıştan'):'');
    status.hidden=Boolean(chartDisplay);
    if(status.textContent!==statusText)status.textContent=statusText;
    const report=research?.report;
    const {levels:approved,execution,reason:blocked}=confirmedChartDecision(plan,result,report,currentCost?.()??research?.cost??0);
    const reason=result.status==='target'||result.status==='stop'?
      phrase('This scenario is already closed','Bu senaryo sonuçlandı'):
      blocked==='not-confirmed'?phrase('Entry / TP / SL hidden until a clean closing confirmation','Entry / TP / SL gizli: temiz kapanış teyidi bekleniyor'):
      blocked==='feed'?phrase('Entry / TP / SL require fresh data from the original source','Entry / TP / SL için asıl kaynağın güncel mumu gerekiyor'):
      blocked==='window'?phrase('The fresh-entry window has ended','Güncel giriş aralığı sona erdi'):
      blocked==='reverted'?phrase('The price closed back inside the trigger','Fiyat tetiğin içine geri kapandı'):
      blocked==='risk'?phrase('Remaining reward falls short of risk after costs','Masraf sonrası kalan hedef mesafesi riski karşılamıyor'):
      phrase('Entry / TP / SL cannot be verified for this setup','Bu senaryo için Entry / TP / SL doğrulanamıyor');
    levels.dataset.kind=approved?(approved.supported?'supported':'technical'):'waiting';
    levels.textContent=approved?
      'Entry '+display(approved.entry)+' · TP '+display(approved.target)+' · SL '+display(approved.stop)+' · '+
        (approved.supported?phrase('Closed-candle reference with historical evidence','Kapanış referansı · geçmiş test desteği var'):
          phrase('Technical references only; historical edge not established','Teknik referans · geçmişte avantaj doğrulanmadı')):
      phrase('Trigger region ','Tetik bölgesi ')+display(plan.entry)+' · '+reason;
    if(chartDisplay){
      levels.dataset.kind=chartDisplay.levels?'technical':'waiting';
      levels.textContent=chartDisplay.kind==='adaptive'?
        adaptiveDisplayMessage(chartDisplay,{phrase,price:display}):chartEntryLine(chartDisplay,plan,{phrase,price:display});
    }
    math.hidden=explanation.hidden=Boolean(chartDisplay)||!execution;
    if(execution){
      const fmt=new Intl.NumberFormat(phrase('en-US','tr-TR'),{maximumFractionDigits:2,minimumFractionDigits:2});
      // Preserve the safe side of the boundary after display rounding.
      const digits=Math.max(5,Math.min(12,Math.ceil(-Math.log10(Math.abs(execution.limit||1)))+6));
      const scale=10**digits;
      const limit=(plan.direction>0?Math.floor(execution.limit*scale):Math.ceil(execution.limit*scale))/scale;
      const limitText=new Intl.NumberFormat(phrase('en-US','tr-TR'),{maximumFractionDigits:digits}).format(limit);
      math.textContent=phrase('Entry limit after costs: ','Masraf sonrası giriş sınırı: ')+
        (plan.direction>0?'≤ ':'≥ ')+limitText+' · '+
        phrase('Reward / risk at the less favorable close: ','Daha elverişsiz kapanışta getiri / risk: ')+fmt.format(execution.ratio)+'R'+
        ' · '+phrase('modeled costs ','hesaplanan masraf ')+fmt.format(execution.costBps)+' bp';
      explanation.textContent=phrase(
        'Entry = confirmation close, not a fill. SL invalidates the setup; TP is its modeled target, not a price forecast.',
        'Entry = teyit kapanışı, gerçekleşen emir değil. SL senaryoyu geçersiz kılan seviye; TP model hedefi, fiyat tahmini değil.');
      if(plan.stopBasis&&plan.targetBasis)explanation.textContent+=' '+phrase('SL: ','SL: ')+
        (plan.stopBasis==='swing'?phrase('swing + ATR buffer','tepe/dip + ATR payı'):phrase('ATR buffer','ATR payı'))+' · TP: '+
        (plan.targetBasis==='swing'?phrase('before an observed level','gözlenen seviyeden önce'):phrase('projection, not an observed level','projeksiyon, gözlenen bir seviye değil'))+'.';
    }
    const rows=report?.rows??[];
    const key=JSON.stringify([report?.state,report?.selectedKey,scenarioCandidateKey(plan),rows.map(x=>[x.key,x.entry,x.later?.rate,x.later?.resolved]),phrase('en','tr'),result.canStudy,Boolean(chartDisplay)]);
    if(candidateList.dataset.summary!==key){
      candidateList.dataset.summary=key;candidateList.replaceChildren();
      candidateList.hidden=!rows.length||result.canStudy===false;
      for(const item of result.canStudy===false?[]:rows){
        const line=make('li');
        const percentage=Number.isFinite(item.later?.rate)&&Number.isFinite(item.later?.denominator)&&item.later.denominator>=30?
          new Intl.NumberFormat(phrase('en-US','tr-TR'),{style:'percent',maximumFractionDigits:1}).format(item.later.rate)+
            phrase(' in historical clear exits (n=',' geçmişte net sonucu belli örneklerde (n=')+item.later.denominator+')':
          phrase('No reliable rate · clear exits ','Güvenilir oran yok · net sonuç ')+(item.later?.resolved??0);
        const names={breakout:phrase('Breakout','Trend kırılımı'),pullback:phrase('Retest','Geri çekilme'),
          'range-up':phrase('Upper band','Bandın üstü'),'range-down':phrase('Lower band','Bandın altı')};
        line.textContent=(item.direction>0?phrase('Upside','Yukarı'):phrase('Downside','Aşağı'))+' · '+(names[item.mode]??item.mode)+
          ' · '+phrase('trigger area ','tetik bölgesi ')+display(item.entry)+' · '+percentage+
          (report.selectedKey===item.key?' · '+phrase('lead on the earlier period','önceki dönemde önde'):'');
        if(!chartDisplay&&selectCandidate&&report.selectedKey===item.key&&item.key!==scenarioCandidateKey(plan)){
          const button=make('button');button.type='button';
          button.textContent=phrase('Watch this candidate','Bu adayı izle');
          button.addEventListener('click',()=>selectCandidate(plan,item));
          line.append(' ',button);
        }
        candidateList.append(line);
      }
    }
    test.textContent=chartDisplay?phrase('Test the standard reference','Standart referansı geçmişte test et'):phrase('Test this model','Bu modeli geçmişte test et');test.disabled=result.canStudy===false||Boolean(job);
    remove.textContent=phrase('Unpin','Sabitlemeyi kaldır');
    let text='';
    if(result.canStudy===false){output.textContent='';return;}
    if(job)text=phrase('Testing closed candles before this scenario…','Senaryodan önceki kapanmış mumlar test ediliyor…');
    else if(failed)text=phrase('The local test failed. No rate is shown.','Yerel test tamamlanamadı. Oran gösterilmiyor.');
    else if(research?.report&&currentCost&&currentCost()!==research.cost){
      text=phrase('Cost assumptions changed. Run the test again.','Masraf varsayımı değişti. Geçmiş testi yeniden çalıştır.');
    }else if(research?.report){
      const chosen=rows.find(x=>x.key===report.selectedKey);
      const witness=chosen||rows.find(row=>row.mode===plan.mode&&row.direction===plan.direction);
      const lead=chosen?phrase('Lead chosen from the earlier period. Separate later check below. ',
        'Öne çıkan model önceki dönemde seçildi. Ayrı test dönemi aşağıda. '):
        phrase('No statistically supported lead. No trade suggestion. ','Kanıtı yeterli tek bir önde gelen model yok. İşlem önerisi verilmez. ');
      text=lead+formatHistoricalEvidence(witness?{state:witness.later?.rate!=null?'ready':'limited',later:witness.later}:null,research.cost,phrase);
    }else if(research?.evidence)text=formatHistoricalEvidence(research.evidence,research.cost,phrase);
    if(text&&chartDisplay)text=phrase('Standard reference only. ','Yalnız standart referans. ')+text;
    if(text||!research){if(output.textContent!==text)output.textContent=text;return;}
    const {sample,cost}=research;
    const fmt=n=>new Intl.NumberFormat(phrase('en-US','tr-TR'),{maximumFractionDigits:2}).format(n);
    output.textContent=phrase('Before the scenario: ','Senaryodan önce: ')+sample.candles+phrase(' candles · ',' mum · ')+
      sample.total+phrase(' cases · ',' örnek · ')+sample.resolved+phrase(' resolved · ',' sonuçlandı · ')+
      fmt(cost)+phrase(' bps cost · ',' bp masraf · ')+
      (Number.isFinite(sample.meanNet)?phrase('Average net result: ','Ortalama net sonuç: ')+fmt(sample.meanNet)+' R.':
        phrase('No resolved outcomes.','Sonuçlanan örnek yok.'))+
      (sample.resolved<30?' '+phrase('Small sample, not evidence of reliability.','Örnek az; güvenilirlik kanıtı değil.'):'');
  }
  async function startStudy(){
    if(!current||current.result.canStudy===false||job)return;
    attempted=true;failed=false;
    const plan=current.plan, request=job=new AbortController();labels();
    try{
      const measured=await study(plan,request.signal);
      if(request!==job||request.signal.aborted||current?.plan!==plan)return;
      research=measured;
    }catch{
      if(request!==job||request.signal.aborted)return;
      research=null;failed=true;
    }finally{
      if(request===job){job=null;labels();}
    }
  }
  test.addEventListener('click',()=>void startStudy());
  remove.addEventListener('click',clear);
  return (plan,result,display=null)=>{
    if(current?.plan!==plan){job?.abort();job=null;research=null;failed=false;attempted=false;}
    else if(result?.canStudy===false&&job){job.abort();job=null;attempted=false;}
    current=plan?{plan,result,display}:null;
    box.hidden=!current;labels();
    if(autoEvidence&&current&&result.canStudy===true&&!result.feedPaused&&!result.viewingHistory&&!attempted)void startStudy();
  };
}
