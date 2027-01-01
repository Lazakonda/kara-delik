const norm=text=>text.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'')
 .split(/[^\p{L}\p{N}]+/u).filter(Boolean).join(' ');

export function isAdamHelp(value){
 if(typeof value!=='string'||value.length>140)return false;
 // Only requests for ADAM's general commands. Drawing, keyboard and
 // indicator questions belong to their own handlers.
 const text=norm(value).replace(/^adam /,'').replace(/^(?:lutfen|please) /,'').replace(/^bana /,'');
 return /^(?:yardim|komutlar|ne(?:ler)? yapa(?:bilirsin|biliyorsun|rsin|r)|nasil kullanilir|help|commands|what can you do)$/.test(text)||
  /^(?:komutlar(?:in)? (?:neler|ne|nelerdir)|hangi komutlar var|hangi komutlari kullanabilirim)$/.test(text)||
  /^(?:komutlari(?:ni)?|kisa ?yollari(?:ni)?) (?:goster(?:ir misin)?|listele(?:r misin)?)$/.test(text)||
  /^(?:(?:list|show(?: me)?) (?:the )?(?:commands|command examples|shortcuts)|what commands (?:are available|can i use)|what can i ask you)$/.test(text);
}

export function adamHelpLines(phrase=(en,tr)=>tr){
 // The first card is shared by compact help and the command examples.
 return [
  phrase('Try one at a time:\n“Analyze” · Read this chart\n“Grey zones” · Reaction zones and confirmation arrows\n“Show the volume profile” · Approximate, needs verified volume\n“What happened in similar setups?” · Past results, not a forecast',
    'Tek tek deneyebilirsin:\n“Analiz et” · Açık grafiği oku\n“gri” · Tepki alanları ve teyit okları\n“VP çiz” · Yaklaşık profil için doğrulanmış hacim gerekir\n“Bu planın geçmişine bak” · Geçmiş sonuçlar, tahmin değil'),
  phrase('“Draw ICT and SMC” · “Where is the order block?”\n“Add EMA 9 / 21” · “Enable all indicators”\n“Undo” · “Redo” · “Trade setup”\n“EMA 9 21 backtest”',
    '“ICT ve SMC çiz” · “Orderblock nerede?”\n“EMA 9 ve 21 kur” · “Tüm indikatörleri kur”\n“Geri al” · “Yeniden yap” · “İşlem önerisi ver”\n“EMA 9 ve 21 backtest yap”'),
  phrase('Read the active candle chart: “Trend” or “Buyers vs sellers”.','Aktif mum grafiğini oku: “Yönü incele” veya “Alıcı ve satıcı baskısı”.'),
  phrase('Ask “What is FVG?” for an explanation or “Where is FVG?” to locate it.','Açıklama için “FVG nedir?”, grafikte aramak için “FVG nerede?” yaz.'),
  phrase('Ask “Show the structure break” when you want a mark.','Bir işaret istediğinde “Kırılımı göster” yaz.'),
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
