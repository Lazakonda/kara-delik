const node = (tag, className) => Object.assign(document.createElement(tag), { className });

export function scanNextStep(state) {
  const { upload, scanPending, scanError, bodies, structure, axis, match, selection, calibration, resolvedIdentity, unsupported, monochrome } = state;
  if (upload === 'reading') return ['loading', null];
  if (upload === 'error') return ['failed', 'replace'];
  if (scanPending) return ['rescanning', null];
  if (scanError) return ['rescan-failed', 'crop'];
  if (selection) return ['selecting', 'crop'];
  if (calibration) return ['calibrating', 'calibrate'];
  if (axis === 'reading') return ['scaling', null];
  if (!bodies || !structure) return ['candles', 'crop'];
  if (axis === 'missing') return [state.axisReason === 'conflicting-scales' ? 'conflicting-scale' : 'no-scale', 'calibrate'];
  if (match === 'match-error') return ['match-error', 'match'];
  if (match === 'searching') return ['matching', null];
  if (match === 'match') return [state.matchProvenance === 'other-source' ? 'similar' : 'matched', 'match-review'];
  if (unsupported) return ['unsupported', 'review'];
  if (monochrome) return ['mono', 'review'];
  if (!resolvedIdentity || ['missingSymbol', 'missingTimeframe', 'timeframe'].includes(match)) return [state.ambiguousIdentity ? 'conflicting-identity' : 'no-identity', 'identity'];
  if (match === 'no-data') return String(state.minutes) === '1' ? ['no-data-m1', 'archive'] : ['no-data', 'match'];
  if (match === 'insufficient') return ['no-sequence', state.matchLimit === 'outside-scale' ? 'calibrate' : 'crop'];
  if (match === 'ambiguous') return ['several', 'review'];
  if (match === 'context-conflict') return ['context-conflict', 'review'];
  if (match === 'none') return ['no-match', 'review'];
  return ['estimated', 'match'];
}

export function scanMatchLimitCopy(reason,phrase) {
  const pair = {
    'no-scale':['No usable price scale. Mark two visible prices or upload the uncropped chart.',
      'Kullanılabilir fiyat ölçeği yok. İki görünür fiyatı işaretle veya kırpılmamış grafiği yükle.'],
    'too-few-bodies':['At least 17 readable bodies must be visible, including the rightmost one excluded from matching.',
      'Eşleştirme dışında bırakılan en sağdaki dahil en az 17 okunabilir mum gövdesi görünmeli.'],
    'outside-scale':['There are not 16 consecutive candles completely inside the readable price scale. Keep more axis labels visible or mark two farther-apart prices.',
      'Okunabilen fiyat ölçeğinin içinde art arda 16 tam mum yok. Daha fazla fiyat etiketi göster veya birbirinden uzak iki fiyatı işaretle.'],
    'direction-unreadable':['Some candle colors or bodies could not be read. Try a clearer image or adjust the candle palette.',
      'Bazı mumların rengi veya gövdesi okunamadı. Daha net bir görsel dene veya mum renk ayarını değiştir.'],
    'weak-structure':['The visible candle structure is too irregular for a reliable historical comparison.',
      'Görünen mum yapısı güvenilir bir geçmiş karşılaştırması için yeterince düzenli değil.'],
    discontinuous:['No continuous sequence of 16 bodies was found. Check for covered or cropped candles and select a clear area.',
      'Art arda 16 mum gövdesi bulunamadı. Mumların üstünü kapatan öğeleri veya kırpılan alanı kontrol et; net bir alan seç.'],
  }[reason];
  return pair?phrase(...pair):'';
}

