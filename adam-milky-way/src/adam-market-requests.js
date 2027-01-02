import {normalizeAdam} from './adam-conversation.js?v=99981';
import {adamPreviousUtcRanges} from './adam-chart-data-question.js?v=100090';

const unsafe=/\b(?:emir\w*|pozisyon\w*|alarm\w*|uyari\w*|izleme|takip|satin|gonder|sil|kaldir|gizle|kapat|iptal|degistirme\w*|gecme\w*|acma\w*|cizme\w*|kurma\w*|istemiyorum|verme\w*|onerme\w*|gosterme\w*|etme\w*|yapma\w*|yok|degil|olmasin|sakin|not|don t|dont|without|order|alert|buy|sell)\b/;
const scenario=/\b(?:islem (?:senaryosu(?:nu)?|senaryo|onerisi(?:ni)?|oner|plani(?:ni)?|fikri)|trade (?:idea|scenario|plan))\b/;
const dates=/\b(?:dun|dunku|dunun|onceki gun(?:un)?|bir onceki gun(?:un)?|gecen hafta(?:nin)?|onceki hafta(?:nin)?|yesterday(?: s)?|previous day|previous week|last week|pdh|pdl|pwh|pwl)\b/g;
const periods=/\b(?:[mhd]\d{1,4}|\d{1,4}\s*(?:dk|dakika(?:lik)?|m|min|saat(?:lik)?|sa|h|gunluk|d))\b/g;

export function historyIntent(input){
  const t=normalizeAdam(input);
  if(unsafe.test(t)||scenario.test(t)||/\b(?:nedir|ne demek|acikla|nasil|ne zaman|kac kere|kac defa|ortalama|backtest|test|kapanis|acilis|rsi|sma|ema|fvg|ict|smc)\b/.test(t))return null;
  const hits=t.match(dates);
  if(!hits||!/\b(?:pdh|pdl|pwh|pwl|araligi\w*|bant\w*|band\w*|sinir\w*|yuksek\w*|dusuk\w*|zirve\w*|tavan\w*|taban\w*|tepe\w*|dip\w*|dibi|dibini|cati\w*|zemin\w*|high|low|range)\b/.test(t))return null;
  const windows=[...new Set(hits.map(h=>/hafta|week|pw/.test(h)?'week':'day'))];
  if(windows.length!==1)return {issue:'window'};
  const high=/\b(?:pdh|pwh|yuksek\w*|zirve\w*|tavan\w*|tepe\w*|cati\w*|high)\b/.test(t);
  const low=/\b(?:pdl|pwl|dusuk\w*|taban\w*|dip\w*|dibi|dibini|zemin\w*|low)\b/.test(t);
  return {kind:'historyRange',window:windows[0],side:high===low?'both':high?'high':'low',
    plot:/\b(?:ciz|cizer|isaretle|draw|plot|mark)\b/.test(t)||/\b(?:grafikte|grafige) (?:ekle|goster)\b/.test(t)};
}

