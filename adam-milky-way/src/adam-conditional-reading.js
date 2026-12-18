import {recoverAdamReadingWords} from './adam-typo-reading.js?v=99587';
// Read-only scenario explanations. Bounded phrases; never routes to tools or orders.
const normalize=value=>String(value??'').trim().toLocaleLowerCase('tr').replaceAll('ı','i')
  .normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ');
const suffix='(?: (?:ne olur|ne degisir|ne demek|ne anlama gelir|nasil yorumlanir))?';
const rule=(kind,pattern)=>[kind,new RegExp('^(?:eger )?(?:'+pattern+')'+suffix+'$')];
const roof='(?:bu |kanalin )?(?:cati(?:nin)?|ust siniri?|kanal direnci)';
const floor='(?:bu |kanalin )?(?:zemin(?:in)?|alt siniri?|kanal destegi)';
const gap='(?:(?:bu|o) )?(?:fvg|fiyat boslugu)';
const rules=[
  rule('roof','(?:(?:fiyat|mum) )?'+roof+' (?:kirilirsa|kirarsa|asilirsa|(?:ustune|uzerine) (?:cikarsa|atarsa|kapanirsa)|(?:ustunde|yukarisinda|uzerinde) (?:kapanirsa|kapatirsa|kapanis yaparsa))|(?:fiyat )?'+roof+'(?:yi|i) (?:kirarsa|asarsa)'),
  rule('floor','(?:(?:fiyat|mum) )?'+floor+' (?:kirilirsa|kirarsa|(?:altina|asagisina) (?:inerse|dusecek olursa|duserse|kapanirsa|sarkarsa)|(?:altinda|asagisinda) (?:kapanirsa|kapatirsa|kapanis yaparsa))|(?:fiyat )?'+floor+'i kirarsa'),
  rule('no-confirmation','(?:kapanis |mum |giris )?(?:teyit|teyidi|teyiti) (?:gelmezse|olmazsa|yoksa)|(?:geri test|retest) (?:tutmazsa|basarisiz olursa|gelmezse)'),
  rule('return','(?:fiyat )?(?:eski|onceki) (?:banda|kanala) (?:donerse|geri donerse|geri girerse)|(?:eski|onceki) (?:bantta|kanalda) kapanirsa'),
  rule('hold','(?:fiyat )?yeni (?:bant|kanal) (?:tutarsa|korunursa)|(?:fiyat )?yeni (?:bantta|kanalda) kalirsa'),
  rule('fvg-touch','(?:(?:fiyat|fitil) )?'+gap+'(?: ?ye|na) (?:dokunursa|degerse|temas ederse|girerse|geri donerse)|'+gap+' (?:test edilirse|temas alirsa)'),
  rule('fvg-fill',gap+' (?:tamamen )?(?:dolarsa|kapanirsa)|(?:(?:fiyat|fitil) )?'+gap+'(?: ?nin|nun) uzak (?:kenarina|sinirina) (?:degerse|ulasirsa)'),
  rule('both','(?:kanal(?: gecisi)? icin )?iki senaryoyu (?:acikla|anlat)|kanal(?: gecisi)? (?:senaryolari|olasiliklari)(?: neler)?'),
];
const fragments=rules.map(([,pattern])=>new RegExp('(?:^| )'+pattern.source.slice(1,-1)+'(?: |$)'));
const questionText=input=>normalize(input).replace(/^(?:(?:adam|lutfen|peki ya|peki|ya|bu grafikte|bu grafige gore) )+/,'');
const conditionWords=['cati','zemin','kirilirsa','kirarsa','asilirsa','cikarsa','kapanirsa','kapatirsa',
  'kapanis','ustunde','altinda','altina','asagisina','teyit','gelmezse','basarisiz','donerse','kalirsa',
  'dokunursa','edilirse','dolarsa','ulasirsa','kenarina','sinirina','degisir','yorumlanir','olasiliklari'];
