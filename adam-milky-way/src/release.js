// Numeric cache revision is separate from the user-facing semantic version.
export const releaseVersion = '99546';
export const releaseLabel = '1.4.406';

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
html[data-adam-starting] #adam-entry-wait{overflow:auto;position:fixed!important;inset:0!important;z-index:2147483647;display:grid;place-content:center;text-align:center;gap:14px;background:#080b15;color:#e7e4f2;font:400 15px/1.4 system-ui,sans-serif;padding:24px}
#adam-entry-retry[hidden]{display:none!important}
#adam-entry-retry{justify-self:center;min-height:44px;padding:8px 18px;color:#f7eadb;background:#222637;border:1px solid #7a7087;border-radius:9px;font:inherit}
</style>`;

export function prepareTerminalBoot(html, { turkish = false, version = releaseVersion, timeout = 90000, slowAfter = 10000 } = {}) {
  const shell = bustTerminalAssets(html, version).replace(
    /(<meta\b[^>]*\bname=["']viewport["'][^>]*\bcontent=["'])([^"']*)(["'])/i,
    (tag, open, content, close) => /interactive-widget\s*=/i.test(content) ? tag :
      open + content + ', interactive-widget=resizes-content' + close);
  if (/\sdata-adam-starting(?:\s|>)/i.test(shell)) return shell;
  if (!/<html\b[^>]*>/i.test(shell) || !/<head\b[^>]*>/i.test(shell) || !/<body\b[^>]*>/i.test(shell)) return shell;
  const missionCss = Number(version) >= 75 ? '<link rel="stylesheet" href="src/mission-shell.css?v=' + version + '">' : '';
  const message = turkish ? 'Grafik açılıyor…' : 'Opening the chart…';
  const failed = turkish ? 'Grafik yüklenemedi. Tekrar deneyebilirsin.' : 'The chart could not load. You can try again.';
  const retry = turkish ? 'Giriş ekranına dön' : 'Return to sign-in';
  const delay = Number.isFinite(timeout) ? Math.max(500, Math.min(120000, Math.round(timeout))) : 90000;
  const slowDelay = Math.min(delay, Number.isFinite(slowAfter) ? Math.max(200, Math.round(slowAfter)) : 10000);
  const slow = turkish ? 'Grafik hâlâ yükleniyor. Bağlantı yavaşsa biraz daha sürebilir.' : 'The chart is still loading. On a slow connection this can take longer.';
  const stalled = turkish ? 'Grafik zamanında açılmadı. Bekleyebilir veya tekrar deneyebilirsin.' : 'The chart took too long. You can keep waiting or retry.';
  // Every interpolated value is one of the fixed phrases above or a bounded number.
  const gate = `<div id="adam-entry-wait" lang="${turkish ? 'tr' : 'en'}"><span id="adam-entry-status" role="status">${message}</span><button id="adam-entry-retry" type="button" hidden>${retry}</button></div><script>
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