export function readMarketTask(input,{resolve,period,scope,shortcut}){
  const t=normalizeAdam(input);
  if(t.length>480||/\b(?:sonra|ardindan|ve sonra|daha sonra|karsilastir|kiyasla|compare|kac kere|kac defa|istatistik|olasilik)\b/.test(t))return null;
  const history=historyIntent(input);
  const trade=scenario.test(t);
  if(!history&&!trade)return null;
  if(history?.issue)return history;
  if(unsafe.test(t)){
    if(trade&&/\b(?:istemiyorum|onerme\w*|verme\w*|degistirme\w*|gecme\w*|acma\w*|do not switch|don t switch)\b/.test(t))return {issue:'preserve'};
    return null;
  }
  if(/\b(?:scalp|swing|day trade|neden|nedir|ne demek|nasil|acikla|explain|pine|kod|script|backtest|strateji|test|sil|gecmis|analiz et ve|ac ve|kur|karsilastirma)\b/.test(t))return null;
  const request=resolve(input);
  if(request.unknown||(!request.instrument&&request.choices?.length))return {issue:'market'};
  let instrument=request.instrument;
  // Short forms such as BTC are not aliases of every pair containing the token.
  const words=t.replace(/\b(?:btc|sol|eth) (?:usd|usdt|usdc)\b/g,' ').split(' ');
  const matches=new Set();
  if(instrument)matches.add(instrument.name);
  for(const word of words){
    if(!/^(?:btc|bitcoin|xbt|eth|ethereum|sol|solana|gold|altin)$/.test(word))continue;
    const found=shortcut?.(word+' ac');
    if(!found?.instrument)return {issue:'market'};
    matches.add(found.instrument.name);instrument??=found.instrument;
  }
  if(matches.size>1)return {issue:'market'};
  if(!instrument){
    const remainder=t.replace(periods,' ').replace(scenario,' ').replace(dates,' ')
      .replace(/\b(?:lutfen|adam|simdi|bir|bana|benim|bu|su|grafik\w*|grafig\w*|aktif|mevcut|icin|piyasa\w*|ver|oner|goster|sun|hazirla|olustur|ciz|yap|ve|tp|sl|ile|isaretle|beraber|tepe\w*|dip\w*|dibi\w*|cati\w*|zemin\w*|araligi\w*|band\w*|yuksek\w*|dusuk\w*|zirve\w*|tavan\w*|taban\w*|en|kac|ne|nerede|nerde|hangi|fiyat\w*|seviy\w*|nokta\w*|gosterir|cizer|sunar|verir|misin|high|low|range|utc|the|this|please|give|me|a|draw|plot|for|show|chart)\b/g,' ').trim();
    if(remainder&&!/^(?:nedir|var mi|bul|istiyorum|yazar misin|yaz)$/.test(remainder))return {issue:'market'};
  }
  const limits=[...new Set(t.match(periods)??[])];
  if(limits.length>1)return {issue:'interval'};
  const duration=limits.length?period(limits[0]+' ac'):null;
  if(limits.length&&duration?.kind!=='period')return {issue:'interval'};
  if(trade&&!history&&!duration&&!instrument)return null;
  const same=(!instrument||instrument.name===scope.symbol)&&
    (!duration||duration.interval===String(scope.interval));
  const target=same?null:{kind:'period',instrument,interval:duration?.interval};
  if(trade&&duration&&!['5','60','240'].includes(duration.interval))return {issue:'scenarioPeriod'};
  const step=history??{kind:'levels',plot:/\b(?:ciz|cizer|isaretle|draw|plot|mark)\b/.test(t)};
  return {target,steps:[step]};
}

// A day or week is reported only if the entire UTC window is present and contiguous.
export function historicEvidence(bars,interval,request){
  const range=adamPreviousUtcRanges(bars,interval)[request.window];
  if(!range)return null;
  const day=request.window==='day';
  const levels=[];
  if(request.side!=='low')levels.push({role:'roof',name:day?'PDH':'PWH',price:range.high});
  if(request.side!=='high')levels.push({role:'floor',name:day?'PDL':'PWL',price:range.low});
  return {range,levels,key:JSON.stringify([request.window,range,levels])};
}

export function historicReport(proof,{request,symbol,interval,source,phrase,priceText}){
  const day=request.window==='day';
  const title=day?phrase('Previous UTC day','Önceki UTC günü'):phrase('Previous UTC week','Önceki UTC haftası');
  const context=[symbol,interval+phrase('m',' dk'),source].join(' · ');
  if(!proof)return {text:title+phrase(' · Incomplete candle history.',' · Mum geçmişi eksik.'),
    details:context+'\n'+phrase('There must be a closed candle for every interval in this UTC window.',
      'Bu UTC aralığının tamamı için kesintisiz kapanmış mumlar gerekiyor.')};
  const date=t=>new Date(t*1000).toISOString().slice(0,10);
  const period=date(proof.range.start)+(day?'':' – '+date(proof.range.end-1));
  const text=proof.levels.map(l=>l.name+' · '+(l.role==='roof'?phrase('High ','Tepe '):phrase('Low ','Dip '))+priceText(l.price)).join('\n');
  return {text:title+' · '+period+'\n'+text,details:context+'\n'+phrase('Closed candles only. Historical levels do not guarantee support or resistance.',
    'Yalnız kapanmış mumlar kullanıldı. Geçmiş seviyeler destek veya direnç garantisi vermez.')};
}
