const el = (tag, text = '') => Object.assign(document.createElement(tag), { textContent: text });

function controls(role, callbacks) {
  const region = el('section');
  region.className = 'data-audit-card';
  region.setAttribute('aria-labelledby', 'data-preview-' + role);
  const heading = el('h3');
  heading.id = 'data-preview-' + role;
  const body = el('p');
  const details = el('ul');
  const buttons = el('div');
  const items = {};
  for (const key of ['accept','cancel','export','undo']) {
    const button = el('button');
    button.type = 'button';
    button.addEventListener('click', () => callbacks[key]?.(role));
    buttons.append(button);
    items[key] = button;
  }
  region.append(heading, body, details, buttons);
  return { region, heading, body, details, items };
}

export function mountDataAudit(byId, callbacks) {
  const preview = Object.fromEntries(['chart','archive'].map(role => {
    const c = controls(role, callbacks);
    const input = byId(role === 'chart' ? 'csv' : 'history-file');
    (input.closest('label') || input).after(c.region);
    c.region.hidden = true;
    return [role,c];
  }));
  const source = el('section');
  source.className = 'data-audit-card';
  source.hidden = true;
  const provenance = el('p');
  const details = el('details');
  const caption = el('summary');
  const context = el('ul');
  details.append(caption, context);
  details.addEventListener('toggle', () => callbacks.context?.());
  source.append(provenance, details);
  byId('chart-context').after(source);

  const matching = el('section');
  matching.className = 'data-audit-card';
  matching.hidden = true;
  const matchTitle = el('h3');
  const matchNote = el('p');
  const matchRows = el('ol');
  matching.append(matchTitle, matchNote, matchRows);
  byId('image-match-status').after(matching);

  return { preview, source, provenance, details, caption, context, matching, matchTitle, matchNote, matchRows };
}

export function updateImportAudit(control, pending, undo, phrase, utc) {
  if (!control) return;
  const { region, heading, body, details, items } = control;
  region.hidden = !pending && !undo;
  if (region.hidden) return;
  heading.textContent = pending ? phrase('Check CSV before importing', 'İçe aktarmadan önce CSV’yi kontrol et') :
    phrase('Last archive import', 'Son arşiv aktarımı');
  body.textContent = pending
    ? [pending.symbol, pending.interval + phrase(' min',' dk'), pending.label || phrase('source not declared','kaynak belirtilmedi'),
       phrase('offset for unzoned timestamps','saat dilimi yazmayan satırlar için UTC farkı') + ': ' + pending.zone].join(' · ')
    : [undo.symbol, undo.interval + phrase(' min',' dk'), undo.label || phrase('source not declared','kaynak belirtilmedi')].join(' · ');
  const p = pending?.plan;
  const values = p ? [
    phrase('Rows in files: ', 'Dosyadaki mumlar: ') + utc(p.incomingExtent[0]) + ' → ' + utc(p.incomingExtent[1]),
    phrase('Resulting range: ', 'Aktarım sonrası aralık: ') + utc(p.extent[0]) + ' → ' + utc(p.extent[1]),
    p.newBars + phrase(' new · ', ' yeni · ') + p.unchanged + phrase(' unchanged · ', ' değişmedi · ') +
      p.duplicates + phrase(' duplicates · ', ' tekrar · ') + p.openRows + phrase(' unclosed rows skipped', ' kapanmamış mum atlandı'),
    p.gaps + phrase(' gaps (including market closures) · ', ' boşluk (piyasa kapanışları dahil) · ') + p.missing +
      phrase(' missing time slots', ' boş zaman dilimi'),
    p.changed + phrase(' stored candles would be replaced', ' kayıtlı mum değişecek') +
      (p.conflicts.length ? ' · ' + p.conflicts.map(utc).join(', ') : ''),
    ...(p.batchConflicts ? [phrase('Conflicting rows in the selected files. Separate or correct the files to continue.',
      'Seçili dosyalar arasında çelişkili satırlar var. Devam etmek için dosyaları ayır veya düzelt.')] : []),
  ] : [phrase('Undo only applies to the last import this session, and only if the same archive is unchanged.',
    'Geri alma, yalnızca bu oturumdaki son aktarım için ve aynı arşiv değişmediyse çalışır.')];
  details.replaceChildren(...values.map(value => el('li', value)));
  items.accept.hidden = !pending;
  items.accept.disabled = Boolean(pending?.busy || p?.batchConflicts);
  items.accept.textContent = p?.changed ? phrase('Replace listed rows and save', 'Belirtilen satırları değiştir ve kaydet') : phrase('Confirm import', 'Aktarımı onayla');
  items.cancel.hidden = !pending;
  items.cancel.disabled = Boolean(pending?.busy);
  items.cancel.textContent = phrase('Cancel', 'İptal');
  items.export.hidden = !((pending??undo)?.before?.length);
  items.export.textContent = phrase('Download pre-import CSV', 'Aktarım öncesi CSV’yi indir');
  items.undo.hidden = Boolean(pending || !undo);
  items.undo.disabled = Boolean(undo?.busy);
  items.undo.textContent = phrase('Undo this import', 'Bu aktarımı geri al');
}

