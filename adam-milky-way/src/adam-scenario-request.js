// Intent is a closed vocabulary. Never turn an execution, alert, indicator,
// explanation or multi-market request into a single-symbol chart comparison.
const fold=s=>s.toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/\p{M}/gu,'');
const fixes={
  iselm:'islem',islemn:'islem',isleem:'islem',ilsem:'islem',islme:'islem',islemver:'islem ver',
  obnerisi:'onerisi',onersi:'onerisi',onersisi:'onerisi',onerisiu:'onerisi',oneriisi:'onerisi',oenrisi:'onerisi',
  grfaikte:'grafikte',grafkte:'grafikte',grafta:'grafikte',grafikde:'grafikte',grafigte:'grafikte',
  grfaige:'grafige',grafige:'grafige',goseter:'goster',gostr:'goster',czi:'ciz',cz:'ciz',
  xausd:'xauusd',xauusdd:'xauusd',altinda:'altin',altinin:'altin',altindan:'altin',altini:'altin',
  verirmisin:'verir misin',cizermisin:'cizer misin',verebilirmisin:'verebilir misin',gosterirmisin:'gosterir misin'
};
const periods={scalp:'5',scalping:'5','day trade':'60',intraday:'60',swing:'240',m5:'5',m15:'15',m30:'30',
 h1:'60',h2:'120',h4:'240',h8:'480',h12:'720',d1:'1440'};
