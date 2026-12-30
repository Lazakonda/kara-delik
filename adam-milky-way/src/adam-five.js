import {normalizeAdam,indicatorEdit} from './adam-conversation.js?v=99981';
import {correctChartText} from './adam-dialogue.js?v=99981';

const reserved=/\b(?:emir(?! blogu)|emri|hesap|satin|al|sat|pozisyon\w*|alarm\w*|uyari\w*|takip|izleme|gonder\w*|buy|sell|order(?! block)|alert|pine|script|javascript|kod|python|degil|istemiyorum|sakin|olmasin|dokunma|haric|disinda|except|not|dont|don t|without|(?:sil|kaldir|temizle|yap|kur|kapat|ac|gizle|goster|ciz|ekle|et|gec|degistir|ver|uygula)m[ae]\w*)\b/;
const clean=t=>t.replace(/^(?:(?:adam|lutfen|bana|simdi|benim icin|grafige|grafikten|grafikte|grafikteki) )+/,'')
  .replace(/ (?:lutfen|rica etsem)$/,'')
  .replace(/ (kur|ciz|ekle|goster|ac|kapat|sil|kaldir|ver|yap|hesapla|yorumla|incele)(?:ar|er|ir|ur|r) (?:misin|musun)$/,' $1');
const names={rsi:'rsi',atr:'atr',macd:'macd',bollinger:'bb',bb:'bb',trend:'trend',stoch:'stoch',dmi:'dmi'};
const valid=n=>Number.isInteger(n)&&n>=2&&n<=200;
const invalid={issue:'period'};
const decline={issue:'mix'};
const bbText=t=>t.replace(/\bbollinger (?:bantlari(?:ni)?|bandi(?:ni)?|bands?)\b/g,'bollinger');
const hasStoch=/\b(?:stokastik|stokastigi|stoch(?:astic)?)(?=\d|\b)/;
function stochasticText(t){
  return t.replace(/\b(?:stokastik|stokastigi|stoch(?:astic)?)(?: (?:oscillator|osilator(?:u|unu)?))?(?=\d|\b)/g,'stoch')
    .replace(/^(?:show|draw|read|plot) (?:the )?(?=stoch)/,'')
    .replace(/^(\d+) (?:periyotluk|donemlik) stoch\b/,'stoch $1')
    .replace(/ (?:grafikte |grafigini |grafige )?(?:ac|ekle|ciz|goster|yansit|soyle|bakalim)$/,'')
    .replace(/ (?:degeri|degerini|gostergesini)\b/,'')
    .replace(/^(stoch(?: ?\d+)?) (?:kesisim(?:i)?(?: var mi)?|kesisim oldu mu|crossover)$/,'$1');
}
const hasDmi=/\b(?:adx|dmi|trend(?:in)? gucu(?:nu)?|trend ne kadar guclu|yonlu hareket endeksi|trend strength|average directional index)(?=\d|\b)/;
function directionalText(t){
  return t.replace(/\b(?:adx (?:(?:ve|and) )?dmi|dmi (?:(?:ve|and) )?adx|adx|trend(?:in)? gucu(?:nu)?|trend ne kadar guclu|yonlu hareket endeksi|trend strength|average directional index)(?=\d|\b)/g,'dmi')
    .replace(/^(?:show|draw|read|plot) (?:the )?(?=dmi)/,'')
    .replace(/^(\d+) (?:periyotluk|donemlik) dmi\b/,'dmi $1')
    .replace(/ (?:grafikte |grafigini |grafige )?(?:ac|ekle|ciz|goster|yansit|soyle|bakalim)$/,'')
    .replace(/ (?:degeri|degerini|gostergesini)\b/,'')
    .replace(/^(dmi(?: ?\d+)?) (?:ne|yukseliyor mu|artiyor mu|azaliyor mu|dusuyor mu)$/,'$1');
}
function readStudy(t){
  if(hasDmi.test(t))t=directionalText(t);
  if(hasStoch.test(t)){
    t=stochasticText(t);
    // Stochastic RSI is not the price oscillator. Don't answer with two unrelated studies.
    if(/\bstoch(?: ?\d+)? rsi(?=\d|\b)/.test(t))return {issue:'stochRsi'};
  }
  if(/^(?:teknik (?:ozet|ozeti|rapor|gorunum|gorunumu|analiz|analizi)|gostergeleri? ne diyor|indikatorleri? ne diyor|technical snapshot)(?: ver| sun| yap| goster| cikar| yorumla)?$/.test(t))
    return {kind:'technical',keys:['trend','rsi','macd','atr','bb'],periods:{}};
  const streak=t.match(/^(\d{1,2}) (red|green) candles? then (red|green)$/);
  if(streak)return +streak[1]<1||+streak[1]>10?{issue:'streak'}:
    {kind:'streak',length:+streak[1],side:streak[2]==='green'?1:-1,after:streak[3]==='green'?1:-1};
  const color=t.replace(/^(?:son |ust uste |pes pese |ardisik )+/,'')
    .replace(/^(bir|iki|uc|dort|bes) /,(_,n)=>({bir:1,iki:2,uc:3,dort:4,bes:5}[n])+' ')
    .match(/^(\d{1,2}) (kirmizi|yesil) (?:mumdan sonra|mumun ardindan|mum sonrasi|mum sonra|ardindan)(?: (?:sonraki|bir sonraki|gelen|ilk|mum|mumu|ne siklikla|kac kez|kac kere|yuzde kac|ne kadar sik))* (yesil|kirmizi)(?: (?:mum|gelir|geldi|gelmis|kapanir|kapanma|kapandi|kapanmis|olur|olmus|oran[i]?|kac|nedir|ne|olasiligi))*$/);
  if(color)return +color[1]<1||+color[1]>10?{issue:'streak'}:
    {kind:'streak',length:+color[1],side:color[2]==='yesil'?1:-1,after:color[3]==='yesil'?1:-1};
  const list=bbText(t).replace(/^(?:son |bu |guncel |bana )+/,'')
    .replace(/ (?:degerleri|degerlerini|gostergelerini|gostergeleri|durumu|ozeti)\b/,'')
    .replace(/ (?:ne soyluyor|ne diyor|ne durumda|yorumla|oku|incele|analiz et|hesapla|kac|nedir|nasil|goster|ciz|grafiklerini ciz|grafiklerini goster|ver|show|chart|read)$/,'')
    .replace(/\b(?:ve|ile|and)\b/g,' ').replace(/\s+/g,' ').trim();
  if(!/^(?:(?:rsi|macd|atr|bollinger|bb|trend|stoch|dmi)(?: ?\d+)?(?: |$))+$/.test(list))return null;
  const keys=[],periods={};
  for(const m of list.matchAll(/(rsi|macd|atr|bollinger|bb|trend|stoch|dmi)(?: ?(\d+))?/g)){
    const key=names[m[1]];
    if(keys.includes(key))return decline;
    keys.push(key);
    if(m[2]){
      if(['macd','trend'].includes(key)||!valid(+m[2]))return invalid;
      periods[key]=+m[2];
    }
  }
  if(keys.length===1&&(keys[0]==='trend'||!periods[keys[0]]&&['rsi','atr'].includes(keys[0])&&
      !/\b(?:ciz|yorumla|incele|hesapla|oku|ne diyor|ne soyluyor)\b/.test(t)))return null;
  if(keys.length===1&&/\bnedir$/.test(t))return null;
  return keys.length?{kind:'technical',keys,periods}:null;
}
function parseEdit(t){
  const action=bbText(t).match(/^(.+?) (?:grafikte |grafige |grafikten )?(ac|kur|ciz|goster|ekle|olustur|sil|kaldir|gizle|kapat|hide|show|add|remove|draw)$/);
  if(!action)return null;
  const enabled=!/^(?:sil|kaldir|gizle|kapat|hide|remove)$/.test(action[2]);
  const names=action[1].replace(/ (?:ve|ile|and) (?=(?:(?:ema|sma) ?)?\d+\b)/g,' ').split(/ (?:ve|ile|and) /);
  const edits=[];
  for(const raw of names){
    const name=raw.trim().replace(/ (?:yi|yu|ni|nu|i|u|katmanini|gostergesini|indikatorunu)$/,'');
    const item=indicatorEdit(name+(enabled?' kur':' kapat'));
    if(item?.kind==='toggle'&&item.id!=='levels'){edits.push({id:item.id,enabled});continue;}
    const bb=name.match(/^(?:bollinger|bb)(?: ?(\d+))?$/);
    if(bb){
      const n=Number(bb[1]??20);
      if(!valid(n))return invalid;
      edits.push({type:'BB',enabled,periods:!enabled&&!bb[1]?null:[n]});continue;
    }
    const ma=name.match(/^(ema|sma) ?(\d+)(?: (?:\1 ?)?(\d+))?(?: kesisimi(?:ni)?)?$/);
    if(!ma)return null;
    const periods=ma.slice(2).filter(Boolean).map(Number).sort((a,b)=>a-b);
    if(!periods.every(valid)||periods[0]===periods[1])return invalid;
    edits.push({type:ma[1].toUpperCase(),periods,enabled});
  }
  return edits;
}

