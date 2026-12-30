// Closed vocabulary for chart edits. Never pass user text to a code evaluator.
export function normalizeAdam(value){
  return String(value??'').toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD')
    .replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim()
    .replace(/\b(?:czidiklerini|cizdiklerni|cizidklerini|cizdiklerimi degil seninkileri)\b/g,'cizdiklerini');
}
// A keyboard space inside an action's negative suffix must never become an affirmative verb.
export function hasSplitAdamNegation(value){
  const t=normalizeAdam(value);
  return /\b(?:(?:sil|temizle|ciz|isaretle|goster|ekle|et|gec|degistir|ver|sec) me|(?:kaldir|yap|kapat|ac|kur|gizle|uygula|calistir|iptal et) m[ae])(?:yin|yiniz)?\b/.test(t)||
    /\bdo n t (?:please )?(?:clear|delete|remove|draw|show|add|open|close|run|apply|send|execute|cancel)\b/.test(t);
}
// The simple removal router cannot verify conditions or act on a withdrawn instruction.
export function readAdamRemovalQualifier(value){
  const t=normalizeAdam(value);
  if(!/\b(?:sil|siler|temizle|temizler|kaldir|kaldirir|geri al|geri kaldir|remove|clear|delete)\b/.test(t))return null;
  if(/\b(?:vazgectim|geri cekiyorum|geri cektim|bos ver|bosver|never mind|nevermind|scratch that|i take that back)\b/.test(t))
    return 'removal-withdrawn';
  if(/\b(?:eger|sartiyla|kosuluyla|yoksa|varsa|olursa|olmazsa|oldugunda|if|unless|until|provided|when)\b/.test(t)||
    /\b(?:kirilirsa|kirarsa|olusursa|kapanirsa|donerse|yukselirse|duserse|teyitlenirse|dogrulanirsa|tetiklenirse|tetiklenmediyse|soylersem|onaylarsam|istersem)\b/.test(t))
    return 'removal-conditional';
  return null;
}
// An imperative mentioned in a how/meaning question is an example, not consent.
export function readAdamCommandExplanation(value){
  const t=normalizeAdam(value).replace(/^(?:(?:adam|lutfen|please) )+/,'');
  const tr=/^(.+?) (?:komutu )?(?:ne demek|ne yapar|nasil calisir|ne ise yarar|nedir)$/.exec(t);
  const en=/^(?:what does|how does) (.+?) (?:command )?(?:mean|do|work)$/.exec(t);
  const command=(tr??en)?.[1];
  if(!command||!/\b(?:sil|kaldir|temizle|ciz|isaretle|ekle|kur|ac|kapat|goster|test et|remove|clear|delete|draw|add|open|close|show|run|cancel)\b/.test(command))return null;
  return /\b(?:cizdiklerini|cizdigini|cizimlerini|cizgilerini|cizimleri|cizgileri|isaretlerini|your drawings|your marks)\b/.test(command)&&
    /\b(?:sil|kaldir|temizle|remove|clear|delete)\b/.test(command)?'remove-drawing':'other';
}
export function adamRequest(value){
  if(hasSplitAdamNegation(value)||readAdamCommandExplanation(value)||readAdamRemovalQualifier(value))return null;
  const test=averageTestRequest(value);if(test)return test;
  const t=normalizeAdam(value).replace(/^(?:adam |lutfen |bana )+/,'').replace(/ (?:lutfen|misin|musun)$/,'');
  if(!t||/\b(?:degil|istemiyorum|silme\w*|kaldirma\w*|temizleme\w*|cizme\w*|yapma\w*|gosterme\w*|kapatma\w*|acma\w*|kurma\w*|ekleme\w*|gizleme\w*|etme\w*|dokunma|sakin|not|dont|don t|without|alarm|uyari|pozisyon|hesap|emri|gonder|buy|sell|backtest|pine|python|javascript)\b/.test(t))return null;
  const group=normalizeAdam(String(value).replace(/[,;+&]/g,' ve '))
    .replace(/^(?:(?:adam|bana|grafikte|grafige|grafikten|lutfen) )+/,'')
    .replace(/ (?:lutfen|misin|musun)$/,'').match(/^(.+) (kur|ac|ekle|kapat|gizle|kaldir|ciz|show|hide|add|remove)$/);
  if(group&&/\b(?:ve|ile|and)\b/.test(group[1])&&!/\b(?:ema|kesisim\w*|custom|olustur|ict|smc|long|short|tp|sl)\b/.test(group[1])){
    const parts=group[1].split(/ (?:ve|ile|and) /).map(p=>p.trim()).filter(Boolean);
    if(parts.length>1&&parts.length<=19){
      const enable=!['kapat','gizle','kaldir','hide','remove'].includes(group[2]);
      const actions=parts.map(p=>indicatorEdit(p+(enable?' kur':' kapat')));
      if(actions.every(a=>a?.kind==='toggle'&&a.id!=='levels')){
        const ids=[...new Set(actions.map(a=>a.id))];
        return {kind:'group',ids,enabled:enable};
      }
      if(actions.some(Boolean)&&!/^sma ?\d+ (ve|ile|and) \d+$/.test(group[1]))return {kind:'chooseGroup'};
    }
  }
  const edit=indicatorEdit(value);
  if(edit)return edit;
  const block=/\b(?:order ?block(?:u|unu|lar|lari|larini)?|emir blogu(?:nu)?|ob)\b/.test(t);
  const erase=/\b(?:sil|siler|temizle|temizler|kaldir|kaldirir|remove|clear|delete)\b/.test(t);
  if(/^ema (?:sil|kaldir|kapat)$/.test(t))return {kind:'clearCustom',type:'EMA'};
  if(/^(?:(?:ozel|yeni) (?:gostergeyi|indikatoru)|ozel (?:gosterge|indikator)) (?:sil|kaldir|kapat)$/.test(t))return {kind:'clearCustom'};
  if(erase){
    if(/\b(?:benim|cizdigim|cizdiklerim|elle|manuel|manual|my|kayitli|gecmis|mesaj)\b/.test(t))return null;
    if(/\b(?:ozel|olusturdugun|yeni)\s+(?:indikator\w*|gosterge\w*)\b/.test(t))return {kind:'clearCustom'};
    if(/\b(?:ict|smc|order ?block|ob|emir blogu|cizdiklerini|cizdigini|cizimlerini|cizgilerini|cizimleri|cizgileri|isaretlerini|your drawings|your marks)\b/.test(t))
      return {kind:'clear',target:block?'ob':/\bict\b/.test(t)?'ict':/\bsmc\b/.test(t)?'smc':null};
    return null;
  }
  if(/^(?:son )?(?:degisikligi |katmanlari |indikatorleri )?(?:geri al|eski haline don|undo)$/.test(t))return {kind:'undo'};
  if(/\b(?:nedir|ne demek|anlat|acikla|nasil|neden|what is|explain)\b/.test(t))return null;
  const all=/\b(?:butun|tum|hepsini|all)\b/.test(t);
  const indicator=/\b(?:indikator\w*|gosterge\w*|katman\w*|indicators?)\b/.test(t);
  if(indicator&&all&&!/\b(?:haric|disinda|ama|sadece|kapat|kaldir|sil|except)\b/.test(t)&&/\b(?:ciz|ac|goster|ekle|show|draw|enable)\b/.test(t))return {kind:'all'};
  const create=/\b(?:olustur|uret|tasarla|create|build|yaz)\b/.test(t);
  const moving=/\b(?:ema|sma)\s*\d+/.test(t);
  if((indicator&&create)||(moving&&/\b(?:ciz|kur|olustur|uret|ekle|kesisim\w*|draw|plot|create)\b/.test(t))){
    const kinds=[...new Set(t.match(/\b(?:ema|sma)(?=\d|\b)/g)??[])];
    const periods=[...t.matchAll(/\d+/g)].map(m=>Number(m[0]));
    const unsupported=/\b(?:rsi|macd|atr|ict|smc|fvg|vwap|hacim|bollinger|adx|ob|istop|sinyal|strateji|orderblock|eksi|dakika|saat|hafta|dk)\b/.test(t)||
      /[;=<>%]|\d[.,]\d|(?:^|\s)-\s*\d|(?:ema|sma)-\d/i.test(value);
    if(unsupported||kinds.length!==1||periods.length<1||periods.length>2||
       periods.some(n=>n<2||n>200)||new Set(periods).size!==periods.length||
       (/kesisim/.test(t)&&periods.length!==2))return {kind:'chooseCustom'};
    return {kind:'custom',type:kinds[0].toUpperCase(),periods:periods.sort((a,b)=>a-b)};
  }
  if(block&&(!/\b(?:islem|fvg|sma|ema|tp|sl)\b/.test(t))&&
    (/^(?:ob|order ?block|emir blogu)$/.test(t)||/\b(?:nerde|nerede|neresi|neresinde|bul|goster|ciz|isaretle|var mi|where|draw|mark|show)\b/.test(t)))return {kind:'ob'};
  return null;
}

