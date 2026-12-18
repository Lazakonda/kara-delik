// Numeric cache revision is separate from the user-facing semantic version.
export const releaseVersion = '99573';
export const releaseLabel = '1.4.433';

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
html[data-adam-starting],html[data-adam-starting] body{background:#080b15!important;color-scheme:dark}
html[data-adam-starting] body>:not(#adam-entry-wait){visibility:hidden!important;opacity:0!important;pointer-events:none!important}
#adam-entry-wait{display:none}
html[data-adam-starting] #adam-entry-wait{overflow:auto;position:fixed!important;inset:0!important;z-index:2147483647;display:grid;place-content:center;text-align:center;gap:14px;background:#141516;color:#e6e7e9;font:400 15px/1.4 system-ui,sans-serif;padding:24px}
#adam-entry-brand{display:flex;align-items:center;justify-content:center;gap:6px;min-height:34px;color:#9da1a6}
#adam-entry-brand i{display:block;width:5px;height:13px;border:1px solid currentColor;border-radius:1px;position:relative}
#adam-entry-brand i::before{content:'';position:absolute;inline-size:1px;block-size:22px;background:currentColor;inset-block-start:-5px;inset-inline-start:1px}
#adam-entry-brand i:nth-child(2){translate:0 4px}#adam-entry-brand i:nth-child(3){translate:0 -4px}
#adam-entry-brand b{padding-inline-start:12px;margin-inline-start:8px;border-inline-start:1px solid #45474b;font-weight:620;letter-spacing:.13em}
@media(prefers-reduced-motion:no-preference){
 #adam-entry-wait:not(:has(#adam-entry-status[data-phase])) #adam-entry-brand i{animation:adam-entry-tick 1.25s ease-in-out infinite alternate}
 #adam-entry-brand i:nth-child(2){animation-delay:.16s}#adam-entry-brand i:nth-child(3){animation-delay:.31s}
}
@keyframes adam-entry-tick{from{opacity:.28}to{opacity:1}}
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
  const failed = turkish ? 'Grafik yüklenemedi. Tekrar deneyebilirsin.' : 'The chart could not load. You can try again.';
  const retry = turkish ? 'Giriş ekranına dön' : 'Return to sign-in';
  const delay = Number.isFinite(timeout) ? Math.max(500, Math.min(120000, Math.round(timeout))) : 90000;
  const slowDelay = Math.min(delay, Number.isFinite(slowAfter) ? Math.max(200, Math.round(slowAfter)) : 10000);
  const slow = turkish ? 'Grafik hâlâ yükleniyor. Bağlantı yavaşsa biraz daha sürebilir.' : 'The chart is still loading. On a slow connection this can take longer.';
  const stalled = turkish ? 'Grafik zamanında açılmadı. Bekleyebilir veya tekrar deneyebilirsin.' : 'The chart took too long. You can keep waiting or retry.';
  // Every interpolated value is one of the fixed phrases above or a bounded number.
  const gate = `<div id="adam-entry-wait" lang="${turkish ? 'tr' : 'en'}"><div id="adam-entry-brand" aria-hidden="true"><i></i><i></i><i></i><b>ADAM</b></div><span id="adam-entry-status" role="status">${message}</span><button id="adam-entry-retry" type="button" hidden>${retry}</button></div><script>
  (() => {
    const retry = document.getElementById('adam-entry-retry');
    const status = document.getElementById('adam-entry-status');
    retry.addEventListener('click', () => location.reload());
    let failed = false;
    const loading=()=>document.documentElement.hasAttribute('data-adam-starting')&&status.isConnected;
    const setStatus=(state,message)=>{
      if(!loading())return false;
      if(status.dataset.phase===state)return false;
      status.dataset.phase=state;status.textContent=message;return true;
    };
    const showRetry=(state,message,focus=false)=>{
      if(!setStatus(state,message))return;
      retry.hidden=false;
      if(focus&&(document.activeElement===document.body||document.activeElement===retry))retry.focus();
    };
    const terminalScript=src=>{
      if(!src)return false;
      const u=new URL(src,location.href);
      return u.origin===location.origin&&u.pathname===new URL('src/observatory.js',location.href).pathname;
    };
    const loadError=()=>{
      if(!loading())return;
      failed=true;
      showRetry('failed',${JSON.stringify(failed)},true);
    };
    document.addEventListener('error',event=>{
      const asset=event.target;
      if(asset?.tagName==='SCRIPT'&&terminalScript(asset.src))loadError();
    },true);
    window.addEventListener('error',event=>{if(terminalScript(event.filename))loadError();});
    setTimeout(() => { if(!failed&&loading())showRetry('slow',${JSON.stringify(slow)}); }, ${slowDelay});
    setTimeout(() => { if(!failed&&loading())showRetry('stalled',${JSON.stringify(stalled)}); }, ${delay});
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
