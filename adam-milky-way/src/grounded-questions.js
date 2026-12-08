// Deterministic questions over supplied closed candles or screenshot evidence only.
const normalize = value => String(value ?? '').slice(0, 360).toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replaceAll('ı', 'i').replace(/[^a-z0-9%]+/g, ' ').trim();
const validTime = n => Number.isFinite(n) && n > 0 && n <= 253402300799;
const validBar = bar => Array.isArray(bar) && bar.length >= 5 && validTime(bar[0]) &&
  bar.slice(1, 5).every(Number.isFinite) && bar[2] >= Math.max(bar[1], bar[4]) && bar[3] <= Math.min(bar[1], bar[4]);
const finite = x => Number.isFinite(x);
const count = x => Number.isInteger(x) && x >= 0;
const uniqBars = rows => {
  if (!Array.isArray(rows)) return [];
  const index = new Map(), conflicts = new Set();
  for (const bar of rows) {
    if (!validBar(bar)) continue;
    const previous = index.get(bar[0]);
    if (previous && bar.slice(1, 6).some((price, i) => price !== previous[i + 1])) conflicts.add(bar[0]);
    else if (!previous) index.set(bar[0], bar);
  }
  return [...index.values()].filter(bar => !conflicts.has(bar[0])).sort((a, b) => a[0] - b[0]);
};
const text = value => typeof value === 'string' ? value.trim().slice(0, 90) : '';
const defaultPhrase = english => english;
const quote = n => Number(n).toLocaleString(undefined, { maximumFractionDigits: 8 });
const utc = n => new Date(n * 1000).toISOString().replace('T', ' ').replace(/\.000Z$/, ' UTC');
const percentText = n => Number(n).toLocaleString(undefined, { maximumFractionDigits: 2, signDisplay: 'exceptZero' }) + '%';
const matches = (query, rules) => rules.test(query);
const range = rows => [
  rows.reduce((a,b) => b[3] < a[3] ? b : a), rows.reduce((a,b) => b[2] > a[2] ? b : a),
];
const swing = (rows, field, higher) => {
  for (let i = rows.length - 3; i >= 2; i--) {
    if ([rows[i - 2], rows[i - 1], rows[i + 1], rows[i + 2]].every(bar => higher ? rows[i][field] > bar[field] : rows[i][field] < bar[field])) return rows[i];
  }
  return null;
};
const movement = rows => {
  const open = rows[0]?.[1], close = rows.at(-1)?.[4];
  if (!(open > 0) || !finite(close)) return null;
  const pct = (close / open - 1) * 100;
  return finite(pct) ? pct : null;
};