export function wantsTradePlan(text){
  const t=normalizeAdam(text);
  return !/\b(?:acma|istemiyorum|acikla|nedir|nasil|degil|iptal|sil|verme|onerme|emir)\b/.test(t)&&
    /\b(?:islem (?:oner\w*|fikri|plani|senaryosu|ver|sun|sunsana|firsati)|bir islem (?:bul|soyle)|long mu short mu|al mi sat mi|trade setup|trade idea|giris nerede|nereden (?:gireyim|girilir))\b/.test(t);
}
export function isChartSummary(text){
  return /\b(?:yon\w*|trend\w*|ozet\w*|analiz\w*|yorumla\w*|incele\w*|son mum\w*|grafik nasil|piyasa nasil|durum ne|ne goruyorsun|summary|overview|analyze|analyse|review|price action|fiyat\w*|close|son kapanis\w*)\b/.test(normalizeAdam(text));
}
const valid=(b,cadence,now)=>Array.isArray(b)&&b.length>=5&&b.slice(0,5).every(Number.isFinite)&&
  b[0]>0&&b[0]+cadence<=now&&b[2]>=Math.max(b[1],b[4])&&b[3]<=Math.min(b[1],b[4])&&b[3]>0;
export function verifiedBlock(marks,bars,cadence,first,end,now){
  if(!Array.isArray(marks)||!Array.isArray(bars)||!Number.isFinite(now)||!Number.isInteger(cadence)||cadence<=0)return null;
  for(const m of marks){
    if(!Array.isArray(m)||m[0]!=='ob')continue;
    const [,price,,start,low]=m;
    if(!Number.isInteger(start)||start<first||start+1>=end||!(price>low))continue;
    const a=bars[start],b=bars[start+1];
    if(!valid(a,cadence,now)||!valid(b,cadence,now)||b[0]-a[0]!==cadence||a[2]!==price||a[3]!==low||
       (b[4]-b[1])*(a[4]-a[1])>=0)continue;
    return {type:'ob',label:'OB?',side:b[4]>b[1]?'up':'down',start,at:start+1,price,low,time:b[0]+cadence,origin:a[0]};
  }
  return null;
}