export function readAdamConditionalQuestion(input){
  if(typeof input!=='string'||input.length>200)return null;
  const text=questionText(input);
  for(const variant of [text,recoverAdamReadingWords(text,conditionWords)])
    for(const [kind,match] of rules)if(match.test(variant))return kind;
  return null;
}
// Do not pass a known conditional clause with extra instructions or chart scope
// on to older, looser drawing and tool matchers. The exact clause is read-only.
export function hasUnsupportedAdamConditionalQuestion(input){
  if(typeof input!=='string')return false;
  const text=questionText(input);
  return !readAdamConditionalQuestion(input)&&[text,recoverAdamReadingWords(text,conditionWords)]
    .some(variant=>fragments.some(pattern=>pattern.test(variant)));
}
const lines={
  roof:[
    ['If a candle closes above the roof', 'Mum çatının üstünde kapanırsa'],
    ['A close above is an upside break candidate. A wick above with a close back inside is only a test.',
      'Üstte kapanış, yukarı kırılım adayıdır. Fitil üstte kalıp mum içeride kapanırsa yalnızca denemedir.'],
    ['If the retest holds and a separate confirming close follows, the upside scenario strengthens. If price closes back in the band, the break was not sustained.',
      'Geri test tutar ve ardından ayrı bir teyit kapanışı gelirse yukarı senaryo güçlenir. Mum tekrar bant içinde kapanırsa kırılım kalıcı olmamıştır.'],
  ],
  floor:[
    ['If a candle closes below the floor', 'Mum zeminin altında kapanırsa'],
    ['A close below is a downside break candidate. A wick below with a close back inside is only a test.',
      'Altta kapanış, aşağı kırılım adayıdır. Fitil alta inip mum içeride kapanırsa yalnızca denemedir.'],
    ['If the retest from below holds and a separate confirming close follows, the downside scenario strengthens. A close back in the band means the break was not sustained.',
      'Alttan geri test tutar ve ardından ayrı bir teyit kapanışı gelirse aşağı senaryo güçlenir. Bant içinde kapanış, kırılımın kalıcı olmadığını gösterir.'],
  ],
  'no-confirmation':[
    ['If there is no confirmation', 'Teyit gelmezse'],
    ['If evidence is incomplete, the setup stays pending. If the retest fails or the expected level is not held, the candidate is not a confirmed entry.',
      'Kanıt eksikse kurulum beklemede kalır. Geri test tutmaz veya şart olan seviye korunmazsa aday teyitli giriş sayılmaz.'],
    ['A wick alone does not confirm the setup, and a new setup needs its own evidence.',
      'Fitil tek başına teyit değildir. Yeni bir kurulum ayrı kanıt gerektirir.'],
  ],
  return:[
    ['If price returns to the previous band', 'Fiyat eski banda dönerse'],
    ['A close back in the previous band makes the failed-transition branch relevant. It does not by itself confirm a reversal.',
      'Eski bant içinde kapanış, kanal geçişinin tutmadığı senaryoyu öne çıkarır. Tek başına ters yönü teyit etmez.'],
  ],
  hold:[
    ['If price stays in the new band', 'Fiyat yeni bantta kalırsa'],
    ['If the retest holds and the new band boundaries are confirmed, the new band remains the reference. A move back inside the old band requires re-evaluation.',
      'Geri test tutar ve yeni bant sınırları teyit edilirse referans yeni banttır. Eski bant içine dönüşte koşullar yeniden değerlendirilir.'],
  ],
  'fvg-touch':[
    ['If price touches an FVG', 'Fiyat FVG’ye temas ederse'],
    ['Reaching the near edge is a touch. Moving into the zone without reaching the far edge is a partial test, not a full fill.',
      'Yakın kenara değmek temastır. Fiyat bölgeye girip uzak kenara ulaşmazsa kısmi testtir, tam dolum değildir.'],
    ['If price reaches the far edge in the verified candles, that is a full fill by this definition. A touch alone confirms neither direction nor entry.',
      'Doğrulanmış mumlarda uzak kenara ulaşırsa bu tanıma göre tam dolumdur. Temas tek başına yön veya giriş teyidi değildir.'],
  ],
  'fvg-fill':[
    ['If an FVG fills', 'FVG dolarsa'],
    ['A verified move to the far edge means the zone was filled by this definition. It is not evidence that price must reverse.',
      'Uzak kenara doğrulanmış temas, bu tanıma göre bölgenin dolduğunu gösterir. Fiyatın mutlaka döneceğini göstermez.'],
    ['If the feed jumps over the zone or has missing candles, do not assume a fill from incomplete evidence.',
      'Fiyat bölgenin üzerinden atlarsa veya mumlar eksikse, eksik kanıttan dolum sonucu çıkarılmaz.'],
  ],
  both:[
    ['Two possible branches', 'İki olası akış'],
    ['Retest holds and a separate close confirms: the transition remains a candidate; a new band is a reference only once its boundaries are verified.',
      'Geri test tutar ve ayrı kapanış teyit ederse: geçiş adayı korunur; yeni bant ancak sınırları doğrulanırsa referans olur.'],
    ['Price closes back inside the old band: the transition did not hold. This alone does not confirm a reversal.',
      'Fiyat eski bant içinde kapanırsa: geçiş tutmamıştır. Bu tek başına ters yön teyidi değildir.'],
  ],
};
const scopeOf=kind=>kind==='roof'?['roof']:kind==='floor'?['floor']:kind==='both'?['roof','floor']:[];
export function adamConditionalLevelRequest(kind){
  const roles=scopeOf(kind);
  return roles.length?{roles}:null;
}
export function formatAdamConditionalQuestion(kind,proof,{phrase=en=>en,price=String,time=String}={}){
  if(!Object.hasOwn(lines,kind))return null;
  const result=lines[kind].map(parts=>phrase(...parts));
  const roles=scopeOf(kind);
  if(roles.length){
    const levels=Array.isArray(proof?.levels)&&Number.isFinite(proof?.cutoff)?
      roles.map(role=>{
        const rows=proof.levels.filter(x=>x?.role===role&&x.historical===false&&Number.isFinite(x.price)&&x.price>0);
        return rows.length===1?rows[0]:null;
      }):[];
    if(levels.length===roles.length&&levels.every(Boolean)&&
      (levels.length<2||levels[0].price>levels[1].price)){
      result.push(phrase('Verified reference: ','Doğrulanmış referans: ')+levels.map(x=>
        (x.role==='roof'?phrase('Roof','Çatı'):phrase('Floor','Zemin'))+' '+price(x.price)).join(' · ')+
        ' · '+phrase('Last close: ','Son kapanış: ')+time(proof.cutoff));
    }else result.push(phrase('No current boundary verified; this remains a general explanation.',
      'Güncel sınır doğrulanmadı; bu genel bir açıklamadır.'));
  }
  result.push(phrase('Conditional explanation only; it does not say a signal has occurred or estimate odds.',
    'Bu koşullu bir açıklama; gerçekleşmiş sinyal veya olasılık tahmini değil.'));
  return result;
}