// Value questions are complete, read-only requests. Never reinterpret an
// unrecognised instrument, clause or parameter as a partial layer edit.
function readStudyNumbers(raw,normalized){
  if(!/^[\p{L}\p{M}0-9 \t]+[.!?]?$/u.test(raw.trim()))return null;
  const q=clean(normalized).replace(/^(?:(?:peki|guncel|son|please) )+/,'');
  if(/^what (?:is|are) (?:the )?(?:macd|bollinger bands?|bb)$/.test(q))return null;
  const macd=/^macd (?:deger(?:i|ini|leri|lerini)|sinyal(?: cizgisi)?|histogram(?:i)?|cizgisi)(?: (?:kac|ne|nedir|oku|soyle|goster|ver|hesapla))?$/.test(q)||
    /^(?:show|read|what is|what are) (?:the )?(?:current )?macd(?: values?| signal(?: line)?| histogram| line)?$/.test(q);
  if(macd)return {kind:'technical',keys:['macd'],periods:{}};
  const bb=/^(?:bollinger|bb)(?: (?:bantlari(?:nin)?|bandi(?:nin)?))?(?: ?(\d+))? (?:(?:(?:ust|orta|alt) (?:bant|bandi(?:nin)?)(?: degeri)?)|deger(?:i|ini|leri|lerini))(?: (?:kac|ne|nedir|oku|soyle|goster|ver|hesapla))?$/.exec(q)||
    /^(?:show|read|what is|what are) (?:the )?(?:(?:upper|middle|lower) )?(?:bollinger(?: bands?)?|bb)(?: ?(\d+))?(?: values?)?$/.exec(q);
  if(!bb)return null;
  if(bb[1]&&!valid(Number(bb[1])))return invalid;
  return {kind:'technical',keys:['bb'],periods:bb[1]?{bb:Number(bb[1])}:{}};
}