export function averageSeries(bars,{period,type,cadence,now}){
  if(!Array.isArray(bars)||!Number.isInteger(period)||period<2||period>200||
    !['EMA','SMA'].includes(type)||!Number.isSafeInteger(cadence)||cadence<=0||!Number.isFinite(now))return [];
  let last=null,sum=0,queue=[],avg=null,same=0;
  return bars.map(bar=>{
    const ok=valid(bar,cadence,now);
    if(!ok||(last!==null&&bar[0]-last!==cadence)){last=null;queue=[];sum=0;avg=null;}
    if(!ok)return null;
    // The queue is emptied on a gap or invalid bar. Count exact equal
    // closes only: a small but genuine price change must still count.
    same=queue.length&&queue[queue.length-1]===bar[4]?same+1:1;
    last=bar[0];queue.push(bar[4]);sum+=bar[4];
    if(queue.length>period)sum-=queue.shift();
    if(queue.length<period)return null;
    // An EMA uses this mean for its seed only, never to re-seed history.
    const mean=same>=period?bar[4]:sum/period;
    avg=type==='EMA'&&avg!==null?avg+2/(period+1)*(bar[4]-avg):mean;
    return Number.isFinite(avg)?avg:null;
  });
}
export function crosses(a,b){
  const found=[];
  for(let i=1;i<a.length;i++){
    if(![a[i-1],a[i],b[i-1],b[i]].every(Number.isFinite))continue;
    if(a[i-1]<=b[i-1]&&a[i]>b[i])found.push([i,1]);
    if(a[i-1]>=b[i-1]&&a[i]<b[i])found.push([i,-1]);
  }
  return found;
}

