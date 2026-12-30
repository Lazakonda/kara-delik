const key = 'adam-milky-way-last-workspace-v1';
const minutes = new Set(['1', '5', '15', '30', '60', '120', '240', '480', '720', '1440']);
const periodLabel=(value,phrase)=>value==='1440'?phrase('1 day','1 gün'):
  Number(value)>=60?Number(value)/60+phrase(' h',' sa'):value+phrase(' min',' dk');
export function validateWorkspace(value, known) {
  if (!value || typeof value.symbol !== 'string' || !known(value.symbol) || !minutes.has(value.interval)) return null;
  return { symbol: value.symbol, interval: value.interval,
    broker: typeof value.broker === 'string' ? value.broker.trim().slice(0, 80) : '' };
}
export function loadWorkspace(storage, known) {
  try { return validateWorkspace(JSON.parse(storage.getItem(key) ?? 'null'), known); } catch { return null; }
}
export function saveWorkspace(storage, value, known) {
  try {
    const entry = validateWorkspace(value, known);
    if (!entry) return false;
    storage.setItem(key, JSON.stringify(entry));
    return true;
  } catch { return false; }
}

export function mountWorkspaceShortcuts(anchor, { upload, restore, favorites, journal, release }) {
  if (!anchor) return () => {};
  const panel = Object.assign(document.createElement('nav'), { className: 'workspace-shortcuts' });
  const label = Object.assign(document.createElement('span'), { className: 'workspace-shortcuts-label' });
  const intro = Object.assign(document.createElement('span'), { className: 'workspace-shortcuts-intro' });
  const heading = Object.assign(document.createElement('span'), { className: 'workspace-shortcuts-heading' });
  heading.append(label, intro);
  const version = Object.assign(document.createElement('small'), { className: 'workspace-release' });
  const actions = Object.assign(document.createElement('div'), { className: 'workspace-actions' });
  const button = (action, parent = actions) => {
    const item = Object.assign(document.createElement('button'), { type: 'button' });
    item.addEventListener('click', action);
    parent.append(item);
    return item;
  };
  const uploadButton = typeof upload === 'function' ? button(upload) : null;
  const resumeButton = button(restore);
  const status = Object.assign(document.createElement('small'), { className: 'workspace-status' });
  status.setAttribute('role', 'status');
  status.hidden = true;
  const more = Object.assign(document.createElement('details'), { className: 'workspace-more' });
  const moreLabel = document.createElement('summary');
  moreLabel.className = 'scan-disclosure-label';
  const moreActions = Object.assign(document.createElement('div'), { className: 'workspace-more-actions' });
  const favoriteButton = button(favorites, moreActions);
  const journalButton = typeof journal === 'function' ? button(journal, moreActions) : null;
  const guide = Object.assign(document.createElement('details'), { className: 'workspace-guide' });
  const summary = document.createElement('summary');
  const explanation = document.createElement('p');
  guide.append(summary, explanation);
  more.append(moreLabel, moreActions, guide);
  panel.append(heading, actions, version, status, more);
  anchor.before(panel);
  const update = (phrase, last) => {
    const name = phrase('Chart workspace', 'Grafik çalışma alanı');
    panel.setAttribute('aria-label', name);
    label.textContent = name;
    intro.textContent = phrase('Upload a chart and see what was read.', 'Grafiğini yükle, ne okunduğunu gör.');
    if (uploadButton) uploadButton.textContent = phrase('Upload chart', 'Grafik yükle');
    resumeButton.textContent = last ? phrase('Resume ', 'Devam et: ') + last.symbol + ' · ' + periodLabel(last.interval,phrase) :
      phrase('No previous chart', 'Önceki grafik yok');
    resumeButton.hidden = !last;
    resumeButton.disabled = !last;
    moreLabel.textContent = phrase('Workspace tools', 'Çalışma araçları');
    favoriteButton.textContent = phrase('Favorites', 'Favoriler');
    if (journalButton) journalButton.textContent = phrase('Saved research', 'Kayıtlı çalışmalar');
    version.textContent = phrase('Release ', 'Sürüm ') + release;
    summary.textContent = phrase('Reading guide', 'Okuma kılavuzu');
    explanation.textContent = phrase(
      'Upload a chart, inspect candle evidence, choose the matching source, then save the result. Scenario lines are estimates, not orders. Use local backup before clearing browser data.',
      'Grafiği yükle, mum izlerini denetle, eşleşen veri kaynağını seç ve sonucu kaydet. Senaryo çizgileri tahmindir, emir değildir. Tarayıcı verilerini silmeden önce yerel yedek al.');
  };
  update.setStatus = text => {
    status.textContent = text;
    status.hidden = !text;
  };
  return update;
}
