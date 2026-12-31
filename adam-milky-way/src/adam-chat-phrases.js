import {readAdamLayerCommand} from './adam-layer-command.js?v=100015';
import {indicatorEdit} from './adam-conversation.js?v=99981';

// Translate a complete, unambiguous request into an existing chart command.
// Always keep the original message in the composer, history and plan preview.
const fold=s=>s.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'');
const questions=[
  [/^(?:fx|fx ?matik)(?: i| yi| kanallarini| bolgelerini)? (?:oku|incele|analiz et|yorumla|bir daha kontrol et|tekrar kontrol et|kontrol|yeniden hesapla|neden boyle cizdin|fitil mi kirilim mi|kirilim var mi|kirilmis mi|cati kirildi mi|zemin kirildi mi|catida kirilim var mi|zeminde kirilim var mi|kanallarini kontrol et)$/, 'FX kontrol'],
  [/^(?:fx|fx ?matik)(?: te| de| kanali| kanallarinda)? (?:geri test|retest|geri testi|tekrar test|son kirilim)(?: var mi| geldi mi| oldu mu| tuttu mu| yapti mi| ne zaman| ne durumda| nerede| kontrolu| kontrol et)?$/, 'FX geri test'],
  [/^(?:fx|fx ?matik)(?: e| te| de| bolgelerine| kanalina| seviyelerine| sinirlarina)? (?:mesafe|mesafeler|uzaklik|ne kadar uzak|ne kadar kaldi|fiyata uzakligi|mesafeyi goster|en yakin seviye|en yakin bolge)(?: nedir| ne| ne kadar| hangisi| kac| nerede)?$/, 'FX mesafe'],
  [/^(?:read fx|check fx|fx analysis)$/, 'FX kontrol'],
  [/^(?:fx retest|check fx retest)$/, 'FX geri test'],
  [/^(?:fx distance|distance to fx zones)$/, 'FX mesafe'],
  [/^(?:ne yapabilirsin|neler yapabiliyorsun|sana ne yazabilirim|komutlari ornekle|ornek komutlar|ornek verir misin|hangi komutlari biliyorsun)$/, 'komut örnekleri'],
  [/^(?:(?:bu|su) )?(?:grafigi|grafige|grafikte|grafik|piyasayi|piyasa|piyasada) (?:bir bak|bir oku|inceleyiver|ne goruyorsun|ne oluyor|neler oluyor|ne anlatiyor|ne durumda|nasil gorunuyor|teknik olarak yorumla|kisaca anlat|ozet gec|yorumlasana|analiz etsene|cozumle)$/, 'teknik özet ver'],
  [/^(?:durum ne|durum nasil|kisa bir analiz|bir analiz yap|son durum ne|kisa ozet gec|teknik bir analiz yap|analiz yapar misin|burada ne goruyorsun)$/, 'teknik özet ver'],
  [/^(?:(?:bu grafikte|su an|burada) )?(?:yon (?:ne|neresi|ne tarafa|nereye)|trend (?:ne|nasil|ne yonde)|trendin yonu ne|fiyat nereye gidiyor|yonu yorumla|yonu soylesene|yukselis mi dusus mu|asagi mi yukari mi)$/, 'Yönü incele'],
  [/^(?:kim baskin|kim guclu|alicilar mi saticilar mi|alici mi satici mi baskin|baski hangi yonde|kim daha guclu)$/, 'alıcı ve satıcı baskısı'],
  [/^(?:buyuk resim ne|ust periyot ne diyor|ust zaman dilimi ne diyor|buyuk zaman dilimine bak)$/, 'üst zaman dilimi'],
  [/^(?:grafikte ne acik|acik olanlari listele|hangi (?:indikatorler|gostergeler) (?:var|yuklu|kullanimda)|aktif (?:indikatorler|gostergeler) (?:neler|hangileri))$/, 'Hangi göstergeler açık?'],
  [/^(?:son mum (?:nasil kapandi|ne yapti|ne anlatiyor)|son kapanisi oku|kapanan son mumu incele|son mumu yorumla)$/, 'son kapanmış mumu oku'],
  [/^(?:veriler guncel mi|veri geliyor mu|fiyatlar guncel mi|bu grafik canli mi|son veri guncel mi)$/, 'grafik güncel mi'],
  [/^(?:veriyi nereden aliyorsun|hangi borsadan geliyor|kaynak ne|fiyat nereden geliyor)$/, 'grafik verisi nereden geliyor?'],
  [/^(?:giris neden gelmedi|niye giris vermiyorsun|neden islem onermiyorsun|niye bekliyoruz|hangi teyit eksik)$/, 'giriş neden yok'],
  [/^(?:bir islem fikri ver|bir senaryo cikar|islem senaryosu hazirla|olasi islem planini goster|islem icin senaryo uret|giris hedef ve stopu goster)$/, 'işlem önerisi ver'],
  [/^(?:en yakin |son )?(?:order ?blo(?:ck|k)|ob|emir blogu)(?:u|nu)? (?:nerede|nerde|hangi bolgede|neresi|bul|bulur musun)$/, 'orderblock nerede'],
  [/^(?:son |en yakin )?(?:fvg|fair value gap|fiyat boslugu|dengesizlik bolgesi) (?:nerde|nerede|neresi|hangi seviyede)$/, 'FVG nerede?'],
  [/^(?:destek (?:ve |ile )?direnc|direnc (?:ve |ile )?destek|zemin (?:ve |ile )?cati|alt ve ust sinir)(?:ler|leri| seviyeleri)? (?:ne|nerde|nerede|kac|neresi|hangi seviyede)$/, 'çatı ve zemin'],
  [/^(?:fx|fx ?matik)(?: ciz| cizimi| cizgileri| kanali| bolgeleri| hesabi| seviyeleri)? (?:nasil (?:hesaplaniyor|hesaplandi|hesapladin|calisiyor|belirleniyor|ciziliyor)|neye gore|neye gore cizdin|neye gore hesapladin|ne demek|nedir|dogru mu|kesin mi|tam hesapli mi|gercekten tam hesapli mi|guvenilir mi|formulu ne)$/, 'FX hesap yöntemi'],
  [/^(?:fx|fx ?matik)(?: kanali| bolgeleri| cizimi| seviyeleri)? (?:nerede|nerde|ne durumda|ne diyor|kirildi mi|kac temas var|kontrol et|temaslarini goster|detaylarini goster|ozetle|seviyelerini soyle)$/, 'FX kontrol']
];
const verbs=[
  [/(?:cizsene|ciziver|cizer ?misin|cizebilir ?misin|cizmeni istiyorum|cizermsin|czi|cizz|cizdir|ciziverir misin|ciz bakalim)$/, 'ciz'],
  [/(?:isaretlesene|isaretler ?misin|gostersene|gosterir ?misin|gosterebilir ?misin|isaretleyebilir ?misin|belirt|cikar)$/, 'goster'],
  [/(?:aciver|acarmisin|acar misin|acabilir ?misin|acsana|acmani istiyorum)$/, 'ac'],
  [/(?:eklesene|ekler ?misin|ekleyebilir ?misin|kursana|kurar ?misin|kurabilir ?misin|aktif et|devreye al)$/, 'ekle'],
  [/(?:silsene|siler ?misin|silebilir ?misin|kaldirsana|kaldirir ?misin|kaldirabilir ?misin|temizlesene|temizler ?misin|temizle|gizle|devreden cikar|kapatir ?misin)$/, 'kaldir'],
  [/(?:gecsene|gecer ?misin|gecebilir ?misin|cevirir ?misin|cevir|degistir)$/, 'gec']
];
const instruments=new Map([['bitcoin','BTC'],['bitcoine','BTC'],['btc','BTC'],['eth','ETH'],['ethereum','ETH'],['solana','SOL'],
  ['ons altin','XAUUSD'],['altin','XAUUSD'],['altina','XAUUSD'],['gold','XAUUSD'],['gumus','XAGUSD'],['gumuse','XAGUSD'],
  ['euro dolar','EURUSD'],['sterlin dolar','GBPUSD'],['brent','Brent'],['wti','WTI']]);
