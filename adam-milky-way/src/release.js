// Numeric cache revision is separate from the user-facing semantic version.
export const releaseVersion = '99322';
export const releaseLabel = '1.4.182';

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

export function prepareTerminalBoot(html, { turkish = false, version = releaseVersion, timeout = 10000 } = {}) {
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
  const delay = Number.isFinite(timeout) ? Math.max(500, Math.min(20000, Math.round(timeout))) : 10000;
  // Every interpolated value is one of the fixed phrases above or a bounded number.
  const gate = `<div id="adam-entry-wait" lang="${turkish ? 'tr' : 'en'}"><span id="adam-entry-status" role="status">${message}</span><button id="adam-entry-retry" type="button" hidden>${retry}</button></div><script>
  (() => {
    const retry = document.getElementById('adam-entry-retry');
    retry.addEventListener('click', () => location.reload());
    const showRetry=()=>{
      if(!document.documentElement.hasAttribute('data-adam-starting')||!retry.hidden)return;
      document.getElementById('adam-entry-status').textContent = ${JSON.stringify(failed)};
      retry.hidden=false;
      retry.focus();
    };
    document.addEventListener('error',event=>{
      const asset=event.target;
      if(asset?.tagName==='SCRIPT'&&asset.src&&new URL(asset.src,location.href).pathname.endsWith('/src/observatory.js'))showRetry();
    },true);
    setTimeout(() => { showRetry(); }, ${delay});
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