export function shortSetup({entry,decision,original,phrase,priceText}){
  const labels={
    'regime-mismatch':['The setup conflicts with the higher timeframe.','Üst zaman dilimi bu kurulumu desteklemiyor.'],
    'range-style':['The higher timeframe is ranging.','Üst zaman dilimi yatay.'],
    'no-context':['Higher timeframe data is incomplete.','Üst zaman dilimi verisi eksik.'],
    transition:['Higher timeframe direction is unclear.','Üst zaman diliminin yönü netleşmedi.'],
    'no-match':['No setup meets the rules.','Henüz kurallara uyan bir kurulum yok.'],
    'no-scenario':['No confirmed setup.','Teyitli kurulum bulunamadı.'],
    'waiting-retest':['Waiting for a retest followed by a closing candle.','Geri test ve ardından bir mum kapanışı gerekiyor.'],
    waiting:['Waiting for a confirming close.','Teyit için mum kapanışı gerekiyor.'],
    retested:['Retest seen. Waiting for a separate close.','Geri test görüldü. Yeni kapanış bekleniyor.'],
    'cost-impossible':['Target does not cover risk after costs.','Hedef masraflardan sonra riski karşılamıyor.'],
    window:['The previous setup expired.','Önceki planın giriş süresi doldu.'],
    checking:['Checking for confirmation.','Kurulum teyidi henüz tamamlanmadı.']
  };
  if(decision?.levels&&['technical','supported','adaptive'].includes(entry)){
    const {entry:p,stop,target}=decision.levels;
    if([p,stop,target].every(v=>Number.isFinite(v)&&v>0)&&(stop<p&&p<target||target<p&&p<stop)){
      const title=target>p?phrase('Long scenario','Yükseliş senaryosu'):phrase('Short scenario','Düşüş senaryosu');
      return [title+(entry==='adaptive'?phrase(' · Experimental',' · Deneysel'):''),
        phrase('Entry  ','Giriş  ')+priceText(p)+'   ·   TP  '+priceText(target)+'   ·   SL  '+priceText(stop),
        phrase('Risk/reward  ','Risk/getiri  ')+'1:'+Math.abs((target-p)/(p-stop)).toFixed(2)+' · '+phrase('No order sent.','Emir gönderilmedi.')].join('\n');
    }
  }
  if(entry==='managed'||decision?.levels)return original;
  const reason=labels[entry];
  if(!Array.isArray(reason))return original;
  const lines=[phrase('Wait','Bekle')+' · '+phrase(...reason)];
  if(['regime-mismatch','range-style','transition'].includes(entry))lines.push(phrase('Recheck the setup on the next higher-timeframe close.','Üst zaman dilimindeki bir sonraki kapanışta uyumu tekrar kontrol et.'));
  if(['waiting','waiting-retest','retested'].includes(entry)&&Number.isFinite(decision?.trigger)&&decision.trigger>0)
    lines.push(phrase('Watch level · ','İzleme seviyesi · ')+priceText(decision.trigger));
  return lines.join('\n');
}