function intentOf(query) {
  if (matches(query, /\b(?:alayim|satayim|almaliyim|satmaliyim|alinir|satilir|tavsiye|sinyal|tahmin|predict\w*|forecast\w*|should i (?:buy|sell)|buy or sell|will it (?:rise|fall)|nereye gider|hedef fiyat|giris oner|islem oner|long mu short mu)\b/)) return 'trade';
  if (matches(query, /\b(?:guven\w*|confidence|reliab\w*|orumcek\w*|ne okudu|dogrulan\w*|kesin mi|verified|kalite|quality|fiyat olceg\w*|price scale|ocr|esles\w*|match\w*|fitil\w*|wicks?|govde\w*|body traces)\b/)) return 'evidence';
  if (matches(query, /\b(?:kiyas\w*|karsilas\w*|ayris\w*|compare|comparison|diverg\w*|hangisi daha (?:guclu|zayif|cok)|which (?:moved|rose|performed)|difference between|birbirinden fark\w*)\b/)) return 'comparison';
  if (matches(query, /\b(?:satis baskisi|alis baskisi|alici baskisi|satici baskisi|selling pressure|buying pressure)\b/)) return 'pressure';
  if (matches(query, /\b(?:hacim\w*|volume\w*)\b/)) return 'volume';
  if (matches(query, /\b(?:destek\w*|direnc\w*|support\w*|resistance\w*|swing\w*|salinim\w*)\b/)) return 'levels';
  if (matches(query, /\b(?:son mumun|last candle|latest candle)\b/) && matches(query, /\b(?:fiyat\w*|en yuksek|en dusuk|tepe\w*|dip\w*|high|low|open|close|acilis\w*|kapanis\w*|ohlc)\b/)) return 'candle';
  if (matches(query, /\b(?:tepe\w*|dip\w*|en yuksek|en dusuk|highest|lowest|max(?:imum)?|min(?:imum)?|range|bant\w*|high low|highs and lows|alt sinir|ust sinir)\b/)) return 'range';
  if (matches(query, /\b(?:kaynak\w*|source\w*|provider\w*|broker|araci kurum|ne zaman|tarih\w*|hangi gun|date|timestamp|timeframe|zaman dilimi|gecik\w*|guncel mi|canli mi|stale|fresh\w*|up to date|utc)\b/)) return 'source';
  if (matches(query, /%|\b(?:yuzde\w*|degis\w*|degisim\w*|getiri\w*|hareket orani|change\w*|percent\w*|return\w*|gain\w*|losses|ne kadar (?:yukseldi|dustu|oynadi))\b/)) return 'movement';
  if (matches(query, /\b(?:ohlc|son mum\w*|last candle|latest candle|acilis\w*|kapanis\w*|kactan (?:acti|kapatti)|acilis fiyati|a[cç]ti|kapatti|kapanmis son mum|open(?:ing price)?|clos(?:e|ed|ing)(?: price)?|son fiyat|anlik fiyat|fiyat\w* kac|kac para|current price|latest price|price now)\b/)) return 'candle';
  if (matches(query, /\b(?:trend\w*|yon\w*|yapi\w*|momentum|direction|structure|bullish|bearish|yuksel\w*|dusu\w*|dus\w*|rising|falling|uptrend|downtrend|nerede|guc\w*)\b/)) return 'trend';
  if (matches(query, /\b(?:ozet\w*|overall|summary|summari[sz]e|ne goruyorsun|what do you see|ne olmus|ne gorunuyor|goruntude ne var|gorselde ne var|nasil gorunuyor|ne anlat\w*|grafik analizi|analy[sz]e (?:the )?chart)\b/)) return 'summary';
  return '';
}

function countWindow(query) {
  const requested = query.match(/\b(?:son|last|latest|past)\s+(\d{1,4})\s+(?:mum\w*|candle\w*|bar\w*)\b/);
  return requested ? Number(requested[1]) : null;
}

function stateCode(value) { return typeof value === 'string' ? value : value?.state ?? ''; }
function imageEvidence(image = {}, phrase) {
  const axis = stateCode(image.axis);
  const state = stateCode(image.match);
  const axisText = ['manual','auto','ready','estimated'].includes(axis) ? phrase('Price scale is estimated from the image.',
    'Fiyat ölçeği görselden yaklaşık okundu.') : axis === 'reading' ? phrase('Price scale is being read.', 'Fiyat ölçeği okunuyor.') :
    phrase('Price scale is not readable; no numeric levels can be verified.', 'Fiyat ölçeği okunamıyor; sayısal seviyeler doğrulanamaz.');
  const provenance = image.match?.provenance || image.provenance;
  const matched = ['match','likely'].includes(state) ?
    provenance === 'other-source' ? phrase('A similar pattern from another source was found; the image date and source are unverified.',
      'Başka kaynakta benzer yapı bulundu; görselin tarihi ve kaynağı doğrulanmadı.') :
      phrase('A likely archive match was found; the image date has not been independently verified.', 'Olası bir arşiv eşleşmesi bulundu; görsel tarihi bağımsız olarak doğrulanmadı.') :
    state === 'ambiguous' ? phrase('More than one period fits; no date was confirmed.', 'Birden fazla dönem uyuyor; tarih doğrulanmadı.') :
    state === 'searching' ? phrase('A historical match is still being checked.', 'Geçmiş eşleşmesi hâlâ kontrol ediliyor.') :
    phrase('No historical match has been confirmed.', 'Geçmiş eşleşmesi doğrulanmadı.');
  const bodies = count(image.bodies) ? image.bodies + phrase(' candle body traces.', ' mum gövdesi izi.') : '';
  const wicks = count(image.wicks) ? image.wicks + phrase(' wick traces.', ' fitil izi.') : '';
  return [bodies, wicks, axisText, matched].filter(Boolean).join(' ');
}