export function updateMatchAudit(ui, result, phrase, utc) {
  ui.matching.hidden = !result || !['match','ambiguous','none','no-data'].includes(result.state);
  if (ui.matching.hidden) return;
  const percent = value => Math.round(value * 100) + '%';
  ui.matchTitle.textContent = phrase('Historical comparison evidence', 'Geçmiş eşleştirme kanıtı');
  const details = result.search;
  ui.matchNote.textContent = details ? details.checked + phrase(' cadence-fit windows checked · ', ' zaman aralığı uygun pencere incelendi · ') +
    details.matches + phrase(' candidate dates · lower error is closer; not a probability.', ' aday tarih · düşük hata daha yakın demektir; olasılık değildir.') : '';
  ui.matchRows.replaceChildren(...(result.candidates ?? []).map(candidate => el('li', [
    utc(candidate.start) + ' → ' + utc(candidate.end), candidate.label,
    candidate.agreement + '/' + candidate.count + phrase(' directions', ' mum yönü'),
    percent(candidate.error) + phrase(' normalized OHLC error', ' normalize OHLC hatası'),
  ].join(' · '))));
}

export function updateProvenance(ui, badge, context, phrase, utc, formatPrice) {
  ui.source.hidden = !badge;
  if (!badge) return;
  const modes = {
    replay: phrase('Replay cutoff', 'Mum tekrarı kesiti'),
    history: phrase('Historical view', 'Geçmiş görünüm'),
    archive: phrase('Local archive, not live', 'Yerel arşiv, canlı değil'),
    stale: phrase('Stale · last known data', 'Veri eski · bilinen son veri'),
    live: phrase('Latest received close', 'Alınan son kapanış'),
  };
  ui.provenance.textContent = [badge.source, modes[badge.kind], utc(badge.closedAt)].filter(Boolean).join(' · ');
  ui.caption.textContent = phrase('Same-source H4 / H1 / M1 context', 'Aynı kaynaklı H4 / H1 / M1 bağlamı');
  if (!ui.details.open) return;
  const label = minutes => ({240:'H4',60:'H1',1:'M1'})[minutes];
  ui.context.replaceChildren(...(context?.length ? context.map(row => {
    const suffix = row.kind === 'pending' ? phrase('Checking same-source candles…','Aynı kaynaklı mumlar kontrol ediliyor…') :
      row.kind === 'unavailable' ? phrase('Archive could not be read. Close and reopen this section to retry.',
        'Arşiv okunamadı. Tekrar denemek için bu bölümü kapatıp aç.') :
      row.kind === 'missing' ? phrase('No same-source candles at this cutoff', 'Bu kesitte aynı kaynaktan mum yok') :
      utc(row.closedAt) + ' · ' + (row.kind === 'gap' ? phrase('Gap; last known close', 'Boşluk; bilinen son kapanış') :
        phrase('Aligned close', 'Hizalı kapanış')) + ' ' + formatPrice(row.close);
    return el('li', label(row.minutes) + ' · ' + suffix);
  }) : [el('li', phrase('Checking same-source candles…','Aynı kaynaklı mumlar kontrol ediliyor…'))]));
}
