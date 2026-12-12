import {contextualScenario} from './scenario-regime.js?v=99135';

/** For display only: readiness stays first; context breaks ties, never
 * promotes a blocked setup or changes the levels of a selected one. */
export function rankContextualScenarios(models,regime){
  return models.map((model,index)=>({model,index,
    fit:contextualScenario(model,regime)})).sort((a,b)=>
      Number(Boolean(b.model.setup))-Number(Boolean(a.model.setup))||
      Number(b.fit==='matches')-Number(a.fit==='matches')||
      Number(Boolean(b.model.setup&&b.model.pattern))-Number(Boolean(a.model.setup&&a.model.pattern))||a.index-b.index
    );
}

export function scenarioOrderingCopy(regime,ranked,phrase=(en)=>en){
  if(!regime)return phrase('Ready structures first. No verified higher-timeframe context.',
    'Hazır yapılar önce. Doğrulanmış üst zaman dilimi verisi yok.');
  if(regime.kind==='transition')return phrase('Market transition. Higher timeframe gives no preference.',
    'Piyasa geçişte. Üst zaman dilimi bir yönü öne çıkarmıyor.');
  if(!ranked.some(row=>row.fit==='matches'&&row.model.setup))return phrase('No ready candidate matches this market mode. All candidates remain visible.',
    'Piyasa moduna uyan hazır aday yok. Tüm adaylar görünür.');
  return (regime.kind==='range'?phrase('Sideways: ready range breaks first.', 'Yatay piyasa: hazır bant kırılımları önce.'):
    regime.dir===1?phrase('Uptrend: ready bullish trend setups first.', 'Yükseliş: hazır yukarı yönlü trend senaryoları önce.'):
      phrase('Downtrend: ready bearish trend setups first.', 'Düşüş: hazır aşağı yönlü trend senaryoları önce.'))+' '+
    phrase('This is not a confidence rating.', 'Bu bir başarı derecesi değil.');
}
