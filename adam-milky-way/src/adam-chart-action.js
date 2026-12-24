import {adamBreakFilter} from './adam-break-filter.js?v=99470';
import {refersToAdamChartTopic} from './adam-chart-reference.js?v=99663';
import {marketSearchKey} from './market-search.js?v=99631';

const commandWords=input=>String(input??'').split(/[^\p{L}\p{N}]+/u).map(marketSearchKey).filter(Boolean);
const normalized=input=>commandWords(input).join(' ');
const definition=/\b(?:nedir|ne demek|anlat|acikla|ne anlama gelir|whats|what is|define|explain)\b/;
const fvgTerms=/\b(?:fvg|fvg yi|fair value gap)\b/;
const breakTerms=/\b(?:kirilim|kirilma|kirilm|kirlim|breakout|structure break)\b/;
const locate=/\b(?:ner(e)?de|neresinde|hangi mum(?:da)?|bul|goster|gosterir|ciz|cizer|isaretle|isaretler|where|find|show|draw|plot|mark)\b/;
const negated=/\b(?:degil|istemiyorum|isteme|olmasin|dont|do not|without|asla|kapat|sil|temizle|cizme\w*|gosterme\w*|isaretleme\w*|yapma\w*)\b/;
const glossary=[
 [fvgTerms,'FVG','Üç mumlu fiyat dengesizliği: yükselişte ilk mumun tepesi üçüncü mumun dibinin altında kalır; düşüşte tersi olur. Bölgeye dönüş veya işlemin sonucu garanti değildir.','A three-candle imbalance: in a bullish gap the first candle high is below the third candle low. The inverse applies to bearish gaps. A return is not guaranteed.'],
 [/\b(?:bos|break of structure)\b/,'BOS','Piyasa yapısında önceki anlamlı tepenin veya dibin, mevcut yön lehine kırılması. ADAM fitille teması kapanışla teyit edilmiş kırılımla karıştırmaz.','A break of a meaningful swing in the direction of the current market structure. A wick touch is different from a confirmed close.'],
 [/\b(?:choch|change of character)\b/,'CHoCH','Mevcut piyasa yapısına ters yönde ilk anlamlı kırılım. Olası yön değişimine işaret eder, tek başına dönüşü teyit etmez.','An initial meaningful break against the current structure. It signals a possible shift, not a confirmed reversal.'],
 [/\b(?:ob|order block|emir blogu)\b/,'Order block','Güçlü yönlü hareketten önceki karşı yönlü mumun çevresindeki aday bölge. Mum verisi tek başına burada kurumsal emir bulunduğunu kanıtlamaz.','A candidate area around the opposing candle before a strong move. Candle data alone does not prove institutional orders.'],
 [/\b(?:mss|market structure shift|yapi degisimi)\b/,'MSS','Güçlü hareketle beraber görülen piyasa yapısı değişimi. Teyit ve geçersizlik seviyesi kullanılan kurala göre değişir.','A market structure shift accompanied by a decisive move. Confirmation and invalidation depend on the rule used.'],
 [/\b(?:sma|basit hareketli ortalama)\b/,'SMA','Seçilen sayıda mumun kapanış fiyatlarının eşit ağırlıklı ortalaması. SMA20 son 20 kapanışı kullanır.','An equal-weight average of the closing prices of a selected number of candles. SMA20 uses the last 20 closes.'],
 [/\b(?:tp|take profit|kar al)\b/,'TP','Kâr al hedefi. Grafikteki hedef çizgisi emrin verildiği veya gerçekleşeceği anlamına gelmez.','A take-profit target. A line does not mean an order is placed or will be filled.'],
 [/\b(?:sl|stop loss|zarar durdur)\b/,'SL','Zarar durdurma ya da senaryonun geçersizlik seviyesi. Fiyat boşluğu ve kayma nedeniyle gerçekleşen fiyat farklı olabilir.','A stop-loss or scenario invalidation level. Gaps and slippage can affect the actual fill.'],
 [/\b(?:cati|zemin|kanal)\b/,'Çatı / Zemin','Kanalın üst ve alt sınırları. Fitil teması ayrı kaydedilir; kanal geçişi için kapanış ve geri test teyidi aranır.','The upper and lower bounds of a channel. Wick touches are distinct; a channel transition requires a closing break and retest.'],
 [/\b(?:kirilim|kirilma|kirilm|kirlim|breakout|structure break)\b/,'Kırılım','Önceki anlamlı seviyenin aşılması. Fitil teması, kapanış teyidiyle aynı değildir.','A move through a prior meaningful level. A wick touch is not the same as a confirming close.'],
];
export function adamTermExplanations(input){
 const text=normalized(input);
 if(/^(?:neden atr degerleri farkli|atr degerleri neden farkli|why are (?:the )?atr values different|why do (?:the )?atr values differ)$/.test(text))
   return [{name:'ATR',
     tr:'Sohbetteki ATR(14), son 14 gerçek aralığın basit ortalaması. ADAM senaryosunda Wilder yumuşatması kullanılır; önceki mumların etkisi kademeli olarak azalır. Önce aynı sembol, veri kaynağı, zaman dilimi, ATR dönemi ve kapanış üzerinden karşılaştır. İki ölçümün verisi ve ayarları görülmeden farkın kesin nedeni bilinmez.',
     en:'Chat ATR(14) is a simple average of 14 true ranges. ADAM scenarios use Wilder smoothing, so the effect of earlier candles fades gradually. Compare the same symbol, data feed, timeframe, ATR period, and candle close. The exact cause depends on the data and settings behind both readings.'}];
 const atrRange=/^atr (yuksekse|dusukse) (?:ne demek|ne anlama gelir)$/.exec(text)
   ??/^what does (?:a )?(high|low) atr mean$/.exec(text);
 if(atrRange){
   const high=['yuksekse','high'].includes(atrRange[1]);
   return [{name:'ATR',
     tr:'ATR, aynı sembol ve zaman diliminde, dönem sayısı aynı tutularak geçmiş değerleriyle karşılaştırılır. '+(high?'Yüksek ATR daha geniş':'Düşük ATR daha dar')+' fiyat hareketi demektir; fiyatın yönünü göstermez. Her grafik için geçerli sabit bir eşik yoktur.',
     en:'Compare ATR for the same symbol and timeframe with its past readings, using the same ATR period. A '+(high?'high ATR means wider':'low ATR means narrower')+' price movements. It does not show price direction. There is no universal cutoff.'}];
 }
 // A definition is not a live indicator lookup or a chart command.
 if(/^(?:(?:bu )?atr(?: ?14)? (?:ne|nedir|ne demek)|bu atr be|what is (?:the )?atr(?: ?14)?|what does atr mean)$/.test(text))
   return [{name:'ATR',
     tr:'Ortalama Gerçek Aralık, fiyat oynaklığını ölçer. ATR(14), fiyat birimiyle ifade edilen 14 mumluk bir ölçümdür. Fiyatın yönünü veya bir sonraki mumun hareketini tahmin etmez.',
     en:'Average True Range measures price volatility. ATR(14) uses 14 candles and is expressed in the chart’s price units. It does not indicate direction and does not predict the next candle’s move.'}];
 if(!definition.test(text))return [];
 return glossary.filter(([term])=>term.test(text)).map(([,name,tr,en])=>({name,tr,en})).slice(0,3);
}
export function readAdamReadOnlyStudy(input){
 const text=normalized(input).replace(/^(?:(?:adam|lutfen|please) )+/,'');
 const constraint='(?:cizmeden|cizme|isaretlemeden|isaretleme|(?:grafige|cizimlere|cizgilere) dokunma(?:dan)?|(?:grafigi|cizimleri|cizgileri) (?:degistirmeden|degistirme|silmeden)|without (?:drawing|changing (?:the )?chart)|do not (?:draw|change (?:the )?chart))';
 const prefix=new RegExp('^'+constraint+'(?: |$)').exec(text);
 const suffix=new RegExp('(?:^| )'+constraint+'(?: soyle)?$').exec(text);
 if(!prefix&&!suffix)return null;
 const question=(prefix?text.slice(prefix[0].length):text.slice(0,suffix.index)).trim();
 const tr=/^(?:sadece |yalnizca )?(?:en )?son (fvg|bos|choch)(?: yi| u)? (?:nerede|nerde|hangi mumda|soyle|goster)$/.exec(question);
 const en=/^where is (?:the )?(?:last|latest) (fvg|bos|choch)$/.exec(question);
 const kind=(tr??en)?.[1];
 return kind?{study:kind==='fvg'?'fvg':'breaks',breakFilter:kind==='bos'?'BOS':kind==='choch'?'CHoCH':null}:{study:null};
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