const messages = {
  loading: ['Opening image…', 'Görsel açılıyor…'],
  failed: ['The new image could not be opened. Choose a PNG, JPEG or WebP under 12 MB.', 'Yeni görsel açılamadı. 12 MB altında bir PNG, JPEG veya WebP seç.'],
  rescanning: ['Reading candles in the selected area…', 'Seçilen alandaki mumlar okunuyor…'],
  'rescan-failed': ['The selected area could not be read. Try selecting a smaller area or choose a new image.', 'Seçilen alan okunamadı. Daha küçük bir alan veya başka bir görsel seç.'],
  selecting: ['Tap two opposite corners around the candles.', 'Mum alanının karşılıklı iki köşesine dokun.'],
  calibrating: ['Mark the upper and lower price ticks, then enter their values below the chart.', 'Üst ve alt fiyat çizgilerini işaretle, ardından grafiğin altından değerlerini gir.'],
  candles: ['The candle structure is unclear. Select just the candle area and keep the price scale visible in the original image.', 'Mum yapısı net değil. Yalnızca mumların olduğu alanı seç; orijinal görselde fiyat ölçeği görünsün.'],
  scaling: ['The marks are from the image. The price scale is still being read.', 'İşaretler görselden çıkarıldı. Fiyat ölçeği hâlâ okunuyor.'],
  'conflicting-scale': ['The price labels disagree. Mark two visible prices to set the scale.', 'Fiyat etiketleri birbiriyle uyuşmuyor. Ölçeği ayarlamak için görünen iki fiyatı işaretle.'],
  'no-scale': ['Candles are visible. Mark two prices so the scale can be read.', 'Mumlar görünüyor. Fiyatı okumak için iki fiyat işaretle.'],
  'match-timeout': ['History search took too long. The image is unchanged; try the same comparison again.', 'Geçmiş araması zaman aşımına uğradı. Görsel değişmedi; aynı karşılaştırmayı yeniden dene.'],
  'match-error': ['History search could not finish. Your image is unchanged; try the comparison again.', 'Geçmiş arama tamamlanamadı. Görsel değişmedi; karşılaştırmayı yeniden dene.'],
  matching: ['Checking the chart against history…', 'Geçmiş grafikler kontrol ediliyor…'],
  matched: ['A likely historical match was found. The screenshot prices remain approximate.', 'Geçmiş veride olası bir eşleşme bulundu. Ekran görüntüsünden okunan fiyatlar hâlâ yaklaşık.'],
  similar: ['The price pattern is similar, but the source is not confirmed. Do not treat the date as verified.', 'Fiyat örüntüsü benzer ama kaynak doğrulanmadı. Tarihi doğrulanmış kabul etme.'],
  unsupported: ['The image can be read. Matching supports 1m from CSV and 5m, 1h and 4h.', 'Görsel okunabiliyor. Eşleştirme CSV ile 1 dk; ayrıca 5 dk, 1 sa ve 4 sa destekliyor.'],
  mono: ['Shapes can be read, but this palette does not establish candle direction for matching.', 'Mum şekilleri okunabiliyor ama bu renk modu eşleştirme için mum yönünü ayıramıyor.'],
  'conflicting-identity': ['More than one symbol or timeframe was read. Select the chart information before matching.', 'Birden fazla sembol veya zaman dilimi okundu. Eşleştirmeden önce grafiğin bilgilerini seç.'],
  'no-identity': ['Confirm the symbol and timeframe before comparing with historical data.', 'Geçmişte aramadan önce sembolü ve zaman dilimini seç.'],
  'no-data-m1': ['There is no live M1 feed. Select the same chart symbol and import the matching broker M1 CSV in History.', 'Canlı 1 dk verisi yok. Grafikte aynı sembolü seçip Geçmiş panelinden aynı aracı kurumun M1 CSV dosyasını aktar.'],
  'no-data': ['There is no available candle series for the selected symbol and timeframe.', 'Seçili sembol ve zaman dilimi için karşılaştırılabilir mum verisi yok.'],
  'no-sequence': ['Matching needs 16 consecutive, readable candles within the calibrated scale. Try a clearer area.', 'Eşleştirme için fiyat ölçeği içinde ardışık 16 okunabilir mum gerekiyor. Daha net bir alan seç.'],
  several: ['Multiple dates fit. The chart date is not confirmed.', 'Birden fazla tarih uyuyor. Grafiğin tarihi doğrulanmadı.'],
  'context-conflict': ['A short pattern was similar, but its preceding candles did not agree. No date selected.',
    'Kısa desen benzedi ama önceki mumlar uyuşmadı. Tarih seçilmedi.'],
  'no-match': ['No reliable match was found in the available data.', 'Mevcut veride güvenilir eşleşme bulunmadı.'],
  estimated: ['Prices are estimated from the image. History hasn’t been checked yet.', 'Fiyatlar görselden okundu, yaklaşık. Henüz geçmiş veriyle karşılaştırılmadı.'],
};

function unsupportedPeriod(s,phrase){
  return !s.manualTime&&s.timeframeReading==='unsupported'&&Number(s.minutes)>0?
    s.minutes+phrase(' min (not supported for matching)',' dk (eşleştirme desteklenmiyor)'):'';
}