// This extension accepts a closed grammar. Unknown clauses never become partial edits.
export function readFive(raw,{resolveMarket,previous,canUndo=false}={}){
  if(typeof raw!=='string'||raw.length>560)return null;
  const normalized=normalizeAdam(raw);
  const namesBand=/\b(?:bb|bollinger|bolinger|macd)(?=\d|\b)/.test(normalized);
  const previousBand=previous?.kind==='technical'&&previous.keys?.length===1&&previous.keys[0]==='bb'&&
    /^(?:bunu|onu)(?: grafikte| grafige)? (?:ciz|ekle|kur)$/.test(clean(normalized));
  if(namesBand||previousBand){
    // Preserve grammatical suffixes such as 20’yi but never a quoted command.
    const literal=raw.replace(/(\d)['’](?=(?:yi|i|ni|u|yu|nu)\s)/giu,'$1 ');
    if(/["'“”‘’«»\x60\n\r]/.test(literal))return {issue:'preserve'};
    const numbers=namesBand?readStudyNumbers(raw,normalized):null;
    if(numbers)return numbers.issue?numbers:{steps:[numbers]};
    if(raw.includes('?')&&!/ (?:misin|musun|misiniz|musunuz)$/.test(normalized)&&
      (previousBand||/\b(?:ciz|ac|kapat|ekle|kur|sil|goster|kaldir|gizle|yansit|add|draw|remove|hide)\b/.test(normalized)))
      return {issue:'preserve'};
  }
  // This is a session reading, not a configurable moving average or VP.
  // Reject compounds before any layer edits, never strip an anchor or period.
  if(/\bvwap\b|\bhacim agirlikli ortalama fiyat\b|\bvolume weighted average price\b/.test(normalized)){
    if(!/^[\p{L}\p{M} \t]+[.!?]?$/u.test(raw.trim()))return decline;
    const q=clean(normalized);
    const tr=/^(?:(?:utc |seans |gunluk )?(?:vwap|hacim agirlikli ortalama fiyat)(?: degeri| degerini)?)(?: (?:grafikte |grafige )?(?:kac|ne|oku|goster|ciz|hesapla|ac|ver|soyle|yansit))?$/;
    const en=/^(?:(?:draw|read|show|plot|what is) (?:the )?)?(?:utc |session )?(?:vwap|volume weighted average price)$/;
    return tr.test(q)||en.test(q)?{steps:[{kind:'technical',keys:['vwap'],periods:{}}]}:decline;
  }
  if(/^(?:stokastik|stoch(?:astic)?)rsi(?: ?\d+)?(?: ciz| goster| oku| kac)?$/.test(normalized))return {issue:'stochRsi'};
  const isolatedStudy=hasStoch.test(normalized)||hasDmi.test(normalized);
  if(isolatedStudy&&/["'“”‘’«»\x60:;=+%<>−]|\d\s*[./,]\s*\d|-\s*\d|[\n\r]/.test(raw))return decline;
  const mixed=/\b(?:kur|ac|ciz|kaldir|goster|sil|ekle|kapat|gizle|kurup|ekleyip|kapatip|acip)\b.+\b(?:kur|ac|ciz|kaldir|goster|sil|ekle|kapat|gizle|test et|teknik ozet|analiz et)\b/.test(normalized);
  if(canUndo&&/^(?:bunu|bunlari|onlari|son yaptiklarini|son grubu|hepsini) geri al$/.test(clean(normalized)))return {action:{kind:'undo'}};
  if(reserved.test(normalized)||/[=<>%−]|\d[.,]\d|-\s*\d/.test(raw)){
    return mixed&&(isolatedStudy||/\b(?:fvg|fib|fibonacci|ema|sma|bollinger|bb|macd|atr|rsi|likidite|bos)\b/.test(normalized))?decline:null;
  }
  const t=clean(normalizeAdam(correctChartText(raw)
    .replace(/[,;+&]\s*(?!(?:ve|sonra|ardından|ardindan|daha sonra)\s)/giu,' ve ')))
    .replace(/\b(acip|kurup|ekleyip|cizip|kapatip|kaldirip|silip|gizleyip)\b/g,
      verb=>({acip:'ac',kurup:'kur',ekleyip:'ekle',cizip:'ciz',kapatip:'kapat',kaldirip:'kaldir',silip:'sil',gizleyip:'gizle'}[verb]+' sonra'))
    .replace(/\bve ve\b/g,'ve');
  if(canUndo&&/^(?:bunu|bunlari|onlari|son yaptiklarini|son grubu|hepsini) (?:kaldir|sil|geri al)$/.test(t))return {action:{kind:'undo'}};
  if(previous&&/^(?:bunu|bunlari|aynisini|tekrar|yeniden) (?:tekrar |yeniden )?(?:hesapla|incele|guncelle|yenile|sorgula)$/.test(t))
    return {steps:[previous]};
  if(previous?.kind==='streak'){
    const n=t.match(/^(?:peki |bunu |aynisini )?(\d{1,2})(?: (kirmizi|yesil))? (?:mum icin|mum|yap|olsun|olarak hesapla)(?: hesapla| dene)?$/);
    if(n)return +n[1]>10||+n[1]<1?{issue:'streak'}:
      {steps:[{...previous,length:+n[1],side:n[2]?(n[2]==='yesil'?1:-1):previous.side}]};
    if(/^(?:peki )?(?:tam )?tersi(?:ni)?(?: hesapla| yap| nasil)?$/.test(t))
      return {steps:[{...previous,side:-previous.side,after:-previous.after}]};
  }
  if(previous?.kind==='technical'&&/^(?:bunu|onu)(?: grafikte| grafige)? (?:ciz|ekle|kur)$/.test(t))
    return previous.keys.length===1&&previous.keys[0]==='bb'?
      {steps:[{kind:'custom',type:'BB',periods:[previous.periods.bb??20]}]}:{issue:'studyPlot'};
  if(/^(?:hangi (?:gostergeleri?|indikatorleri?|katmanlar) (?:acik|aktif|kurulu)|(?:acik|aktif|kurulu) (?:gostergeleri|indikatorleri|katmanlari) (?:say|goster|listele)|list active indicators)$/.test(t))
    return {steps:[{kind:'inventory'}]};
  if(/^(?:adam 5 0|adam 5|yeni komutlar|komut ornekleri|adam neler yapabilirsin|new commands)$/.test(t))
    return {action:{kind:'fiveHelp'}};
  const chunks=t.split(/(?<=\b(?:ac|gec|kur|ekle|ciz|goster|olustur|kaldir|gizle|kapat|sil|add|hide|show)) (?:ve sonra|ve ardindan|ve|ardindan|sonra|daha sonra|then|and) /).map(clean);
  const special=isolatedStudy||/\b(?:bb|bollinger|teknik|atr|rsi|macd|mumdan|mumun|technical|gostergeleri?|indikatorleri?|candles?)\b/.test(t);
  if(chunks.length===1&&!special&&!/\b(?:ema|sma)\b/.test(t))return null;
  if(chunks.length>8)return decline;
  let target=null,final=null;
  const edits=[];
  for(let i=0;i<chunks.length;i++){
    const s=chunks[i],last=i===chunks.length-1;
    if(i===0&&chunks.length===2&&/^(?:tum|butun) (?:gostergeleri|indikatorleri|katmanlari) (?:ac|ekle|ciz|kur|goster|kapat|gizle)$/.test(s)){
      const next=readStudy(chunks[1]);
      if(isolatedStudy)return decline;
      if(next&&!next.issue)return {steps:[{kind:/ (kapat|gizle)$/.test(s)?'none':'all'},next]};
      return null;
    }
    const part=parseEdit(s);
    if(part?.issue)return part;
    if(part){edits.push(...part);continue;}
    if(last&&final?.kind==='levels'&&/^(?:ciz|isaretle)$/.test(s)){
      final={...final,plot:true};continue;
    }
    if(last||i===chunks.length-2&&/^(?:ciz|isaretle)$/.test(chunks.at(-1))){
      const study=last?readStudy(s):null;
      if(study?.issue)return study;
      if(study){final=study;continue;}
      if(/^(?:analiz et|grafigi oku|grafigi yorumla|ozetle)$/.test(s)){final={kind:'summary'};continue;}
      if(/^(?:islem (?:onerisi|senaryosu|plani|fikri)|giris tp sl)(?: ver| sun| goster| ciz| (?:ver|sun|goster) ve (?:grafikte |grafige )?(?:ciz|isaretle))?$/.test(s)){
        final={kind:'levels',plot:/ (?:ciz|isaretle)$/.test(s)};continue;
      }
      if(/^(?:bunu )?(?:test et|backtest yap|backtest)$/.test(s)){final={kind:'testAverage',bps:null};continue;}
    }
    if(i===0&&!last&&/ (ac|gec)$/.test(s)&&!hasStoch.test(s)&&!hasDmi.test(s)&&!/\b(?:ema|sma|fvg|bb|bollinger|macd|rsi|atr|indikator|gosterge)\b/.test(s)){
      target=resolveMarket?.(s);
      if(!['period','resolved'].includes(target?.kind))return {issue:'market'};
      continue;
    }
    // Keep established actions such as ICT drawing and fee-aware tests on the older route.
    if(chunks.length>2&&edits.length>=2||special&&mixed&&edits.length||
      edits.length&&mixed&&!/^(?:ict|smc|order block|orderblock|ob|emir blogu) /.test(s)&&!/\b(?:test|backtest)\b/.test(s))return decline;
    return null;
  }
  if(isolatedStudy&&edits.length)return decline;
  if(!edits.length)return final&&['technical','streak'].includes(final.kind)?{target,steps:[final]}:null;
  const byId=new Map(),custom=edits.filter(e=>e.type);
  if(custom.length>1)return decline;
  for(const {id,enabled} of edits){
    if(!id)continue;
    if(byId.has(id)&&byId.get(id)!==enabled)return decline;
    byId.set(id,enabled);
  }
  const spec=custom[0];
  if(spec?.type!=='BB'&&edits.length===1&&(!final||['summary','levels','testAverage'].includes(final.kind)))return null;
  if(final?.kind==='testAverage'&&(!spec?.enabled||spec.type==='BB'))return decline;
  if(final?.kind==='levels'&&target?.interval&&!['5','60','240'].includes(String(target.interval)))return {issue:'scenarioPeriod'};
  const action=spec?.type==='BB'&&spec.enabled&&!byId.size?{kind:'custom',type:'BB',periods:spec.periods}:
    {kind:'mix',layers:[...byId].map(([id,enabled])=>({id,enabled})),spec};
  return {target,steps:final?[action,final]:[action]};
}
