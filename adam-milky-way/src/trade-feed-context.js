import {visibleBiquoteMarketStatus} from './biquote-market-status.js?v=99166';

const pair = ([en,tr], phrase) => phrase(en,tr);
const english = en => en;
const finite = Number.isFinite;
export function tradeFeedSource({source,symbol,providerSymbol,archiveLabel},phrase=english){
  const code=String(providerSymbol||symbol||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  const name=String(symbol||code);
  if(source==='CSV')return [phrase('Local CSV archive','Yerel CSV arşivi'),archiveLabel].filter(Boolean).join(' · ');
  if(source==='Kraken')return ['Kraken',name,phrase('spot','spot')].filter(Boolean).join(' · ');
  if(source!=='biquote')return phrase('Source not verified','Kaynak doğrulanmadı');
  if(code==='COPPERUSDT')return 'biquote · COPPERUSDT · '+phrase('aggregate copper reference','toplu bakır referansı');
  if(code==='XCUUSD')return 'biquote · XCUUSD · '+phrase('OTC copper, separate series','OTC bakır, ayrı seri');
  return ['biquote',name||code,phrase('public reference','açık piyasa referansı')].filter(Boolean).join(' · ');
}
export function tradeWindowQuality(bars, interval, now=Date.now()/1000){
  const span=Number(interval)*60;
  const empty={count:0,contiguous:0,latestOpen:null,latestClose:null,breaks:0,missing:0,interruption:null};
  if(![1,5,60,240].includes(Number(interval))||!Array.isArray(bars)||!finite(now))return empty;
  const valid=b=>Array.isArray(b)&&b.length>=5&&[b[0],b[1],b[2],b[3],b[4]].every(finite)&&
    Number.isInteger(b[0])&&b[0]>0&&b[0]+span<=now&&b[2]>=Math.max(b[1],b[3],b[4])&&b[3]<=Math.min(b[1],b[2],b[4]);
  let count=0,contiguous=0,latestOpen=null,breaks=0,missing=0,interruption=null;
  let previous=null,seenLatest=false,continuous=true;
  for(let i=bars.length-1;i>=0;i--){
    const item=bars[i];
    if(!valid(item)){
      if(seenLatest){if(continuous)interruption='invalid';continuous=false;breaks++;}
      continue;
    }
    count++;
    if(!seenLatest){seenLatest=true;latestOpen=item[0];contiguous=i===bars.length-1?1:0;continuous=contiguous===1;if(!continuous)interruption='invalid';}
    else{
      const diff=previous-item[0];
      if(diff!==span){
        if(continuous)interruption=diff>span&&diff%span===0?'gap':'invalid';
        continuous=false;breaks++;
        if(diff>span&&diff%span===0)missing+=diff/span-1;
      }
      if(continuous)contiguous++;
    }
    previous=item[0];
  }
  return {count,contiguous,latestOpen,latestClose:latestOpen===null?null:latestOpen+span,breaks,missing,interruption};
}

export function describeTradeFeedContext(input={},phrase=english){
  const {bars,interval,source,providerState,minimum=24,now=Date.now()/1000,replay=false,online=true}=input;
  const geometry=tradeWindowQuality(bars,interval,now);
  const required=Number.isInteger(minimum)&&minimum>0?minimum:24;
  const local=replay||source==='CSV';
  const providerConfirmed=!local&&online!==false&&source==='biquote'&&finite(now)&&
    visibleBiquoteMarketStatus({marketStatus:providerState},now*1000)?.kind==='closed';
  const recent=geometry.latestClose!==null&&now-geometry.latestClose<=Number(interval)*60+120;
  const knownSource=['Kraken','biquote','CSV'].includes(source);
  const ready=geometry.contiguous>=required;
  let kind, headline, detail;
  if(!local&&online===false){
    kind='offline';headline=['Offline; saved candles only','Çevrimdışı; yalnız kayıtlı mumlar'];
    detail=['Check your connection before using current market data.','Güncel piyasa verisini kullanmadan önce bağlantını kontrol et.'];
  }else if(providerConfirmed){
    kind='closed';headline=['Provider reports market closed','Sağlayıcı piyasayı kapalı bildiriyor'];
    detail=['Only past closed candles are shown; check again after the provider resumes.','Yalnızca geçmiş kapanmış mumlar gösteriliyor; sağlayıcı devam ettiğinde tekrar kontrol et.'];
  }else if(!geometry.count){
    kind='empty';headline=['No usable closed candles','Kullanılabilir kapanmış mum yok'];
    detail=['Reload the feed or import a matching CSV. Missing data is not a market-closure signal.','Veriyi yenile ya da eşleşen bir CSV yükle. Veri yokluğu piyasanın kapalı olduğunu göstermez.'];
  }else if(!ready&&geometry.interruption){
    kind='gap';headline=['Recent candle sequence is interrupted','Son mum dizisi kesintili'];
    detail=[geometry.contiguous+' / '+required+' consecutive closed candles. Reload or use a continuous CSV from the same source.',
      geometry.contiguous+' / '+required+' ardışık kapanmış mum. Yenile ya da aynı kaynaktan kesintisiz CSV kullan.'];
  }else if(!ready){
    kind='short';headline=['Not enough closed candles','Yeterli kapanmış mum yok'];
    detail=[geometry.contiguous+' / '+required+' required. Wait for more closes or import matching history.',
      geometry.contiguous+' / '+required+' gerekli. Yeni kapanışları bekle ya da eşleşen geçmişi yükle.'];
  }else if(!local&&!recent){
    kind='stale';headline=['Closed candles are not up to date','Kapanmış mumlar güncel değil'];
    detail=['Reload or check your connection. This is not confirmation that the market is closed.','Yenile veya bağlantını kontrol et. Bu durum piyasanın kapalı olduğunu doğrulamaz.'];
  }else if(!knownSource&&!replay){
    kind='unknown-source';headline=['Source could not be verified','Kaynak doğrulanamadı'];
    detail=['Choose a supported source before reviewing a setup.','Kurulumu değerlendirmeden önce desteklenen bir kaynak seç.'];
  }else if(local){
    kind='historical';headline=['Historical review only','Yalnızca geçmiş incelemesi'];
    detail=['Uses the selected historical candles, not a live broker quote.','Canlı broker kotasyonunu değil, seçili geçmiş mumları kullanır.'];
  }else{
    kind='ready';headline=['Closed-candle data is ready','Kapanmış mum verisi hazır'];
    detail=['A complete data window is not a trading setup. This public series does not verify a broker price.','Veri dizisinin eksiksiz olması işlem kurulumu demek değildir. Bu açık seri broker fiyatını doğrulamaz.'];
  }
  return {kind,hasUsableWindow:kind==='ready'||kind==='historical',providerConfirmed,sourceLabel:tradeFeedSource(input,phrase),
    ...geometry,headline:pair(headline,phrase),detail:pair(detail,phrase)};
}

