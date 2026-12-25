// Reversible workspace controls only. Analysis, alert and plan requests use the original form.
import {readAdamChartObject} from './chart-object-catalog.js?v=99657';
export const tools=Object.freeze({
  candles:['Candlesticks','Mum grafiği'],hollow:['Hollow candles','Boş mumlar'],line:['Line chart','Çizgi grafik'],
  heikin:['Heikin Ashi','Heikin Ashi'],area:['Area chart','Alan grafiği'],ohlc:['OHLC bars','OHLC çubukları'],
  markers:['Line with markers','İşaretli çizgi'],stepped:['Step line','Basamaklı çizgi'],
  baseline:['Baseline','Taban çizgisi'],columns:['Price columns','Fiyat sütunları'],
  calendar:['Economic calendar opened.','Ekonomik takvimi açtım.'],
  'data-window':['Data window opened.','Veri penceresini açtım.'],
  objects:['Object tree opened.','Nesne ağacını açtım.'],
  tables:['Tables opened.','Tabloları açtım.'],
  'chart-settings':['Chart settings opened.','Grafik ayarlarını açtım.'],
  'indicator-catalog':['Indicator list opened.','İndikatör listesini açtım.'],
  tracked:['Tracked scenarios opened.','Takipteki senaryoları açtım.'],
  closer:['Zoom in','Yakınlaştır'],wider:['Zoom out','Uzaklaştır'],latest:['Latest candles','Son mumlara dön'],
  reset:['Reset chart view','Grafik görünümünü sıfırla'],history:['Archive','Arşiv'],journal:['Journal','Günlük'],
  validation:['Workshop','Atölye'],compare:['Compare symbols','Sembol karşılaştırma'],alerts:['Alerts panel','Alarm paneli'],
  watch:['Watchlist','İzleme listesi'],reports:['Reports','Raporlar'],symbol:['Find symbol','Sembol ara'],
  indicators:['Indicator favorites','İndikatör favorileri'],analysis:['Chart analysis panel','Grafik analizi paneli'],
  study:['ICT and SMC structure','ICT ve SMC çiz'],trend:['Trend analysis','Yönü incele'],
  pressure:['Buyers vs sellers','Alıcı ve satıcı baskısı'],higher:['Higher timeframe analysis','Üst zaman dilimi'],
  levels:['Entry, target and stop analysis','Giriş, TP / SL'],gap:['Locate fair value gap','FVG göster'],
  breaks:['Locate structure break','Kırılımı göster'],rsi:['RSI reading','RSI kaç'],sma:['Moving averages','SMA 20 kaç'],
  stats:['Chart data','Grafik verisi'],help:['Show capabilities','Yardım']
});
export const queries=new Set(['study','trend','pressure','higher','levels','gap','breaks','sma','rsi','stats','help']);
const normalize=t=>String(t).toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'')
  .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const types={heikin:'heikin (?:ashi|asi)',hollow:'bos mum(?:lar)?',candles:'mum(?:lar)?|candlestick(?:s)?',line:'cizgi|line',area:'alan|area',ohlc:'ohlc(?: cubuk)?|cubuk(?:lara|lar)?',markers:'isaretli cizgi|line with markers',
  stepped:'basamakli cizgi|step line',baseline:'(?:baz|taban) cizgisi|baseline',columns:'(?:fiyat )?sutun(?:lara|larina|lari|lar)?|price columns'};
const panels={journal:'gunluk|gunlug|islem gunlugu|journal',history:'arsiv|gecmis|archive',validation:'atolye|gecmis test ayarlari|workshop',
  compare:'(?:sembol|parite) karsilastirma|karsilastir|compare',analysis:'(?:grafik )?analiz',reports:'raporlar|rapor|reports',
  watch:'(?:izleme|takip) listesi|watchlist',alerts:'alarm(?:lar)?|uyari(?:lar)?|alerts',symbol:'sembol arama|sembol secimi|symbol search',
  calendar:'(?:ekonomik )?takvim(?:i)?|economic calendar','data-window':'veri penceresi(?:ni)?|data window',
  objects:'nesne agaci(?:ni)?|object tree',tables:'tablolar(?:i)?|tables','chart-settings':'grafik ayarlari(?:ni)?|chart settings',
  'indicator-catalog':'indikatorler(?:i)?|indikator listesi(?:ni)?|gosterge listesi(?:ni)?|indicator catalog',
  tracked:'takiptekiler(?:i)?|takipteki senaryolar(?:i)?|tracked scenarios',
  indicators:'indikator favorileri|favori indikatorler|indicator favorites'};