function answerImage(kind, image, phrase) {
  const noNumeric = phrase('The screenshot alone does not verify actual OHLC, volume, or returns. Load matching market candles for numeric analysis.',
    'Ekran görüntüsü tek başına gerçek OHLC, hacim ya da getiriyi doğrulamaz. Sayısal analiz için eşleşen piyasa mumlarını yükle.');
  if (kind === 'evidence' || kind === 'summary' || kind === 'comparison') return imageEvidence(image, phrase);
  if (kind === 'source') {
    const context = [text(image.symbol), text(String(image.interval ?? '')), text(image.source)].filter(Boolean).join(' · ');
    return [context, phrase('Screenshot metadata is not a verified market source or date.', 'Görsel üst bilgisi doğrulanmış piyasa kaynağı veya tarih değildir.'),
      imageEvidence(image, phrase)].filter(Boolean).join(' ');
  }
  if (kind === 'trend') {
    const observed = image.bias === 'up' ? phrase('Visible candle structure rises.', 'Görünen mum yapısı yükseliyor.') :
      image.bias === 'down' ? phrase('Visible candle structure falls.', 'Görünen mum yapısı düşüyor.') :
      ['mixed','wait','flat'].includes(image.bias) && (image.structure === true || (count(image.bodies) && image.bodies >= 12)) ?
        phrase('The visible structure is mixed.', 'Görünen yapı karışık.') : '';
    return observed ? observed + ' ' + phrase('This describes the image, not a verified market trend.',
      'Bu yalnızca görseli anlatır; doğrulanmış piyasa trendi değildir.') :
      phrase('There is not enough image structure to describe a trend.', 'Görselde trendi tarif etmeye yetecek mum yapısı yok.');
  }
  return noNumeric;
}