const layerAliases={
 fib:'fib|fibonacci',fvg:'fvg|fair value gap',ob:'ob|emir blogu|order ?block',structure:'yapi|structure',
 breaks:'bos|choch|bos choch|kirilimlar',liquidity:'likidite|liquidity',levels:'giris sl tp|giris tp sl|islem seviyeleri|levels',
 smt:'smt',density:'temaslar|fiyat temaslari|price touches|yogunluk',channelWatch:'kanallar|kanal gecisleri|channels',
 sma20:'sma ?20',sma50:'sma ?50',sweep:'sweep|sweeps|supurme|likidite supurmesi',mss:'mss|yapi degisimi',
 gapLife:'fvg durumu|fvg status',ote:'ote|ote bolgesi',sessions:'seans|seanslar|seanslar ny|sessions',
 gann:'gann|gann fani|gann fan',prior:'onceki ny araligi|ny araligi|prior ny range'
};
export function indicatorEdit(text){
  const t=normalizeAdam(text).replace(/^(?:(?:adam|lutfen|simdi|grafikte|grafige|grafikten|bana) )+/,'')
    .replace(/ (?:lutfen|misin|musun)$/,'');
  const history=t.match(/^(?:(?:son |son yaptigin )?(?:indikatoru |katmani |degisikligi |gostergeyi |indikatorleri |katmanlari )?)?(geri al|undo|yeniden yap|yinele|tekrar yap|ileri al|redo)$/);
  if(history)return {kind:['undo','geri al'].includes(history[1])?'undo':'redo',explicit:history[0]!==history[1]};
  const suffix=t.match(/^(.+?) (?:grafikten |grafige |grafikte )?(kur|ekle|goster|etkinlestir|ac|kapat|kaldir|gizle|sil|devre disi birak|add|remove|hide|enable|disable)$/);
  if(!suffix)return null;
  const name=suffix[1].replace(/ (?:katmanini|indikatorunu|gostergesini|katmani|indikatoru|gostergesi|i|yi|ni|u|yu|nu)$/,'');
  const enabled=/^(kur|ekle|goster|etkinlestir|ac|add|enable)$/.test(suffix[2]);
  if(/^(?:(?:butun|tum|all) (?:katmanlar[i]?|indikatorler[i]?|gostergeler[i]?|indicators)|(?:indikatorlerin|katmanlarin|gostergelerin) hepsini)$/.test(name))return {kind:enabled?'all':'none'};
  for(const [id,aliases] of Object.entries(layerAliases)){
    if(!new RegExp('^(?:'+aliases+')(?:yi|yu|nu|ni|i|u)?$').test(name))continue;
    if((suffix[2]==='goster'||suffix[2]==='sil'||suffix[2]==='kaldir')&&id==='ob'&&!/katman|indikator|gosterge/.test(t))return null;
    if(suffix[2]==='goster'&&['fvg','breaks','structure','liquidity','channelWatch'].includes(id))return null;
    return {kind:'toggle',id,enabled};
  }
  return null;
}

// Only presentation state. No alert, order, broker, storage or drawing data.
export function createLayerHistory(limit=32){
  const back=[],forward=[];
  const same=(a,b)=>Boolean(a&&b&&a.key&&a.key===b.key&&JSON.stringify(a)===JSON.stringify(b));
  const stack=kind=>kind==='undo'?back:forward;
  function matches(kind,current){
    const item=stack(kind).at(-1);
    return !!item&&same(current,kind==='undo'?item.after:item.before);
  }
  function record(before,after){
    if(!before?.key||before.key!==after?.key||same(before,after))return false;
    if(!matches('undo',before))back.length=0;
    back.push({before,after});if(back.length>limit)back.shift();
    forward.length=0;return true;
  }
  function peek(kind,current){
    if(!['undo','redo'].includes(kind)||!matches(kind,current))return null;
    const item=stack(kind).at(-1),target=kind==='undo'?item.before:item.after;
    return {...target,ids:target.ids.slice(),...(target.custom?{custom:{...target.custom,periods:target.custom.periods.slice()}}:{})};
  }
  function move(kind,current){
    if(!peek(kind,current))return null;
    const item=stack(kind).pop();
    (kind==='undo'?forward:back).push(item);
    return kind==='undo'?item.before:item.after;
  }
  return {record,matches,peek,move};
}