const appearanceControls=[
  ['horizontalGrid','yatay (?:izgara(?:yi| cizgileri(?:ni)?)|grid)|horizontal grid'],
  ['verticalGrid','dikey (?:izgara(?:yi| cizgileri(?:ni)?)|grid)|vertical grid'],
  ['watermark','(?:grafik )?filigran(?:i)?|watermark'],
  ['ohlc','ohlc(?: degerleri(?:ni)?)?|ohlc values'],
  ['candleChange','mum degisim(?:i|ini| degerleri(?:ni)?)|candle change'],
  ['smaLegend','sma (?:etiketi(?:ni)?|durum satiri(?:ni)?)|sma legend'],
  ['priceLine','(?:son )?fiyat cizgisi(?:ni)?|price line'],
  ['priceLabel','(?:son )?fiyat etiketi(?:ni)?|price label']
];
const zones={utc:'UTC',istanbul:'Europe/Istanbul',londra:'Europe/London',london:'Europe/London','new york':'America/New_York'};
function explicitTool(text){
  if(/^(?:yan yana grafikler (?:birlikte mi kayiyor|zaman olarak hizali mi|ayni anda mi yakinlasiyor)|es grafikler (?:birlikte mi kayiyor|zaman olarak hizali mi)|do the side by side charts (?:pan together|share the same candle times))$/.test(text))
    return {id:'paired-chart-alignment'};
  if(/^(?:es grafigin? (?:veri )?kaynagi (?:ne|nedir|hangisi)|(?:es grafikte|yan yana grafiklerde) (?:iki fiyat|iki grafik|mumlar) ayni kaynaktan mi|yan yana grafiklerin veri kaynaklari (?:ne|neler)|what (?:are the paired chart data sources|is the paired chart data source)|do both paired charts use the same source)$/.test(text))
    return {id:'paired-chart-sources'};
  if(/^(?:(?:(?:yan yana )?es grafigi|yan yana grafigi) kapat|close (?:the )?paired chart)$/.test(text))
    return {id:'paired-chart-close'};
  if(/^(?:(?:es grafikte|yan yana grafiklerde|karsilastirmada) (?:kac mum eslesti|kac eslesen mum var)|how many candles matched in (?:the )?(?:pair|paired chart|comparison))$/.test(text))
    return {id:'paired-chart-count'};
  if(/^(?:(?:es grafik|yan yana grafik|karsilastirma grafigi) (?:neden|niye) (?:bos|acilmadi|yuklenmedi|yuklenmiyor)|why (?:is the paired chart blank|did the paired chart not load))$/.test(text))
    return {id:'paired-chart-diagnosis'};
  if(/^(?:yan yana hangi grafikler (?:acik|var)|karsilastirmada hangi grafikler (?:acik|var)|hangi grafikler yan yana acik|which charts are open side by side)$/.test(text))
    return {id:'paired-chart-status'};
  if(/^(?:(?:grafik )?gorunum (?:ayarlarini|tercihlerini) sifirlarsam ne (?:degisir|olur)|(?:grafik )?gorunum (?:ayarlari|tercihleri) sifirlanirsa ne (?:degisir|olur)|what (?:changes|happens) if i reset (?:the )?(?:chart )?appearance (?:settings|preferences))$/.test(text))
    return {id:'appearance-reset-explain'};
  if(/^(?:grafik gorunumu sifirlanirsa|grafigi sifirlarsam|grafik gorunumunu sifirlarsam) ne (?:degisir|olur)$/.test(text))
    return {id:'chart-reset-explain'};
  if(/^(?:hangi (?:grafik |gorunum |grafik gorunum )?ayarlari varsayilandan farkli|varsayilandan farkli (?:grafik |gorunum )?ayarlari (?:neler|hangileri)|which chart appearance settings differ from (?:the )?defaults)$/.test(text))
    return {id:'appearance-differences'};
  if(/^(?:cizim (?:araclariyla|araclari ile) ne yapabilirsin|cizim komutlarina ornek ver|cizim komutlari neler|what can you do with drawing tools|show drawing command examples)$/.test(text))
    return {id:'drawing-tool-help'};
  if(/^(?:(?:elle )?cizim araci (?:neden|niye) (?:calismiyor|cizmiyor)|cizgi (?:neden|niye) (?:olusmuyor|cizilmiyor)|why (?:is the drawing tool not working|isn t the line drawing))$/.test(text))
    return {id:'drawing-tool-diagnosis'};
  if(/^(?:(?:bu )?grafikte )?hangi cizim araci (?:secili|acik|etkin)$|^which drawing tool is selected$/.test(text))
    return {id:'drawing-tool-status'};
  if(/^(?:(?:secili|aktif|etkin) cizim (?:aracini nasil kullanirim|araci kac nokta (?:istiyor|gerektiriyor)|araci icin kac nokta kaldi)|how do i use (?:the )?selected drawing tool|how many points (?:does (?:the )?selected drawing tool need|are left for (?:the )?selected drawing tool))$/.test(text))
    return {id:'drawing-tool-selected-help'};
  if(/^(?:(?:secili |aktif |etkin )?cizim aracini iptal et|cancel (?:the )?selected drawing tool)$/.test(text))
    return {id:'drawing-tool-cancel'};
  if(/^(?:(?:bu |aktif |mevcut )?grafik turu (?:ne|nedir|hangisi)|hangi grafik turundeyiz|hangi grafik turu (?:acik|etkin)|what (?:chart type is this|is the current chart type))$/.test(text))
    return {id:'chart-type-status'};
  if(/^(?:(?:fiyat )?eksen(?:in(?:in)?)? (?:yazi|metin) boyutu (?:kac(?: piksel)?|ne kadar)|(?:what is )?(?:the )?axis text size)$/.test(text))
    return {id:'appearance-status',key:'axisLabelSize'};
  if(/^(?:(?:fiyat )?eksen(?:in)? (?:yazi|metin) boyutu (?:sinirlari (?:ne|neler|nedir)|kac ile kac arasinda)|eksen yazisi ne kadar (?:buyutulebilir|kucultulebilir)|what are (?:the )?axis (?:text|label) size limits)$/.test(text))
    return {id:'axis-label-size-limits'};
  if(/^(?:(?:grafigin? |grafik |zaman ekseninin )saat dilimi (?:ne|nedir|hangisi)|what is the chart time zone)$/.test(text))
    return {id:'appearance-status',key:'zone'};
  if(/^(?:(?:grafikte )?hangi saat dilimlerini kullanabilirim|(?:grafik )?saat dilimi secenekleri (?:ne|neler|nedir)|grafik saat dilimlerini listele|what time zones can this chart use|list (?:the )?chart time zones)$/.test(text))
    return {id:'appearance-zone-options',zones:[...new Set(Object.values(zones))]};
  if(/^(?:(?:grafikte )?izgara (?:acik mi|kapali mi|gorunuyor mu)|is the grid (?:on|off))$/.test(text))
    return {id:'appearance-status',key:'grid'};
  const gridAxis=/^(?:grafikte )?(yatay|dikey) izgara (?:acik mi|kapali mi|gorunuyor mu)$/.exec(text);
  if(gridAxis)return {id:'appearance-status',key:gridAxis[1]==='yatay'?'horizontalGrid':'verticalGrid'};
  for(const [key,pattern] of appearanceControls){
    const match=new RegExp('^(?:grafikte )?(?:'+pattern+') (?:acik mi|kapali mi|gorunuyor mu)$').exec(text);
    if(match)return {id:'appearance-status',key};
  }
  const size=/^(?:(?:fiyat )?eksen(?:in(?:in)?)? (?:yazi|metin) boyutu(?:nu)? (\d{1,2})(?: (?:px|piksel))? (?:yap|ayarla|olsun)|(?:set )?axis text size (?:to )?(\d{1,2})(?: px)?)$/.exec(text);
  if(size){
    const value=Number(size[1]??size[2]);
    return value>=9&&value<=15?{id:'appearance',key:'axisLabelSize',value}:null;
  }
  if(/^(?:grafik )?gorunum tercihlerini sifirla$|^reset visual preferences$/.test(text))return {id:'appearance-reset-preview'};
  if(/^(?:grafik )?gorunum tercihlerini sifirlamayi onayla$|^confirm visual preferences reset$/.test(text))return {id:'appearance-reset-confirm'};
  for(const [key,pattern] of appearanceControls){
    const match=new RegExp('^(?:grafigin |grafikte )?(?:'+pattern+') (ac|goster|kapat|gizle)$').exec(text);
    if(match)return {id:'appearance',key,value:['ac','goster'].includes(match[1])};
  }
  const both=/^(?:grafikte )?izgarayi? (ac|goster|kapat|gizle)$/.exec(text);
  if(both)return {id:'appearance-grid',value:['ac','goster'].includes(both[1])};
  if(/^(?:(?:bu )?grafik (?:neden|niye) (?:yuklenmedi|yuklenmiyor|acilmadi|acilmiyor)|mumlar (?:neden|niye) (?:gelmedi|gelmiyor|yuklenmedi|yuklenmiyor|guncellenmiyor)|why (?:is the chart not loading|did(?: not|n t) the chart load|are candles not updating))$/.test(text))
    return {id:'chart-load-status'};
  if(/^(?:(?:sectigim|secilen|secili) zaman dilimi (?:yuklendi mi|hazir mi)|secilen zaman diliminin yukleme durumu (?:ne|nedir)|(?:has|did) the selected (?:timeframe|interval) load(?:ed)?|is the selected (?:timeframe|interval) loaded)$/.test(text))
    return {id:'selected-interval-status'};
  if(/^(?:(?:sectigim|secilen|secili) zaman diliminin (?:mumlari nereden geliyor|mum kaynagi (?:ne|nedir)|veri kaynagi (?:ne|nedir))|where do the candles for the selected (?:timeframe|interval) come from|what is the data source for the selected (?:timeframe|interval))$/.test(text))
    return {id:'selected-interval-source'};
  if(/^(?:(?:(?:acik|aktif|bu) )?grafik hakkinda (?:neler|ne) okuyabilirsin|(?:bu )?grafikte hangi (?:okuma |bilgi )?komutlari (?:var|kullanabilirim)|what can you read (?:from|on) (?:the active|this) chart)$/.test(text))
    return {id:'chart-reading-help'};

  if(/^(?:hangi zaman dilimleri (?:yerel )?csv gerektiriyor|csv gerektiren zaman dilimleri (?:neler|hangileri)|which timeframes require (?:a )?(?:local )?csv)$/.test(text))
    return {id:'interval-route-inventory',route:'archive'};
  if(/^(?:hangi zaman dilimlerinde piyasa verisi yolu var|hangi zaman dilimleri piyasa verisi icin ayarli|which timeframes have a market data route)$/.test(text))
    return {id:'interval-route-inventory',route:'market'};


  if(/^(?:(?:bu grafikte )?son (?:grafik )?(?:yukleme|yeniden deneme) (?:sonucu ne|ne oldu|basarili mi)|(?:ayni )?grafigi yeniden denediginde ne oldu|what happened (?:during|on) the (?:last|previous) chart retry|did the last chart retry work)$/.test(text))
    return {id:'chart-retry-status'};
  if(/^(?:(?:(?:su )?an(?:da)? )?(?:(?:bu )?grafik (?:tam ekranda mi|tam ekran modunda mi)|grafigin tam ekran durumu (?:ne|nedir))|is (?:the |this )?chart (?:in )?full ?screen|chart full ?screen status)$/.test(text))
    return {id:'chart-fullscreen-status'};
  if(/^(?:(?:(?:su )?an(?:da)? )?(?:(?:bu )?grafik genis gorunumde mi|(?:grafik )?genis gorunum(?: ayari)? (?:acik|kapali|etkin) mi)|is (?:the )?wide chart (?:view|layout) (?:on|off|active)|is (?:the )?chart in wide view)$/.test(text))
    return {id:'chart-wide-status'};
  if(/^(?:(?:(?:bu )?grafigin? (?:gorunen )?yuksekligi|grafik yuksekligi|grafik alani yuksekligi) (?:kac(?: (?:piksel|px))?|ne kadar|nedir)|(?:how tall is (?:the )?chart|what is (?:the )?chart height(?: in pixels)?|chart height in pixels))$/.test(text))
    return {id:'chart-height-status'};
  const heightEdit=/^(?:(?:grafigin |grafik )?yuksekligini (\d{1,4}) (?:piksel|px) (?:yap|ayarla)|set (?:the )?chart height to (\d{1,4}) (?:px|pixels))$/.exec(text);
  if(heightEdit)return {id:'chart-height-set',value:Number(heightEdit[1]??heightEdit[2])};
  if(/^(?:(?:grafigin |grafik )?yuksekligini (?:otomati(?:ge|k moda) (?:al|dondur)|sifirla)|(?:reset (?:the )?chart height(?: to auto)?|set (?:the )?chart height to auto(?:matic)?))$/.test(text))
    return {id:'chart-height-set',value:null};



  const wideEdit=/^(?:grafigin )?genis (?:grafik )?gorunum(?:u|unu| ayarini)? (ac|kapat)$/.exec(text)||
    /^(enable|disable) (?:the )?wide chart (?:view|layout)$/.exec(text);
  if(wideEdit)return {id:'chart-wide-set',value:['ac','enable'].includes(wideEdit[1])};

  if(/^(?:grafigi tam ekrandan cikar(?:ir)?|grafikte tam ekrandan cik|grafigin tam ekran modunu kapat|grafik odak gorunumunu kapat|exit (?:the )?chart(?: s)? full ?screen|leave full ?screen (?:on|for) (?:the )?chart)$/.test(text))
    return {id:'chart-fullscreen-exit'};
  if(/^(?:(?:(?:su )?an(?:da)? )?hangi (?:yan|grafik) panel(?:i)? (?:acik|gorunuyor)|which (?:side|chart) panel is open)$/.test(text))
    return {id:'side-panel-status'};
  const panelCheck=/^(veri penceresi|nesne agaci|izleme listesi|alarm paneli|uyari paneli|ekonomik takvim|grafik ayarlari|tablolar|grafik ayrintilari) (?:acik mi|kapali mi|gorunuyor mu)$/.exec(text)||
    /^is (?:the )?(data window|object tree|watchlist|alerts panel|economic calendar|chart settings|tables|chart details) (?:open|closed)$/.exec(text);
  if(panelCheck){
    const names={
      'veri penceresi':'data-window','data window':'data-window','nesne agaci':'objects','object tree':'objects',
      'izleme listesi':'watchlist',watchlist:'watchlist','alarm paneli':'alerts','uyari paneli':'alerts','alerts panel':'alerts',
      'ekonomik takvim':'calendar','economic calendar':'calendar','grafik ayarlari':'chart-settings','chart settings':'chart-settings',
      tablolar:'tables',tables:'tables','grafik ayrintilari':'details','chart details':'details'
    };
    return {id:'side-panel-status',panel:names[panelCheck[1]]};
  }
  const panelClose=/^(veri penceresini|nesne agacini|izleme listesini|alarm panelini|uyari panelini|ekonomik takvimi|grafik ayarlarini|tablolari|grafik ayrintilarini) kapat(.*)$/.exec(text)||
    /^close (?:the )?(data window|object tree|watchlist|alerts panel|economic calendar|chart settings|tables|chart details)(.*)$/.exec(text);
  if(panelClose){
    const names={
      'veri penceresini':'data-window','data window':'data-window','nesne agacini':'objects','object tree':'objects',
      'izleme listesini':'watchlist',watchlist:'watchlist','alarm panelini':'alerts','uyari panelini':'alerts','alerts panel':'alerts',
      'ekonomik takvimi':'calendar','economic calendar':'calendar','grafik ayarlarini':'chart-settings','chart settings':'chart-settings',
      tablolari:'tables',tables:'tables','grafik ayrintilarini':'details','chart details':'details'
    };
    return panelClose[2]?{id:'side-panel-close-denied'}:{id:'side-panel-close',panel:names[panelClose[1]]};
  }
  if(/^(?:(?:mumlarin |grafigin )?otomatik yenileme(?:si)? (?:acik mi|kapali mi|calisiyor mu|ne durumda)|(?:grafik |grafigin? )?mumlar(?:i)? otomatik yenileniyor mu|is (?:automatic refresh|auto refresh) (?:on|off|running))$/.test(text))
    return {id:'auto-refresh-status'};
  const autoRefresh=/^(?:(?:mumlarin |grafigin? )?otomatik yenilemeyi (ac|kapat)|(enable|disable) (?:automatic refresh|auto refresh)|turn (?:automatic refresh|auto refresh) (on|off))(.*)$/.exec(text);
  if(autoRefresh)return autoRefresh[4]?{id:'auto-refresh-denied'}:
    {id:'auto-refresh-set',value:['ac','enable','on'].includes(autoRefresh[1]??autoRefresh[2]??autoRefresh[3])};
  if(/^(?:dont|do not) (?:enable|disable) (?:automatic refresh|auto refresh)$/.test(text))
    return {id:'auto-refresh-denied'};
  const retryRequest=/^(?:(?:grafik yuklenemedi )?(?:ayni |bu )?grafigi (?:tekrar dene|yeniden yuklemeyi dene|yeniden yukle)|retry (?:loading )?(?:this|the same|the current) chart)(.*)$/.exec(text);
  if(retryRequest&&!retryRequest[1])return {id:'chart-retry'};
  if(retryRequest&&/^(?:me|ma|meyin|mayin| (?:ve|sonra|ardindan|degil|nasil|neden|istemiyorum)\b)/.test(retryRequest[1])||
     /^(?:dont|do not) retry (?:loading )?(?:this|the same|the current) chart$/.test(text))
    return {id:'chart-retry-denied'};
  if(/^(?:(?:bu )?(?:grafige|grafikte) (?:toplam )?kac mum yuklu|yuklu (?:toplam )?mum sayisi (?:kac|nedir)|how many candles are loaded (?:in|on) (?:the |this )?chart|total loaded candle count)$/.test(text))
    return {id:'loaded-candle-count'};
  if(/^(?:(?:grafige )?yuklu mumlar hangi (?:tarih|zaman) araliginda|yuklu mumlarin (?:tarih|zaman) araligi (?:ne|nedir)|what (?:date|time) range (?:do the loaded candles cover|are the loaded candles in)|loaded candle date range)$/.test(text))
    return {id:'loaded-candle-range'};
  if(/^(?:(?:bu )?grafikte en eski yuklu mumu (?:goster|bul)|(?:grafikte )?en eski yuklu muma (?:git|don)|(?:show the oldest loaded candle|go to the oldest loaded candle))$/.test(text))
    return {id:'chart-oldest-loaded'};
  if(/^(?:(?:bu )?grafikte en son yuklu mumu (?:goster|bul)|(?:grafikte )?en son yuklu muma (?:git|don)(?: ve dogrula)?|(?:show|go to|return to) the (?:latest|newest) loaded candle)$/.test(text))
    return {id:'chart-newest-loaded'};
  if(/^(?:(?:grafikte )?kac mum (?:geriye kaydirilmisim|geriye kaydim|gerideyim)|grafik kac mum geride|how many candles (?:back is the chart|behind is the chart window|have i panned back))$/.test(text))
    return {id:'chart-window-offset'};
  if(/^(?:kac mumluk pencere (?:secili|acik)|yatay yakinlastirma kac mum|(?:grafigin )?yatay pencere kapasitesi (?:ne|nedir|kac mum)|how many candles is the (?:horizontal |chart )?window set to|what is the chart window capacity)$/.test(text))
    return {id:'chart-window-capacity'};
  if(/^(?:(?:sadece |yalnizca )?yatay yakinlastirmayi sifirla|yatay yakinlastirmayi secili ayara dondur|reset (?:only )?(?:the )?horizontal zoom)$/.test(text))
    return {id:'chart-horizontal-reset'};
  if(/^(?:(?:grafigin )?konumunu bozmadan en fazla kac mum gosterebilirim|yatay yakinlastirmanin sinirlari (?:ne|nedir)|what are the horizontal zoom limits|how many candles can i show without moving the chart)$/.test(text))
    return {id:'chart-horizontal-limits'};

  if(/^(?:(?:grafige )?yuklu mumlarda (?:zaman boslugu var mi|kac zaman boslugu var)|yuklu mumlar arasinda zaman boslugu var mi|(?:are there (?:any )?time gaps|how many time gaps are there) in (?:the )?loaded candles)$/.test(text))
    return {id:'loaded-candle-time-gaps'};
  if(/^(?:(?:grafik penceresinde|(?:grafik penceresindeki|penceredeki) kapanmis mumlarda) (?:zaman boslugu var mi|kac zaman boslugu var)|(?:are there (?:any )?time gaps|how many time gaps are there) (?:between closed candles )?in (?:the )?chart window)$/.test(text))
    return {id:'chart-window-time-gaps'};


  if(/^(?:(?:bu )?(?:grafikte|ekranda) gorunen mumlar hangi (?:zaman|tarih) araliginda|gorunen mumlarin (?:zaman|tarih) araligi (?:ne|nedir)|what (?:time|date) range (?:do the visible candles cover|are the visible candles in))$/.test(text))
    return {id:'visible-candle-range'};
  if(/^(?:(?:bu )?grafik penceresindeki kapanmis mumlarin (?:en yuksek ve en dusuk|en dusuk ve en yuksek) fiyati (?:ne|nedir)|grafik penceresindeki kapanmis mumlarin (?:dip ve tepe|tepe ve dip) fiyatlari (?:ne|nedir)|what (?:are|were) the (?:high and low|low and high) of (?:the )?closed candles in the chart window)$/.test(text))
    return {id:'window-candle-extrema'};
  if(/^(?:(?:grafik penceresindeki|penceredeki) kapanmis (?:mumlari ozetle|mumlarin fiyat ozeti (?:ne|nedir))|summarize (?:the )?closed candles in (?:the )?chart window)$/.test(text))
    return {id:'window-candle-extrema',summary:true};
  const candleCount=/^(?:bu )?(?:grafikte|ekranda|gorunumde) kac (kapanmis |kapali )?mum (?:var|gorunuyor)$/.exec(text);
  if(candleCount)return {id:'visible-candle-count',closedOnly:Boolean(candleCount[1])};
  const candleCountEn=/^how many (closed )?candles (?:are visible|are on screen|do i see)$/.exec(text);
  if(candleCountEn)return {id:'visible-candle-count',closedOnly:Boolean(candleCountEn[1])};
  if(/^(?:(?:grafigin )?fiyat (?:olcegi|ekseni) (?:otomatik mi|elle mi ayarli|manuel mi|hangi modda)|is (?:the )?price scale (?:automatic|manual))$/.test(text))
    return {id:'price-scale-status'};
  if(/^(?:(?:bu )?(?:grafikte|ekranda) gorunen fiyat araligi (?:ne|nedir)|(?:grafigin )?fiyat ekseni (?:hangi fiyat araliginda|hangi aralikta)|fiyat ekseninin (?:alt ve ust siniri|gorunen araligi) (?:ne|nedir)|what is the (?:visible price range|price axis range)|what are the (?:lower and upper limits|bounds) of the price axis)$/.test(text))
    return {id:'price-axis-range'};
  if(/^(?:fiyat olcegini|fiyat eksenini) sifirla$/.test(text))return {id:'scale-reset'};
  if(/^(?:(?:bu |acik |aktif |mevcut )?(?:sembol|parite|grafik) (?:izleme|takip) liste(?:mde|sinde) mi|is (?:this|the current) symbol on (?:my|the) watchlist)$/.test(text))
    return {id:'pin-current-status'};
  if(/^(?:(?:bu|acik|aktif|mevcut) )?(?:sembolu|pariteyi|grafigi) izleme listesine ekle$/.test(text))return {id:'pin-current',value:true};
  if(/^(?:(?:bu|acik|aktif|mevcut) )?(?:sembolu|pariteyi|grafigi) izleme listesinden (?:cikar|kaldir)$/.test(text))return {id:'pin-current',value:false};
  if(/^(?:(?:mum )?tekrari hizi (?:ne|nedir|kac)|(?:mum tekrarinda|tekrarda) bir mum kac saniye suruyor|what is the (?:candle )?replay speed|how many seconds per candle in replay)$/.test(text))
    return {id:'replay-speed-status'};
  if(/^(?:(?:(?:mum )?tekrarinda|tekrarda) hangi hizlar (?:var|kullanilabilir)|(?:mum )?tekrari hiz secenekleri(?: neler)?|(?:mum )?tekrari hizlarini listele|what replay speeds are available|list (?:candle )?replay speeds)$/.test(text))
    return {id:'replay-speed-options'};
  if(/^(?:(?:mum )?tekrarinda (?:neler|ne) yapabilirsin|(?:mum )?tekrari komutlari(?: neler)?|(?:mum )?tekrari yardimi|what can you do in (?:candle )?replay|(?:candle )?replay command help)$/.test(text))
    return {id:'replay-help'};
  if(/^(?:(?:mum )?tekrar(?:i)? (?:neden|niye) (?:baslamadi|baslamiyor|acilmadi|acilmiyor|oynamiyor)|why (?:is (?:candle )?replay not (?:starting|playing)|did (?:candle )?replay not start))$/.test(text))
    return {id:'replay-start-diagnosis'};



  if(/^(?:(?:(?:mum )?tekrarinda|tekrarda) (?:kac mum kaldi|hangi mumdayim|son gorunen mumun saati ne)|how many candles are left in (?:candle )?replay|which candle am i on in replay)$/.test(text))
    return {id:'replay-cursor-status'};
  if(/^(?:(?:(?:mum )?tekrarinda|tekrarda) (?:kac mum (?:geri|geriye) gidebilirim|en erken hangi muma donebilirim|geri gidilebilecek ilk mum hangisi)|how many candles can i go back in (?:candle )?replay|what is the earliest seekable candle in replay)$/.test(text))
    return {id:'replay-back-limit'};

  if(/^(?:(?:mum )?tekrar(?:i)? (?:acik mi|aktif mi|oynuyor mu|duraklatildi mi|bitti mi|modunda miyim)|is (?:candle )?replay (?:active|playing|paused|finished))$/.test(text))
    return {id:'replay-status',kind:'replay'};
  if(/^(?:(?:su an )?(?:guncel|son) mumlari mi goruyorum|son mumda miyim|are these the latest (?:loaded )?candles)$/.test(text))
    return {id:'replay-status',kind:'position'};
  if(/^(?:mum tekrari(?:ni)?|replay) (?:ac|goster)$/.test(text))return {id:'replay',op:'open'};
  if(/^(?:mum tekrarini|replay) (?:baslat|oynat|devam ettir)$/.test(text))return {id:'replay',op:'play'};
  if(/^(?:mum tekrarini|replay) (?:duraklat|durdur)$/.test(text))return {id:'replay',op:'pause'};
  if(/^(?:mum tekrarinda|tekrarda) (?:bir )?mum (ileri|geri)(?: git| al)?$/.test(text))return {id:'replay',op:text.endsWith('ileri')||/ ileri /.test(text)?'forward':'back'};
  if(/^(?:mum tekrarini (?:kapat|bitir)|(?:canli grafige|canliya) don)$/.test(text))return {id:'replay',op:'live'};
  return null;
}
const appearanceColors=[
  ['gridColor',/(?:izgara (?:rengi|rengini)|grid colou?r)/],
  ['axisText',/(?:(?:fiyat )?eksen(?:in)? (?:yazi|metin) (?:rengi|rengini)|axis text colou?r)/],
  ['axisBackground',/(?:(?:fiyat )?eksen(?:in)? arka plan(?:i|ini)?(?: (?:rengi|rengini))?|axis background colou?r)/]
];
const appearancePalette=[
  ['beyaz',['white'],'#ffffff'],['siyah',['black'],'#000000'],['gri',['gray','grey'],'#808080'],
  ['kırmızı',['red'],'#ff0000'],['yeşil',['green'],'#008000'],['mavi',['blue'],'#0000ff'],
  ['sarı',['yellow'],'#ffff00'],['turuncu',['orange'],'#ffa500'],
  ['mor',['purple'],'#800080'],['turkuaz',['turquoise'],'#40e0d0']
];
const appearanceColorNames=Object.fromEntries(appearancePalette.flatMap(([tr,en,hex])=>
  [normalize(tr),...en].map(name=>[name,hex])));
