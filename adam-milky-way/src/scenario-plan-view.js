const statusKinds=new Set(['waiting','retested','active','cancelled','expired','unresolved','target','stop','gap','ambiguous']);
const finite=Number.isFinite;
export function describeScenarioWindow(plan,reading={}){
  const step=Number(plan?.interval);
  const horizon=plan?.horizon;
  if(![5,60,240].includes(step)||![6,12,24,48].includes(horizon))return null;
  const observed=Number.isInteger(reading.observed)?Math.max(0,Math.min(horizon,reading.observed)):null;
  return {horizon,minutes:horizon*step,step,observed,
    remaining:observed===null||reading.feedPaused||reading.viewingHistory||!['waiting','retested','active'].includes(reading.status)?
      null:horizon-observed};
}
// Describe the measured rule without mistaking the trigger itself for a qualifying close.
export function measuredCloseRequirement(plan,phrase=en=>en){
  if(typeof plan?.pattern!=='string'||!plan.pattern||
    ![plan.minBody,plan.minClearance].every(n=>Number.isFinite(n)&&n>0))return '';
  const formatter=new Intl.NumberFormat(phrase('en-US','tr-TR'),{maximumSignificantDigits:8,useGrouping:false});
  const clearance=formatter.format(plan.minClearance),body=formatter.format(plan.minBody);
  return phrase('The close must clear the trigger by at least '+clearance+' and the candle body must be at least '+body+' (price units).',
    'Kapanış tetiği senaryo yönünde en az '+clearance+' geçmeli; mum gövdesi en az '+body+' olmalı (fiyat birimi).');
}
// Shared pending copy for the scan and chart. An open candle never advances the closed-candle state.
export function pendingScenarioStep(plan={},phrase=en=>en){
  const {mode,direction,status='waiting',touched=false}=plan;
  let rule;
  if(status==='retested')rule=phrase('Retest confirmed. Waiting for a separate directional close.',
    'Geri test görüldü. Ayrı bir yönlü kapanış bekleniyor.');
  else if(mode==='pullback')rule=phrase('A retest must be observed on a closed candle, followed by a separate directional close.',
    'Önce geri test kapanmış mumda görülmeli, sonra ayrı bir yönlü kapanış gelmeli.');
  else if(direction===1)rule=phrase('Waiting for a bullish close above the trigger.',
    'Tetiğin üstünde yükseliş mumu kapanışı bekleniyor.');
  else if(direction===-1)rule=phrase('Waiting for a bearish close below the trigger.',
    'Tetiğin altında düşüş mumu kapanışı bekleniyor.');
  else return '';
  return (touched?phrase('The open candle touched the trigger; this is not confirmation. ',
    'Açık mum tetiğe değdi; bu teyit değil. '):'')+[rule,measuredCloseRequirement(plan,phrase)].filter(Boolean).join(' ');
}

export function scenarioBranch(plan,reading={},phrase=(en)=>en){
  if(!plan||![-1,1].includes(plan.direction))return null;
  const branch=plan.direction>0?phrase('Upside scenario','Yükseliş senaryosu'):phrase('Downside scenario','Düşüş senaryosu');
  const rule=plan.mode==='pullback'?
    phrase('Retest the level, then wait for a later close with the body in the scenario direction.',
      'Seviyeye dönüşten sonra, gövdesi senaryo yönünde olan ayrı bir mumun kapanışı aranır.'):
    plan.direction>0?phrase('A rising candle must close above the trigger. A wick alone does not count.',
      'Yükselen mum tetiğin üstünde kapanmalı. Fitilin değmesi yeterli değil.'):
      phrase('A falling candle must close below the trigger. A wick alone does not count.',
        'Düşen mum tetiğin altında kapanmalı. Fitilin değmesi yeterli değil.');
  const status=statusKinds.has(reading.status)?reading.status:null;
  const strength=Number.isFinite(plan.minBody)&&Number.isFinite(plan.minClearance)?' '+phrase('A thin body or a close barely beyond the line does not qualify.','Zayıf gövde veya çizgiyi kıl payı geçen kapanış teyit sayılmaz.'):'';
  let next;
  if(reading.feedPaused||reading.viewingHistory||['gap','ambiguous'].includes(status)||
     ['source-mismatch','unavailable','loading'].includes(reading.status)){
    next=phrase('Do not infer a new outcome from old, missing or mismatched candles.',
      'Eski, eksik veya farklı kaynağın mumlarından yeni sonuç çıkarma.');
  }else if(status==='target'){
    next=phrase('The model observed its target after confirmation. Review a new setup rather than reusing this one.',
      'Model teyitten sonra hedefi gördü. Aynı seviyeleri yeni senaryo gibi kullanma.');
  }else if(['stop','cancelled','expired','unresolved'].includes(status)){
    next=phrase('This plan ended. Do not treat the opposite direction as an automatic signal.',
      'Bu plan sona erdi. Ters yön otomatik olarak yeni sinyal sayılmaz.');
  }else if(status==='active'){
    next=phrase('After confirmation, track target and invalidation on subsequent candles. If neither happens in the window, mark it unresolved.',
      'Teyitten sonraki mumlarda hedefi ve geçersizliği izle. Pencere içinde ikisi de görülmezse sonuç belirsiz kalır.');
  }else{
    next=phrase('No qualifying close: wait. Invalidation before confirmation or end of the window: discard the plan.',
      'Uygun kapanış yoksa bekle. Geçersizlik teyitten önce gelirse ya da süre dolarsa bu planı kullanma.');
  }
  return {branch,rule:rule+strength,next,clock:describeScenarioWindow(plan,reading)};
}

