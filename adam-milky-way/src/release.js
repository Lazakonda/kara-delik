// Numeric cache revision is separate from the user-facing semantic version.
export const releaseVersion = '99685';
export const releaseLabel = '5.0.51';

export function terminalLanguage(saved, browserLanguage) {
  if(saved==='tr'||saved==='en')return saved;
  return /^tr(?:-|$)/i.test(String(browserLanguage??''))?'tr':'en';
}

// The sealed terminal payload is not edited or re-encrypted during a UI release.
// Only version the two local, reviewed entry assets when that payload is opened.
export function bustTerminalAssets(html, version = releaseVersion) {
  if (!/^\d{1,8}$/.test(version)) throw new Error('invalid release version');
  return html.replace(/(<script\b[^>]*?\ssrc\s*=\s*|<link\b[^>]*?\shref\s*=\s*)(["'])((?:\.\/)?src\/observatory\.(?:js|css))(?:\?v=\d+)?\2/gi,
    (_, attribute, quote, path) => attribute + quote + path + '?v=' + version + quote);
}

// This style is parsed before legacy CSS or markup. Keep the private workspace
// covered until the current chart has mounted, even when modules are slow.
const startStyle = `<style id="adam-entry-style">
html[data-adam-starting],html[data-adam-starting] body{background:#141517!important;color-scheme:dark}
html[data-adam-starting] body>:not(#adam-entry-wait){visibility:hidden!important;opacity:0!important;pointer-events:none!important}
#adam-entry-wait{display:none}
html[data-adam-starting] #adam-entry-wait{overflow:auto;position:fixed!important;inset:0!important;z-index:2147483647;display:grid;place-content:center;text-align:center;gap:16px;background:#141517;color:#b8bfc7;font:440 14px/1.5 system-ui,sans-serif;padding:24px}
#adam-entry-brand{display:flex;align-items:center;justify-content:center;gap:6px;min-height:34px;color:#98ddce}
#adam-entry-brand i{display:block;width:5px;height:13px;border:1px solid currentColor;border-radius:1px;position:relative}
#adam-entry-brand i::before{content:'';position:absolute;inline-size:1px;block-size:22px;background:currentColor;inset-block-start:-5px;inset-inline-start:1px}
#adam-entry-brand i:nth-child(2){translate:0 4px}#adam-entry-brand i:nth-child(3){translate:0 -4px}
#adam-entry-brand b{padding-inline-start:12px;margin-inline-start:8px;border-inline-start:1px solid #383e42;color:#edf0f2;font-weight:620;letter-spacing:.13em}
@media(prefers-reduced-motion:no-preference){
 #adam-entry-wait:not(:has(#adam-entry-status[data-phase])) #adam-entry-brand i{animation:adam-entry-tick 1.25s ease-in-out infinite alternate}
 #adam-entry-brand i:nth-child(2){animation-delay:.16s}#adam-entry-brand i:nth-child(3){animation-delay:.31s}
}
@keyframes adam-entry-tick{from{opacity:.28}to{opacity:1}}
#adam-entry-status{max-inline-size:32em;text-wrap:balance}
#adam-entry-retry:focus-visible{outline:2px solid #98ddce;outline-offset:3px}
#adam-entry-retry[hidden]{display:none!important}
#adam-entry-retry{justify-self:center;min-height:44px;padding:8px 18px;color:#eceef0;background:#242528;border:1px solid #484a4d;border-radius:9px;font:inherit}
</style>`;

export function prepareTerminalBoot(html, { turkish = false, version = releaseVersion, timeout = 90000, slowAfter = 10000 } = {}) {
  const shell = bustTerminalAssets(html, version).replace(
    /(<meta\b[^>]*\bname=["']viewport["'][^>]*\bcontent=["'])([^"']*)(["'])/i,
    (tag, open, content, close) => /interactive-widget\s*=/i.test(content) ? tag :
      open + content + ', interactive-widget=resizes-content' + close);
  if (/\sdata-adam-starting(?:\s|>)/i.test(shell)) return shell;
  if (!/<html\b[^>]*>/i.test(shell) || !/<head\b[^>]*>/i.test(shell) || !/<body\b[^>]*>/i.test(shell)) return shell;
  const missionCss = Number(version) >= 75 ? '<link rel="stylesheet" href="src/mission-shell.css?v=' + version + '">' : '';
  const message = turkish ? 'Yükleniyor…' : 'Loading…';
  const failureCopy = turkish ? {
    files:'Grafik yüklenemedi: açılış dosyalarından biri alınamadı (AÇ-01).',
    startup:'Grafik açılırken uygulama hatası oluştu (AÇ-02).',
    offline:'Bağlantı kesildi. Bağlantı gelirse açılış yeniden kontrol edilecek (AÇ-04).',
    offlineFailed:'Bağlantı kesildi ve açılış dosyası alınamadı. Bağlantı geldikten sonra tekrar dene (AÇ-04).',
  } : {
    files:'The chart could not load: a startup file was unavailable (BOOT-01).',
    startup:'The application encountered an error while starting the chart (BOOT-02).',
    offline:'Connection lost. Startup will be checked again when you are back online (BOOT-04).',
    offlineFailed:'Connection lost and a startup file did not load. Retry after reconnecting (BOOT-04).',
  };
  const retry = turkish ? 'Giriş ekranına dön' : 'Return to sign-in';
  const delay = Number.isFinite(timeout) ? Math.max(500, Math.min(120000, Math.round(timeout))) : 90000;
  const slowDelay = Math.min(delay, Number.isFinite(slowAfter) ? Math.max(200, Math.round(slowAfter)) : 10000);
  const slow = turkish ? 'Grafik hâlâ yükleniyor. Bağlantı yavaşsa biraz daha sürebilir.' : 'The chart is still loading. On a slow connection this can take longer.';
  const stalled = turkish ? 'Grafik zamanında açılmadı. Bekleyebilir veya tekrar deneyebilirsin (AÇ-03).' : 'The chart took too long. You can keep waiting or retry (BOOT-03).';
  // Every interpolated value is one of the fixed phrases above or a bounded number.
  const gate = `<div id="adam-entry-wait" lang="${turkish ? 'tr' : 'en'}"><div id="adam-entry-brand" aria-hidden="true"><i></i><i></i><i></i><b>ADAM</b></div><span id="adam-entry-status" role="status">${message}</span><button id="adam-entry-retry" type="button" hidden>${retry}</button></div><script>
  (() => {
    const retry = document.getElementById('adam-entry-retry');
    const status = document.getElementById('adam-entry-status');
    retry.addEventListener('click', () => location.reload());
    const copy=${JSON.stringify(failureCopy)};
    let failure='', elapsed='loading';
    const loading=()=>document.documentElement.hasAttribute('data-adam-starting')&&status.isConnected;
    const sync=(focus=false)=>{
      if(!loading())return;
      const offline=navigator.onLine===false;
      const phase=offline?(failure==='files'?'offline-failed':'offline'):failure||elapsed;
      const messages={loading:${JSON.stringify(message)},slow:${JSON.stringify(slow)},stalled:${JSON.stringify(stalled)},
        files:copy.files,startup:copy.startup,offline:copy.offline,'offline-failed':copy.offlineFailed};
      if(status.dataset.phase===phase)return;
      if(phase==='loading')delete status.dataset.phase;else status.dataset.phase=phase;
      status.textContent=messages[phase];
      retry.hidden=phase==='loading'||(phase==='offline'&&!failure);
      if(focus&&!retry.hidden&&(document.activeElement===document.body||document.activeElement===retry))retry.focus();
    };
    const terminalScript=(src,allowDependency=false)=>{
      if(typeof src!=='string'||!src)return false;
      try{
        const u=new URL(src,location.href);
        const own=new URL('src/',location.href);
        if(u.origin!==own.origin)return false;
        if(!allowDependency)return u.pathname===own.pathname+'observatory.js';
        const name=u.pathname.slice(own.pathname.length);
        return u.pathname.startsWith(own.pathname)&&/^[a-z0-9.-]+[.]js$/i.test(name);
      }catch{return false;}
    };
    const recordFailure=kind=>{
      if(!loading())return;
      if(failure!=='startup')failure=kind;
      sync(true);
    };
    document.addEventListener('error',event=>{
      const asset=event.target;
      if(asset?.tagName==='SCRIPT'&&terminalScript(asset.src))recordFailure('files');
    },true);
    window.addEventListener('error',event=>{if(terminalScript(event.filename,true))recordFailure('startup');});
    for(const event of ['offline','online'])window.addEventListener(event,()=>sync());
    setTimeout(() => { elapsed='slow';sync(); }, ${slowDelay});
    setTimeout(() => { elapsed='stalled';sync(); }, ${delay});
    sync();
  })();
  </script>`;
  return shell
    .replace(/<html\b/i, '<html data-adam-starting')
    .replace(/<head\b[^>]*>/i, head => head + startStyle)
    .replace(/<\/head>/i, '<link rel="stylesheet" href="src/classic-quality.css?v=' + version + '">' + missionCss + '</head>')
    .replace(/<body\b[^>]*>/i, body => body + gate);
}

export function finishTerminalBoot(doc = document) {
  doc.documentElement.removeAttribute('data-adam-starting');
  doc.getElementById('adam-entry-wait')?.remove();
  doc.getElementById('adam-entry-style')?.remove();
}