// Recognise only explicit historical tests of a moving average, never live orders.
export function averageTestRequest(value){
  const t=normalizeAdam(value).replace(/^(?:(?:adam|lutfen|bana) )+/,'');
  if(!/\b(?:backtest|back test|gecmiste (?:test|dene|sina)|gecmis testi|test et)\b/.test(t))return null;
  if(/\b(?:alarm|emir|ac|kapat|short|pozisyon|kur|sat|al|canli|gercek|uyari|yapma|istemiyorum|etme|edecek|calistirma|degil|sil|pine|javascript|dont|not|order|alert)\b/.test(t))return null;
  const query=t.replace(/\b(?:back ?test|gecmiste (?:test|dene|sina)|gecmis testi|test et)\b/,' ')
    .replace(/\b(?:bu|bunu|buna|bunun|onu|sunu|son|ozel|olusturdugun|gostergeyi|gosterge|gostergenin|indikator|indikatoru|indikatorun|kesisimini|kesisimi|icin|yap|yapar|et|eder|misin|calistir|uygula|run|this|it|indicator)\b/g,' ')
    .replace(/\s+/g,' ').trim();
  const raw=String(value);
  if(/[%;=<>]|\d[,.]\d|[-−]\s*\d/.test(raw))return null;
  const fee=query.match(/\b(\d{1,4}) (?:baz puan|bps|bp)(?: masrafla| maliyetle)?\b/);
  const spec=query.replace(fee?.[0]??'','').trim(),bps=fee?Number(fee[1]):null;
  if(bps!==null&&bps>500)return {kind:'testInput'};
  if(!spec&&/\b(?:bunu|buna|bunun|onu|sunu|ozel|gosterge\w*|indikator\w*|this|it)\b/.test(t))
    return {kind:'testAverage',bps};
  const match=spec.match(/^(sma|ema) ?(\d{1,3})(?: (?:(?:ve|ile|and) )?(?:\1 ?)?(\d{1,3}))?$/);
  if(!match)return null;
  const periods=match.slice(2).filter(Boolean).map(Number).sort((a,b)=>a-b);
  if(periods.some(n=>n<2||n>200)||new Set(periods).size!==periods.length)return {kind:'testInput'};
  return {kind:'testAverage',type:match[1].toUpperCase(),periods,bps};
}

// Long / flat, next open after each closed-bar signal. Use only the latest
// unbroken span. The last 30% starts flat, with causal indicator warmup.
export function testAverage(bars,{type,periods,bps=null,cadence,now}){
  if(!Array.isArray(bars)||!Number.isSafeInteger(cadence)||cadence<=0||!Number.isFinite(now)||
     !['EMA','SMA'].includes(type)||!Array.isArray(periods)||![1,2].includes(periods.length)||
     periods.some(n=>!Number.isInteger(n)||n<2||n>200)||periods[0]>=periods[1]||
     bps!==null&&(!Number.isInteger(bps)||bps<0||bps>500))return null;
  let end=bars.length;
  if(bars[end-1]?.[0]<=now&&bars[end-1]?.[0]+cadence>now)end--;
  if(!end||!valid(bars[end-1],cadence,now))return null;
  let start=end-1;
  while(start>0&&valid(bars[start-1],cadence,now)&&bars[start][0]-bars[start-1][0]===cadence)start--;
  const data=bars.slice(start,end),split=Math.floor(data.length*.7);
  if(split<periods.at(-1)+3||data.length-split<4)return null;
  const lines=periods.map(period=>averageSeries(data,{type,period,cadence,now}));
  const signals=crosses(...(lines.length===2?lines:[data.map(b=>b[4]),lines[0]]));
  const fee=(bps??0)/10000;
  function sample(from,to){
    let position=null,gross=1,net=1,peak=1,drawdown=0;
    const trades=[];
    for(const [at,side] of signals){
      const fill=at+1;
      if(at<from||fill>=to)continue;
      const [time,price]=data[fill];
      if(side===1){
        if(!position)position={entry:price,opened:time,signal:data[at][0]};
      }else if(position){
        const ratio=price/position.entry,afterCosts=ratio*(1-fee)/(1+fee);
        gross*=ratio;net*=afterCosts;
        if(!Number.isFinite(gross)||!Number.isFinite(net))return null;
        peak=Math.max(peak,net);drawdown=Math.max(drawdown,1-net/peak);
        trades.push({...position,exit:price,closed:time,change:afterCosts-1});
        position=null;
      }
    }
    return {trades,from:data[from][0],until:data[to-1][0]+cadence,open:!!position,
      gross:gross-1,net:bps===null?null:net-1,drawdown};
  }
  const first=sample(0,split),last=sample(split,data.length);
  return first&&last?{type,periods,bps,count:data.length,skipped:start,first,last}:null;
}