export function tradingWindowText(window,phrase=(en)=>en){
  if(!window)return '';
  const n=window.minutes;
  const wholeHours=Math.floor(n/60), extra=n%60;
  const clock=[wholeHours?wholeHours+phrase(' h',' sa'):null,extra?extra+phrase(' min',' dk'):null].filter(Boolean).join(' ');
  return window.horizon+phrase(' closed candles · ',' kapanmış mum · ')+clock+
    phrase(' of candle time, not a price ETA.',' mum süresi, fiyat tahmini değil.')+
    (window.remaining!==null?' '+window.remaining+phrase(' candles remaining.',' mum kaldı.'):'');
}

export function formatHistoricalEvidence(result,cost,phrase=(en)=>en){
  if(!result?.later)return phrase('More same-source closed history is needed; no percentage or arrival time.',
    'Aynı kaynaktan daha fazla kapanmış mum gerekiyor; oran veya varış süresi yok.');
  const later=result.later, counts=later.counts||{}, n=x=>Number.isFinite(x)?String(x):'—';
  const fmt=(x,max=1)=>new Intl.NumberFormat(phrase('en-US','tr-TR'),{maximumFractionDigits:max}).format(x);
  const rows=[];
  if(Number.isFinite(later.firstClose)&&Number.isFinite(later.lastClose)){
    const iso=x=>new Date(x*1000).toISOString().slice(0,10);
    rows.push(phrase('Separate later period: ','Ayrı test dönemi: ')+iso(later.firstClose)+' → '+iso(later.lastClose)+' UTC.');
  }
  rows.push(phrase('Cases ','Örnek ')+n(later.cases)+phrase(' · confirmed ',' · tetiklenen ')+n(later.triggered)+
    phrase(' · target ',' · hedef ')+n(counts.target)+phrase(' · invalidation ',' · geçersizlik ')+n(counts.stop)+
    phrase(' · unclear or still open ',' · belirsiz veya açık ')+n((counts.open??0)+(counts.ambiguous??0)+(counts.gap??0))+'.');
  if(later.excludedCostRisk>0)rows.push(phrase('Excluded: ','Elendi: ')+n(later.excludedCostRisk)+
    phrase(' confirmations with less net room to target than risk.',' teyitte masraf sonrası hedefe kalan mesafe riskten kısa.'));
  const low=Array.isArray(later.interval95)?later.interval95[0]:later.interval95?.low;
  const high=Array.isArray(later.interval95)?later.interval95[1]:later.interval95?.high;
  if(result.state==='ready'&&Number.isFinite(later.rate)&&later.rate>=0&&later.rate<=1&&
      Number.isFinite(low)&&Number.isFinite(high)&&0<=low&&low<=high&&high<=1){
    rows.push(phrase('Historical target fraction among clear exits: ','Net sonucu belli örneklerde geçmiş hedef oranı: ')+
      '%'+fmt(later.rate*100)+' ('+phrase('95% interval ','%95 aralık ')+
      '%'+fmt(low*100)+'–%'+fmt(high*100)+'). '+phrase('Not the chance of this trade.','Bu işlemin olasılığı değil.'));
  }else rows.push(phrase('Not enough reliable cases for a percentage.','Güvenilir örnek sayısı oran vermek için yetersiz.'));
  if(Number.isFinite(later.meanNet)&&Number.isFinite(cost)){
    rows.push(phrase('Mean model result for clear exits after assumed cost: ','Masraf varsayımı sonrası net sonucu belli örneklerin ortalaması: ')+
      fmt(later.meanNet,2)+' R ('+fmt(cost,2)+phrase(' bps total estimate).',' bp toplam varsayım).'));
  }
  const draw=(time,en,tr)=>{
    if(time&&Number.isFinite(time.medianCandles)&&Number.isFinite(time.p25Candles)&&Number.isFinite(time.p75Candles)&&time.n>=15){
      rows.push(phrase(en,tr)+fmt(time.medianCandles)+phrase(' candles median, middle half ',' mum ortanca, ortadaki yarı ')+
        fmt(time.p25Candles)+'–'+fmt(time.p75Candles)+phrase(' candles (n=',' mum (örnek=')+time.n+').');
    }
  };
  draw(later.timeToTrigger,'Confirmed examples, start to trigger: ','Tetiklenen geçmiş örnekler, plan → tetik: ');
  draw(later.timeToTarget,'Target-hit examples, confirmation to target: ','Hedefe ulaşan geçmiş örnekler, teyit → hedef: ');
  if(rows.length)rows.push(phrase('Past timing is not an arrival forecast. News and real fills are not modelled.',
    'Bu süreler varış tahmini değil. Haber ve gerçek emir fiyatları hesaba katılmadı.'));
  return rows.join(' ');
}