function reviewPeriod(s,phrase){
  if(s.manualTime&&Number(s.minutes)>0)return s.minutes+phrase(' min (selected)',' dk (elle seçildi)');
  return unsupportedPeriod(s,phrase)||
    (s.timeframeReading==='conflict'?phrase('Timeframes disagree','Zaman dilimleri çelişkili'):
      s.timeframeReading==='symbol-changed'?phrase('Choose timeframe again for this symbol','Bu sembol için zaman dilimini yeniden seç'):
      Number(s.minutes)>0?s.minutes+phrase(' min',' dk'):
      Number(s.candidateMinutes)>0?s.candidateMinutes+phrase(' min (not linked to symbol)',' dk (sembolle eşleşmedi)'):'');
}

export function scanEvidenceAtAGlance(s,phrase) {
  const symbol=s.symbol ? s.symbol+(s.manualSymbol?phrase(' (selected)',' (elle seçildi)'):phrase(' (from image)',' (görselden)')) :
    (s.symbolReading==='conflict'||!s.symbolReading&&s.ambiguousIdentity)?phrase('Symbol unclear','Sembol belirsiz'):phrase('Symbol unread','Sembol okunmadı');
  const timeframe=unsupportedPeriod(s,phrase)||(Number(s.minutes)>0 ? s.minutes+phrase(' min',' dk')+
    (s.manualTime?phrase(' (selected)',' (elle seçildi)'):phrase(' (from image)',' (görselden)')) :
    s.timeframeReading==='conflict'?phrase('Timeframes disagree','Zaman dilimleri çelişkili'):
    s.timeframeReading==='symbol-changed'?phrase('Choose timeframe again for this symbol','Bu sembol için zaman dilimini yeniden seç'):
    Number(s.candidateMinutes)>0?s.candidateMinutes+phrase(' min (unconfirmed)',' dk (belirsiz)'):
      phrase('Timeframe unread','Zaman dilimi okunmadı'));
  const scale=s.axis==='manual'?phrase('Manual scale','Elle ayarlanan ölçek'):
    s.axis==='auto'?phrase('Approximate scale','Yaklaşık ölçek'):
    s.axis==='reading'?phrase('Reading scale…','Ölçek okunuyor…'):
    s.axisReason==='conflicting-scales'?phrase('Conflicting price labels','Fiyat etiketleri çelişkili'):
    s.axisReason==='insufficient'?phrase('Too few consistent price labels','Yeterli tutarlı fiyat etiketi yok'):
    s.axisReason==='timeout'?phrase('Price reading timed out','Fiyat okuma zaman aşımına uğradı'):
    s.axisReason==='assets'?phrase('Automatic scale reading unavailable','Otomatik ölçek okuma başlatılamadı'):
      phrase('No price scale','Fiyat ölçeği yok');
  const reviewed=['context-conflict','ambiguous','none','no-data','match-error','insufficient','monochrome','timeframe','missingSymbol','missingTimeframe','match'];
  const pairKnown=Boolean(s.resolvedIdentity&&(s.axis==='auto'||s.axis==='manual'));
  const history=s.match==='match'&&pairKnown ? (s.matchProvenance==='same-source'?
    phrase('History candidate · date not verified','Geçmiş veri adayı · tarih doğrulanmadı'):
    phrase('Pattern similar only · date not verified','Yalnızca desen benzer · tarih doğrulanmadı')):
    s.match==='searching'?phrase('Checking history…','Geçmiş veri aranıyor…'):
    s.match==='ambiguous'?phrase('Several date candidates · none verified','Birden fazla tarih adayı · hiçbiri doğrulanmadı'):
    reviewed.includes(s.match)?phrase('No confirmed date','Doğrulanmış tarih yok'):
      phrase('History not checked','Geçmiş veri karşılaştırılmadı');
  return [symbol,timeframe,scale,history].join(' · ');
}