const periods=new Map([['bes dakikalik','5 dk'],['on bes dakikalik','15 dk'],['yarim saatlik','30 dk'],['saatlik','1 sa'],['bir saatlik','1 sa'],['dort saatlik','4 sa'],['gunluk','1 gün']]);
const suffix=/^(\d{1,4}) *(dk|dakika|sa|saat|gun)(?:lik|luk|ya|ye|e)?$/;

// Interpret the original delimiters before folding punctuation or apostrophes.
// A name inside a longer command and a Turkish suffix are not outer quotes.
export function isAdamQuotedMessage(raw){
  if(typeof raw!=='string')return false;
  const text=raw.trim();
  const quote=/["'“”‘’«»„‟‹›「」『』\x60]/u;
  if(!text||!quote.test(text[0]))return false;
  let end=text.length-1;
  while(end>0&&/[\s.!?…]/u.test(text[end]))end--;
  return end>0&&quote.test(text[end]);
}

// An imperative followed by a question mark may be an example, not an
// instruction. Match only chart edits, never ordinary status/value questions.
export function isAdamEditQuestion(raw){
  if(typeof raw!=='string'||raw.length>560)return false;
  const text=raw.trim();
  if(!/^[\p{L}\p{M}0-9 '’\t]+[?？]+[.!…]*$/u.test(text))return false;
  const t=fold(text).replace(/[?？.!…]+$/u,'').replace(/['’]/g,' ').trim().replace(/\s+/g,' ')
    .replace(/^(?:(?:adam|lutfen|please|bana|simdi|grafikte|grafikteki|grafige|grafikten) )+/,'')
    .replace(/ (?:lutfen|please)$/,'');
  if(/^(?:cizimler(?:i|ini)|cizdiklerini|cizdigini|cizgiler(?:i|ini)|isaretler(?:i|ini)) (?:temizle|sil|kaldir)$/.test(t)||
    /^(?:clear|delete|remove) (?:your |the )?(?:drawings|marks|lines)$/.test(t))return true;
  if(/^(?:ema|sma)(?: ?\d{1,3}(?: (?:ve |ile |and )?(?:(?:ema|sma) ?)?\d{1,3})?)?(?: yi| i| ni| yu| u| nu)? (?:grafikte |grafige |grafikten )?(?:ac|ekle|kur|ciz|olustur|kapat|gizle|sil|kaldir)$/.test(t)||
     /^(?:draw|plot|add|remove|hide|turn on|turn off) (?:the )?(?:ema|sma)(?: ?\d{1,3})?$/.test(t))return true;
  // Reuse the native catalog's exact names. A polite request such as
  // “FVG açar mısın?” never ends in a bare editing verb.
  if(/^turn (?:on|off) /.test(t))return !!readAdamLayerCommand(t);
  if(!/ (?:kur|ciz|ekle|ac|kapat|gizle|kaldir|sil|etkinlestir|devre disi birak|add|remove|hide|enable|disable)$/.test(t))return false;
  return !!readAdamLayerCommand(t)||!!indicatorEdit(t);
}

export function adamChatPhrase(raw){
  if(isAdamQuotedMessage(raw)||isAdamEditQuestion(raw))return raw;
  if(typeof raw!=='string'||raw.length>165||/["“”‘«»™;\n\r:+=<>%\x60]|[\-−]\s*\d|\d[,.]\d/.test(raw))return raw;
  // Do not discard the outer apostrophes of a quoted study command.
  if(/['’]/.test(raw)&&/\b(?:bol{1,2}inger|bb|macd)(?=\d|\b)/.test(fold(raw)))return raw;
  let t=fold(raw.trim()).replace(/[’']/g,' ').replace(/[.?!]+$/,'').replace(/\s+/g,' ').trim()
    .replace(/^(?:(?:hey adam|adam|lutfen|benim icin|rica etsem|bir zahmet|simdi|bana) *,? +)+/,'')
    .replace(/ (?:lutfen|rica etsem|bakalim)$/,'').replace(/^(?:grafkte|gafikte|grafigte) /,'grafikte ');
  t=t.replace(/^(?:bu|su) fx /,'fx ');
  if(!t||/[,?!]|\b(?:sakin|degil|yapma|etme|cizme|asla|eger|ama|sonra|haric|dokunma|silme|istemiyorum|emir ver|alarm|uyari|pozisyon|sat|al|buy|sell|order ver)\b/.test(t))return raw;
  for(const [pattern,command] of questions)if(pattern.test(t))return command;
  if(/^(?:bu )?fx (?:cizimini|kanalini|bolgelerini|seviyelerini) (?:nasil|neye gore) (?:cizdin|hesapladin|belirledin)$/.test(t))return 'FX hesap yöntemi';
  const study=/^(rsi|atr|macd|bollinger)(?: ?(\d{1,3}))?(?: degeri| gostergesi)? (?:ne alemde|nasil gidiyor|yorumlasana|yorumlar misin|ne anlatiyor|incele|ne diyor)$/.exec(t);
  if(study)return [study[1],study[2],'yorumla'].filter(Boolean).join(' ');
  const polite=/(?:misin|musun|misiniz|musunuz)$/.test(t);
  if(raw.includes('?')&&!polite)return raw;
  t=t.replace(/^(?:(?:buna|bu grafikte|bu grafige|grafigime|grafige|grafikte|grafikten|grafikteki|buraya|su grafige|tekrar|yeniden) )+/,'');
  for(const [pattern,verb] of verbs){
    const match=t.match(pattern);
    if(match&&t[match.index-1]===' '){t=t.slice(0,match.index)+verb;break;}
  }
  t=t.replace(/ (?:grafikte|grafige|grafikten|yeniden|tekrar|bir|bi) (ciz|goster|ekle|ac|kaldir|sil|gec)$/,' $1');
  const selection=/^(?:(?:sadece|yalnizca) )?(?:fx|fx ?matik|f x)(?: i| yi)? (?:sadece |yalnizca )?(ana|ara|yerel) (?:kanal|kanali|kanalini|bolgeleri|bolgelerini) (?:ciz|goster|ekle|isaretle|yenile)$/.exec(t);
  if(selection)return selection[1]==='ana'?'FX ana kanal çiz':'FX ara kanal çiz';
  if(t==='draw main fx channel')return 'FX ana kanal çiz';
  if(t==='draw local fx channel')return 'FX ara kanal çiz';
  const fx=/^(?:fx|ef iks|f x|fx ?matik|(?:sedat kisi(?:s)?al|fx ?matik) (?:gibi|tarzinda)(?: fx)?)(?: i| yi)?(?: (?:ana ve ara )?(?:kanal|kanallar|kanali|kanalini|kanallari|kanallarini|cizim|cizimi|cizimini|bolgeleri|bolgelerini|cizgilerini|seviyelerini|cati ve zemini|kanal cizgilerini))? (ciz|goster|yap|ac|ekle|isaretle|yenile|guncelle|sil|kaldir|kapat)$/.exec(t);
  if(fx)return /^(sil|kaldir|kapat)$/.test(fx[1])?'FX sil':'FX çiz';
  if(/^(?:fxciz|ciz fx|fx kanal cizimi yap)$/.test(t))return 'FX çiz';
  if(/^(?:son |senin )?(?:cizdiklerini|cizimini|cizdigin cizgileri|czidiklerini|isaretlediklerini) (?:sil|kaldir)$/.test(t))return 'çizdiklerini sil';
  if(/^(?:destek (?:ve |ile )?direnc|direnc (?:ve |ile )?destek|alt ve ust sinir)(?:leri| seviyelerini| bolgelerini)? (?:ciz|goster|isaretle)$/.test(t))return 'çatı ve zemin çiz';
  const object=/^(ict|smc|order ?block|order ?blok|ob|emir blogu|akilli para|fair value gap|fvg|fibonacci|fib|likidite|bollinger|bolinger|bollinger bantlari)(?: i| yi| ni| ini| u| nu| unu| bolgelerini| cizimlerini| seviyelerini)? (ciz|goster|ekle|ac|kur|sil|kaldir|kapat)$/.exec(t);
  if(object){
    const subject=object[1].replace(/^(?:order ?blo(?:ck|k)|ob|emir blogu)$/,'orderblock').replace('akilli para','smc')
      .replace('fair value gap','fvg').replace(/^bol{1,2}inger.*$/,'bollinger').replace(/^fib$/,'fibonacci');
    const remove=/^(?:sil|kaldir|kapat)$/.test(object[2]);
    if(['ict','smc','orderblock'].includes(subject))return subject+(remove?' sil':' çiz');
    return subject+(remove?' kapat':' aç');
  }
  const avg=/^(?:(ema|sma|ustel hareketli ortalama|basit hareketli ortalama) )?(\d{1,3})(?: (?:ve |ile )?(\d{1,3}))?(?: (?:periyotluk )?(ema|sma|ustel hareketli ortalama|basit hareketli ortalama))? (?:yi |i )?(ciz|kur|ac|ekle|kaldir|sil|kapat)$/.exec(t);
  if(avg&&Boolean(avg[1])!==Boolean(avg[4])){
    const name=(avg[1]||avg[4]).replace('ustel hareketli ortalama','ema').replace('basit hareketli ortalama','sma');
    return [name,avg[2],avg[3],/kaldir|sil|kapat/.test(avg[5])?'kapat':'kur'].filter(Boolean).join(' ');
  }
  const target=t.replace(/^(?:grafigi|zaman dilimini|periyodu) /,'').match(/^(.+?)(?: grafigi(?:ni|ne)?| periyoda| periyoduna)? (?:gec|ac|goster|yap)$/);
  if(target){
    const value=target[1].replace(/ (?:ye|ya|a|e)$/,'');
    const market=instruments.get(value);
    if(market)return market+' aç';
    if(/^(?:btc|eth|sol|xau|xag|eur|gbp|usd|aud|nzd|cad|chf|jpy)\/?(?:usd|usdt|eur|gbp|jpy|try|aud|chf|cad)$/.test(value))return value.toUpperCase()+' aç';
    const period=periods.get(value);
    if(period&&(value!=='gunluk'||t.includes('grafig')))return period+' aç';
    const n=suffix.exec(value);
    if(n&&Number(n[1])>0)return n[1]+' '+(n[2].startsWith('sa')?'sa':n[2]==='gun'?'gün':'dk')+' aç';
    if(/^(?:m5|m15|m30|h1|h2|h4|h8|h12|d1)$/.test(value))return value+' aç';
  }
  return raw;
}
