import {recoverAdamReadingWords} from './adam-typo-reading.js?v=99587';
import {adamBreakFilter} from './adam-break-filter.js?v=99470';
import {refersToAdamChartTopic} from './adam-chart-reference.js?v=99468';
import {marketSearchKey} from './market-search.js?v=99445';

const commandWords=input=>String(input??'').split(/[^\p{L}\p{N}]+/u).map(marketSearchKey).filter(Boolean);
const normalized=input=>commandWords(input).join(' ');
const definition=/\b(?:nedir|ne demek|anlat|acikla|ne anlama gelir|whats|what is|define|explain)\b/;
// Explanatory paraphrases are not chart/navigation/action commands.
const teachingRequest=/\b(?:tam olarak ne|ne ise yarar|ne anlatiyor|nasil okunur|neye denir|ne anlama geliyor|arasindaki fark (?:ne|nedir)|nasil ayirt edilir|anlamini (?:soyle|yaz)|basitce tarif et)\b/;
const fvgTerms=/\b(?:fvg|fvg yi|fair value gap)\b/;
const breakTerms=/\b(?:kirilim|kirilma|kirilm|kirlim|breakout|structure break)\b/;
const locate=/\b(?:ner(e)?de|neresinde|hangi mum(?:da)?|bul|goster|gosterir|ciz|cizer|isaretle|isaretler|where|find|show|draw|plot|mark)\b/;
const negated=/\b(?:degil|istemiyorum|isteme|olmasin|dont|do not|without|asla|kapat|sil|temizle|cizme\w*|gosterme\w*|isaretleme\w*|yapma\w*)\b/;
const glossary=[
 [/\b(?:fvg|fair value gap|fiyat dengesizligi(?:ni|nin)?|adil deger boslugu)\b/,'FVG','Üç mumlu fiyat dengesizliği: yükselişte ilk mumun tepesi üçüncü mumun dibinin altında kalır; düşüşte tersi olur. Bölgeye dönüş veya işlemin sonucu garanti değildir.','A three-candle imbalance: in a bullish gap the first candle high is below the third candle low. The inverse applies to bearish gaps. A return is not guaranteed.'],
 [/\b(?:bos|break of structure|trend yonunde yapi kirilimi)\b/,'BOS','Piyasa yapısında önceki anlamlı tepenin veya dibin, mevcut yön lehine kırılması. ADAM fitille teması kapanışla teyit edilmiş kırılımla karıştırmaz.','A break of a meaningful swing in the direction of the current market structure. A wick touch is different from a confirmed close.'],
 [/\b(?:choch|change of character|karakter degisimi)\b/,'CHoCH','Mevcut piyasa yapısına ters yönde ilk anlamlı kırılım. Olası yön değişimine işaret eder, tek başına dönüşü teyit etmez.','An initial meaningful break against the current structure. It signals a possible shift, not a confirmed reversal.'],
 [/\b(?:ob|order block|emir blogu(?:nu|nun)?|siparis blogu)\b/,'Order block','Güçlü yönlü hareketten önceki karşı yönlü mumun çevresindeki aday bölge. Mum verisi tek başına burada kurumsal emir bulunduğunu kanıtlamaz.','A candidate area around the opposing candle before a strong move. Candle data alone does not prove institutional orders.'],
 [/\b(?:mss|market structure shift|yapi degisimi)\b/,'MSS','Güçlü hareketle beraber görülen piyasa yapısı değişimi. Teyit ve geçersizlik seviyesi kullanılan kurala göre değişir.','A market structure shift accompanied by a decisive move. Confirmation and invalidation depend on the rule used.'],
 [/\b(?:sma\d{0,3}|basit hareketli ortalama)\b/,'SMA','Seçilen sayıda mumun kapanış fiyatlarının eşit ağırlıklı ortalaması. SMA20 son 20 kapanışı kullanır.','An equal-weight average of the closing prices of a selected number of candles. SMA20 uses the last 20 closes.'],
 // Indicator definitions: tradingview.com/support/solutions/43000592270 and /43000502338, /43000501823.
 [/\b(?:ema\d{0,3}|ustel hareketli ortalama)\b/,'EMA','Üstel hareketli ortalama, yakın kapanışlara daha fazla ağırlık verir. Bu nedenle fiyat değişimine aynı dönemli SMA’dan daha çabuk tepki verir; sonraki hareketi garanti etmez.','The exponential moving average puts greater weight on recent closes. It reacts faster than an SMA of the same period but does not predict the next move.'],
 [/\b(?:rsi\d{0,3}|goreceli guc endeksi|goreli guc endeksi)\b/,'RSI','Son fiyat hareketlerindeki artış ve düşüşleri karşılaştıran 0–100 arası momentum göstergesidir. Yüksek veya düşük değer, tek başına dönüş teyidi değildir.','A 0–100 momentum indicator comparing recent gains and losses. A high or low reading alone does not confirm a reversal.'],
 [/\b(?:atr\d{0,3}|ortalama gercek aralik)\b/,'ATR','Fiyatın ne kadar hareket ettiğini ölçer. Önceki kapanışa göre oluşan fiyat boşluklarını da hesaba katar; yükseliş veya düşüş yönünü söylemez.','Measures the size of price movements, accounting for gaps from the previous close. It does not indicate direction.'],
 [/\b(?:ohlc|acilis yuksek dusuk kapanis)\b/,'OHLC','Bir mumun dört fiyatı: açılış, en yüksek, en düşük ve kapanış. Oluşmakta olan mumun kapanış değeri mum bitene kadar değişebilir.','Open, high, low and close are the four candle prices. A forming candle can still change before it closes.'],
 [/\b(?:spread|alis satis farki|alim satim makasi|fiyat makasi|makas)\b/,'Spread','Aynı anda verilen alış ve satış kotasyonları arasındaki farktır. Veri kaynağına, enstrümana ve saate bağlı olarak değişebilir.','The difference between the bid and ask quotes at the same moment. It varies by feed, instrument, and time.'],
 [/\b(?:r r|risk getiri orani|getiri risk orani|risk odul orani)\b/,'Risk / getiri','Planlanan zarar mesafesiyle hedef mesafesini karşılaştırır. Örneğin risk:getiri 1:2, hedef mesafesinin riskin iki katı olduğunu söyler; başarı olasılığını söylemez.','Compares the planned risk distance with the target distance. Risk:reward of 1:2 means the target distance is twice the risk, not a probability of success.'],
 [/\b(?:geri donus|banda donus|sahte kirilim|fakeout)\b/,'Banda dönüş','Fiyat bir sınırın dışına çıktıktan sonra yeniden kanal içinde kalabilir. Yalnız fitille dışarı taşma ile dışarıda kapanıp sonradan dönme ayrı durumlardır.','Price can come back inside the channel after trading outside it. A wick outside and a close outside followed by a return are distinct events.'],
 [/\b(?:t[ei]tik(?: seviyesi| noktasi)?|on kosul|tetikleyici)\b/,'Tetik','Bir senaryoyu izlemeye değer kılan koşuldur. Bir seviyeye temas, mum kapanışı ve geri test farklı koşullardır; tetik seviyesi tek başına işlem emri değildir.','The condition that makes a scenario worth monitoring. Touch, candle close, and retest are different conditions; the level itself is not an order.'],
 [/\b(?:tp|take profit|kar al)\b/,'TP','Kâr al hedefi. Grafikteki hedef çizgisi emrin verildiği veya gerçekleşeceği anlamına gelmez.','A take-profit target. A line does not mean an order is placed or will be filled.'],
 [/\b(?:sl|stop loss|zarar durdur)\b/,'SL','Zarar durdurma ya da senaryonun geçersizlik seviyesi. Fiyat boşluğu ve kayma nedeniyle gerçekleşen fiyat farklı olabilir.','A stop-loss or scenario invalidation level. Gaps and slippage can affect the actual fill.'],
 [/\b(?:cati|zemin|kanal|kanal tavani|kanal tabani|ust bant|alt bant)\b/,'Çatı / Zemin','Kanalın üst ve alt sınırları. Fitil teması ayrı kaydedilir; kanal geçişi için kapanış ve geri test teyidi aranır.','The upper and lower bounds of a channel. Wick touches are distinct; a channel transition requires a closing break and retest.'],
 [/\b(?:fitil(?:i|in|ler)?|mumun fitili|mum golgesi(?:ni|nin)?|wick)\b/,'Mum fitili','Mumun gövdesi dışında kalan çizgi, o sürede fiyatın ulaştığı en yüksek veya en düşük noktayı gösterir. Seviyeye değmek, mumun o seviyenin ötesinde kapandığı anlamına gelmez.','The wick shows the high or low outside the body. Touching a level is not the same as closing beyond it.'],
 [/\b(?:geri test|yeniden test|geri deneme|retest)\b/,'Geri test','Fiyatın kırılan seviyeye yeniden dönüp orada nasıl tepki verdiğine bakılır. Bir geri testin başarılı sayılması için gereken koşul, kullanılan senaryoya bağlıdır.','Price revisits a broken level and its reaction is checked. What counts as a successful retest depends on the setup.'],
 [/\b(?:kirilim|kirilma|kirilm|kirlim|breakout|structure break)\b/,'Kırılım','Önceki anlamlı seviyenin aşılması. Fitil teması, kapanış teyidiyle aynı değildir.','A move through a prior meaningful level. A wick touch is not the same as a confirming close.'],
];
const teachingWords=['kirilim','fitil','golgesi','zemin','cati','dengesizligi','yeniden','teyit',
 'kapanis','dolum','nedir','demek','anlama','geliyor','okunur','denir','nasil','basitce','tarif','acikla','arasindaki','farki'];
