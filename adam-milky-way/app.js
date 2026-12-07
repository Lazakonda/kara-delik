const lock = document.querySelector('#lock');
const app = document.querySelector('#app');
const form = document.querySelector('#unlock-form');
const message = document.querySelector('#lock-message');
const toast = document.querySelector('#toast');
const scanButton = document.querySelector('#scan-button');
const spider = document.querySelector('#spider');
const statusLabel = document.querySelector('#status-label');
const uploadInput = document.querySelector('#chart-upload');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const value = document.querySelector('#password').value;
  if (value === 'adam') {
    lock.classList.add('unlocking');
    setTimeout(() => { lock.classList.add('hidden'); app.classList.remove('hidden'); }, 700);
  } else {
    message.textContent = 'Access code not recognised · try adam for preview';
    message.classList.add('error');
    document.querySelector('#password').animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], { duration: 260 });
  }
});

function showToast(text) {
  toast.innerHTML = `${text} <span>✦</span>`;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2600);
}

function runScan() {
  spider.classList.add('scanning');
  statusLabel.textContent = 'ADAM IS SCANNING';
  document.querySelector('#chart-scan').classList.add('active');
  showToast('ADAM is scanning the constellation');
  setTimeout(() => {
    spider.classList.remove('scanning');
    statusLabel.textContent = 'OBSERVATORY ONLINE';
    document.querySelector('#chart-scan').classList.remove('active');
    showToast('Scenario mapped · buyers have the edge');
  }, 2600);
}

scanButton.addEventListener('click', runScan);
document.querySelector('#focus-button').addEventListener('click', () => { document.querySelector('.scenario').animate([{ boxShadow: '0 0 0 0 rgba(169,245,210,0)' }, { boxShadow: '0 0 0 12px rgba(169,245,210,.18)' }, { boxShadow: '0 0 0 0 rgba(169,245,210,0)' }], { duration: 900 }); showToast('Primary scenario focused'); });

document.querySelectorAll('#upload-button, #upload-button-2').forEach((button) => button.addEventListener('click', () => uploadInput.click()));
uploadInput.addEventListener('change', () => { if (uploadInput.files.length) showToast(`${uploadInput.files[0].name} received · vision analysis queued`); });

document.querySelectorAll('#mode-tabs button').forEach((button) => button.addEventListener('click', () => {
  document.querySelectorAll('#mode-tabs button').forEach((item) => item.classList.remove('active'));
  button.classList.add('active');
  const mode = button.dataset.mode;
  const labels = { scalp: ['Scalp lens active', 'Fast structure · 15m execution map'], day: ['Day trade lens active', 'Session context · 1H directional map'], swing: ['Swing lens active', 'Higher-timeframe draw · 4H structure map'] };
  showToast(labels[mode][0]);
  document.querySelector('#read-copy').textContent = labels[mode][1] + '. ADAM is recalibrating the scenario.';
}));

document.querySelector('#lang-toggle').addEventListener('click', (event) => { event.currentTarget.textContent = event.currentTarget.textContent === 'TR' ? 'EN' : 'TR'; showToast(event.currentTarget.textContent === 'EN' ? 'Turkish lens selected' : 'English lens selected'); });
document.querySelector('#theme-toggle').addEventListener('click', () => { document.body.classList.toggle('warm-mode'); showToast('Observatory palette adjusted'); });