export function answerGroundedQuestion(query, context = {}, phrase = defaultPhrase, formatters = {}) {
  const normalized = normalize(query), kind = intentOf(normalized);
  if (!kind) return null;
  if (kind === 'trade') return phrase('I can explain the chart evidence, but not predict the next move or tell you what to buy or sell.',
    'Grafikteki bulguyu açıklayabilirim; sonraki hareketi tahmin etmem veya al-sat yönlendirmesi yapmam.');
  if (context.image) return answerImage(kind, context.image, phrase);
  const price = formatters.price || formatters.formatPrice || quote;
  const time = formatters.time || formatters.timeLabel || utc;
  const percent = formatters.percent || percentText;
  const rows = uniqBars(context.candles || context.bars), last = rows.at(-1);
  const symbol = text(context.symbol), interval = text(String(context.interval ?? ''));
  const source = text(context.source);
  const old = context.stale === true ? phrase('Data may be older than the current market.', 'Veri güncel piyasadan eski olabilir.') : '';
  const withOld = answer => [answer, old].filter(Boolean).join(' ');
  const sourceInfo = () => [
    symbol, interval ? interval + (/^\d+$/.test(interval) ? phrase('m',' dk') : '') : '',
    source ? phrase('Source: ', 'Kaynak: ') + source : phrase('Source not verified.', 'Kaynak doğrulanmadı.'),
    last ? phrase('Last loaded closed candle opens at ', 'Yüklenen son kapanmış mumun açılış zamanı ') + time(last[0]) + '.' : '',
    validTime(context.asOf) ? phrase('Snapshot recorded at ', 'Veri alım zamanı ') + time(context.asOf) + '.' : '',
  ].filter(Boolean).join(' · ');
  if (kind === 'source' || kind === 'evidence') return withOld(sourceInfo());
  if (!last) return phrase('No valid closed candles are loaded for this question.', 'Bu soru için geçerli kapanmış mum yüklü değil.');
  if (kind === 'volume') {
    if (context.verifiedVolume !== true || !finite(last[5]) || last[5] < 0) return phrase('Verified volume is unavailable for the loaded candle source.',
      'Yüklü mum kaynağında doğrulanmış hacim yok.');
    return withOld(phrase('Last closed candle volume: ', 'Son kapanmış mumun hacmi: ') + quote(last[5]) + ' · ' + time(last[0]) + '.');
  }
  if (kind === 'candle') return withOld(phrase('Last loaded closed candle', 'Yüklenen son kapanmış mum') + ' · ' + time(last[0]) + ': ' +
    [[phrase('open','açılış'),last[1]],[phrase('high','tepe'),last[2]],[phrase('low','dip'),last[3]],[phrase('close','kapanış'),last[4]]]
      .map(([label,value]) => label + ' ' + price(value,symbol)).join(' · ') + '.');

  const requested = countWindow(normalized);
  if (requested === null && matches(normalized, /\b(?:bugun\w*|dun\w*|bu hafta|bu ay|today|yesterday|this (?:week|month)|(?:son|last) \d+ (?:dk|dakika\w*|saat\w*|gun\w*|hafta\w*|minute\w*|hour\w*|day\w*|week\w*))\b/)) return phrase(
    'That calendar window is not selected. Ask using a candle count, for example “last 12 candles”.',
    'Bu takvim aralığı seçili değil. “Son 12 mum” gibi bir mum sayısıyla sor.');
  if (requested !== null && (requested < 1 || requested > rows.length)) return phrase('Not enough loaded closed candles for the requested length. Available: ',
    'İstenen uzunluk için yeterli kapanmış mum yüklü değil. Mevcut: ') + rows.length + '.';
  const sample = rows.slice(-(requested ?? Math.min(rows.length, kind==='pressure'?12:24)));
  const describeSample = batch => batch.length + phrase(' loaded closed candles', ' yüklü kapanmış mum') +
    ' · ' + time(batch[0][0]) + ' → ' + time(batch.at(-1)[0]);
  if (kind === 'comparison') {
    const other = text(context.comparison?.symbol), otherRows = uniqBars(context.comparison?.candles || context.comparison?.bars);
    const otherInterval = text(String(context.comparison?.interval ?? ''));
    if (!other || !otherRows.length || (otherInterval && interval && otherInterval !== interval)) return phrase('Load a second symbol at the same timeframe to compare.',
      'Karşılaştırmak için aynı zaman diliminde ikinci bir sembol yükle.');
    const byTime = new Map(otherRows.map(bar => [bar[0], bar]));
    const shared = rows.filter(bar => byTime.has(bar[0])).slice(-(requested || 24));
    if (shared.length < Math.max(2, requested || 0)) return phrase('There are not enough shared closed-candle timestamps to compare those symbols.',
      'Bu sembolleri karşılaştırmak için ortak kapanmış mum zamanı yetersiz.');
    const first = movement(shared), second = movement(shared.map(bar => byTime.get(bar[0])));
    if (![first,second].every(finite)) return phrase('Percentage movement cannot be calculated from the matching periods.',
      'Eşleşen dönemlerde yüzde hareket hesaplanamıyor.');
    const gap = first - second;
    const primaryOpen = shared[0][1], otherOpen = byTime.get(shared[0][0])[1];
    const maxGap = shared.reduce((best, bar) => {
      const g = (bar[4] / primaryOpen - byTime.get(bar[0])[4] / otherOpen) * 100;
      return Number.isFinite(g) && (!best || Math.abs(g) > Math.abs(best.value)) ? { value:g, time:bar[0] } : best;
    }, null);
    const points = amount => percent(amount).replace(/\s*[%٪]\s*/g,'') + phrase(' percentage points', ' yüzde puan');
    const peak = maxGap && matches(normalized,/\b(?:ayris\w*|diverg\w*|nerede|where|when)\b/) ?
      phrase('Largest observed separation: ', 'Gözlenen en büyük ayrışma: ') + points(Math.abs(maxGap.value)) +
      ' · ' + time(maxGap.time) + '.' : '';
    const staleOther = context.comparison.stale === true ? phrase('The second source may be stale.', 'İkinci kaynağın verisi eski olabilir.') : '';
    return withOld([shared.length + phrase(' shared timestamps', ' ortak mum zamanı') +
      ' · ' + time(shared[0][0]) + ' → ' + time(shared.at(-1)[0]),
      (symbol || phrase('First symbol','İlk sembol')) + ' ' + percent(first),
      other + ' ' + percent(second), phrase('First minus second: ', 'İlk eksi ikinci: ') + points(gap) + '.', peak, staleOther].filter(Boolean).join(' · '));
  }
  if(kind==='pressure') {
    if(sample.length<3) return phrase('Not enough closed candles to compare their bodies.','Mum gövdelerini kıyaslamak için yeterli kapanmış mum yok.');
    const up=sample.reduce((a,c)=>a+Math.max(0,c[4]-c[1]),0);
    const down=sample.reduce((a,c)=>a+Math.max(0,c[1]-c[4]),0);
    if(!(up+down>0)) return phrase('No directional candle bodies in the selected window.','Seçilen aralıkta yönlü mum gövdesi yok.');
    const bullish=100*up/(up+down),bearish=100-bullish;
    return withOld([describeSample(sample),phrase('Up-body share ', 'Yükseliş gövdesi payı ')+percent(bullish),
      phrase('down-body share ','düşüş gövdesi payı ')+percent(bearish)].join(' · ')+'. '+phrase(
      'This describes candle bodies, not measured order flow.','Bu mum gövdelerinin ölçümüdür, emir akışı değildir.'));
  }
  if (kind === 'movement') {
    const pct = movement(sample);
    return finite(pct) ? withOld(phrase('First open to last close: ', 'İlk açılıştan son kapanışa: ') + percent(pct) +
      ' · ' + describeSample(sample) + '.') : phrase('The period does not have a valid positive opening price for percentage calculation.',
      'Dönemin yüzde hesabı için geçerli pozitif açılış fiyatı yok.');
  }
  const [lower, upper] = range(sample);
  const extent = phrase('Observed range: ', 'Görülen fiyat aralığı: ') + price(lower[3],symbol) + '–' + price(upper[2],symbol);
  if (kind === 'range') return withOld(extent + ' · ' + describeSample(sample) + '.');
  if (kind === 'levels') {
    const support = swing(sample, 3, false), resistance = swing(sample, 2, true);
    const observed = [support ? phrase('Last confirmed local swing low: ', 'Son teyitli yerel salınım dibi: ') +
      price(support[3],symbol) + ' (' + time(support[0]) + ')' : '',
    resistance ? phrase('Last confirmed local swing high: ', 'Son teyitli yerel salınım tepesi: ') +
      price(resistance[2],symbol) + ' (' + time(resistance[0]) + ')' : ''].filter(Boolean);
    return withOld([extent, ...observed, describeSample(sample)].join(' · ') + '. ' + phrase(
      'These are observed levels, not a prediction or a proposed entry.',
      'Bunlar geçmişte görülen seviyelerdir; tahmin veya işlem giriş önerisi değildir.'));
  }
  if (sample.length < 6) return phrase('At least six closed candles are needed to describe recent structure. Last close: ',
    'Son yapıyı tarif etmek için en az altı kapanmış mum gerekir. Son kapanış: ') + price(last[4],symbol) + '.';
  const middle = Math.floor(sample.length / 2);
  const [earlyLow, earlyHigh] = range(sample.slice(0,middle));
  const [lateLow, lateHigh] = range(sample.slice(middle));
  const direction = lateLow[3] > earlyLow[3] && lateHigh[2] > earlyHigh[2] ?
    phrase('The later portion made a higher high and a higher low.', 'Son yarıda tepe ve dip önceki yarıdan daha yüksek.') :
    lateLow[3] < earlyLow[3] && lateHigh[2] < earlyHigh[2] ?
      phrase('The later portion made a lower high and a lower low.', 'Son yarıda tepe ve dip önceki yarıdan daha düşük.') :
      phrase('The range changes are mixed; both boundaries did not move in the same direction.',
        'Aralık karışık; iki sınır aynı yönde hareket etmedi.');
  return withOld([direction, extent, describeSample(sample)].join(' · ') + '.');
}
