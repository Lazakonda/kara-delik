const storageKey='adam-chart-level-display';
export function readChartLevelMode(storage){
  try{return storage?.getItem(storageKey)==='standard'?'standard':'adaptive';}catch{return 'adaptive';}
}
export function saveChartLevelMode(storage,mode){
  try{storage?.setItem(storageKey,mode==='standard'?'standard':'adaptive');}catch{}
}
const block=new Set(['history','loading','no-data','offline','paused','feed','no-scenario','source-mismatch','checking']);
const searchReasons=new Set(['no-context','cost-impossible','no-match','transition','range-style','regime-mismatch','confirmation-risk','candle-gap']);
export function chartLevelDisplay(mode,baseline,observation,plan,searchKind,coverage){
  if(mode==='adaptive'&&!plan&&baseline?.reason==='no-scenario'&&searchReasons.has(searchKind))
    return {kind:'adaptive',reason:searchKind,levels:null,trigger:null,coverage};
  if(mode==='standard'||!plan||block.has(baseline?.reason)){
    const verified=baseline?.levels||['waiting','retested'].includes(baseline?.reason);
    return {...baseline,kind:'standard',trigger:mode==='standard'&&verified&&Number.isFinite(plan?.entry)?plan.entry:null};
  }
  return adaptiveReferenceDisplay(observation);
}

// Raw analysis levels are useful for replay and imported research, never live references.
export function chartAnalysisMarks(marks,historical=false){
  return historical?marks:marks.filter(([kind])=>kind!=='levels');
}

// The same decision drives the chart and both representations in a scan card.
export function adaptiveReferenceDisplay(observation){
  const tracking=observation?.kind==='observed'&&['waiting','retested'].includes(observation.trial)&&observation.reason!=='window'&&observation.pendingCostFit!==false;
  return {kind:'adaptive',reason:observation?.kind??'checking',levels:observation?.levels??null,
    trigger:tracking&&Number.isFinite(observation.trigger)?observation.trigger:null,
    ...(tracking&&observation.pendingBracket?{pendingBracket:observation.pendingBracket}:{}),
    coverage:observation?.coverage,contextSource:observation?.contextSource,trial:observation?.trial,
    decisionReason:observation?.pendingCostFit===false?'cost-impossible':observation?.reason};
}
export function adaptiveDisplayMessage(result,{phrase,price}){
  const lead=result.contextSource==='native-hourly'?
    phrase('Adaptive · verified hourly context · experimental: ','Uyarlamalı · doğrulanmış saatlik veri · deneme: '):
    result.contextSource==='native-four-hour'?
    phrase('Adaptive · verified 4-hour context · experimental: ','Uyarlamalı · doğrulanmış 4 saatlik veri · deneme: '):
    phrase('Adaptive · experimental: ','Uyarlamalı · deneme: ');
  if(result.levels){
    const {entry,stop,target}=result.levels;
    return lead+(result.levels.management?phrase('exit management · original close ','çıkış yönetimi · ilk teyit kapanışı '):
      phrase('confirmation close ','teyit kapanışı '))+price(entry)+' · TP '+price(target)+' · SL '+price(stop)+
      ' · '+phrase('not an order','emir değil');
  }
  if(result.decisionReason==='window'&&result.trial==='active')return lead+phrase('confirmation expired; no current entry levels.','teyit süresi doldu; güncel giriş seviyesi yok.');
  if(result.decisionReason==='risk')return lead+phrase('insufficient room after costs.','masraf sonrası hedefe yeterli alan yok.');
  if(result.reason==='skipped')return lead+phrase('no matching setup in this market mode.','bu piyasa modunda uygun kurulum yok.');
  if(result.reason==='cost-impossible'||result.decisionReason==='cost-impossible')return lead+phrase(
    'even at the trigger, the target does not cover the risk after costs.',
    'tetik fiyatında bile hedef, masraf sonrası riski karşılamıyor.');
  const diagnosis={
    'no-match':['no current setup meets the rules.','şu an kuralları karşılayan kurulum yok.'],
    transition:['the higher timeframe is between trend and range; no direction is assumed.','üst zaman diliminde trend ve yatay seyir ayrışmıyor; yön varsayılmadı.'],
    'range-style':['the higher timeframe is in a range; this selection checks trend setups only.','üst zaman dilimi yatay; bu seçim yalnız trend senaryolarını kontrol ediyor.'],
    'regime-mismatch':['the candidate does not fit the latest higher-timeframe direction or range.','bulunan aday, üst zaman diliminin güncel yönüne veya yatay yapısına uymuyor.'],
    'confirmation-risk':['a close confirmed, but the remaining move no longer covers risk or crossed back through the trigger.','kapanış teyit etti, ancak kalan hedef mesafesi riski karşılamıyor veya fiyat tetiğin tersine döndü.'],
    'candle-gap':['recent closed candles have a gap; no levels were calculated.','son kapanmış mumlar kesintili; seviye hesaplanmadı.'],
  };
  if(Object.hasOwn(diagnosis,result.reason))return lead+phrase(...diagnosis[result.reason]);
  if(result.reason==='no-context'){
    const coverage=result.coverage;
    if(coverage?.interval==='240'){
      if(coverage.issue==='gaps')return lead+phrase(
        '4-hour history is incomplete ('+coverage.hours+'/'+coverage.required+' closed candles).',
        '4 saatlik geçmiş eksik ('+coverage.hours+'/'+coverage.required+' kapanmış mum).');
      if(coverage.issue==='conflict')return lead+phrase('Hourly and 4-hour data do not agree.','Saatlik ve 4 saatlik veri uyuşmuyor.');
      if(coverage.issue==='overlap')return lead+phrase('Too few matching 4-hour candles.','Eşleşen 4 saatlik mum sayısı yetersiz.');
    }
    if(coverage?.issue==='gaps')return lead+phrase(
      'hourly history is incomplete ('+coverage.hours+'/'+coverage.required+' closed hours).',
      'saatlik geçmiş eksik ('+coverage.hours+'/'+coverage.required+' kapanmış saat).');
    if(coverage?.issue==='conflict')return lead+phrase(
      'hourly and 5-minute data do not agree or have invalid timestamps.',
      'saatlik ve 5 dakikalık veri uyuşmuyor veya zaman damgası geçersiz.');
    if(coverage?.issue==='overlap')return lead+phrase(
      'not enough matching hours to verify the hourly data.',
      'saatlik veriyi doğrulamak için yeterli eşleşen mum yok.');
    return lead+phrase('not enough consecutive closed candles on the higher timeframe.','üst zaman dilimi verisi eksik; yeterli ardışık kapanmış mum yok.');
  }
  if(result.trial==='retested')return lead+phrase('retest observed; waiting for a separate confirming close.','geri test görüldü; ayrı bir teyit kapanışı bekleniyor.');
  if(result.trial==='waiting')return lead+phrase('waiting for a confirming close.','teyit için mum kapanışı bekleniyor.');
  return lead+phrase('no current confirmed experimental levels.','güncel teyitli deneme seviyesi yok.');
}