const aliases={'ons altin':'xauusd','ons':'xauusd',gold:'xauusd','euro dolar':'eurusd','sterlin dolar':'gbpusd'};
const filler=/^(?:hey|adam|peki|lutfen|rica|etsem|simdi|bana|benim|icin|bir|bi|de|da|te|ta|ye|ya|bu|su|an|anda|hemen|guncel|son|en|iyi|uygun|guclu|mantikli|olasi|olabilecek|ihtimalleri|ihtimallere|olasiliklari|olasiliklara|tum|butun|her|ama|ancak|mumda|tek|teker|dene|deneyip|bak|bakip|bakalim|incele|tara|tara(yip)?|karsilastir|karsilastirip|kontrol|et|ve|ile|sonra|ardindan|grafik|grafigi|grafiginde|grafigine|grafigimde|ekranda|ekrana|grafikte|grafige|grafikteki|olarak|animasyonlu|canli|gibi|bunu|onu|tekrar|yeniden|yi|i|chart|on|the|please|for|a|give|me|and)$/;
const taskWords=/^(?:islem|islemi|islemin|isleme|islemini|islemlerden|oner|oneri|onerisi|onerisini|onerini|onerir|onerebilir|onerecegin|onerin|fikri|fikir|fikrini|sinyal|sinyali|kurulum|setup|senaryo|senaryosu|senaryolari|senaryoyu|senaryosunu|senaryolarini|plan|plani|planini|trade|idea|signal|long|short|mi|ne|var|mu|hangi|yon|yonu|yonunu|yonunde|yonde|tarafa|nereden|nerde|nerede|gireyim|girilir|giris|girisi|girisini|girelim|seviyeleri|seviyelerini|noktasi|noktasini|entry|tp|sl|stop|stopu|hedef|hedefi|al|sat|take|profit|loss|ver|verir|verebilir|verebilirsen|versene|versin|vermeni|istiyorum|goster|gostersene|gosterir|gosterebilir|yansit|yansitir|yansitsana|ciz|cizsene|cizer|cizebilir|cizsin|cizmeni|isaretle|isaretler|cikar|cikart|sun|sunar|sunabilir|bul|bulabilir|bulur|bulup|hazirla|soyle|sence|misin|musun|yaz|yap|olustur|show|plot|draw|levels|only|sadece|metin|yazili|cizmeden|cizme)$/;
export function readScenarioRequest(raw,resolve,context=false){
  if(typeof raw!=='string'||raw.length>250||!raw.trim()||/[^\p{L}\p{M}\d \t.!?,/'’]/u.test(raw))return null;
  let t=fold(raw).replace(/['’]/g,' ').replace(/[.!?,]/g,' ').replace(/\s*\/\s*/g,'/').trim().replace(/\s+/g,' ')
    .replace(/\b(xau|xag|eur|gbp|btc|eth) (usd|eur|gbp|jpy)\b/g,'$1$2')
    .replace(/\b(tp|sl|entry)\/(sl|tp|entry)\b/g,'$1 $2').replace(/\b(tp|sl)\/(sl|tp)\b/g,'$1 $2')
    .split(' ').map(w=>Object.hasOwn(fixes,w)?fixes[w]:w).join(' ')
    .replace(/\b(?:grafik uzerinde|grafigin ustunde|grafik ustunde|chartta|ekranda)\b/g,'grafikte')
    .replace(/\b(?:xau|xauusd|xau\/usd|gold|altin|ons altin) (?:icin )?(?:fiyati |islem )?yon(?:u|unu)? (?:ne|nereye|ne tarafa|nasil|hangi yone|soyle|goster)\b/g,m=>m.split(' ')[0]+' islem yonu')
    .replace(/\bisleme nerden\b/g,'isleme nereden')
    .replace(/\b(?:bir |bi )?islem tavsiye(?:si)?\b/g,'islem onerisi')
    .replace(/\b(?:bi|bir) (?:islem|pozisyon) fikrin var mi\b/g,'islem fikri ver')
    .replace(/\bislem (?:bulabilir|verebilirmisin|onerirmisin|onerebilirmisin)\b/g,'islem oner')
    .replace(/\b(tum|butun) olasiliklari (?:deneyerek|dene ve|kontrol edip)\b/g,'')
    .replace(/\s+/g,' ').trim();
  if(context&&/^(?:(?:adam|lutfen|peki|bu|son|islem|islemi|islemin|plani|planini|senaryoyu|bunu|onu|aynisini|tekrar|yeniden|grafikte|grafige|ekrana|de|da) )*(?:goster|isaretle|ciz|cizsene|cizsin|yansit|yansitsana|bakalim|gosterir misin|cizer misin|yansitir misin)$/.test(t))
    return {kind:'repeat'};
  if(/^(?:(?:adam|lutfen|grafikten|son|bu) )*(?:islem (?:planini|cizimini|seviyelerini|onerisini)|senaryo cizimini|tp ve sl yi) (?:grafikten )?(?:sil|kaldir|temizle)$/.test(t))
    return {kind:'remove'};
  t=t.replace(/\b(?:islemi|islem) (?:grafikte|grafige) (?:ciz|goster|yansit)\b/g,'islem onerisi ver')
    .replace(/\b(altin|altina|btc|eth|xauusd|xau\/usd|bitcoin|gold) (?:icin )?(?:islem )?(?:oneri|onerin) var mi\b/g,'$1 islem onerisi ver');
  const hasTask=/\b(?:islem (?:oner\w*|ver\w*|senaryo\w*|plan\w*|fik\w*|sun\w*|bul\w*|var mi|goster\w*|ciz\w*|sinyal\w*)|(?:islem|trade) (?:icin )?(?:bir )?(?:oner\w*|idea|plan)|oner\w* (?:bir )?islem|isleme nereden|nereden (?:isleme )?gir\w*|(?:long mi short|short mi long|al mi sat|sat mi al)|(?:giris\w*|entry) (?:ve )?(?:hedef\w*|tp|sl)|tp (?:ve )?sl|sl (?:ve )?tp|(?:senaryo\w*|setup|trade|sinyal|islem) (?:ver|oner|tara|karsilastir|cikar|bul)|islem yon\w*|yon\w* (?:ve )?islem|hangi yonde islem)\b/.test(t);
  if(!hasTask||/\b(?:nedir|ne demek|nasil hesaplanir|yapildi mi|istemem|istemiyom|gerekmiyor|olmasin|kaldir|kapama|kapat|yapma\w*|istemiy\w*|gerek yok|asla|yok|gosterme\w*|yansitma\w*|degistirme\w*|gonder\w*|sifirla|iptal\w*|silme)\b/.test(t)||/\b(?:islem yap|islem al|islem sat|yapma|ac|acma|iptal|sil|emir|alarm|pozisyon|sakin|verme\w*|onerme\w*|istemiyorum|degil|cizme\w* ve|ya da|veya)\b/.test(t))return null;
  if(/\b(?:al|sat)\b/.test(t)&&!/\b(?:al mi sat|sat mi al)\b/.test(t))return null;
  const textOnly=/\b(?:cizme|cizmeden|sadece (?:metin|yaz|yazili))\b/.test(t);
  if(textOnly&&/\b(?:ciz|goster|isaretle|yansit)\b/.test(t))return {kind:'clarify'};
  t=t.replace(/\bxau(?= |$)/g,'xauusd');
  const spans=[];
  t=t.replace(/\b(?:day trade|intraday|scalp(?:ing)?|swing|[mhd]\d+|\d+ *(?:dakikalik|dakika|dk|saatlik|saat|sa|gunluk|gun|m|h|d))\b/g,s=>{
    const n=parseInt(s,10);
    spans.push(periods[s]??String(n*(/sa|h/.test(s)?60:/gun|d$/.test(s)?1440:1)));return ' ';
  });
  if(spans.length&&(!/^(5|15|30|60|120|240|480|720|1440)$/.test(spans[0])||new Set(spans).size>1))return {kind:'period'};
  for(const [alias,name] of Object.entries(aliases))t=t.replace(new RegExp('\\b'+alias+'\\b','g'),name);
  const words=t.split(/\s+/).filter(w=>w&&!filler.test(w)&&!taskWords.test(w));
  if(words.length>1)return {kind:'clarify'};
  const symbol=words.length?resolve(words[0]):null;
  if(words.length&&!symbol)return {kind:'clarify'};
  return {kind:'scan',symbol,interval:spans[0]??null,plot:!textOnly};
}
