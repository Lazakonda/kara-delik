// Intent is a closed vocabulary. Never turn an execution, alert, indicator,
// explanation or multi-market request into a single-symbol chart comparison.
const fold=s=>s.toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/\p{M}/gu,'');
const fixes={
  iselm:'islem',islemn:'islem',isleem:'islem',ilsem:'islem',islme:'islem',islemver:'islem ver',
  obnerisi:'onerisi',onersi:'onerisi',onersisi:'onerisi',onerisiu:'onerisi',oneriisi:'onerisi',oenrisi:'onerisi',
  grfaikte:'grafikte',grafkte:'grafikte',grafta:'grafikte',grafikde:'grafikte',grafigte:'grafikte',
  grfaige:'grafige',grafige:'grafige',goseter:'goster',gostr:'goster',czi:'ciz',cz:'ciz',
  xausd:'xauusd',xauusdd:'xauusd',altina:'altin',altinda:'altin',altinin:'altin',altindan:'altin',altini:'altin',
  bulurmusun:'bulur musun',bulabilirmisin:'bulabilir misin',soylermisin:'soyler misin',soyler:'soyle',verirmisin:'verir misin',cizermisin:'cizer misin',verebilirmisin:'verebilir misin',gosterirmisin:'gosterir misin'
};
const periods={scalp:'5',scalping:'5','day trade':'60',intraday:'60',swing:'240',m5:'5',m15:'15',m30:'30',
 h1:'60',h2:'120',h4:'240',h8:'480',h12:'720',d1:'1440'};
