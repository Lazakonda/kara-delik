import { prepareTerminalBoot, terminalLanguage, warmChartImports } from './release.js?v=100080';

const form = document.getElementById('access-form');
const passwordInput = document.getElementById('access-password');
const unlock = document.getElementById('access-submit');
const reveal = document.getElementById('access-reveal');
const languageButton = document.getElementById('access-language');
const status = document.getElementById('access-status');
const payloadUrl = new URL('./terminal.v31.enc.json', import.meta.url);
let savedLanguage;
try { savedLanguage = localStorage.getItem('adam-language'); } catch {}
let turkish = terminalLanguage(savedLanguage, navigator.language) === 'tr';
let code = '';
let pending = false;
let warmupAttempted = false;
let loginGalaxy, motionOff=false;
function syncLoginMotion() {
  if (!loginGalaxy) return;
  if (motionOff || pending || form.contains(document.activeElement)) loginGalaxy?.pause();
  else loginGalaxy?.resume();
}
const loginCanvas = document.getElementById('access-galaxy');
// Do not make sign-in depend on optional scene modules when there is no galaxy.
if (loginCanvas) Promise.all([
  import('./motion-preference.js?v=99150'),
  import('./galaxy-scene.js?v=99186')
]).then(([{readMotionPreference,sceneMotionKey},{mountGalaxyScene}])=>{
  if(!loginCanvas.isConnected)return;
  try{motionOff=readMotionPreference(localStorage);}catch{}
  loginGalaxy=mountGalaxyScene(loginCanvas);
  syncLoginMotion();
  form.addEventListener('focusin', syncLoginMotion);
  form.addEventListener('focusout', () => queueMicrotask(syncLoginMotion));
  globalThis.addEventListener?.('storage',event=>{
    if(event.key!==null&&event.key!==sceneMotionKey)return;
    try{
      if(event.storageArea!==localStorage)return;
      motionOff=readMotionPreference(localStorage);
      if(loginCanvas.isConnected)syncLoginMotion();
    }catch{}
  });
}).catch(()=>{});

const phrase = (en, tr) => turkish ? tr : en;
const bytes = (value) => Uint8Array.from(atob(value), (character) => character.charCodeAt(0));

function updateLabels() {
  document.documentElement.lang = phrase('en', 'tr');
  document.querySelectorAll('[data-tr]').forEach((node) => {
    node.dataset.en ??= node.textContent;
    node.textContent = phrase(node.dataset.en, node.dataset.tr);
  });
  languageButton.textContent = phrase('TR', 'EN');
  languageButton.setAttribute('aria-label', phrase('Türkçe', 'English'));
  document.getElementById('access-preview')?.setAttribute('href',phrase('preview.html','preview.html#turkce'));
  updateReveal();
  updateStatus();
}

function updateReveal() {
  const shown = passwordInput.type === 'text';
  reveal.textContent = shown ? phrase('Hide', 'Gizle') : phrase('Show', 'Göster');
  reveal.setAttribute('aria-label', shown ? phrase('Hide password', 'Parolayı gizle') : phrase('Show password', 'Parolayı göster'));
}

function updateStatus() {
  const messages = {
    loading: phrase('Opening the terminal…', 'Terminal açılıyor…'),
    invalid: phrase('Incorrect password.', 'Parola yanlış.'),
    offline: phrase('You are offline. Reconnect and try again.', 'Çevrimdışısın. Bağlanıp tekrar dene.'),
    reconnected: phrase('Your browser is back online. Try signing in again.', 'Tarayıcın tekrar çevrimiçi. Giriş yapmayı tekrar dene.'),
    unavailable: phrase('The terminal could not load. Check your connection and try again.', 'Terminal yüklenemedi. Bağlantını kontrol edip tekrar dene.'),
    unsupported: phrase('Open this page over HTTPS in a browser with Web Crypto.', 'Bu sayfayı Web Crypto destekli bir tarayıcıda HTTPS üzerinden aç.'),
  };
  const message=messages[code]||'';
  if(status.textContent!==message)status.textContent=message;
  status.setAttribute('data-state',code);
}

// A connection event only updates a previous offline notice. The server
// may still be unavailable; retrying sign-in remains a user action.
function refreshOfflineNotice() {
  if (pending || (code !== 'offline' && code !== 'reconnected')) return;
  const next = navigator.onLine === false ? 'offline' : 'reconnected';
  if (next === code) return;
  code = next;
  updateStatus();
}
globalThis.addEventListener?.('online', refreshOfflineNotice);
globalThis.addEventListener?.('offline', refreshOfflineNotice);

