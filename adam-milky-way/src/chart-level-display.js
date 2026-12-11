const storageKey='adam-chart-level-display';
export function readChartLevelMode(storage){
  try{return storage?.getItem(storageKey)==='standard'?'standard':'adaptive';}catch{return 'adaptive';}
}
export function saveChartLevelMode(storage,mode){
  try{storage?.setItem(storageKey,mode==='standard'?'standard':'adaptive');}catch{}
}
const block=new Set(['history','loading','no-data','offline','paused','feed','no-scenario','source-mismatch','checking']);
export function chartLevelDisplay(mode,baseline,observation,plan,searchKind){
  if(mode==='adaptive'&&!plan&&baseline?.reason==='no-scenario'&&searchKind==='no-context')
    return {kind:'adaptive',reason:'no-context',levels:null,trigger:null};
  if(mode==='standard'||!plan||block.has(baseline?.reason))
    return {...baseline,kind:'standard',trigger:mode==='standard'?plan?.entry:null};
  const tracking=observation?.kind==='observed'&&['waiting','retested'].includes(observation.trial);
  return {kind:'adaptive',reason:observation?.kind??'checking',levels:observation?.levels??null,
    trigger:tracking&&Number.isFinite(observation.trigger)?observation.trigger:null,
    contextSource:observation?.contextSource,trial:observation?.trial,decisionReason:observation?.reason};
}
export function adaptiveDisplayMessage(result,{phrase,price}){
  const lead=result.contextSource==='native-hourly'?
    phrase('Adaptive · verified hourly context · experimental: ','Uyarlamalı · doğrulanmış saatlik veri · deneme: '):
    phrase('Adaptive · experimental: ','Uyarlamalı · deneme: ');
  if(result.levels){
    const {entry,stop,target}=result.levels;
    return lead+(result.levels.management?phrase('exit management · original close ','çıkış yönetimi · ilk teyit kapanışı '):
      phrase('confirmation close ','teyit kapanışı '))+price(entry)+' · TP '+price(target)+' · SL '+price(stop)+
      ' · '+phrase('not an order','emir değil');
  }
  if(result.decisionReason==='risk')return lead+phrase('insufficient room after costs.','masraf sonrası hedefe yeterli alan yok.');
  if(result.reason==='skipped')return lead+phrase('no matching setup in this market mode.','bu piyasa modunda uygun kurulum yok.');
  if(result.reason==='no-context')return lead+phrase('not enough consecutive closed candles on the higher timeframe.','üst zaman dilimi verisi eksik; yeterli ardışık kapanmış mum yok.');
  if(result.trial==='waiting'||result.trial==='retested')return lead+phrase('waiting for a confirming close.','teyit için mum kapanışı bekleniyor.');
  return lead+phrase('no current confirmed experimental levels.','güncel teyitli deneme seviyesi yok.');
}