const aliases={'ons altin':'xauusd','ons':'xauusd',gold:'xauusd','euro dolar':'eurusd','sterlin dolar':'gbpusd'};
const filler=/^(?:hey|adam|peki|lutfen|rica|etsem|simdi|bana|benim|icin|bir|bi|de|da|te|ta|ye|ya|bu|su|an|anda|hemen|guncel|son|en|iyi|uygun|guclu|mantikli|olasi|olabilecek|ihtimalleri|ihtimallere|olasiliklari|olasiliklara|tum|butun|her|ama|ancak|mumda|tek|teker|dene|deneyip|bak|bakip|bakalim|incele|tara|tara(yip)?|karsilastir|karsilastirip|kontrol|et|ve|ile|sonra|ardindan|grafik|grafigi|grafiginde|grafigine|grafigimde|ekranda|ekrana|grafikte|grafige|grafikteki|olarak|animasyonlu|canli|gibi|bunu|onu|tekrar|yeniden|yi|i|chart|on|the|please|for|a|give|me|and)$/;
const taskWords=/^(?:islem|islemi|islemin|isleme|islemini|islemlerden|oner|oneri|onerisi|onerisini|onerini|onerir|onerebilir|onerecegin|onerin|fikri|fikir|fikrini|sinyal|sinyali|kurulum|setup|senaryo|senaryosu|senaryolari|senaryoyu|senaryosunu|senaryolarini|plan|plani|planini|trade|idea|signal|long|short|mi|ne|var|mu|hangi|yon|yonu|yonunu|yonunde|yonde|tarafa|nereden|nerde|nerede|gireyim|girilir|giris|girisi|girisini|girelim|seviyeleri|seviyelerini|noktasi|noktasini|entry|tp|sl|stop|stopu|hedef|hedefi|al|sat|take|profit|loss|ver|verir|verebilir|verebilirsen|versene|versin|vermeni|istiyorum|goster|gostersene|gosterir|gosterebilir|yansit|yansitir|yansitsana|ciz|cizsene|cizer|cizebilir|cizsin|cizmeni|isaretle|isaretler|cikar|cikart|sun|sunar|sunabilir|bul|bulabilir|bulur|bulup|hazirla|soyle|sence|misin|musun|yaz|yap|olustur|show|plot|draw|levels|only|sadece|metin|yazili|cizmeden|cizme)$/;
const periodPrefix='(\\d{1,4} *(?:dakikalik|dakika|dk|saatlik|saat|sa|gunluk|gun|m|h|d)|[mhd]\\d{1,4})';
const symbolPrefix='([a-z][a-z0-9]{1,11}(?:/[a-z0-9]{2,8})?)';
const analysisTypo=/\b(?:(?:analiaz|analz|analzi|anlaiz|anliz|anailz|analiiz|analizz)[ \t]+et|analizet|analiz[ \t]+eet)\b/;
const readScope=new RegExp('^(?:'+periodPrefix+'|'+symbolPrefix+'(?: '+periodPrefix+')?)$');
// Only repair a complete request for a chart read. Never put a corrected
// verb into the general conversation, drawing or trade command dictionaries.
function readMistypedAnalysis(input,resolve,context){
  const line=input.trim().replace(/[.!]+$/,'').trim().replace(/[ \t]+/g,' ')
    .replace(/^(?:adam,? |lutfen |bana |simdi )+/,'').replace(/ lutfen$/,'');
  const repaired=line.replace(analysisTypo,'analiz et');
  if(analysisTypo.test(repaired))return null;
  const read=repaired.match(/(?:^| )(?:(?:islem onerme,? )?sadece analiz et|cizmeden analiz et|(?:(?:(?:bu |su |mevcut )?grafigi )?(?:bi |bir )?analiz et)(?:,? (?:(?:ve|ama) )?(?:cizme|sadece yaz|islem onerme))?)$/);
  if(!read)return null;
  const scope=repaired.slice(0,read.index);
  const parts=scope?scope.match(readScope):[];
  if(!parts)return null;
  const [,period,name,namedPeriod]=parts;
  if(name){
    if(filler.test(name)||taskWords.test(name)||/^(?:fx|fxmatik|[mhd]\d+)$/.test(name))return null;
    if(!name.includes('/')&&!resolve(aliases[name]??(name==='xau'?'xauusd':name)))return null;
  }
  const result=parseScenario(repaired,repaired,resolve,context);
  if(result?.kind==='period'||result?.kind==='clarify')return result;
  if(result?.kind!=='scan'||result.focus!=='read'||result.plot!==false)return null;
  // Never fall back to the open tab if an explicit scope was lost.
  if((name&&!result.symbol)||((period||namedPeriod)&&!result.interval))return null;
  return result;
}
export function readScenarioRequest(raw,resolve,context=false){
  if(typeof raw!=='string'||raw.length>250||!raw.trim()||/[^\p{L}\p{M}\d \t.!?,/'’]/u.test(raw))return null;
  // Keep intra-word apostrophes (e.g. don't) but do not turn single quotes
  // around a command into separators that make it executable.
  if(/(?<![\p{L}\p{N}\p{M}])['’]|['’](?![\p{L}\p{N}\p{M}])/u.test(raw))return null;
  const input=fold(raw);
  return analysisTypo.test(input)?readMistypedAnalysis(input,resolve,context):parseScenario(raw,input,resolve,context);
}
function parseScenario(raw,input,resolve,context){
  let t=input.replace(/['’]/g,' ').replace(/[.!?,]/g,' ').replace(/\s*\/\s*/g,'/').trim().replace(/\s+/g,' ')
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
  // Exact short requests target the chart already open, not a trade plan.
  const brief=t.replace(/^(?:(?:adam|bana|lutfen|simdi|please) )+/,'').replace(/ (?:lutfen|please)$/,'');
  // Exact visual requests only. A quoted, negated, or mixed command
  // must not turn into a chart action, a market switch or a trade plan.
  if(!raw.includes('?')&&/^(?:(?:grafikte |grafige )?(?:donus|w) (?:bandi|bandini|bantlari|bantlarini)(?: grafikte| grafige)? (?:ciz|goster|ekle|isaretle)|(?:show|draw|plot) (?:the )?(?:return|w) bands)$/.test(brief))
    return {kind:'scan',symbol:null,interval:null,plot:false,focus:'read',lens:'returns',tour:true};
  if(/^(?:islem|pozisyon) (?:sun|sunsana|sunar misin|sunabilir misin|onersene|versene)(?: lutfen)?$/.test(brief))
    return {kind:'scan',symbol:null,interval:null,plot:true};
  if(/^grafigi bastan sona oku ve (?:(?:grafikte|grafige) )?animasyonlu ciz$/.test(brief))
    return {kind:'scan',symbol:null,interval:null,plot:false,focus:'read',lens:'full',tour:true};
  if(/^(?:anali[zs] et (?:ama )?grafige dokunma|grafige dokunmadan anali[zs] et)$/.test(brief))
    return {kind:'scan',symbol:null,interval:null,plot:false,focus:'read',lens:'visible'};
  const briefTextOnly=/^(?:(?:islem onerme )?sadece anali[zs] et(?: sakin cizme)?|anali[zs] et (?:(?:ve|ama) )?(?:sadece yaz|islem onerme)|(?:bu |su )?grafigi cizmeden anali[zs] et)$/;
  if(briefTextOnly.test(brief)||/^(?:analy[sz]e (?:it |this )?just write(?: it)?|(?:don t|do not) suggest a trade just analy[sz]e)$/.test(brief))
    return {kind:'scan',symbol:null,interval:null,plot:false,focus:'read'};
  const conversational='(?:(?:su |bu )?grafigi )?(?:bi |bir )?anali[zs] etsene';
  // Complete positive analysis requests share the same guided chart-only path.
  // Explicit text/no-drawing limits still take precedence.
  const directAnalysis=/^(?:(?:(?:bu |su )?grafigi )?(?:bi |bir )?anali[zs] (?:et|eder misin)|(?:teknik |grafik )?anali[zs](?:i)? yap)$/;
  // Explicit chart-focused everyday language: looking is read-only;
  // asking for an analysis uses the existing guided path. Do not infer
  // a chart target from a bare "look" or an unspecified object.
  const naturalGuided=/^(?:(?:bu |su |mevcut )?grafigin analizi(?:ni)? yap|mevcut grafigi anali[zs] et|(?:bu |su |mevcut )?grafigi anali[zs] etmeni istiyorum|chart analysis)$/;
  const naturalDraw=/^(?:(?:bu |su |mevcut )?grafigi inceleyip (?:grafige |grafikte )?ciz)$/;
  const naturalRead=/^(?:(?:(?:bu|su|mevcut) )?(?:grafige (?:bi|bir) bak|grafigi (?:bi|bir) incele)|take a look at the chart|look at the chart without drawing)$/;
  function naturalText(command){
    if(naturalRead.test(command))return true;
    const constrained=command.match(/^(.+?) (?:(?:ama|ve) )?(?:cizme|sadece yaz|islem onerme)$/);
    return Boolean(constrained&&(directAnalysis.test(constrained[1])||naturalGuided.test(constrained[1])||naturalRead.test(constrained[1])));
  }
  if(naturalText(brief))return {kind:'scan',symbol:null,interval:null,plot:false,focus:'read'};
  if(new RegExp('^(?:cizmeden '+conversational+'|'+conversational+' ama cizme)$').test(brief))
    return {kind:'scan',symbol:null,interval:null,plot:false,focus:'read'};
  if(directAnalysis.test(brief)||naturalGuided.test(brief)||naturalDraw.test(brief)||new RegExp('^'+conversational+'$').test(brief)||
     /^grafi(?:ge|kte) (?:bi |bir )?bakip anali[zs] et$/.test(brief)||
     /^(?:anali[zs] et(?: (?:ve )?grafikte goster)?|analy[sz]e(?: (?:it|this))?)$/.test(brief)||
     /^anali[zs] et (?:ve )?(?:(?:grafikte|grafige) )?animasyonlu ciz$/.test(brief)||
     /^analy[sz]e (?:it |this )?and (?:animate the drawing|draw (?:it )?on the chart)$/.test(brief)||
     /^(?:grafige|grafikte) cizerek anali[zs] et$/.test(brief)||
     /^anali[zs] edip grafikte goster$/.test(brief)||
     /^grafigi animasyonla anali[zs] et$/.test(brief)||
     /^(?:(?:bi|bir) )?anali[zs] et de grafige ciz$/.test(brief)||
     /^grafigi incele ve ciz$/.test(brief))
    return {kind:'scan',symbol:null,interval:null,plot:false,focus:'read',tour:true};
  if(/^(?:cizmeden anali[zs] et|anali[zs] et ama cizme|analy[sz]e without drawing)$/.test(brief)||
     /^cizmeden (?:(?:bi|bir) )?anali[zs] etsene$/.test(brief)||
     /^grafigi (?:(?:bi|bir) )?yorumla ama cizme$/.test(brief)||
     /^anali[zs] et (?:(?:ama )?animasyon (?:istemiyorum|yapma)|(?:(?:ve|ama) )?sadece (?:yaziyla|metinle) (?:anlat|acikla))$/.test(brief)||
     /^analy[sz]e (?:it |this )?(?:and (?:show only text|explain in text only)|but (?:don t|do not) animate)$/.test(brief))
    return {kind:'scan',symbol:null,interval:null,plot:false,focus:'read'};
  // Lift exact scoped phrases into the existing chart-reading grammar.
  // Keep the regular symbol resolver, period checks and chart readiness path.
  let scopeParts=null;
  const both=brief.match(new RegExp('^'+symbolPrefix+' '+periodPrefix+' (.+)$'));
  if(both)scopeParts={prefix:both[1]+' '+both[2],command:both[3]};
  else {
    const timed=brief.match(new RegExp('^'+periodPrefix+' (.+)$'));
    const named=brief.match(new RegExp('^'+symbolPrefix+' (.+)$'));
    if(timed)scopeParts={prefix:timed[1],command:timed[2]};
    // Unknown explicit pairs deserve a clarification; unknown ordinary
    // words do not become a market switch even if followed by "analyze".
    else if(named)scopeParts={prefix:named[1],command:named[2],named:true};
  }
  if(scopeParts){
    const {prefix,command,named}=scopeParts;
    const textOnly=briefTextOnly.test(command)||naturalText(command)||/^(?:cizmeden anali[zs] et|anali[zs] et ama cizme|cizmeden (?:(?:bi|bir) )?anali[zs] etsene|grafigi (?:(?:bi|bir) )?yorumla ama cizme|grafigi incele ve cizme)$/.test(command);
    const guided=directAnalysis.test(command)||naturalGuided.test(command)||naturalDraw.test(command)||/^(?:anali[zs] et|(?:(?:bi|bir) )?anali[zs] et de grafige ciz|grafigi incele ve ciz)$/.test(command);
    if((textOnly||guided)&&(!named||prefix.includes('/')||resolve(aliases[prefix]??(prefix==='xau'?'xauusd':prefix)))){
      if(/['’]/.test(raw))return null;
      t=prefix+(textOnly?' grafigi oku':' grafigi oku ve grafikte goster');
    }
  }
  // Map specific questions to a chart-only read. The remaining symbol,
  // period and restrictions still go through the same closed grammar.
  let lens=null,tour=false;
  if(!/\b(?:islem|plan|pozisyon|oneri|giris|entry|tp|sl|sinyal|setup|trade|long|short|emir|alarm|izle(?!meliyim)|sil|kaldir|ekle|kur|iptal)\w*\b/.test(t)&&!/\b(?:al|sat)\b/.test(t)){
    t=t.replace(/\b(?:grafgi|grafig|grafigii|grafiigi|garfigi|graifgi|grafiki)\b/g,'grafigi')
       .replace(/\b(?:okurmusun|okuyabilirmisin|okur musun|okuyabilir misin|okuyuver|okusana)\b/g,'oku')
       .replace(/\b(?:yorumlar misin|yorumlarmisin|yorumlasana|inceleyebilir misin|inceler misin)\b/g,'incele')
       .replace(/\b(?:15|30|5) dk lik\b/g,m=>m.slice(0,-4));
    const guides=[
      ['visible',/\b(?:(?:ekrandaki|gorunen|ekranda gorunen|su anki|sectigim) (?:grafigi|mumlari|araligi|kismi|bolumu) (?:tam |detayli )?(?:oku|incele|yorumla|analiz et)|grafigin gorunen (?:kismini|bolumunu) (?:oku|analiz et)|read (?:the )?visible (?:chart|candles))\b/],
      ['tour-full',/\b(?:(?:tum grafigi|grafigin tamamini|butun grafigi|grafigi bastan sona) (?:adim adim|animasyonlu) (?:oku|incele|analiz et)|grafigi adim adim bastan sona oku|walk me through the whole chart)\b/],
      ['full',/\b(?:(?:tum grafigi|butun grafigi|grafigin (?:hepsini|tamamini)|(?:yuklu )?(?:butun|tum) (?:yuklu )?mumlari|grafigi (?:tam(?: olarak)?|eksiksiz|derinlemesine|bastan sona|tamamen|mum mum|detayli(?:ca)?|en ince ayrintisina kadar)) (?:bastan sona |tek tek |detayli )?(?:oku|incele|analiz et|yorumla)|bastan sona grafigi oku|tam grafik analizi(?: yap)?|(?:read|analyze) (?:the )?(?:whole|entire|full) chart)\b/],
      ['reactions',/\b(?:(?:en yakin |guclu |tekrar test edilen )?(?:destek ve direnc|destek direnc|destekler ve direncler|donus bolgeleri|tepki bolgeleri)(?: seviyeleri| bolgeleri)? (?:nerede|nerde|ne|hangileri|neler)|hangi seviyeler (?:birden fazla kez|tekrar|en cok) test edildi|where (?:is|are) support and resistance)\b/],
      ['pace',/\b(?:oynaklik (?:artiyor mu|azaliyor mu|nasil|ne durumda)|fiyat (?:sikisiyor mu|hizlaniyor mu)|(?:kisa ve uzun vade|kisa ve uzun yon) (?:uyumlu mu|ayni mi)|is volatility (?:rising|falling))\b/],
      ['tour-break',/\b(?:(?:geri testi|retesti|kirilimi|kirilim mumunu|geri test mumunu) (?:grafikte |grafige )?(?:goster|isaretle)|show the retest)\b/],
      ['tour',/\b(?:grafi(?:gi|gini|k) (?:animasyonlu|adim adim|canli olarak) (?:oku|incele|analiz et)|grafi(?:gi|gini) nasil okudugunu goster|grafi(?:gi|gini) (?:oku ve|okuyup) (?:grafikte |ekranda )?goster|animasyonlu grafik okuma|walk me through the chart)\b/],
      ['break',/\b(?:kirilim mi (?:yoksa )?(?:fitil|sahte kirilim)|fitil mi kirilim mi|kirilim (?:gercek mi|gecerli mi|sahte mi|teyitli mi|var mi|tuttu mu)|(?:geri test|retest) (?:var mi|oldu mu|geldi mi|tuttu mu|yapti mi|nerede|nerde|ne zaman oldu)|hangi mumda (?:kirildi|kirdi|kirilim oldu)|kirilim (?:ne zaman oldu|hangi mumda)|(?:kirilim|kirdi) mi (?:yoksa )?fitil mi|kirilimi (?:incele|oku|yorumla)|breakout or wick|did the retest hold)\b/],
      ['candle',/\b(?:(?:son |son kapanan |son kapanmis )?mumu (?:incele|yorumla|oku|analiz et)|(?:mumlarin seklini|mum yapisini) (?:incele|yorumla|oku)|son mum (?:ne diyor|nasil kapandi|guclu mu)|mum baskisi (?:nasil|ne yonde)|(?:alicilar mi saticilar|saticilar mi alicilar) mi (?:baskin|guclu)|read the last candle)\b/],
      ['trend',/\b(?:trend (?:ne tarafta|ne yonde|hangi yonde|yonu ne|yonu nasil|nasil|guclu mu|var mi)|(?:trendi|fiyat yapisini|piyasa yapisini|yonu) (?:incele|oku|yorumla|analiz et)|(?:ust (?:zaman dilimi|periyot)|buyuk resim) (?:ne diyor|nasil|uyumlu mu|destekliyor mu)|(?:zaman dilimleri|periyotlar) (?:uyusuyor mu|uyumlu mu|ayni yonde mi|celisiyor mu)|coklu zaman diliminde (?:grafigi )?(?:analiz et|oku|incele)|do the timeframes agree)\b/],
      ['levels',/\b(?:(?:bant|kanal) sinirlari (?:ne|nerede|nerde)|kritik (?:seviyeler|sinirlar) (?:ne|nerede|nerde)|hangi seviyeleri izlemeliyim|hangi kapanisi bekliyorsun|hangi seviyeleri takip edelim|what levels matter)\b/],
      ['summary',/\b(?:grafi(?:gi|gini|k) (?:derinlemesine|profesyonelce|ayrintili|detaylica|tum detaylariyla|mum mum) (?:oku|incele|analiz et|yorumla)|grafik (?:nasil|bize ne anlatiyor|ne anlatiyor|bize ne diyor)|grafikte (?:neler goruyorsun|ne oluyor|durum ne)|grafige (?:bakar misin|bakabilir misin)|fiyat hareketini (?:oku|incele|yorumla)|grafigi (?:bana )?anlat|piyasayi (?:yorumla|analiz et)|detayli grafik analizi|analyze the chart)\b/]
    ];
    for(const [name,rule] of guides){
      if(!rule.test(t))continue;
      const rest=t.replace(rule,' ');
      if(/\b(?:okuma|yapma|istemiyorum|degil|gosterme|cizme|cizmeden|ciz|yansit|goster|isaretle|kapat|ac|sakin|veya|ya da)\b/.test(rest))return null;
      tour=name==='tour'||name==='tour-break'||name==='tour-full';
      if(name==='tour-full')lens='full';
      if(name==='tour-break')lens='break';
      if(!tour&&name!=='summary')lens=name;
      t=t.replace(rule,'grafigi oku').replace(/\bgrafigi oku ve grafigi oku\b/,'grafigi oku').trim();
      break;
    }
  }
  t=t.replace(/\b(?:grafik|grafigi|grafigini) (?:bastan sona |detayli |iyice )?(?:oku|okur|okuyabilir|yorumla|incele|analiz et|analiz eder)\b/g,'grafigi oku')
    .replace(/\b(?:grafik|grafigi|grafigini) (?:inceleyip|okuyup|analiz edip|okuyarak)\b/g,'grafigi oku ve')
    .replace(/\b(?:grafik okuma|grafik analizi yap|grafigine bak|(?:teknik )?analiz yap|analiz eder misin)\b/g,'grafigi oku')
    .replace(/\b(?:tekrar|yeniden) bastan sona kontrol\b/g,'bastan sona kontrol')
    .replace(/\b(?:islem|pozisyon) (?:verebilir misin|bulabilir misin|bulur musun|onerebilir misin)\b/g,'islem onerisi ver')
    .replace(/\b(?:islem )?yon(?:u|unu)? (?:ne|ver|goster|soyle|nasil)\b/g,'islem yonu')
    .replace(/\b(?:islem|pozisyon) onerisinde bulun\b/g,'islem onerisi ver')
    .replace(/\bbir tane\b/g,'bir').replace(/\b(?:soyler|soyleyebilir)\b/g,'soyle');
  const question=t.replace(/^(?:adam |peki |lutfen )+/,'').replace(/ (?:lutfen|misin|musun)$/,'');
  // Questions about an existing drawing must never act like "show it".
  if(context&&/^(?:bu (?:plan|taslak) (?:niye cizilmedi|neden cizilmedi|(?:grafige |grafikte )?cizildi mi|ekranda mi|grafikte mi|eski cizim mi))$/.test(question))
    return {kind:'review',focus:'plot-status'};
  // Report the stored orientation, never decide a new long or short.
  if(/^(?:(?:bu |son |onceki )?(?:taslak|plan) (?:alis mi satis mi|long mu short mu)|(?:bu |son |onceki )?(?:taslagin|planin) yonu neydi|(?:please )?was (?:this|the|my|the previous) (?:draft|plan) long or short)$/.test(question))
    return {kind:'review',focus:'plan-direction'};
  // List available follow-ups for a saved draft without running them.
  if(/^(?:(?:bu |son |onceki )?(?:taslak|plan) hakkinda ne(?:ler)? sorabilirim|(?:(?:please )?what can i ask about (?:this|the|my) (?:draft|plan)))$/.test(question))
    return {kind:'review',focus:'plan-help'};
  // Recap the completed study, without rechecking or restoring a drawing.
  if(/^(?:(?:son|bu|onceki) (?:plani|taslagi) (?:kisaca ozetle|ozetle)|(?:bu |son )?(?:taslagin|planin) kisa ozeti ne(?:dir)?|(?:son |bu )?plani bastan sona hatirlat|summarize the (?:last |previous )?plan)$/.test(question))
    return {kind:'review',focus:'plan-recap'};
  // These refer to different evidence: an earlier explicit request vs the current checked study.
  if(/^(?:o (?:zaman|anda) (?:neden|niye) (?:bekledin|bekle dedin|islem onermedin)|onceki kararin gerekcesi neydi|o zamanki (?:kararin|gerekcen) neydi|why did you wait (?:then|at the time))$/.test(question))
    return {kind:'decision-explanation',mode:'recorded'};
  if(/^(?:(?:simdi |su an )?ne degisirse (?:karar|kararin|bu karar) degisir|(?:simdi |su an )?karar(?:in)? hangi kosulda degisir|what would change (?:your|the) decision(?: now)?)$/.test(question))
    return {kind:'decision-explanation',mode:'current'};
  // Recall the result of the last completed review; this is not a recheck.
  if(/^(?:son kontrolde ne degisti|oncekiyle simdiki plan arasinda ne degisti|son kontrolun sonucunu (?:soyle|goster)|son karsilastirmanin sonucu ne)$/.test(question))
    return {kind:'review',focus:'review-receipt'};
  // Explain the recorded rule, not whether it has already occurred.
  if(/^(?:bu plan (?:ne zaman gecersiz olur|hangi kosulda bozulur)|bu (?:senaryoyu|plani) ne gecersiz kilar|(?:bu )?plani ne bozar|what (?:would invalidate|invalidates) (?:this|the) plan)$/.test(question))
    return {kind:'review',focus:'invalidation'};
  if(context&&/^(?:neresi bozuldu|ne gecersiz kildi|neden gecersiz saydin|bu (?:planin|taslagin) neresi bozuldu|what invalidated (?:it|the plan))$/.test(question))
    return {kind:'review',focus:'invalidation'};
  // Report filtered scenarios from the saved comparison, never rerun it.
  if(/^(?:eledigin secenekler hangileri|son planda hangi alternatifleri eledin|hangi senaryolar filtreden gecmedi)$/.test(question))
    return {kind:'review',focus:'filtered-options'};
  // Scored alternatives are distinct from filtered-out rows.
  if(/^(?:secilmemis ama filtreden gecen senaryolar hangileri|hangi secenekler elenmedi ama secilmedi)$/.test(question))
    return {kind:'review',focus:'scored-alternatives'};
  // Questions about the saved trigger rule are read-only; a short follow-up needs plan context.
  const wickQuestion='(?:igne|fitil) (?:tek basina )?(?:yeter(?:li)? mi|yetiyor mu|teyit sayilir mi)';
  if(new RegExp('^(?:bu |son |onceki )?(?:planda|taslakta|senaryoda) '+wickQuestion+'$').test(question)||
    /^(?:does a wick count|is a wick enough) for (?:this|the) (?:draft|plan|scenario)$/.test(question)||
    (context&&(new RegExp('^'+wickQuestion+'$').test(question)||/^(?:does a wick count|is a wick enough)$/.test(question))))
    return {kind:'review',focus:'plan-trigger-quality'};
  if(/^(?:tetik icin mum govdesi ne kadar olmali|bu planda asgari mum govdesi ne|tetik payi kac|teyit icin esik kac puan asilmali)$/.test(question))
    return {kind:'review',focus:'plan-trigger-quality'};
  // Remaining distance to a saved entry threshold, not a new entry decision.
  if(/^(?:tetige (?:kac|ne kadar) kaldi|bu planda tetige ne kadar kaldi|son kapanis giris seviyesinden ne kadar uzakta|tetik mesafesi kac|bu planin tetigine kac atr kaldi)$/.test(question))
    return {kind:'review',focus:'plan-trigger-distance'};
  // Level provenance is a read-only follow-up, not a new stop or target.
  if(/^(?:bu stop neden burada|(?:bu )?stopu neye gore (?:koydun|sectin|belirledin)|sl neden burada)$/.test(question))
    return {kind:'review',focus:'plan-level-basis',part:'stop'};
  if(/^(?:(?:bu )?hedefi neye gore (?:koydun|sectin|belirledin)|bu hedef neden burada|tp neden burada)$/.test(question))
    return {kind:'review',focus:'plan-level-basis',part:'target'};
  if(/^(?:bu planin stop ve hedef seviyelerini neden sectin|stop ve hedefi neye gore belirledin)$/.test(question))
    return {kind:'review',focus:'plan-level-basis',part:'both'};
  // Read saved risk geometry only; no new plan or drawing.
  if(/^(?:bu planin risk odul orani ne|bu planda stop mesafesi kac|bu planin giris ile stop arasindaki mesafesi ne|bu planin hedef mesafesi kac|bu planin rr orani ne)$/.test(question))
    return {kind:'review',focus:'plan-risk-distances'};
  if(/^(?:bu plan neden guncel degil|bu plan neden gecmis referans oldu|planin guncelligini ne bozdu)$/.test(question))
    return {kind:'review',focus:'plan-freshness'};
  if(/^(?:bu plandan sonra kac mum kapandi|bu plan kac mum once hazirlanmisti)$/.test(question))
    return {kind:'review',focus:'plan-closed-age'};
  // Exact provenance questions can recall an older plan without refreshing it.
  if(/^(?:(?:bu |son |onceki )?(?:plani|taslagi) hangi veri saglayici(?:yla|siyla| ile|si ile) hazirladin|(?:bu |son |onceki )?(?:plan|taslak) hangi (?:veri )?kaynaktan(?: geliyor| hazirlandi)?|(?:bu |son |onceki )?(?:planin|taslagin) veri saglayicisi (?:ne(?:ydi)?|kim(?:di)?)|(?:please )?(?:which|what) (?:data provider|data source) was used for (?:this|the|my|the previous) (?:plan|draft))$/.test(question))
    return {kind:'review',focus:'plan-source'};
  if(/^(?:bu plan hangi zaman diliminde hazirlanmisti|bu planin kaynak grafigi ne(?:dir)?|bu karar hangi grafige ait|which chart interval was this plan prepared on)$/.test(question))
    return {kind:'review',focus:'plan-source'};
  // Evidence requests describe the stored input, never schedule a new study.
  if(context&&/^(?:(?:bu )?karari (?:hangi mumda verdin|ne zaman verdin)|(?:bu )?plan hangi kapanisa dayaniyor|karar verirken kac mum inceledin)$/.test(question))
    return {kind:'review',focus:'evidence'};
  // Explain the previous wait decision without rerunning or plotting a new plan.
  if(context&&/^(?:neden (?:islem onermedin|bekle dedin)|giris icin (?:ne eksik|neyi bekliyoruz)|(?:tetiklenmesi|teyit) icin ne eksik|(?:bu )?plan neden beklemede|why is (?:this|the) plan on hold|what is (?:still )?needed to confirm the entry|ne(?:yi)? bekliyoruz|neyi takip edecegim|neyi izlemeliyim|hangi kosulu bekliyorsun|(?:neden|niye) bekliyoruz|what are we waiting for|what should i watch next)$/.test(question))
    return {kind:'review',focus:'wait'};
  // Ask when evidence may be ready, without running or scheduling a recheck.
  if(/^(?:bekliyor diyorsun son kapanis ne zaman|(?:bu )?(?:plan|taslak|senaryo) icin son dogrulanmis kapanis ne zaman|when was the last verified close for (?:this|the) (?:plan|draft))$/.test(question))
    return {kind:'review',focus:'recheck-readiness',closeTime:true};
  if(/^(?:(?:bu )?plan ne zaman tekrar kontrol edilmeli|(?:bu )?plani ne zaman tekrar kontrol etmek mantikli|(?:bu )?plani tekrar kontrol etmek icin hangi kapanisi beklemeliyim|(?:bu )?plani tekrar kontrol etmek icin yeni mum bekleyeyim mi|when should i recheck the plan)$/.test(question))
    return {kind:'review',focus:'recheck-readiness'};
  // Diagnose only the source evidence of a saved outcome.
  if(/^(?:(?:bu )?planin sonucunu kontrol ederken hangi mum eksik|(?:bu )?taslagin sonuc verisinde bosluk nerede|(?:bu )?planin kaynak mumlari degisti mi|which candle is missing from the plan outcome|sonuca karar vermek icin veri yeterli mi|(?:bu )?(?:taslagin|planin) sonucunu (?:dogrulamak|kontrol etmek) icin yeterli (?:mum|veri) var mi|is there enough (?:verified )?(?:data|candle data) to (?:check|verify) (?:this|the) (?:draft|plan) s outcome)$/.test(question))
    return {kind:'review',focus:'outcome',dataReceipt:true};
  // A prior plan's retest is not a new breakout scan.
  if(/^(?:(?:bu )?(?:planin|taslagin|senaryonun) (?:geri testi|retesti) hangi mumda (?:oldu|goruldu)|teyitten once (?:geri test|retest) var miydi|(?:bu )?(?:taslakta|planda) (?:retest|geri test) kaydi var mi|which candle retested the plan|(?:bu (?:planda|taslakta|senaryoda) )?(?:geri test|retest) girisi (?:onayladi|teyit etti|dogruladi) mi|did (?:the )?retest confirm (?:the )?entry for (?:this|the) (?:draft|plan|scenario))$/.test(question))
    return {kind:'review',focus:'outcome',retestReceipt:true};
  // Read the number of recorded closes after confirmation, not a new signal.
  const exitDuration=question.match(/^(?:tetik teyidinden|teyitten) sonra (hedefe|stopa|cikisa) kadar kac mum gecti$/)||
    question.match(/^how many (?:closed )?candles passed (?:from|after) confirmation (?:to|until) (?:the )?(target|stop|exit)$/);
  if(exitDuration)return {kind:'review',focus:'outcome',exitReceipt:({hedefe:'target',stopa:'stop',cikisa:'either',exit:'either'})[exitDuration[1]]??exitDuration[1],exitDuration:true};
  // A stop before a qualifying close cancels the draft; it is not an exit.
  if(/^(?:(?:teyitten|tetik teyidinden) once (?:stopa|sl ye) (?:hangi mumda|ne zaman) (?:degdi|temas etti)|(?:stop|sl) teyitten once hangi mumda goruldu|(?:tetik )?(?:teyit|teyidi|onay|onayi) gelmeden (?:(?:stop|sl) oldu|(?:stopa|sl ye) (?:degdi|temas etti)) m[ui]|did (?:the )?stop (?:get touched|level get touched) before (?:trigger )?confirmation|which candle touched the stop before confirmation)$/.test(question))
    return {kind:'review',focus:'outcome',exitReceipt:'cancelled'};
  // Only recall a previous draft's observed exit; never submit one.
  if(/^(?:(?:stopa|sl ye) (?:hangi mumda|ne zaman) (?:degdi|temas etti)|(?:stop|sl) hangi mumda goruldu)$/.test(question))
    return {kind:'review',focus:'outcome',exitReceipt:'stop'};
  if(/^(?:(?:hedefe|tp ye) (?:hangi mumda|ne zaman) (?:degdi|temas etti)|(?:hedef|tp) hangi mumda goruldu)$/.test(question))
    return {kind:'review',focus:'outcome',exitReceipt:'target'};
  if(/^(?:(?:bu )?planin cikisi hangi mumda goruldu|cikis (?:hangi mumda goruldu|hangi mumdaydi)|which candle showed the exit)$/.test(question))
    return {kind:'review',focus:'outcome',exitReceipt:'either'};
  // Recall a verified trigger candle, not a new signal or an entry action.
  if(/^(?:kapanis esigi (?:gectiyse|astiysa) payi ne kadar eksikti|kapanis payi ne kadar eksik kaldi|how far short was the close of the required clearance)$/.test(question))
    return {kind:'review',focus:'outcome',receipt:true,clearance:true};
  if(/^(?:teyit icin (?:sadece|yalnizca) (?:mum )?govde(?:si)? mi eksikti|(?:sadece|yalnizca) mum govdesi mi yetersizdi|was the candle body the only thing missing for confirmation)$/.test(question))
    return {kind:'review',focus:'outcome',receipt:true,whyPending:true,bodyOnly:true};
  if(/^(?:(?:igne|fitil) esigi (?:gecti|asti) mi (?:mum )?nerede kapandi|did the wick cross (?:the )?(?:entry )?threshold and where did the candle close)$/.test(question))
    return {kind:'review',focus:'outcome',receipt:true,wickClose:true};
  if(/^(?:kapanis geldi ama neden teyit olmadi|(?:bu )?(?:planin|taslagin|senaryonun) son kapanisi neden teyit sayilmadi|why did(?:n t| not) (?:the )?close confirm (?:this|the) (?:plan|draft))$/.test(question))
    return {kind:'review',focus:'outcome',receipt:true,whyPending:true};
  if(/^(?:(?:bu )?(?:plani|taslagi|senaryoyu) hangi mum tetikledi|(?:bu )?(?:planin|taslagin) tetik kapanisi (?:kacti|neydi)|tetik hangi mumda teyit edildi|hangi mumda tetik teyidi geldi|(?:tetik )?teyit(?:i)? geldi mi (?:yoksa )?hala bekliyor mu|(?:bu |son )?(?:plan|taslak|senaryo) tetik teyidi aldi mi|is (?:the )?trigger confirmed or still pending|which candle confirmed (?:the |this )?plan)$/.test(question))
    return {kind:'review',focus:'outcome',receipt:true};
  // The saved review horizon is not a request to watch or schedule a new action.
  if(/^(?:(?:bu )?(?:taslagin|planin|senaryonun) izleme suresi (?:ne zaman doluyor|ne zaman dolar|doldu mu|bitti mi)|(?:bu )?(?:plani|taslagi) kac mum daha izliyorsun|(?:bu )?(?:taslak|plan|senaryo) kac (?:kapanmis )?mum (?:gecerliydi|izlendi)|kac (?:kapanmis )?mum izlendi (?:bu )?(?:taslak|plan|senaryo)|how many (?:closed )?candles was (?:this |the )?(?:draft|plan|scenario) monitored for|izleme suresi ne kadar kaldi|when does (?:this |the )?plan observation end|(?:bu |son )?(?:taslak|plan|senaryo) iptal mi oldu (?:yoksa )?suresi mi doldu|was (?:this |the )?(?:draft|plan|scenario) cancel(?:l)?ed or did it expire)$/.test(question))
    return {kind:'review',focus:'outcome',window:true};
  // Why an outcome is uncertain: inspect only the previous draft's evidence.
  if(/^(?:(?:bu )?(?:planin|taslagin|senaryonun) sonucu (?:neden|niye) belirsiz|sonuc neden belirsiz|why is the (?:plan )?outcome uncertain)$/.test(question))
    return {kind:'review',focus:'outcome',evidence:'reason'};
  if(/^(?:tetik ve (?:stop|sl) ayni mumda mi|teyit mumunda (?:stop|sl) da goruldu mu)$/.test(question))
    return {kind:'review',focus:'outcome',evidence:'trigger-stop'};
  if(/^(?:ayni mumda (?:hedef ve stop|stop ve hedef|tp ve sl|sl ve tp) (?:goruldu|geldi) mu|(?:hedef ve stop|tp ve sl) ayni mumda mi|ayni mumda (?:hedef ve stop|stop ve hedef|tp ve sl|sl ve tp) (?:gorulduyse|geldiyse) hangisi once(?:ydi| geldi| goruldu)|which came first (?:stop or target|target or stop|sl or tp|tp or sl) in the same candle)$/.test(question))
    return {kind:'review',focus:'outcome',evidence:'both-exits'};
  // Outcome questions inspect the original draft, not a fresh setup.
  if(context&&/^(?:(?:onceki|son|bu) (?:plan|taslak|senaryo) )?(?:(?:hedefe|stopa|tp ye|sl ye) (?:geldi mi|degdi mi|ulasti mi|vurdu mu)|tetik (?:calisti mi|geldi mi)|(?:tp|sl|hedef|stop) (?:oldu mu|geldi mi|goruldu mu))$/.test(question))
    return {kind:'review',focus:'outcome'};
  if(/^(?:emin|emin ?mi(?:sin|siniz|sn)|emin misn|emin mi|are you sure|double check|recheck|tekrar bak|(?:hala )?(?:(?:bu |son |verdigin )?(?:islem|pozisyon|plan|oneri|senaryo|islem onerisi) )?(?:hala )?(?:gecerli mi|bozuldu mu|devam ediyor mu|iptal oldu mu|tetiklendi mi|teyit geldi mi|ne durumda|degisti mi)|(?:tp|sl|hedef|stop) (?:oldu mu|geldi mi|goruldu mu)|(?:bu |son |verdigin )?(?:pozisyonu|islemi|islem onerini|islem onerisini|plani|onerini|senaryoyu|seviyeleri) (?:bastan sona |tekrar |bir daha |yeniden )?(?:kontrol et|kontrol eder|incele|guncelle|gozden gecir)|(?:tekrar|yeniden|bir daha|bastan sona) (?:pozisyonu |islemi |plani )?(?:kontrol eder|bak|bakabilir|incele|tarar|kontrol et)|(?:gercekten |bundan |bu pozisyondan |bu islemden )?emin ?(?:misin|mi|msin|misn)(?: tekrar kontrol et| bir daha bak| bastan sona kontrol et)?)$/.test(question)&&
     (context||/^(?:emin|gercekten emin|bundan emin|are you sure|double check|recheck)/.test(question)))return {kind:'review'};
  if(context&&/^(?:neden|niye|sebebi ne|neye gore|neden (?:long|short|bekle|bu yon|bu islem|bu senaryo|bu pozisyon|boyle|bu seviyeler|bunu sectin|bu yonde|bekliyoruz)|(?:bu )?(?:islemi|plani|yonu|gerekceni|kararini) (?:acikla|anlat)|tersi (?:ne|var mi|ne olur)|ters senaryo ne|why|explain)$/.test(question))
    return {kind:'review',focus:'explain'};
  if(context&&/^(?:fx (?:ile )?(?:uyumlu mu|destekliyor mu|plani destekliyor mu|bu islemi destekliyor mu|ne diyor bu isleme)|bu islem fx ile uyumlu mu)$/.test(question))
    return {kind:'review',focus:'fx'};
  // Colloquial follow-ups are exact and bind only to the preceding chart plan.
  if(context){
    const follow=question.replace(/\b(?:gcir|gecr)\b/g,'gecir');
    if(/^(?:bir daha (?:bastan )?(?:bakar|bakabilir)|hala ayni fikirde|(?:bu |son )?plani (?:bastan )?(?:inceler|inceleyebilir|gozden gecir|gozden gecirir))$/.test(follow))
      return {kind:'review'};
    if(/^(?:(?:bu )?yonu (?:nicin|niye) sectin|ters yonu(?: de)? (?:degerlendir|degerlendirir)|(?:bu )?planin gerekcesi ne)$/.test(follow))
      return {kind:'review',focus:'explain'};
    if(/^(?:(?:bu |son )?plan fx (?:e uyuyor mu|ile celisiyor mu)|fx ile celisiyor mu)$/.test(follow))
      return {kind:'review',focus:'fx'};
  }
  const reading=/\b(?:grafigi(?:ni)? (?:oku|okur|okuyabilir|analiz et|analiz eder|yorumla|incele)|piyasayi oku|teknik analiz yap|grafige bak|grafik ne diyor|grafikte ne goruyorsun|read the chart)\b/;
  // Honor explicit limits only on a complete positive chart-reading request.
  // Do not erase negation before an order, drawing, or mixed request.
  let readLimit=false;
  if(reading.test(t)){
    const restriction='(?:islem (?:onerme|onermeden|onerisi verme)|sinyal verme|cizim yapma)';
    const head=new RegExp('^'+restriction+' (?:ama |yalnizca |sadece )?');
    const tail=new RegExp(' (?:ama |ancak )?'+restriction+'$');
    const core=t.replace(head,'').replace(tail,'').replace(/\byalnizca\b/g,'sadece');
    readLimit=core!==t;
    if(readLimit)t=core.trim();
  }
  const useFx=/\b(?:fx|fxmatik)\b/.test(t);
  const onlyRead=reading.test(t)&&!/\b(?:islem|plan|pozisyon|oneri|giris|entry|tp|sl|sinyal|setup|trade|long|short|yon|ciz|isaretle)\b/.test(t);
  if((readLimit||lens||tour)&&!onlyRead)return null;
  if(reading.test(t))t=t.replace(reading,onlyRead?'islem onerisi ver':' ');
  t=t.replace(/\b(?:fx|fxmatik)(?: (?:ile|e gore|e bakarak|indikatoruyle|indikatorune gore|indikatoru ile|kanallariyla|bolgelerine gore|kanalina gore))?\b/g,' ')
    .replace(/\b(?:bana )?(?:pozisyon|trade) (?:onerisi|oner|fikri|bul|ver|plani)\b/g,'islem onerisi')
    .replace(/\b(?:islem|pozisyon) (?:bulur musun|arar misin|onerir misin|ara|onerir|onerirmisin|bak|bakabilir misin|bakarmisin|lazim|istiyorum|firsati|firsati var mi|cikart|cikar)\b/g,'islem onerisi')
    .replace(/\b(?:long mu short|short mu long|long veya short|long ya da short)\b/g,'long mi short')
    .replace(/\b(?:yon neresi|yonumuz ne|yon ne|yon nasil|hangi yone|ne tarafa gider|ne yonde|nereye gider)\b/g,'islem yonu')
    .replace(/\b(?:isleme nerden|nerden gireyim|giris neresi|giris nerede)\b/g,'isleme nereden')
    .replace(/\b(?:su anki|anlik|detayli|kapsamli|bastan sona|en guzel|bakarak|arastirip)\b/g,' ')
    .replace(/\b(?:5|15|30) dk lik\b/g,m=>m.slice(0,-4))
    .replace(/\s+/g,' ').trim();
  if(!useFx&&context&&/^(?:(?:adam|lutfen|peki|bu|son|islem|islemi|islemin|plani|planini|senaryoyu|bunu|onu|aynisini|tekrar|yeniden|grafikte|grafige|ekrana|de|da) )*(?:goster|isaretle|ciz|cizsene|cizsin|yansit|yansitsana|bakalim|gosterir misin|cizer misin|yansitir misin)$/.test(t))
    return {kind:raw.includes('?')?'repeat-question':'repeat'};
  if(!useFx&&/^(?:(?:adam|lutfen|grafikten|son|bu) )*(?:islem (?:planini|cizimini|seviyelerini|onerisini)|senaryo cizimini|tp ve sl yi) (?:grafikten )?(?:sil|kaldir|temizle)$/.test(t))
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
  return {kind:'scan',symbol,interval:spans[0]??null,plot:!textOnly&&!onlyRead,...(onlyRead?{focus:'read',...(lens?{lens}:useFx?{lens:'zones'}:{}),...(tour&&!readLimit&&!textOnly?{tour:true}:{})}:useFx?{focus:'fx'}:{})};
}
