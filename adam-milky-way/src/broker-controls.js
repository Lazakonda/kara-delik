const make = (tag, attrs) => Object.assign(document.createElement(tag), attrs);

function addInput(panel, id, label, placeholder, maxLength) {
  const wrapper = make('label', { className: 'broker-field', htmlFor: id });
  wrapper.append(make('span', { textContent: label }), make('input', {
    id, type: 'text', placeholder, maxLength, autocomplete: 'off', spellcheck: false,
  }));
  panel.append(wrapper);
}

export function mountBrokerControls(byId) {
  for (const id of ['lens', 'image-match-interval']) {
    const select = byId(id);
    if (select && !Array.from(select.options).some(option => option.value === '1')) {
      select.add(new Option('1m · CSV', '1'), id === 'lens' ? 0 : Math.min(1, select.options.length));
    }
  }
  const history = make('div', { className: 'broker-fields', id: 'broker-history-fields' });
  addInput(history, 'broker-archive-name', 'Broker / server (for MT5)', 'Exness Demo', 64);
  addInput(history, 'broker-archive-offset', 'Broker UTC offset (required for MT5)', '+03:00', 10);
  const open = make('button', { type: 'button', id: 'open-broker-archive', textContent: 'Open matching archive' });
  history.append(open);
  const file = byId('history-file');
  (file.closest('label') || file).before(history);

  const chart = make('div', { className: 'broker-fields', id: 'broker-chart-fields' });
  addInput(chart, 'broker-chart-name', 'Broker / server (for MT5)', 'Exness Demo', 64);
  addInput(chart, 'broker-chart-offset', 'Broker UTC offset (required for MT5)', '+03:00', 10);
  const csv = byId('csv');
  (csv.closest('label') || csv).before(chart);

  const screenshot = make('div', { className: 'broker-fields' });
  addInput(screenshot, 'broker-image-name', 'Screenshot broker / server', 'Exness Demo', 64);
  byId('image-match-scope').append(screenshot);
}

export function localizeBrokerControls(byId, phrase) {
  for (const id of ['lens', 'image-match-interval']) {
    const option = [...byId(id).options].find(item => item.value === '1');
    if (option) option.textContent = phrase('1 min · CSV', '1 dk · CSV');
  }
  const labels = {
    'broker-archive-name': ['Broker / server (for MT5)', 'Aracı kurum / sunucu (MT5 için)'],
    'broker-archive-offset': ['Broker UTC offset (required for MT5)', 'Aracı kurum UTC farkı (MT5 için zorunlu)'],
    'broker-chart-name': ['Broker / server (for MT5)', 'Aracı kurum / sunucu (MT5 için)'],
    'broker-chart-offset': ['Broker UTC offset (required for MT5)', 'Aracı kurum UTC farkı (MT5 için zorunlu)'],
    'broker-image-name': ['Screenshot broker / server', 'Görseldeki aracı kurum / sunucu'],
  };
  for (const [id, text] of Object.entries(labels)) byId(id).previousElementSibling.textContent = phrase(...text);
  byId('open-broker-archive').textContent = phrase('Open matching archive', 'Bu arşivin grafiğini aç');
}