export function averageReport(result,{scope,phrase,priceText,timeLabel}){
  if(!result)return {text:phrase('Too few consecutive closed candles to test.','Test için yeterli ardışık kapanmış mum yok.')};
  const pct=n=>(n>0?'+':'')+(100*n).toFixed(2)+'%';
  const title=result.type+' '+result.periods.join(' / ')+phrase(' · Historical test',' · Geçmiş test');
  const first=phrase('First 70%','İlk %70'),last=phrase('Last 30%','Son %30');
  const row=(name,r)=>name+' · '+(r.trades.length?r.trades.length+phrase(' trades',' işlem')+' · '+
    phrase('gross ','brüt ')+pct(r.gross)+(r.net===null?'':phrase(' · net ',' · net ')+pct(r.net)):
    phrase('no completed trades','kapanmış işlem yok'));
  const text=[title,row(first,result.first),row(last,result.last),result.bps===null?
    phrase('Costs excluded. Historical results only.','Masraflar hariç. Sonuçlar geçmişe aittir.'):
    result.bps+phrase(' bps per side. Historical results only.',' baz puan / yön. Sonuçlar geçmişe aittir.')].join('\n');
  const details=[scope+' · '+result.count+phrase(' closed bars',' kapanmış mum'),
    phrase('Rule v1 · Long on an upward cross, flat on a downward cross. Fill at the next open. Each period starts flat. Full reinvestment, no leverage.',
      'Kural v1 · Yukarı kesişimde al, aşağı kesişimde çık. Sonraki mum açılışı kullanılır. İki bölüm de pozisyonsuz başlar. Bileşik, kaldıraçsız hesap.'),
    result.periods.length===1?phrase('Close vs average.','Kapanış ile ortalama karşılaştırılır.'):phrase('Fast vs slow average.','Hızlı ve yavaş ortalama karşılaştırılır.'),
    result.bps===null?phrase('For assumed costs try “EMA 9 21 backtest 5 bps”.','Varsayımsal maliyet için “EMA 9 21 backtest 5 baz puan” yaz.'):
      phrase('User cost estimate per fill covers spread, commission and slippage together.','Her alış ve satışta makas, komisyon ve kaymanın toplamı için girdiğin varsayım kullanıldı.'),
    phrase('Unclosed positions excluded. No future performance guarantee.','Kapanmayan pozisyonlar hariç. Gelecekteki performansı garanti etmez.')];
  if(result.skipped)details.push(result.skipped+phrase(' earlier bars excluded before the last continuous segment.',' eski mum kesintisiz aralığın dışında kaldı.'));
  for(const [label,r] of [[first,result.first],[last,result.last]]){
    details.push('',label+' · '+timeLabel(r.from)+' – '+timeLabel(r.until));
    if(r.trades.length)details.push(phrase('Max drawdown at trade exits ','İşlem kapanışlarında en büyük düşüş ')+pct(r.drawdown));
    for(const trade of r.trades)details.push(timeLabel(trade.opened)+' · '+priceText(trade.entry)+' → '+timeLabel(trade.closed)+' · '+priceText(trade.exit)+' · '+pct(trade.change));
    if(r.open)details.push(phrase('1 open trade excluded.','1 açık işlem hesap dışı.'));
  }
  return {text,details:details.join('\n')};
}