export function adamTermExplanations(input){
 if(typeof input!=='string'||input.length>220)return [];
 const text=recoverAdamReadingWords(normalized(input),teachingWords);
 if(!definition.test(text)&&!teachingRequest.test(text))return [];
 return glossary.filter(([term])=>term.test(text)).map(([,name,tr,en])=>({name,tr,en})).slice(0,3);
}
export function adamChartStudy(input,previous=null,instrument=null){
 const text=normalized(input);
 const symbolNames=[instrument?.name,instrument?.code,...(instrument?.aliases??[])].filter(Boolean).map(normalized);
 const naked=symbolNames.reduce((value,symbol)=>value.startsWith(symbol+' ')?value.slice(symbol.length+1):
   value.endsWith(' '+symbol)?value.slice(0,-symbol.length-1):value,text);
 if(negated.test(text)||definition.test(text)||/\b(?:sormustum|demistim|yazmistim|bahsetmistim)\b/.test(text))return null;
 const types=[fvgTerms.test(text)?'fvg':null,(breakTerms.test(text)||adamBreakFilter(input))?'breaks':null].filter(Boolean);
 const exact=/^(?:fvg|fair value gap|bos|choch|kirilim|kirilma|kirilm|kirlim|breakout|structure break|break of structure|change of character)$/.test(naked);
 if(types.length&&!exact&&!locate.test(text))return null;
 if(types.length>1)return 'ambiguous';
 if(types.length)return types[0];
 return refersToAdamChartTopic(input)?previous:null;
}
export function pickAdamStudyMark(marks,study,bars){
 if(!['fvg','breaks'].includes(study)||!Array.isArray(marks)||!Array.isArray(bars))return null;
 return marks.filter(([type,y,,start,low,end])=>type===study&&Number.isFinite(y)&&
   Number.isInteger(start)&&Boolean(bars[start])&&(study==='fvg'?
     Number.isFinite(low)&&low<y&&Boolean(bars[start+2]):
     Number.isInteger(end)&&end>=start&&Boolean(bars[end])))
 .sort((a,b)=>(b[5]??b[3]+2)-(a[5]??a[3]+2))[0]??null;
}