languageButton.addEventListener('click', () => {
  turkish = !turkish;
  try { localStorage.setItem('adam-language', phrase('en', 'tr')); } catch {}
  updateLabels();
});
function maskPassword(){
  if(passwordInput.type!=='text')return;
  passwordInput.type='password';updateReveal();
}
reveal.addEventListener('click', () => {
  const start=passwordInput.selectionStart,end=passwordInput.selectionEnd;
  passwordInput.type = passwordInput.type === 'password' ? 'text' : 'password';
  updateReveal();
  passwordInput.focus({preventScroll:true});
  if(Number.isInteger(start)&&Number.isInteger(end))passwordInput.setSelectionRange(start,end);
});
form.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&passwordInput.type==='text'){event.preventDefault();maskPassword();}
});
// Use the destination rather than a null focusout.relatedTarget: some
// touch browsers blur the input before a tap on Hide reaches its button.
function maskOutsideForm(event){
  if(passwordInput.type==='text'&&!form.contains(event.target))maskPassword();
}
document.addEventListener?.('focusin',maskOutsideForm,true);
document.addEventListener?.('pointerdown',maskOutsideForm,true);
globalThis.addEventListener?.('blur',maskPassword);
document.addEventListener?.('visibilitychange',()=>{if(document.hidden)maskPassword();});
globalThis.addEventListener?.('pagehide',maskPassword);
passwordInput.addEventListener('input', () => {
  if (pending || code === 'unsupported') return;
  passwordInput.removeAttribute('aria-invalid');
  // One speculative request per page. After an outage, only an explicit
  // submit should retry, not each edit to the password field.
  if (!warmupAttempted && passwordInput.value && globalThis.crypto?.subtle && navigator.onLine !== false) {
    warmupAttempted = true;
    void readPayload().catch(()=>{});
  }
  // Ordinary typing changes neither the static copy nor the live region.
  if (code) {
    code = '';
    updateStatus();
  }
});

const maxTerminalPayloadBytes = 1024 * 1024;
async function readTerminalJson(response, limit = maxTerminalPayloadBytes) {
  const length = response.headers.get('Content-Length');
  if (length !== null && Number(length) > limit) throw new Error('Terminal payload is too large');
  const reader = response.body?.getReader();
  if (!reader) throw new Error('Terminal payload is unavailable');
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let size = 0, text = '', finished = false;
  try {
    while (true) {
      const {value, done} = await reader.read();
      if (done) { finished = true; break; }
      size += value.byteLength;
      if (size > limit) throw new Error('Terminal payload is too large');
      text += decoder.decode(value, {stream:true});
    }
    return JSON.parse(text + decoder.decode());
  } finally {
    if (!finished) void reader.cancel().catch(()=>{});
    reader.releaseLock();
  }
}

let payloadPromise;
function readPayload() {
  if (!payloadPromise) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    payloadPromise = (async () => fetch(payloadUrl, { signal: controller.signal }))().then(async (response) => {
      if (!response.ok) throw new Error('Could not load terminal');
      const payload = await readTerminalJson(response);
      if (payload.format !== 1) throw new Error('Unsupported terminal format');
      const [salt, iv, ciphertext] = [payload.salt, payload.iv, payload.ciphertext].map(bytes);
      if (salt.length !== 16 || iv.length !== 12 || ciphertext.length < 32) throw new Error('Invalid terminal payload');
      return { salt, iv, ciphertext };
    }).catch((error) => {
      controller.abort();
      payloadPromise = null;
      throw error;
    }).finally(() => clearTimeout(timer));
  }
  return payloadPromise;
}

async function openTerminal(password, { salt, iv, ciphertext }) {
  const raw = new TextEncoder().encode(password);
  const base = await crypto.subtle.importKey('raw', raw, 'PBKDF2', false, ['deriveKey']);
  raw.fill(0);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 },
    base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const clear = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
  return new TextDecoder('utf-8', { fatal: true }).decode(clear);
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (pending || !passwordInput.value || !globalThis.crypto?.subtle) return;
  const submittedPassword = passwordInput.value;
  pending = true;
  loginGalaxy?.pause();
  passwordInput.readOnly = true;
  passwordInput.type = 'password';
  reveal.disabled = true;
  unlock.disabled = true;
  form.setAttribute('aria-busy', 'true');
  code = 'loading';
  updateReveal();
  updateStatus();
  try {
    if (navigator.onLine === false && !payloadPromise) throw new Error('Offline');
    const payload = await readPayload();
    const html = await openTerminal(submittedPassword, payload);
    passwordInput.value = '';
    const warm=await warmChartImports();
    const boot=prepareTerminalBoot(html,{turkish,warm});
    loginGalaxy?.destroy();
    // Keep diagnostics for late failures in the chart's large module graph.
    try{globalThis.performance?.setResourceTimingBufferSize?.(768);}catch{}
    document.open();
    document.write(boot);
    document.close();
  } catch (error) {
    code = error?.name === 'OperationError' ? 'invalid' : navigator.onLine === false ? 'offline' : 'unavailable';
    if (code === 'invalid') {
      passwordInput.value = '';
      passwordInput.setAttribute('aria-invalid', 'true');
    }
    updateStatus();
  } finally {
    pending = false;
    passwordInput.readOnly = false;
    unlock.disabled = false;
    reveal.disabled = false;
    form.removeAttribute('aria-busy');
    // Restore the usual recovery action only if the user is still here.
    // A disabled submit button can temporarily leave focus on the page root.
    const active = document.activeElement;
    if (!document.hidden && [document.body, document.documentElement, passwordInput, unlock].includes(active)) {
      if (code === 'invalid') passwordInput.focus();
      else if (code === 'offline' || code === 'unavailable') unlock.focus();
    }
    syncLoginMotion();
  }
});

if (globalThis.crypto?.subtle) unlock.disabled = false;
else {
  code = 'unsupported';
  passwordInput.disabled = true;
  reveal.disabled = true;
  unlock.disabled = true;
  const intro = document.querySelector('.access-intro');
  if (intro) {
    intro.dataset.en = 'You can still view the example analysis.';
    intro.dataset.tr = 'Örnek analizi yine de görebilirsin.';
  }
}
updateLabels();
