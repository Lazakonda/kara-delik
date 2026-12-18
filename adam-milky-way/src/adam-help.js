const norm=text=>text.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'')
 .split(/[^\p{L}\p{N}]+/u).filter(Boolean).join(' ');

export function isAdamHelp(value){
 if(typeof value!=='string'||value.length>140)return false;
 const text=norm(value).replace(/^adam /,'');
 return /^(?:yardim|komutlar|komutlari goster|ne(?:ler)? yapa(?:bilirsin|biliyorsun|rsin|r)|nasil kullanilir|help|commands|what can you do|show commands)$/.test(text);
}

export function adamHelpLines(phrase=(en,tr)=>tr){
 return [
  phrase('Read the active candle chart: “Trend” or “Buyers vs sellers”.','Aktif mum grafiğini oku: “Yönü incele” veya “Alıcı ve satıcı baskısı”.'),
  phrase('Ask “What is FVG?” for an explanation or “Where is FVG?” to locate it.','Açıklama için “FVG nedir?”, grafikte aramak için “FVG nerede?” yaz.'),
  phrase('Ask “Show the structure break” or “Draw with Spider” when you want a mark.','Bir işaret istediğinde “Kırılımı göster” ya da “Örümcekle çiz” yaz.'),
  phrase('Type / to prepare a command. Use + to attach the active chart as a temporary visual reference.','Komut taslağı için / yaz. Açık grafiğin geçici görüntüsünü eklemek için + düğmesini kullan.'),
  phrase('List verified zones with “List last 3 FVGs”. After the list, “Show FVG 2 on the chart” offers to focus its closed candle.',
    'Doğrulanan bölgeler için “Son 3 FVG’yi listele” yaz. Ardından “2. FVG’yi grafikte göster” ile teyit mumuna gitmeyi seçebilirsin.'),
  phrase('List confirmed breaks with /kirilim-liste. Then “Explain break 1” shows both closes; “Focus break 1” offers to move the chart to that candle.',
    'Teyitli kırılımlar için /kirilim-liste yaz. Ardından “1. kırılım nasıl teyit edildi?” ile iki kapanışı oku veya “1. kırılım mumuna git” ile o muma gitmeyi seç.'),
  phrase('Ask “Summarize channel transition” or “Where does this chart data come from?” to check your chart context.',
    'Aktif grafik için “Kanal geçişini özetle” veya “Grafik verisi nereden geliyor?” diye sor.'),
  phrase('Ask “Comparison summary” after completing a two-method Workshop comparison.',
    'Atölye’de iki yöntemli testi tamamladıktan sonra “Karşılaştırma özeti” yaz.'),
  phrase('Use /test-onizle to preview Workshop inputs. Select the suggestion, then send it; no test starts.',
    'Atölye girdilerini görmek için /test-onizle önerisini seçip gönder. Test başlamaz.'),
  phrase('Ask “Backtest summary” to read the existing historical simulation without starting a test.','Mevcut simülasyonu okumak için “Geçmiş test özeti” yaz. Yeni test başlatılmaz.'),
  phrase('Use /alarm-durumu to check the price alarm. An alarm preview or copying settings does not arm it.',
    'Fiyat alarmını okumak için /alarm-durumu yaz. Ön izleme veya forma aktarma alarmı kurmaz.'),
  phrase('After opening a chart image, ask “Describe the image” for a local reading.','Grafik görselini açtıktan sonra “Görseli açıkla” diye sor.'),
  phrase('Use + to open a chart image for local review. ADAM does not send images to an external service or place orders.',
    '+ menüsünden grafik görselini bu cihazda incelemeye açabilirsin. Bu sohbet emir göndermez ve görselleri dışarı yüklemez.'),
 ];
}