const appearanceColorHelp=key=>({id:'appearance-color-help',key,
  palette:appearancePalette.map(([tr,en,hex])=>[tr,[...en],hex])});
function readWorkspaceColor(input){
  // Keep the explicit hex prefix; ordinary command normalization drops it.
  const text=String(input).toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'')
    .trim().replace(/[?.!]+$/,'').replace(/\s+/g,' ')
    .replace(/^(?:(?:adam|lutfen|please|grafikte|grafigin) )+/,'');
  if(/^(?:(?:grafik icin )?hangi renk adlarini kullanabilirim|(?:desteklenen )?renk adlari neler|(?:which|what) colou?r names can i use)$/.test(text))
    return appearanceColorHelp(null);
  const resetToDefault=pattern=>new RegExp('^(?:'+pattern.source+
    ' varsayilana (?:dondur|al)|(?:reset|restore) (?:the )?'+pattern.source+' to (?:its )?default)$').test(text);
  const defaultQuestion=pattern=>new RegExp('^(?:'+pattern.source+
    '(?:nin|nun)? varsayilani (?:ne|nedir|kac)|'+pattern.source+' varsayilan mi|what is (?:the )?default '+
    pattern.source+'|is (?:the )?'+pattern.source+' (?:at )?(?:its |the )?default)$').test(text);
  if(resetToDefault(/(?:(?:fiyat )?eksen(?:in)? (?:yazi|metin) boyutunu|axis (?:text|label) size)/))
    return {id:'appearance-default-one',key:'axisLabelSize'};
  if(defaultQuestion(/(?:(?:fiyat )?eksen(?:in)? (?:yazi|metin) boyutu|axis (?:text|label) size)/))
    return {id:'appearance-default-status',key:'axisLabelSize'};
  for(const [key,pattern] of appearanceColors){
    if(new RegExp('^(?:'+pattern.source+' hangi renk adlariyla ayarlayabilirim|(?:which|what) colou?r names can i use for (?:the )?'+pattern.source+')$').test(text))
      return appearanceColorHelp(key);
    if(resetToDefault(pattern))return {id:'appearance-default-one',key};
    if(defaultQuestion(pattern))return {id:'appearance-default-status',key};
    if(new RegExp('^(?:what is (?:the )?'+pattern.source+'|'+pattern.source+' (?:ne|nedir|hangisi))$').test(text))
      return {id:'appearance-color-status',key};
    const match=new RegExp('^(?:set (?:the )?)?'+pattern.source+' (?:to )?(#[0-9a-f]{6}|[a-z]+)(?: (?:yap|ayarla|olsun))?$').exec(text);
    if(match&&(/^set /.test(text)||/ (?:yap|ayarla|olsun)$/.test(text))){
      const color=match[1];
      if(color.startsWith('#')||Object.hasOwn(appearanceColorNames,color))
        return {id:'appearance',key,value:color.startsWith('#')?color:appearanceColorNames[color]};
    }
  }
  return null;
}
function readWorkspaceChartType(text){
  for(const [id,type] of Object.entries(types)){
    if(new RegExp('^(?:grafigi |grafik turunu |switch to |show )?(?:'+type+')(?:(?:ya|ye|na|ne))?(?: grafik| grafige| grafigi| grafigine| grafigini| chart| gorunumu| gorunumune| ye| e)?(?: ac| yap| goster| gec| degistir| cevir| al| kullan| acar| yapar| gosterir)?$').test(text)&&
      /grafik|grafig|chart| ac| kullan| yap| gec| cevir| al$|show |switch |goster|heikin|ohlc/.test(text))return {id};
  }
  return null;
}
function readAdamReplaySpeedEdit(input){
  const text=String(input).toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/\p{M}/gu,'')
    .trim().replace(/[.!?]+$/,'').replace(/\s+/g,' ')
    .replace(/^(?:(?:adam|lutfen|please) )+/,'');
  const tr=/^(?:mum )?tekrari hizini (\d{1,6}(?:[.,]\d{1,3})?) (?:saniye|sn)(?:\/mum)? (?:yap|ayarla)$/.exec(text);
  const amount=tr?.[1]??/^set (?:the )?(?:candle )?replay speed to (\d{1,6}(?:[.,]\d{1,3})?) seconds?(?: per candle)?$/.exec(text)?.[1];
  if(!amount)return null;
  const [seconds,fraction='']=amount.split(/[.,]/);
  const ms=Number(seconds)*1000+Number(fraction.padEnd(3,'0'));
  return ms>0?{id:'replay-speed-set',ms}:null;
}
const chartReadingWords=['grafik','grafikte','gorunen','gorunuyor','araligi','araliginda','okuyabilirsin'];
const chartReadingIds=new Set(['visible-candle-count','visible-candle-range','price-axis-range','chart-reading-help']);
function isOneReadingTypo(word,expected){
  if(Math.abs(word.length-expected.length)>1||word===expected)return false;
  const first=[...word].findIndex((char,index)=>char!==expected[index]);
  if(first<0)return word.length+1===expected.length;
  if(word.length===expected.length)return word.slice(first+1)===expected.slice(first+1)||
    (word[first]===expected[first+1]&&word[first+1]===expected[first]&&word.slice(first+2)===expected.slice(first+2));
  return word.length>expected.length?word.slice(first+1)===expected.slice(first):
    word.slice(first)===expected.slice(first+1);
}
function readChartReadingTypo(text,input){
  // Repair one word, then rerun the same anchored grammar. A repair never authorizes an edit.
  if(text.length>110||/["'“”‘’«»`/;\n\r]/u.test(String(input))||!/^[a-z ]+$/.test(text))return null;
  const words=text.split(' ');
  if(words.length>16||words.some(word=>/^(?:gorunm[aeu]|okuyama|okuyabilme|degil|istemiyorum|hayir)/.test(word)))return null;
  let result=null;
  for(const [index,word] of words.entries()){
    if(word.length<5||chartReadingWords.includes(word))continue;
    for(const expected of chartReadingWords){
      if(!isOneReadingTypo(word,expected))continue;
      const corrected=words.slice();
      corrected[index]=expected;
      const action=explicitTool(corrected.join(' '));
      if(!chartReadingIds.has(action?.id))continue;
      if(result)return null;
      result=action;
    }
  }
  return result;
}
function readRelativeChartPan(input){
  if(typeof input!=='string'||input.length>100)return null;
  const text=input.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'')
    .trim().replace(/[.!?]+$/,'').replace(/ +/g,' ');
  const match=/^(?:(?:adam|lutfen|please) )*(?:grafigi ([1-9]\d{0,2}) mum (geri(?:ye)?|ileri(?:ye)?) kaydir|pan (?:the )?chart ([1-9]\d{0,2}) candles? (back|forward))$/.exec(text);
  if(!match)return null;
  const [,trCount,trDirection,enCount,enDirection]=match;
  return {id:'chart-relative-pan',count:Number(trCount??enCount),
    earlier:trDirection?trDirection.startsWith('geri'):enDirection==='back'};
}
function readClosedCandleAtUtc(input){
  if(typeof input!=='string'||input.length>120)return null;
  const text=input.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'')
    .trim().replace(/[.!?]+$/,'').replace(/ +/g,' ');
  const stamp='(\\d{4}-\\d{2}-\\d{2}) (\\d{2}:\\d{2})(?: (utc(?:[+−-]\\d{2}:\\d{2})?))?';
  const range=new RegExp('^'+stamp+' ile '+stamp+' arasinda kac kapanmis mum var$').exec(text)??
    new RegExp('^how many closed candles are there between '+stamp+' and '+stamp+'$').exec(text);
  const summary=new RegExp('^'+stamp+' ile '+stamp+' arasindaki kapanmis mumlari ozetle$').exec(text)??
    new RegExp('^summarize (?:the )?closed candles between '+stamp+' and '+stamp+'$').exec(text);
  const gaps=new RegExp('^'+stamp+' ile '+stamp+' arasinda (?:mumlarda )?zaman boslugu var mi$').exec(text)??
    new RegExp('^are there (?:any )?candle time gaps between '+stamp+' and '+stamp+'$').exec(text);
  if(range||summary||gaps){
    const [,aDate,aTime,aZone,bDate,bTime,bZone]=range??summary??gaps;
    const start=exactUtcOpening(aDate,aTime,aZone),end=exactUtcOpening(bDate,bTime,bZone);
    return start===null||end===null?{id:'closed-candle-range-format'}:
      start>end?{id:'closed-candle-range-order'}:
        {id:gaps?'closed-candle-utc-gaps':summary?'closed-candle-utc-summary':'closed-candle-utc-range',start,end};
  }
  const tr=new RegExp('^'+stamp+' (?:kapanmis )?mumunu (?:oku|goster)$').exec(text);
  const en=new RegExp('^read (?:the )?(?:closed )?candle at '+stamp+'$').exec(text);
  const go=new RegExp('^'+stamp+' (?:kapanmis )?mumuna git$').exec(text)??
    new RegExp('^go to (?:the )?(?:closed )?candle at '+stamp+'$').exec(text);
  const why=new RegExp('^'+stamp+' mumu neden (?:yok|gorunmuyor)$').exec(text)??
    new RegExp('^why is (?:the )?candle at '+stamp+' (?:missing|not visible)$').exec(text);
  const match=tr??en??go??why;
  if(!match)return null;
  const [,date,time,zone]=match;
  const at=exactUtcOpening(date,time,zone);
  return at===null?{id:'closed-candle-utc-format'}:
    {id:go?'closed-candle-utc-pan':why?'closed-candle-utc-diagnosis':'closed-candle-utc',stamp:at};
}
function exactUtcOpening(date,time,zone){
  const iso=date+'T'+time+':00.000Z',wall=Date.parse(iso);
  if(!zone||!Number.isFinite(wall)||new Date(wall).toISOString()!==iso)return null;
  let minutes=0;
  if(zone!=='utc'){
    const hours=Number(zone.slice(4,6)),remainder=Number(zone.slice(7,9)),sign=zone[3]==='+'?1:-1;
    if(hours>14||remainder>59||(hours===14&&remainder!==0)||(sign<0&&hours===0&&remainder===0))return null;
    minutes=sign*(hours*60+remainder);
  }
  const milliseconds=wall-minutes*60000;
  return milliseconds>0&&milliseconds<=8.64e15?milliseconds/1000:null;
}
function readRecentClosedList(input){
  if(typeof input!=='string'||input.length>100)return null;
  const normalized=input.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'')
    .trim().replace(/[.!?]+$/,'').replace(/ +/g,' ');
  // Missing adjective is allowed only for an existing multi-candle read intent.
  const assumed=normalized.replace(
    /^((?:(?:adam|lutfen|please) )*(?:(?:penceredeki|grafik penceresindeki) )?son (?:10|[2-9]|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on) )(?=mum(?:u|un|da|dan)?(?: |$))/,
    '$1kapanmis ');
  if(assumed!==normalized){
    const read=readRecentClosedList(assumed);
    return read?.count>=2?{...read,assumeClosed:true}:null;
  }
  // Normalize only the closed-candle noun phrase at the beginning of read-only queries.
  const candleNouns={mum:'mum',mumu:'mumu',mumun:'mumun',mumda:'mumda',mumdan:'mumdan',
    bar:'mum',bari:'mumu',barin:'mumun',barda:'mumda',bardan:'mumdan'};
  const text=normalized.replace(
    /^((?:(?:adam|lutfen|please) )*(?:(?:penceredeki|grafik penceresindeki) )?son (?:(?:10|[1-9]|bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on) )?)(?:kapanmis|kapanan) (mum(?:un|da[n]?|u)?|bar(?:in|da[n]?|i)?)(?= |$)/,
    (_,prefix,noun)=>prefix+'kapanmis '+candleNouns[noun]);
  if(/^(?:(?:adam|lutfen|please) )*(?:son kapanmis mum (?:kendi araliginin neresinde kapandi|tepesine mi dibine mi yakin kapandi)|where did the last closed candle close within its range)$/.test(text))
    return {id:'recent-closed-candle-list',count:1,closePosition:true};
  if(/^(?:(?:adam|lutfen|please) )*(?:son kapanmis mumun (?:govdesi ve fitilleri araligin yuzde kaci|govde ve fitil oranlarini goster)|(?:show )?(?:the )?body and wick proportions of (?:the )?last closed candle)$/.test(text))
    return {id:'recent-closed-candle-list',count:1,composition:true};
  if(/^(?:(?:adam|lutfen|please) )*(?:son (?:iki|2) kapanmis mum(?:dan hangisinin govde orani daha yuksek|un govde (?:oranini|oranlarini) karsilastir)|compare (?:the )?body (?:shares|proportions) of (?:the )?(?:last|latest) two closed candles)$/.test(text))
    return {id:'recent-closed-candle-list',count:2,bodyShare:true};
  if(/^(?:(?:adam|lutfen|please) )*(?:son (?:iki|2) kapanmis mumun (?:fiyat araliklari ortusuyor mu|ortak fiyat araligini goster)|(?:show (?:the )?price range overlap of|do (?:the )?price ranges of) (?:the )?last two closed candles(?: overlap)?)$/.test(text))
    return {id:'recent-closed-candle-list',count:2,rangeOverlap:true};
  // Only the count slot of existing, read-only Turkish list queries accepts number words.
  const countWords=['bir','iki','uc','dort','bes','alti','yedi','sekiz','dokuz','on'];
  const countedText=text.replace(
    /^((?:(?:adam|lutfen|please) )*(?:(?:penceredeki|grafik penceresindeki) )?son )(bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on)(?= kapanmis mum)/,
    (_,prefix,word)=>prefix+(countWords.indexOf(word)+1));
  const wickEvidence=/^(?:(?:adam|lutfen|please) )*son (10|[1-9]) kapanmis mum(?:dan hangileri fitille onceki araligi asip geri kapandi|da onceki araliga donen fitillerin zamanlarini goster)$/.exec(countedText);
  if(wickEvidence)return {id:'recent-closed-candle-list',count:Number(wickEvidence[1]),wickReentry:true,wickEvidence:true};
  const wickReentry=/^(?:(?:adam|lutfen|please) )*son (10|[1-9]) kapanmis mum(?:da kac kez fitil tasti ama kapanis (?:onceki mumun )?araliga dondu|da kac kez fitil tasti ama kapanis onceki mumun araligina dondu|un onceki mum araligina geri kapanan fitillerini say)$/.exec(countedText);
  if(wickReentry)return {id:'recent-closed-candle-list',count:Number(wickReentry[1]),wickReentry:true};
  const widest=/^(?:(?:adam|lutfen|please) )*(?:son (10|[1-9]) kapanmis mum(?:da en genis fiyat araligi hangi mumdaydi|un en genisi hangisi)|(?:show )?(?:the )?widest (?:of )?(?:the )?last (10|[1-9]) closed candles?)$/.exec(countedText);
  if(widest)return {id:'recent-closed-candle-list',count:Number(widest[1]??widest[2]),widest:true};
  const streaks=/^(?:(?:adam|lutfen|please) )*(?:son (10|[1-9]) kapanmis mumda (?:art arda en cok kac mum ayni yonde kapandi|en uzun yukselis ve dusus serisi kac)|(?:show )?(?:the )?longest (?:up and down )?streaks in (?:the )?last (10|[1-9]) closed candles?)$/.exec(countedText);
  if(streaks)return {id:'recent-closed-candle-list',count:Number(streaks[1]??streaks[2]),streaks:true};
  const directions=/^(?:(?:adam|lutfen|please) )*(?:son (10|[1-9]) kapanmis mum(?:un (?:kaci (?:yukseldi|dustu)|yon dagilimi (?:ne|nedir))|da kac yukselis ve dusus var)|(?:count|show) (?:the )?directions of (?:the )?last (10|[1-9]) closed candles?)$/.exec(countedText);
  if(directions)return {id:'recent-closed-candle-list',count:Number(directions[1]??directions[2]),directions:true};
  const windowMatch=/^(?:(?:adam|lutfen|please) )*(?:(?:penceredeki|grafik penceresindeki) son (10|[1-9]) kapanmis mumu listele|list (?:the )?last (10|[1-9]) closed candles? in (?:the )?chart window)$/.exec(countedText);
  if(windowMatch)return {id:'recent-closed-candle-list',count:Number(windowMatch[1]??windowMatch[2]),inWindow:true};
  const match=/^(?:(?:adam|lutfen|please) )*(?:son (10|[1-9]) kapanmis mumu listele|list (?:the )?last (10|[1-9]) closed candles?)$/.exec(countedText);
  return match?{id:'recent-closed-candle-list',count:Number(match[1]??match[2])}:null;
}
function readAnchoredClosedSummary(input){
  if(typeof input!=='string'||input.length>120)return null;
  const text=input.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'')
    .trim().replace(/[.!?]+$/,'').replace(/ +/g,' ');
  const match=/^(?:yuklu son (?:kapanmis )?mumdan geriye ([1-9]\d{0,3}) (?:dakikayi|dk) ozetle|summarize ([1-9]\d{0,3}) minutes back from the latest loaded closed candle)$/.exec(text);
  const minutes=Number(match?.[1]??match?.[2]);
  return Number.isSafeInteger(minutes)&&minutes>0&&minutes<=1440?{id:'closed-candle-anchored-summary',minutes}:null;
}
function readExactHorizontalWindow(input){
  if(typeof input!=='string'||input.length>100)return null;
  const text=input.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'')
    .trim().replace(/[.!?]+$/,'').replace(/ +/g,' ');
  const match=/^(?:(?:adam|lutfen|please|sadece) )*(?:yatay yakinlastirmayi ([1-9]\d{0,3}) muma (?:ayarla|getir)|set (?:the )?horizontal zoom to ([1-9]\d{0,3}) candles?)$/.exec(text);
  return match?{id:'chart-horizontal-set',count:Number(match[1]??match[2])}:null;
}
function readExactPriceAxis(input){
  if(typeof input!=='string'||input.length>120)return null;
  const text=input.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'')
    .trim().replace(/[.!?]+$/,'').replace(/ +/g,' ');
  const number='(-?\\d{1,10}(?:[.,]\\d{1,8})?)';
  const tr=new RegExp('^fiyat eksenini '+number+' ile '+number+' arasina ayarla$').exec(text);
  const match=tr??new RegExp('^set (?:the )?price axis from '+number+' to '+number+'$').exec(text);
  if(!match)return null;
  const plain=value=>{
    const [whole,fraction]=value.replace(/^-/, '').split(/[.,]/);
    return !(/^0\d/.test(whole)||(whole!=='0'&&whole.length<=3&&fraction?.length===3))?
      Number(value.replace(',','.')):NaN;
  };
  const min=plain(match[1]),max=plain(match[2]);
  return Number.isFinite(min)&&Number.isFinite(max)&&min<max?
    {id:'chart-price-axis-set',min,max}:{id:'chart-price-axis-set-invalid'};
}
const drawingCatalogGroups=[
  ['Notes','not|notlar','note|notes'],['Lines','cizgi|cizgiler','line|lines'],
  ['Channels','kanal|kanallar','channel|channels'],['Shapes','sekil|sekiller','shape|shapes'],
  ['Measures','olcum|olcumler','measurement|measurements|measuring'],['Gann','gann','gann'],
  ['Fibonacci','fibonacci|fibo','fibonacci'],['Elliott','elliott','elliott']
];
function readDrawingToolCatalog(input){
  if(typeof input!=='string'||input.length>120||/["'“”‘’«»`]/u.test(input))return null;
  const text=normalize(input).replace(/^(?:(?:adam|lutfen|please) )+/,'');
  if(/^(?:hangi cizim araclarini kullanabilirim|cizim araclari (?:neler|hangileri)|cizim araclarini (?:kategorilere gore )?listele|(?:which|what) drawing tools are available|list (?:the )?drawing tools)$/.test(text))
    return {id:'drawing-tool-catalog',group:null};
  for(const [group,tr,en] of drawingCatalogGroups){
    if(new RegExp('^(?:(?:'+tr+') (?:cizim )?araclari(?:ni listele| neler| hangileri)|'+
      '(?:'+tr+') cizmek icin hangi araclar var|(?:list (?:the )?|(?:which|what) )(?:'+en+') (?:drawing )?tools(?: are available)?)$').test(text))
      return {id:'drawing-tool-catalog',group};
  }
  return null;
}
const ambiguousDrawingName=name=>/^(?:fibonacci|fibo|fib|elliott|elliott dalgasi|kanal|channel|cizgi|line)(?: (?:araci|aracini))?$/.test(name);
const exactDrawingTool=name=>ambiguousDrawingName(name)?null:readAdamChartObject('Çizim aracı olarak '+name+' seç');
function readDrawingToolSelectCheck(input){
  if(typeof input!=='string'||input.length>130||/["'“”‘’«»`]/u.test(input))return null;
  const text=normalize(input).replace(/^(?:(?:adam|lutfen|please) )+/,'');
  const tr=/^(?:cizim araci olarak (.{1,60}?)|(.{1,60}?) (?:cizim )?araci(?:ni)?) sec (?:ve|sonra) dogrula$/.exec(text);
  const en=/^select (?:the )?(.{1,60}?) (?:drawing )?tool and verify$/.exec(text);
  const name=tr?.[1]??tr?.[2]??en?.[1];
  if(!name)return null;
  const tool=exactDrawingTool(name);
  return tool?{id:'drawing-tool-select-check',tool:tool.id}:null;
}
function readDrawingToolCompare(input){
  if(typeof input!=='string'||input.length>150||/["'“”‘’«»`]/u.test(input))return null;
  const text=normalize(input).replace(/^(?:(?:adam|lutfen|please) )+/,'');
  const count=/^(.{1,60}?) (?:ve|ile) (.{1,60}?) kac nokta (?:istiyor|gerektiriyor)$/.exec(text)||
    /^how many points do (?:the )?(.{1,60}?) and (?:the )?(.{1,60}?) need$/.exec(text);
  const compare=count||/^(.{1,60}?) (?:ve|ile) (.{1,60}?) arasindaki fark (?:ne|nedir)$/.exec(text)||
    /^compare (?:the )?(.{1,60}?) (?:with|and|to) (?:the )?(.{1,60}?)$/.exec(text)||
    /^what is the difference between (?:the )?(.{1,60}?) and (?:the )?(.{1,60}?)$/.exec(text);
  if(!compare)return null;
  const left=exactDrawingTool(compare[1]);if(!left)return null;
  const other=compare[2];
  const right=exactDrawingTool(other)??(left.group==='Fibonacci'&&/^(?:duzeltmesi|uzatmasi)$/.test(other)?
    exactDrawingTool('fibonacci '+other):null);
  return right&&right.id!==left.id?{id:'drawing-tool-compare',tools:[left.id,right.id],countsOnly:Boolean(count)}:null;
}
function readNamedDrawingHelp(input){
  if(typeof input!=='string'||input.length>120||/["'“”‘’«»`]/u.test(input))return null;
  const text=normalize(input).replace(/^(?:(?:adam|lutfen|please) )+/,'');
  const match=/^(.{1,60}?) (?:araci kac nokta (?:istiyor|gerektiriyor)|nasil (?:cizilir|kullanilir|kullanirim))$/.exec(text)||
    /^(?:how do i use|how many points does) (?:the )?(.{1,60}?) tool(?: need)?$/.exec(text);
  if(!match||/^(?:secili|aktif|etkin|selected|active|current)\b/.test(match[1]))return null;
  const name=match[1];
  if(ambiguousDrawingName(name))
    return {id:'drawing-tool-named-help',ambiguous:true};
  const tool=exactDrawingTool(name);
  return tool?{id:'drawing-tool-named-help',tool:tool.id}:null;
}
function readPendingDrawingPoints(input){
  if(typeof input!=='string'||input.length>120||/["'“”‘’«»`]/u.test(input))return null;
  const text=normalize(input).replace(/^(?:(?:adam|lutfen|please) )+/,'');
  if(/^(?:(?:yarim(?: kalan)?|aktif) cizimin ilk ve son noktasi arasindaki (?:(?:mesafe|fiyat farki|zaman farki) (?:ne|nedir)|(?:mesafeyi|fiyat farkini|zaman farkini) olc)|yarim cizimde ilk ve son noktanin (?:fiyat|zaman) farki (?:ne|nedir)|measure (?:the )?first and last pending drawing points)$/.test(text))
    return {id:'drawing-pending-points',point:'span'};
  if(/^(?:(?:yarim(?: kalan)?|secili|aktif) cizimin nokta(?:larini goster|larinin fiyati ve zamani ne)|(?:list|show) (?:the )?pending drawing points)$/.test(text))
    return {id:'drawing-pending-points',point:'all'};
  const match=/^(ilk|son) noktayi hangi muma koydum$/.exec(text);
  return match?{id:'drawing-pending-points',point:match[1]==='ilk'?'first':'last'}:null;
}
function readAxisLabelSizeStep(input){
  if(typeof input!=='string'||input.length>120)return null;
  const text=input.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'')
    .trim().replace(/[.!?]+$/,'').replace(/ +/g,' ').replace(/^(?:(?:adam|lutfen|please) )+/,'');
  const tr=/^(?:fiyat )?eksen(?:in)? (?:yazi|metin) boyutunu (bir|[1-9]\d?)(?: (?:piksel|px))? (arttir|artir|buyut|azalt|kucult)$/.exec(text);
  const en=/^(increase|decrease) (?:the )?axis (?:label|text) size by (one|[1-9]\d?) (?:px|pixels?)$/.exec(text);
  const amount=tr?.[1]??en?.[2];
  if(!amount)return null;
  const count=amount==='bir'||amount==='one'?1:Number(amount);
  return {id:'axis-label-size-step',delta:(/^(?:azalt|kucult|decrease)$/.test(tr?.[2]??en?.[1])?-1:1)*count};
}
function readChartDisplayZone(input){
  if(typeof input!=='string'||input.length>120)return null;
  const text=input.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'')
    .trim().replace(/[.!?]+$/,'').replace(/ +/g,' ').replace(/^(?:(?:adam|lutfen|please) )+/,'');
  const tr=/^(?:grafik )?saat dilimini (utc|istanbul|londra|london|new york)(?:['’ ]?(?:ya|ye|a|e))? (?:yap|al|cevir|ayarla)(?: lutfen)?$/.exec(text);
  const en=/^set (?:the )?(?:chart )?time ?zone to (utc|istanbul|london|new york)(?: please)?$/.exec(text);
  const zone=tr?.[1]??en?.[1];
  return zone?{id:'appearance',key:'zone',value:zones[zone]}:null;
}
export function readWorkspaceAction(input){
  if(typeof input==='string'&&input.length<=140&&!/["'“”‘’«»`]/u.test(input)&&
    /^(?:(?:adam|bana|lutfen|please) )*(?:(?:grafikte(?:ki)? )?kilitli (?:manuel )?cizimleri listele|(?:grafikte(?:ki)? )?kilitli (?:manuel )?cizimler hangileri|(?:which manual drawings are locked|list (?:the )?locked manual drawings))$/.test(normalize(input)))
    return {id:'manual-drawing-lock-status'};
  if(typeof input==='string'&&input.length<=140&&!/["'“”‘’«»`]/u.test(input)&&
    /^(?:(?:adam|bana|lutfen|please) )*(?:(?:grafikte )?hangi (?:manuel )?cizimler gizli|(?:grafikteki )?gizli (?:manuel )?cizimleri listele|(?:grafikteki )?gizli (?:manuel )?cizimler hangileri|which manual drawings are hidden|list (?:the )?hidden manual drawings)$/.test(normalize(input)))
    return {id:'manual-drawing-hidden-status'};
  if(typeof input==='string'&&input.length<=150&&!/["'“”‘’«»`]/u.test(input)&&
    /^(?:(?:adam|bana|lutfen|please) )*(?:son kapanmis mum grafik saatine gore kacta acildi|son kapanmis mumun acilisini grafik saat diliminde goster|when did the (?:last|latest) closed candle open in (?:the )?chart time zone)$/.test(normalize(input)))
    return {id:'latest-closed-display-time'};
  if(typeof input==='string'&&input.length<=160&&!/["'“”‘’«»`]/u.test(input)){
    const edge=/^(?:(?:adam|bana|lutfen|please) )*(?:(?:grafik penceresindeki|zaman penceresindeki) (son|ilk) kapanmis mum(?:un acilisini grafik saat diliminde goster| grafik saatine gore kacta acildi)|when did the (last|first) closed candle in the (?:chart|time) window open in (?:the )?chart time zone)$/.exec(normalize(input));
    if(edge)return {id:'latest-closed-display-time',inWindow:true,...((edge[1]==='ilk'||edge[2]==='first')?{first:true}:{})};
    if(/^(?:(?:adam|bana|lutfen|please) )*(?:(?:grafik penceresindeki|zaman penceresindeki) ilk ve son kapanmis mum(?:un acilisini|larin acilislarini) grafik saat diliminde goster|show the first and last closed candle openings in the (?:chart|time) window in (?:the )?chart time zone)$/.test(normalize(input)))
      return {id:'latest-closed-display-time',inWindow:true,both:true};
  }
  const displayZone=readChartDisplayZone(input);if(displayZone)return displayZone;
  const axisLabelStep=readAxisLabelSizeStep(input);if(axisLabelStep)return axisLabelStep;
  const pendingPoints=readPendingDrawingPoints(input);if(pendingPoints)return pendingPoints;
  const drawingCheck=readDrawingToolSelectCheck(input);if(drawingCheck)return drawingCheck;
  if(typeof input==='string'&&input.length<=120&&!/["'“”‘’«»`]/u.test(input)&&
    /^(?:(?:adam|lutfen|please) )*(?:(?:yarim(?: kalan)?|aktif|bitmemis) cizimin son noktasini geri al(?: arac acik kalsin)?|undo the last point (?:of|in) (?:the )?unfinished drawing)$/.test(normalize(input)))
    return {id:'drawing-pending-undo'};
  const drawingCatalog=readDrawingToolCatalog(input);if(drawingCatalog)return drawingCatalog;
  const drawingComparison=readDrawingToolCompare(input);if(drawingComparison)return drawingComparison;
  const namedDrawing=readNamedDrawingHelp(input);if(namedDrawing)return namedDrawing;
  const axis=readExactPriceAxis(input);if(axis)return axis;
  const exactHorizontal=readExactHorizontalWindow(input);if(exactHorizontal)return exactHorizontal;
  const anchored=readAnchoredClosedSummary(input);if(anchored)return anchored;
  const recent=readRecentClosedList(input);if(recent)return recent;
  const closedAt=readClosedCandleAtUtc(input);if(closedAt)return closedAt;
  const chartPan=readRelativeChartPan(input);if(chartPan)return chartPan;
  const replaySpeedEdit=readAdamReplaySpeedEdit(input);if(replaySpeedEdit)return replaySpeedEdit;
  const color=readWorkspaceColor(input);if(color)return color;
  if(/(?:^|[\s:])[-−+]\s*\d|\d[.,]\d/.test(String(input))&&/eksen|axis/i.test(String(input)))return null;
  const text=normalize(input).replace(/^(?:(?:adam|bana|lutfen|please|simdi|biraz|su|bu|bir) )+/,'')
    .replace(/ (ac|goster|kapat|ciz|gizle|ekle|kaldir|baslat|durdur|yap|cevir)(?:ar|er|r|ir|ur) (?:misin|musun)$/,' $1')
    .replace(/ (?:misin|musun|lutfen|please)$/,'');
  const check=/^(.+?) (?:ve )?(?:sonra|ardindan) (.+)$/.exec(text);
  if(check&&!/["'“”‘’«»`]/u.test(String(input))){
    const [,first,second]=check;
    if(explicitTool(first)?.id==='scale-reset'&&
      /^(?:(?:grafigin )?fiyat (?:olcegi|ekseni) )?otomatik mi$/.test(second))return {id:'price-scale-check'};
    if(explicitTool(first)?.op==='pause'&&/^mum tekrari duraklatildi mi$|^duraklatildi mi$/.test(second))
      return {id:'replay-pause-check'};
    if((explicitTool(second)?.id==='chart-type-status'||second==='grafik turunu dogrula')&&
      / (?:ac|yap|goster|gec|degistir|cevir|al|kullan)$/.test(first)){
      const change=readWorkspaceChartType(first);
      if(change)return {id:'chart-type-check',type:change.id};
    }
  }
  const explicit=explicitTool(text);
  if(explicit?.id==='chart-retry'&&/["'“”‘’«»`]/u.test(String(input)))return {id:'chart-retry-denied'};
  if(explicit?.id==='auto-refresh-set'&&/["'“”‘’«»`]/u.test(String(input)))return {id:'auto-refresh-denied'};
  if(explicit?.id==='chart-height-set'&&/(?:[-+−]\s*\d|\d\s*[,./]\s*\d|["'“”‘’«»`])/u.test(String(input)))return null;
  if(['chart-fullscreen-exit','chart-wide-set','chart-oldest-loaded','chart-newest-loaded','chart-horizontal-reset'].includes(explicit?.id)&&/["'“”‘’«»`]/u.test(String(input)))return null;
  if(explicit?.id==='side-panel-close'&&/["'“”‘’«»`]/u.test(String(input)))return {id:'side-panel-close-denied'};
  if(explicit)return explicit;
  const readingTypo=readChartReadingTypo(text,input);
  if(readingTypo)return readingTypo;
  if(/^(?:(?:izleme|takip) listem(?:de|izde) kac (?:sembol|parite) var|how many (?:symbols|pairs) are on (?:my|the) watchlist)$/.test(text))
    return {id:'watch-inventory',countOnly:true};
  if(/^(?:(?:izleme|takip) listem(?:de|izde) (?:hangi (?:semboller|pariteler) var|neler var)|(?:izleme|takip) listemdeki (?:sembolleri|pariteleri) listele|(?:which|what) (?:symbols|pairs) are on (?:my|the) watchlist)$/.test(text))
    return {id:'watch-inventory',countOnly:false};
  const namedWatch=/^([a-z0-9]{2,18}(?: [a-z0-9]{2,18}){0,2}) (?:izleme|takip) liste(?:mde|sinde) mi$/.exec(text)||
    /^is ([a-z0-9]{2,18}(?: [a-z0-9]{2,18}){0,2}) on (?:my|the) watchlist$/.exec(text);
  if(namedWatch&&!/\b(?:ve|veya|ile|al|sat|emir|on|that|this)\b/.test(namedWatch[1]))
    return {id:'pin-named-status',target:namedWatch[1]};

  if(/\b(?:emir|pozisyon|ekle|kur|olustur|sil|acma|istemiyorum|degil|nasil|neden|ne|yapma|kapat|cancel|dont|not|buy|sell)\b/.test(text))return null;
  if(/^(?:sembol ara|parite ara|sembol sec|search symbol)$/.test(text))return {id:'symbol'};
  if(/^(?:son mum(?:lar)?a (?:don|git|gel)|en sona (?:don|git)|latest candles)$/.test(text))return {id:'latest'};
  if(/^(?:grafik|grafigi|gorunumu|grafik gorunumunu) (?:sifirla|varsayilana don)$|^reset chart$/.test(text))return {id:'reset'};
  if(/^(?:(?:grafigi|grafikte|mumlari) )?(?:biraz |daha )?(?:yakinlastir|buyut|zoom in)$/.test(text))return {id:'closer'};
  if(/^(?:(?:grafigi|grafikte|mumlari) )?(?:biraz |daha )?(?:uzaklastir|kucult|zoom out)$/.test(text))return {id:'wider'};
  const count=/^(?:grafikte )?(?:son )?(\d{1,4}) mum(?:u|luk)? (?:goster|ac|yap)$/.exec(text);
  if(count&&+count[1]>=10)return {id:'count',count:+count[1]};
  const interval=/^(?:grafigi |zaman dilimini )?(?:(\d+) (?:dk|min|dakika|dakikalik|dakikaya|dakikaliga|saat|saatlik|saate|saatlige)|([hm])(\d+)|(\d+)([mh]))(?: grafik| grafigi)? (?:gec|ac|al|yap|goster|cevir)$/.exec(text);
  if(interval)return {id:'period',interval:String(Number(interval[1]||interval[3]||interval[4])*(/saat/.test(text)||[interval[2],interval[5]].includes('h')?60:1))};
  const chartType=readWorkspaceChartType(text);if(chartType)return chartType;
  for(const [id,name] of Object.entries(panels)){
    if(new RegExp('^(?:open |show )?(?:'+name+')(?:i|u|a|e|nu|ni|ne|na|umu|imi|mu|mi|im|m|um|yi|yu)?(?: paneli(?:ni)?| ekranini| sayfasini| panel)?(?: ac| acar| git| goster| gosterir| getir| gec)?$').test(text)&&
      /^(?:open|show) | (?:ac|acar|git|goster|gosterir|getir|gec)$/.test(text))return {id};
  }
  return null;
}

export function mountLocalAdam({doc,form,phrase}){
  const pick=doc.createElement('button'),status=doc.createElement('span');
  pick.type='button';pick.className='adam-model-picker';
  status.className='adam-model-note';status.setAttribute('role','status');status.hidden=true;
  const view=doc.defaultView;
  let mode='off',worker=null,turn=0,pending=null,timer=null,prompting=false;
  function display(note=''){
    pick.textContent=mode==='ready'?'Qwen3 ▾':mode==='loading'?phrase('Cancel','Vazgeç'):phrase('Local ▾','Yerel ▾');
    pick.setAttribute('aria-pressed',String(mode==='ready'));
    pick.title=mode==='ready'?phrase('Disable on-device model','Cihaz modelini kapat'):phrase('On-device model options','Cihaz modeli seçenekleri');
    status.textContent=note;status.hidden=!note;
  }
  function disconnect(note=''){
    view.clearTimeout(timer);worker?.terminate();worker=null;mode='off';
    const resolve=pending;pending=null;turn++;display(note);resolve?.(null);
  }
  const fail=()=>disconnect(phrase('Model unavailable. Local controls still work.','Model açılamadı. Yerel araçlar çalışıyor.'));
  function load(){
    if(!view.navigator.gpu||!view.Worker){fail();return;}
    mode='loading';display(phrase('Downloading Qwen3…','Qwen3 indiriliyor…'));
    try{
      const engine=worker=new view.Worker(new URL('./adam-device-worker.js?v=99857',import.meta.url),{type:'module'});
      timer=view.setTimeout(fail,600000);
      engine.onerror=()=>{if(worker===engine)fail();};
      engine.onmessage=({data})=>{
        if(worker!==engine)return;
        if(data.kind==='load')display('Qwen3 · %'+data.percent);
        if(data.kind==='ready'){view.clearTimeout(timer);mode='ready';display();}
        if(data.kind==='failed')fail();
        if(data.kind==='choice'&&pending&&data.turn===turn){
          view.clearTimeout(timer);const resolve=pending;pending=null;
          resolve(Object.hasOwn(tools,data.id)?data.id:null);
        }
      };
      engine.postMessage({kind:'load'});
    }catch{fail();}
  }
  const menu=doc.createElement('div'),builtin=doc.createElement('button'),qwen=doc.createElement('button'),note=doc.createElement('small');
  menu.className='adam-model-options';menu.hidden=true;
  builtin.type=qwen.type='button';menu.id='adam-model-options';
  menu.setAttribute('role','group');pick.setAttribute('aria-controls',menu.id);pick.setAttribute('aria-expanded','false');
  function toggle(open){
    prompting=open;menu.hidden=!open;pick.setAttribute('aria-expanded',String(open));
    if(!open)return;
    menu.setAttribute('aria-label',phrase('On-device model','Cihaz modeli'));
    builtin.textContent=phrase('ADAM · Local tools','ADAM · Yerel araçlar');
    qwen.textContent=mode==='ready'?'Qwen3 · 0.6B':phrase('Download Qwen3 · 0.6B','Qwen3 indir · 0.6B');
    builtin.setAttribute('aria-pressed',String(mode!=='ready'));qwen.setAttribute('aria-pressed',String(mode==='ready'));
    note.textContent=mode==='ready'?phrase('On-device tool matching','Cihazda araç eşleştirme'):
      phrase('Optional · ~570 MB + runtime from Hugging Face and jsDelivr. Requires WebGPU. Matches messages to chart tools locally.',
        'İsteğe bağlı · Hugging Face ve jsDelivr üzerinden yaklaşık 570 MB + çalışma dosyaları. WebGPU ile mesajı cihazında bir grafik aracıyla eşleştirir.');
  }
  menu.append(builtin,qwen,note);form.append(menu);
  pick.addEventListener('click',()=>{if(mode==='loading'){disconnect();return;}toggle(!prompting);});
  builtin.addEventListener('click',()=>{toggle(false);disconnect();pick.focus();});
  qwen.addEventListener('click',()=>{toggle(false);if(mode==='off')load();pick.focus();});
  form.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&prompting){e.preventDefault();e.stopPropagation();toggle(false);pick.focus();}
    else if(e.target===pick&&e.key==='ArrowDown'&&mode!=='loading'){e.preventDefault();toggle(true);builtin.focus();}
  });
  doc.addEventListener('pointerdown',e=>{if(prompting&&e.target!==pick&&!menu.contains(e.target))toggle(false);});
  form.addEventListener('focusout',e=>{if(prompting&&e.relatedTarget!==pick&&!menu.contains(e.relatedTarget))toggle(false);});
  form.before(status);form.querySelector('.adam-plus')?.after(pick);
  if(!pick.parentNode)form.append(pick);pick.after(menu);
  display();
  return {refresh:()=>{if(!prompting&&status.hidden)display();},enabled:()=>mode==='ready',
    cancel:()=>{if(pending)disconnect();},
    match:message=>new Promise(resolve=>{
      if(mode!=='ready'||pending){resolve(null);return;}
      pending=resolve;
      timer=view.setTimeout(fail,35000);
      worker.postMessage({kind:'classify',turn:++turn,message,options:Object.entries(tools).map(([id,labels])=>id+' = '+labels.join(' / ')).join('\n')});
    })};
}
