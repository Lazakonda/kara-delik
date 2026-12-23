import {readConditionalBreak} from './adam-conditional-break.js?v=99644';
// Chat-only interpretation. Keep raw messages for history. No free-form code or trade execution.
import {readAdamClosedCandleIntent} from './adam-closed-candle-reading.js?v=99663';
import {normalizeAdam,adamRequest,testAverage,hasSplitAdamNegation,readAdamCommandExplanation,readAdamRemovalQualifier} from './adam-conversation.js?v=99663';

const vocabulary=[...new Set(('grafik grafikte grafikten grafige grafigi grafikteki cizdiklerini cizgileri cizimlerini '+
  'gosterge gostergeleri indikator indikatorleri indikatorlerin orderblock fibonacci islem onerisi '+
  'plani senaryo kesisim kesisimi gecmiste backtest likidite kanal seanslar bollinger').split(' '))];
const fixes=new Map(Object.entries({
  czidiklerini:'cizdiklerini',czdiklerini:'cizdiklerini',cizdiklerni:'cizdiklerini',cizdiklernii:'cizdiklerini',
  grefik:'grafik',grafkte:'grafikte',grafigte:'grafikte',indaktor:'indikator',indaktorleri:'indikatorleri',
  indkatorleri:'indikatorleri',indikatroleri:'indikatorleri',orderblok:'orderblock',orderblcok:'orderblock',
  islemn:'islem',islemnerisi:'islem onerisi',islemonerisi:'islem onerisi',btuun:'butun',hepsni:'hepsini',nerde:'nerede',
  kirlim:'kirilim',kirilm:'kirilim',kirlma:'kirilma',kapans:'kapanis',kapanms:'kapanmis',
  gostergee:'gosterge',gostergelri:'gostergeleri',likdite:'likidite',fibonnaci:'fibonacci',
  bolinger:'bollinger',chohc:'choch',fvgiyi:'fvg yi',cizgler:'cizgiler',cizgleri:'cizgileri',cizgilerii:'cizgileri',
  czi:'ciz',cziim:'cizim',isaretlee:'isaretle',acarmisin:'acar misin',cizermisin:'cizer misin'
}));
function near(a,b){
  if(Math.abs(a.length-b.length)>1)return false;
  let i=0;
  while(i<a.length&&a[i]===b[i])i++;
  if(a.length===b.length)return a.slice(i+1)===b.slice(i+1)||
    (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
  return a.length>b.length?a.slice(i+1)===b.slice(i):b.slice(i+1)===a.slice(i);
}
const protectedRequest=/\b(?:emir(?! blogu)|emri|alarm\w*|uyari\w*|izleme|takip|pozisyon\w*|hesap|gonder|satin|al|sat|buy|sell|order(?! block)|alert|pine|script|javascript|python|kod)\b/;
const negative=/\b(?:degil|olmasin|istemiyorum|silme\w*|kaldirma\w*|temizleme\w*|cizme\w*|yapma\w*|gosterme\w*|kapatma\w*|acma\w*|gecme\w*|kurma\w*|ekleme\w*|gizleme\w*|etme\w*|dokunma|elleme|sakin|asla|isteme|haric|disinda|except|not|dont|don t|without)\b/;
// Closed, whole-question aliases: these canonical forms already have validated readers.
const questionAliases=[
  [/^(?:(?:en )?son (?:(?:kapanmis|kapanan|bitmis) )?mumun (?:fiyatlarini|ohlc(?: si| sini|si|sini| degerlerini)?) (?:soyle|goster|ver)|(?:show|tell me) (?:the )?(?:ohlc|prices) of (?:the )?last closed candle)$/, 'son kapanmış mumu oku'],
  [/^(?:son (?:kapanan|bitmis) mum(?:u)? (?:oku|goster)|(?:son |en son )?(?:kapanan|kapanmis) mumun (?:ohlc|acilis yuksek dusuk kapanis)(?: degerleri| nedir)?)$/, 'son kapanmış mumu oku'],
  [/^(?:son|en son) mum(?:un)? (?:saat kacta kapandi|hangi saatte kapandi|kapanis saati(?: ne| nedir)?)$/, 'son mum ne zaman kapandı'],
  [/^(?:bu )?(?:grafigin|mumlarin|fiyatin) (?:veri kaynagi(?: ne| nedir)?|kaynak(?:i)? ne|verisi nereden geliyor)$/, 'grafik veri kaynağı nedir'],
  [/^(?:bu )?(?:fiyat(?:lar)?|mumlar|veri) (?:canli|guncel) mi$/, 'grafik güncel mi'],
  [/^(?:cati(?:yi)? (?:ve|ile) zemini|kanal gecislerini) (?:anlat|ozetle|acikla|goster)$/, 'kanal geçişini özetle'],
  [/^(?:hazir (?:gostergeler|indikatorler)|grafikteki (?:gostergeler|indikatorler)|(?:hangi )?(?:gosterge|indikator)ler devrede)(?: hangileri| neler| hangisi)?$/, 'aktif göstergeleri listele'],
  [/^(?:neden|niye) (?:giris|giris sinyali|giris seviyesi) yok$/, 'giriş neden yok'],
  [/^(?:kurulum icin|isleme girmek icin) ne(?:yi)? bekliyoruz$/, 'kurulum neyi bekliyor'],
  [/^(?:bu |su )?(?:grafigi|piyasayi) (?:kisaca ozetle|kisa ozetle|bir gozden gecir)$/, 'grafiği analiz et'],
  [/^(?:alis satis baskisi|alici satici baskisi|alici ve satici baskisi) (?:nasil|ne durumda|kimde)$/, 'alıcı ve satıcı baskısı'],
];
function aliasQuestion(text){
  const t=normalizeAdam(text).replace(/^(?:(?:adam|lutfen|bana|benim icin) )+/,'').replace(/ (?:lutfen|rica etsem)$/,'');
  return questionAliases.find(([pattern])=>pattern.test(t))?.[1]??text;
}
export function correctChartText(raw){
  const text=String(raw??'');
  if(text.length>700||hasSplitAdamNegation(text)||readAdamCommandExplanation(text)||readAdamRemovalQualifier(text)||protectedRequest.test(normalizeAdam(text))||negative.test(normalizeAdam(text)))return text;
  const alias=aliasQuestion(text);
  if(alias!==text)return alias;
  const corrected=text.replace(/[\p{L}\p{N}_]+/gu,word=>{
    if(/\d|_/.test(word))return word;
    const t=normalizeAdam(word);
    if(word.toUpperCase()===word&&!(t==='chohc'))return word;
    if(fixes.has(t))return fixes.get(t);
    if(t.length<5||t.length>17||vocabulary.includes(t))return word;
    const hits=vocabulary.filter(candidate=>near(t,candidate));
    return hits.length===1?hits[0]:word;
  });
  return aliasQuestion(corrected);
}


// Never select or enable a strategy on the user's behalf. Compare identical samples.
export function averageComparison(bars,{periods,cadence,now,bps=null,scope,phrase,timeLabel}){
  const results=['EMA','SMA'].map(type=>testAverage(bars,{type,periods,cadence,now,bps}));
  if(results.some(r=>!r))return {text:phrase('Too few consecutive closed candles for both tests.',
    'İki testi de yapmaya yetecek kadar ardışık kapanmış mum yok.')};
  const [a,b]=results;
  const pct=x=>(x>0?'+':'')+(x*100).toFixed(2)+'%';
  const row=(type,s)=>type+'  '+(s.trades.length?pct(s.net??s.gross)+' · '+s.trades.length+phrase(' trades',' işlem'):
    phrase('No closed trades','Kapanmış işlem yok'));
  const title=periods.join(' / ')+phrase(' · Last 30%',' · Son %30')+(bps===null?phrase(' · gross',' · brüt'):phrase(' · net',' · net'));
  const detail=[scope+' · '+a.count+phrase(' closed candles',' kapanmış mum'),
    periods.length===1?phrase('Close versus moving average.','Kapanış ile ortalama karşılaştırıldı.'):
      phrase('Fast versus slow moving average.','Hızlı ve yavaş ortalama karşılaştırıldı.'),
    phrase('Long after an upward cross, flat after a downward cross. Next-open fills. Each sample starts flat.',
      'Yukarı kesişimde alış, aşağı kesişimde çıkış. Sonraki açılış fiyatı kullanıldı. İki bölüm de pozisyonsuz başlar.'),
    phrase('Open trades excluded. Compounded returns without leverage.','Açık işlemler hariç. Getiri bileşik ve kaldıraçsız.'),
    bps===null?phrase('Costs excluded.','Masraflar hariç.'):bps+phrase(' bps per side.',' baz puan / yön.')];
  for(const key of ['first','last']){
    detail.push('',(key==='first'?phrase('First 70%','İlk %70'):phrase('Last 30%','Son %30'))+' · '+timeLabel(a[key].from)+' – '+timeLabel(a[key].until));
    for(const r of results){
      const sample=r[key];
      const drawdown=sample.trades.length?phrase(' · Drawdown at exits ',' · İşlem kapanışlarında en büyük düşüş ')+pct(sample.drawdown):'';
      detail.push(row(r.type,sample)+drawdown+(sample.open?phrase(' · One open trade excluded',' · Bir açık işlem hariç'):''));
    }
  }
  detail.push('',phrase('Ask for another cost or choose “EMA draw” or “SMA draw”.',
    '“5 baz puanla tekrar hesapla”, “EMA çiz” veya “SMA çiz” yazabilirsin.'));
  const sparse=Math.min(a.last.trades.length,b.last.trades.length)<3;
  const conclusion=sparse?phrase('Too few closed trades to rank.','Karşılaştırma için kapanan işlem az.'):
    phrase('Historical results only.','Geçmiş sonuçlar geleceği garanti etmez.');
  return {text:[title,row('EMA',a.last),row('SMA',b.last),conclusion].join('\n'),details:detail.join('\n'),
    comparison:{periods:periods.slice(),bps}};
}
function compareRequest(t,context){
  if(!/\bema\b/.test(t)||!/\bsma\b/.test(t)||!/\b(?:karsilastir|kiyasla|hangisi|daha iyi|mi|vs|test et)\b/.test(t))return null;
  const query=t.replace(/^(?:(?:adam|bana|lutfen|grafikte) )+/,'');
  const fee=query.match(/\b(\d+) (?:baz puan|bps)(?: masrafla)?\b/);
  const bps=fee?Number(fee[1]):null;
  const spec=query.replace(fee?.[0]??'','').replace(/\b(?:karsilastir|kiyasla|hangisi|daha iyi|geri test|gecmiste|backtest|yap|test et|daha basarili|birlikte|ayni donemlerde|icin|yi|mi|ile|ve|vs)\b/g,' ').replace(/\s+/g,' ').trim();
  const matched=spec.match(/^(ema|sma)(?: (\d{1,3})(?: (\d{1,3}))?)? (ema|sma)(?: (\d{1,3})(?: (\d{1,3}))?)?$/);
  if(!matched||matched[1]===matched[4]||bps>500)return {issue:'compare'};
  const values=items=>items.filter(Boolean).map(Number).sort((x,y)=>x-y);
  const left=values(matched.slice(2,4)),right=values(matched.slice(5));
  if(left.length&&right.length&&String(left)!==String(right))return {issue:'compare'};
  const periods=left.length?left:right.length?right:context.comparison?.periods??context.custom?.periods;
  if(!periods?.length||periods.some(n=>n<2||n>200)||new Set(periods).size!==periods.length)return {issue:'compare'};
  return {steps:[{kind:'compareAverage',periods,bps}]};
}

function followup(t,context){
  const compare=compareRequest(t,context);
  if(compare)return compare;
  if(context.comparison){
    const fee=t.match(/^(?:bunu |ikisini )?(\d+) (?:baz puan(?:la)?|bps)(?: masrafla| maliyetle)? (?:tekrar |yeniden )?(?:hesapla|dene|test et|karsilastir|kiyasla)$/);
    if(fee)return Number(fee[1])>500?{issue:'compare'}:{steps:[{kind:'compareAverage',periods:context.comparison.periods,bps:Number(fee[1])}]};
    const pick=t.match(/^(ema|sma)(?: yi)? (?:kur|ciz|ekle|goster)$/);
    if(pick)return {action:{kind:'custom',type:pick[1].toUpperCase(),periods:context.comparison.periods}};
    if(/^(?:onu|bunu|ikisini|daha iyi olani) (?:kur|ciz|test et|kaldir|sil)$/.test(t))return {issue:'context'};
  }
  const {custom,overlay,lastEdit,plan}=context;
  if(plan&&/^(?:neden|neden bekle|niye bekle|neden bekliyoruz|neyi bekliyoruz|neden giris yok|neden islem yok|teyit ne zaman|neden teyit yok)$/.test(t))return {steps:[{kind:'levels',explain:true}]};
  if(/^(?:bunu|onu|sonuncuyu|son ekledigini)(?: grafikten)? (?:sil|kaldir|kapat|temizle)$/.test(t)){
    const referenceChoices=[
      ...(plan?['plan']:[]),...(overlay?['drawing']:[]),
      ...(lastEdit?['layer']:[]),...(custom?['custom']:[])
    ];
    if(referenceChoices.length>1)return {issue:'context',referenceChoices};
    if(plan)return {issue:'context'};
    if(overlay)return {action:{kind:'clear',target:overlay==='both'?null:overlay}};
    if(lastEdit)return {action:{...lastEdit,enabled:false}};
    if(custom)return {action:{kind:'clearCustom',type:custom.type}};
    return {issue:'context'};
  }
  if(/^(?:bunu|onu|aynisini) (?:tekrar |yeniden )?(?:ciz|goster|grafige ciz)$/.test(t)){
    if(plan)return {steps:[{kind:'levels',plot:true}]};
    if(overlay)return {steps:[{kind:'structure',mode:overlay}]};
    if(lastEdit)return {action:lastEdit};
    if(custom)return {action:{kind:'custom',...custom}};
    return {issue:'context'};
  }
  const swap=t.match(/^(?:bunu|onu|aynisini|donemleri|periyotlari) (ema|sma)(?: ya| ye)? (?:yap|cevir|degistir)$/);
  const edit=t.match(/^(?:bunu|onu|donemleri|periyotlari) (?:(ema|sma) )?(\d{1,3})(?: (?:ve |ile )?(\d{1,3}))? (?:yap|olarak degistir|olarak kur)$/);
  if(!swap&&!edit)return null;
  if(!custom||lastEdit||overlay||plan)return {issue:'context'};
  const type=(swap?.[1]||edit?.[1]||custom.type).toUpperCase();
  const periods=edit?edit.slice(2).filter(Boolean).map(Number).sort((a,b)=>a-b):custom.periods.slice();
  if(periods.some(n=>n<2||n>200)||new Set(periods).size!==periods.length)return {issue:'period'};
  return {action:{kind:'custom',type,periods}};
}

// A sequence has at most one chart switch, one reversible layer edit and one final query.
function step(raw){
  const t=normalizeAdam(raw).replace(/^(?:(?:adam|bana|lutfen|simdi|grafikte|grafige) )+/,'')
    .replace(/ (bul|ciz|isaretle|goster|oku)(?:ar|er|r|ir|ur) (?:misin|musun)$/,' $1');
  if(/^(?:(?:bunu|onu) )?(?:gecmiste )?(?:test et|backtest(?: yap)?|dene|sina)$/.test(t))
    return {kind:'testAverage',bps:null};
  if(/^(?:gecmiste )?(?:test et|backtest(?: yap)?) \d+ (?:baz puan|bps)(?: masrafla| maliyetle)?$|^\d+ (?:baz puan|bps)(?: masrafla| maliyetle)? (?:test et|backtest(?: yap)?)$/.test(t)){
    const fee=adamRequest('bunu '+raw);
    return fee?.kind==='testAverage'?fee:null;
  }
  const candle=readAdamClosedCandleIntent(aliasQuestion(t));
  if(['ohlc','direction','close'].includes(candle))return candle==='ohlc'?{kind:'closedCandle'}:{kind:'closedCandle',detail:candle};
  const study=t.match(/^(?:(?:son|en son) )?(fvg|fair value gap|bos|choch|kirilim|yapi kirilimi)(?: yi| i| u)? (nerede|bul|goster|ciz|isaretle)$/);
  if(study)return {kind:'chartStudy',study:['fvg','fair value gap'].includes(study[1])?'fvg':'breaks',
    breakFilter:study[1]==='bos'?'BOS':study[1]==='choch'?'CHoCH':null,draw:/^(?:ciz|isaretle)$/.test(study[2])};
  const a=adamRequest(raw);
  if(a?.kind==='testAverage')return a;
  if(['toggle','group'].includes(a?.kind)&&a.id!=='levels')return a;
  if(a?.kind==='custom'&&/^(?:ema|sma) ?\d{1,3}(?: (?:ve |ile )?(?:(?:ema|sma) ?)?\d{1,3})?(?: kesisimi(?:ni)?)? (?:kur|ciz|ekle|olustur)$/.test(t))return a;
  if(a?.kind==='all'&&/^(?:tum|butun) (?:indikatorleri|gostergeleri|katmanlari) (?:kur|ekle|ac|ciz|goster)$/.test(t))return a;
  if(/^(?:ict|smc|ict (?:ve|ile) smc|smc (?:ve|ile) ict|order ?block|emir blogu|ob) (?:ciz|goster|isaretle|bul|nerede|nerde)$/.test(t))
    return {kind:'structure',mode:t.includes('ict')?t.includes('smc')?'both':'ict':t.startsWith('smc')?'smc':'ob'};
  if(/^(?:islem (?:onerisi|plani|fikri|senaryosu)|giris tp sl|giris sl tp)(?: (?:ver|goster|sun|ciz))?$/.test(t))
    return {kind:'levels',plot:t.endsWith(' ciz')};
  if(/^(?:analiz et|grafigi (?:yorumla|oku|analiz et)|yonu soyle|ozetle)$/.test(t))return {kind:'summary'};
  return null;
}
// Canonicalize only the named gold chart + closed-candle read sequence.
function naturalGoldCandleChain(text){
  if(/(?:^|\s)[+\-−]\s*\d|\d[.,]\d/u.test(text))return null;
  // Keep punctuation until the two instructions have been separated.
  const clauses=text.match(/^(.+?)(?:[,;]\s*(?:(?:ve sonra|ve|sonra|ardından|ardindan|then)\s+)?|\s+(?:ve sonra|ve|sonra|ardından|ardindan|and then|then)\s+)(.+)$/iu);
  if(!clauses)return null;
  const left=normalizeAdam(clauses[1]).replace(/^(?:(?:adam|lutfen|please) )+/,'');
  const hi=/^(?:altinin|ons altinin) (\d{1,4}|dort) saatligini ac$/.exec(left)||
    /^open (?:the )?(\d{1,4})(?: |-)hour (?:gold|xau\/usd) chart$/.exec(left);
  if(!hi||readAdamClosedCandleIntent(aliasQuestion(clauses[2]))!=='ohlc')return null;
  return ['XAU/USD '+(hi[1]==='dort'?'4':hi[1])+' sa aç',clauses[2]];
}
export function interpretDialogue(raw,context={},resolveMarket=()=>null){
  const explanation=readAdamCommandExplanation(raw);
  if(explanation)return {issue:'explain-command',explanation};
  const removal=readAdamRemovalQualifier(raw);
  if(removal)return {issue:removal};
  if(hasSplitAdamNegation(raw))return {issue:'negated'};
  const text=correctChartText(raw).trim(),t=normalizeAdam(text);
  if(!t||text.length>700)return {text};
  const conditional=readConditionalBreak(text,normalizeAdam,resolveMarket);
  if(conditional)return conditional;
  const chainText=text.replace(/(^|\s)(?:açıp|acip|kurup|ekleyip|çizip|cizip)(?=\s)/giu,(_,space,offset,original)=>{
    const token=normalizeAdam(original.slice(offset).trim().split(/\s+/)[0]);
    return space+({acip:'ac',kurup:'kur',ekleyip:'ekle',cizip:'ciz'}[token]??token)+' sonra';
  });
  const pieces=naturalGoldCandleChain(chainText)??chainText.split(/(?<=\b(?:kur|ekle|aç|ac|geç|gec|çiz|ciz|kapat|kaldır|kaldir|göster|goster|yap|oluştur|olustur|ver|et|sil|bul))\s*(?:[,;]\s*(?:(?:ve|sonra|ardından|ardindan|daha sonra)\s+)?|\s+(?:ve sonra|ve ardından|ve ardindan|ve|sonra|ardından|ardindan|daha sonra)\s+)/iu);
  if(pieces.length===1){
    if(protectedRequest.test(t)||negative.test(t))return {text};
    if(/[;=%<>+−-]|\d[.,]\d/.test(text)){
      if(/\bema\b/.test(t)&&/\bsma\b/.test(t)&&/\b(?:karsilastir|kiyasla|hangisi|vs|daha iyi)\b/.test(t))return {issue:'compare'};
      return {text};
    }
    const polite=t.replace(/^(?:(?:adam|lutfen|simdi|bana|benim icin) )+/,'').replace(/ (?:lutfen|rica etsem)$/,'')
      .replace(/ (kur|kaldir|ekle|ciz|sil|goster|ac|kapat|yap|ver|oner|olustur|kiyasla|karsilastir|bul|isaretle|oku)(?:ar|er|r|ir|ur) (?:misin|musun)$/,' $1');
    const exact=step(polite);
    if(exact?.kind==='chartStudy'||exact?.kind==='closedCandle')return {text:aliasQuestion(polite)};
    const follow=followup(polite,context);
    if(follow)return follow;
    if(/^(?:bu |su )?(?:grafigi|grafik|piyasayi) (?:oku|bir yorumla|yorumlar misin|incele|analiz et|ozetle)$/.test(polite))return {text:'grafiği analiz et'};
    if(/^(?:(?:bu |su )?(?:grafikte|grafik icin|piyasada) )?(?:islem yonu ne|islem yonu nedir|islem fikri ver|islem oner|bir islem oner|islem plani hazirla|isleme nereden girilir|giris neresi|nereden girilir|tp sl ver|giris tp sl ver)$/.test(polite))
      return {text:'işlem önerisi ver'};
    const reverse=polite.match(/^(?:grafige |grafikte )?(\d{1,3})(?: (?:ve |ile )?(\d{1,3}))? (ema|sma)(?: yi)? (kur|ciz|ekle|olustur)$/);
    if(reverse)return {text:[reverse[3],reverse[1],reverse[2],reverse[4]].filter(Boolean).join(' ')};
    if(polite!==t&&(adamRequest(polite)||/^(?:ict|smc|order ?block) (?:ciz|goster)$/.test(polite)))return {text:polite};
    return {text};
  }
  if(pieces.length>3||protectedRequest.test(t)||negative.test(t)||/[=%<>]|\d[.,]\d|[-−]\s*\d/.test(text))return {issue:'chain'};
  if(pieces.length>1&&/^(?:bunu )?(?:grafikte |grafige )?(?:ciz|isaretle)$/.test(normalizeAdam(pieces.at(-1)))&&
    step(pieces.at(-2))?.kind==='levels'){
    pieces.pop();
    pieces[pieces.length-1]='islem plani ciz';
  }
  const steps=pieces.map(step);
  let target=null;
  if(!steps[0]){
    target=resolveMarket(pieces[0]);
    if(!['period','resolved'].includes(target?.kind))return {issue:'market'};
    steps.shift();
  }
  if(!steps.length||steps.some(x=>!x)||steps.length>2)return {issue:'chain'};
  const [first,last]=steps;
  const edits=['toggle','group','custom','all'];
  if(last&&edits.includes(last.kind)&&[first,last].every(x=>['toggle','group'].includes(x.kind)&&x.enabled===first.enabled)){
    return {target,steps:[{kind:'group',enabled:first.enabled,ids:[...new Set(steps.flatMap(x=>x.ids??[x.id]))]}]};
  }
  if(last&&(!edits.includes(first.kind)||edits.includes(last.kind)||last.kind==='testAverage'&&
    (first.kind!=='custom'||last.type&&(first.type!==last.type||String(first.periods)!==String(last.periods)))))return {issue:'chain'};
  if(target&&first.kind==='testAverage'&&!first.type)return {issue:'context'};
  return {target,steps};
}