export function createScanReview(anchor, upload, onAction) {
  if (!anchor?.parentNode || !upload) return () => {};
  upload.classList.add('scan-review-upload');
  const card = node('section', 'scan-review-card');
  card.hidden = true;
  const title = node('h2', 'scan-review-title');
  title.id = 'scan-review-title';
  card.setAttribute('aria-labelledby', title.id);
  const identityLine = node('p', 'scan-review-identity');
  const list = node('dl', 'scan-review-facts');
  const rows = Array.from({ length: 5 }, () => {
    const group = node('div', 'scan-review-fact');
    const term = document.createElement('dt');
    const value = document.createElement('dd');
    group.append(term, value);
    list.append(group);
    return [term, value];
  });
  const reading = node('p', 'scan-review-note scan-reading-summary');
  const note = node('p', 'scan-review-note');
  note.setAttribute('role', 'status');
  const actions = node('div', 'scan-review-actions');
  const details = node('details', 'scan-review-details');
  const detailsLabel = node('summary', 'scan-disclosure-label');
  const moreActions = node('div', 'scan-review-actions scan-review-more-actions');
  const scenarios = node('button', 'scan-review-secondary');
  const button = node('button', 'scan-review-primary');
  const jump = node('button', 'scan-review-secondary scan-review-jump');
  const identity = node('button', 'scan-review-secondary');
  const inspection = node('button', 'scan-review-secondary');
  const lines = node('button', 'scan-review-secondary');
  const exportButton = node('button', 'scan-review-secondary');
  const legend = node('p', 'scan-review-note');
  legend.id = 'scan-inspection-legend';
  for (const item of [button, jump, identity, inspection, scenarios, lines, exportButton]) item.type = 'button';
  button.addEventListener('click', () => onAction(button.dataset.action, button));
  jump.addEventListener('click', () => onAction('jump', jump));
  identity.addEventListener('click', () => onAction('identity', identity));
  inspection.addEventListener('click', () => onAction('inspection', inspection));
  scenarios.addEventListener('click', () => onAction('review', scenarios));
  lines.addEventListener('click', () => onAction('levels',lines));
  exportButton.addEventListener('click', () => onAction('export-reading',exportButton));
  inspection.setAttribute('aria-controls', 'scan-inspection-legend');
  actions.append(button,jump);
  moreActions.append(identity, inspection, scenarios, lines, exportButton);
  details.append(detailsLabel, list, legend, moreActions);
  card.append(title, identityLine, reading, note, actions, details);
  anchor.before(card);

  return (s, phrase) => {
    const label = pair => phrase(...pair);
    const unknown = phrase('Not read', 'Okunmadı');
    const uploadLabel = s.visible ? phrase('Change image', 'Görseli değiştir') :
      phrase('Upload chart', 'Grafik yükle');
    if (upload.textContent !== uploadLabel) upload.textContent = uploadLabel;
    card.hidden = !(s.visible || s.upload);
    if (card.hidden) { details.open = false; return; }
    const [status, action] = scanNextStep(s);
    const working = ['loading', 'failed', 'rescanning'].includes(status);
    details.hidden = working;
    detailsLabel.textContent = phrase('Reading details', 'Okuma ayrıntıları');
    // One short line above the image; evidence details retain provenance.
    const overview=[s.symbol,reviewPeriod(s,phrase),
      s.axis==='auto'?phrase('Approximate prices','Yaklaşık fiyatlar'):
      s.axis==='manual'?phrase('Manual scale','Elle ayarlanan ölçek'):''].filter(Boolean).join(' · ');
    if(identityLine.textContent!==overview)identityLine.textContent=overview;
    identityLine.hidden=working||!s.visible||!overview;
    title.textContent = phrase('Chart reading', 'Grafik okuması');
    const message = ['loading','failed'].includes(status) && s.uploadError ? s.uploadError :
      (status==='no-sequence'?scanMatchLimitCopy(s.matchLimit,phrase):'') ||
        label(messages[status==='match-error'&&s.matchTimedOut?'match-timeout':status]);
    const replacement = s.replacementError ? phrase(
      'Previous image kept. ', 'Önceki görsel korundu. ') + s.replacementError + ' ' : '';
    const geometry=s.geometric;
    const summary=[];
    if (geometry) {
      const direction=geometry.direction==='up' ? phrase('Recent visible highs and lows rise', 'Son görünen tepe ve dipler yükseliyor') :
        geometry.direction==='down' ? phrase('Recent visible highs and lows fall', 'Son görünen tepe ve dipler düşüyor') :
        geometry.direction==='mixed' ? phrase('Recent visible structure is mixed','Son görünen mumların yapısı karışık') :
          phrase('Wicks are too unclear to describe direction','Fitiller yönü söylemek için yeterince net değil');
      summary.push(direction + ' · ' + geometry.count + phrase(' visible candles', ' görünen mum'));
      if(geometry.range && s.axis!=='reading' && typeof s.prettyPrice==='function')
        summary.push(phrase('Approximate range in the image ','Görseldeki yaklaşık fiyat aralığı ') + geometry.range.map(s.prettyPrice).join('–'));
    }
    reading.hidden=working || !summary.length;
    if(reading.textContent!==summary.join('. ') + (summary.length ? '.' : '')) reading.textContent=summary.join('. ') + (summary.length ? '.' : '');

    const contextLabel=s.match==='match' ? s.matchContextCheck==='consistent' ?
      ' '+s.matchContextCount+phrase(' earlier candles are consistent too.', ' önceki mum da tutarlı.') :
      phrase(' Only one window checked; the date is unverified.', ' Yalnızca tek pencere denendi; tarih doğrulanmadı.') : '';
    const recovery = s.scanRecovery === 'weak' ? phrase(
      'The new area or colors did not reveal enough candle detail. The previous reading was kept. Try a wider area or another color mode. ',
      'Yeni alan veya renkler yeterli mum ayrıntısı vermedi. Önceki okuma korundu. Daha geniş bir alan veya başka bir renk modu dene. ') : s.scanRecovery === 'error' ? phrase(
      'The new scan did not finish. The previous reading was kept. You can try again. ',
      'Yeni tarama tamamlanamadı. Önceki okuma korundu. Tekrar deneyebilirsin. ') : '';
    const olderAnchor=s.match==='match'&&s.olderAnchor?phrase(
      ' The right-hand candles were not all readable; this comparison uses an earlier visible segment.',
      ' Sağdaki mumların tamamı okunamadı; karşılaştırma görseldeki daha önceki bir bölümü kullanıyor.'):'';
    const noteText = replacement + recovery + message + contextLabel + olderAnchor;
    if (note.textContent !== noteText) note.textContent = noteText;
    const matchText = s.match === 'match' ? (s.matchProvenance === 'same-source' ? phrase('Likely match', 'Olası eşleşme') : phrase('Similar only', 'Yalnızca benzer')) + (s.source ? ' · ' + s.source : '') :
      s.match === 'searching' ? phrase('Comparing…', 'Karşılaştırılıyor…') :
      s.match==='match-error'? (s.matchTimedOut?phrase('Search timed out','Arama zaman aşımına uğradı'):phrase('Search interrupted','Arama tamamlanamadı')):
      ['none', 'ambiguous', 'no-data', 'context-conflict', 'insufficient', 'timeframe', 'missingTimeframe', 'missingSymbol', 'monochrome'].includes(s.match) ? phrase('Not confirmed', 'Doğrulanamadı') :
      phrase('Not compared', 'Karşılaştırılmadı');
    const facts = [
      [phrase('Symbol', 'Sembol'), (s.symbol || (s.symbolReading==='conflict'?phrase('Conflicting symbols','Semboller çelişkili'):unknown)) + (s.manualSymbol ? phrase(' · selected', ' · elle seçildi') : s.symbol ? phrase(' · from image', ' · görselden') : '')],
      [phrase('Timeframe', 'Zaman dilimi'), unsupportedPeriod(s,phrase)||(s.minutes ? s.minutes + phrase(' min', ' dk') + (s.manualTime ? phrase(' · selected', ' · elle seçildi') : '') :
        s.timeframeReading==='conflict'?phrase('Conflicting timeframes','Zaman dilimleri çelişkili'):
        s.timeframeReading==='symbol-changed'?phrase('Not read for the selected symbol','Seçilen sembol için okunmadı'):
        s.candidateMinutes ? s.candidateMinutes + phrase(' min · not linked to symbol', ' dk · sembolle eşleşmedi') : unknown)],
      [phrase('Candle traces', 'Mum izleri'), s.bodies ? s.bodies + phrase(' bodies · ', ' gövde · ') + s.wicks + phrase(' wicks', ' fitil') +
        (s.cropped?phrase(' · selected area',' · seçili alan'):'') : unknown],
      [phrase('Price scale', 'Fiyat ölçeği'), s.axis === 'manual' ? phrase('Two manual price marks', 'Elle işaretlenen iki fiyat') :
        s.axis === 'auto' ? s.ticks + phrase(' labels · approximate', ' etiket · yaklaşık') :
        s.axis === 'reading' ? phrase('Reading…', 'Okunuyor…') :
        s.axisReason==='conflicting-scales'?phrase('Conflicting axes','Eksenler çelişkili'):
        s.axisReason==='insufficient'?phrase('Too few consistent labels','Yeterli tutarlı etiket yok'):
        s.axisReason==='timeout'?phrase('Reading timed out','Okuma zaman aşımına uğradı'):
        s.axisReason==='assets'?phrase('Automatic reader unavailable','Otomatik okuyucu başlatılamadı'):unknown],
      [phrase('History match', 'Geçmiş veri eşleşmesi'), matchText],
    ];
    rows.forEach(([key, value], i) => {
      key.textContent = facts[i][0];
      value.textContent = facts[i][1];
    });
    const displayedLines=s.imageLinesVisible&&s.detectedLayer;
    lines.hidden=working||!s.observedLines;
    lines.setAttribute('aria-pressed',String(Boolean(displayedLines)));
    lines.textContent=displayedLines?phrase('Hide high and low lines','Tepe ve dip çizgilerini gizle'):
      phrase('Show high and low lines','Tepe ve dip çizgilerini göster');
    exportButton.hidden=working||!s.canExport;
    exportButton.textContent=phrase('Download reading · JSON','Okumayı indir · JSON');
    exportButton.title=phrase('Reading evidence only, not the image file', 'Yalnızca okuma kanıtı, görsel dosyası dahil değil');
    const labels = {
      crop: s.selection ? ['Cancel area selection', 'Alan seçimini iptal et'] : ['Select candle area', 'Mum alanını seç'],
      calibrate: s.calibration ? ['Go to price marks', 'Fiyat işaretlerine git'] : ['Mark two prices', 'İki fiyatı işaretle'],
      identity: ['Choose symbol and timeframe', 'Sembol ve zaman dilimini seç'],
      match: ['match-error','no-data'].includes(s.match)?
        ['Retry history search','Geçmiş aramasını yeniden dene']:['Search history', 'Geçmişte ara'],
      archive: ['Open archive import settings', 'Arşiv aktarma ayarlarını aç'],
      review: ['View analysis details', 'Analiz ayrıntılarını gör'],
      'match-review': ['Open comparison chart', 'Kıyaslama grafiğini aç'],
      replace: ['Choose another image', 'Başka görsel seç'],
    };
    button.hidden = !action;
    if (action) {
      button.dataset.action = action;
      button.textContent = label(labels[action]);
    }
    jump.hidden=working||!s.visible||!s.bodies||['review','crop','calibrate','match-review'].includes(action);
    jump.textContent=phrase('See image on chart','Görseli grafikte aç');
    identity.hidden = working || action === 'identity';
    identity.textContent = phrase('Edit symbol / timeframe', 'Sembolü / zaman dilimini düzelt');
    scenarios.hidden = working || !s.structure || action === 'review';
    scenarios.textContent = phrase('View scenarios', 'Senaryoları gör');
    inspection.hidden = working || !s.traces || Boolean(s.inspection);
    inspection.textContent = phrase('Show detected candles', 'Algılanan mumları aç');
    legend.hidden = working || !s.traces || !s.inspection;
    if (!legend.hidden) {
      const range = s.inspectionRange ? ' · ' + s.inspectionRange.join(' → ') : '';
      const parts = [
        phrase('Green / pink = detected up / down bodies. Purple = unknown direction. Small points = no confirmed body.',
          'Yeşil / pembe = algılanan yükseliş / düşüş gövdeleri. Mor = yön belirsiz. Küçük noktalar = gövde okunmadı.'),
        s.inspectionRange ? phrase('Turquoise = price scale markers', 'Turkuaz = fiyat ölçeği işaretleri') + range + '.' :
          phrase('No confirmed price scale.', 'Doğrulanmış fiyat ölçeği yok.'),
      ];
      if (displayedLines && s.observedLines) parts.push(phrase(
        'Dots mark the measured wick tips; dashes are visual guides, not trade targets.',
        'Noktalar ölçülen fitil uçlarını, kesik çizgiler seviyelerini gösterir. Bunlar işlem hedefi değildir.'));
      if(displayedLines && s.observedLines && s.unpricedLines) parts.push(phrase(
        'A line without a number falls outside the readable price scale.',
        'Fiyat yazmayan çizgi, okunabilen fiyat ölçeğinin dışında kalıyor.'));
      if (s.gapCount) parts.push(s.gapCount + phrase(' amber marks show gaps between detected bodies, not proven missing candles.',
        ' sarı işaret algılanan gövdeler arasındaki boşlukları gösterir; mumun gerçekten eksik olduğunu kanıtlamaz.'));
      legend.textContent = parts.join(' ');
    }
  };
}

