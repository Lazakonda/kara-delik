// Numeric cache revision is separate from the user-facing semantic version.
export const releaseVersion = '100093';
export const releaseLabel = '5.1.358';

// Fetch only after a successful unlock. The optional pack must be ready
// before resolving the entry graph. On failure use normal local imports.
export async function warmChartImports(){
  if(!globalThis.HTMLScriptElement?.supports?.('importmap')||navigator.onLine===false||
     navigator.connection?.saveData||!document.head)return null;
  let timer;
  try{
    const pack=import('./chart-core-pack.js?v=100090');
    // Start only the two standalone sheets after unlock. Preloading the
    // @import sheet across document.open can repeat it on uncached responses.
    // The written document still owns style order, errors and recovery.
    try{
      for(const name of ['mission-shell','classic-quality']){
        const hint=document.createElement('link');
        if(!hint.relList?.supports?.('preload'))break;
        hint.rel='preload';hint.as='style';
        hint.href=new URL('src/'+name+'.css?v='+releaseVersion,location.href).href;
        document.head.appendChild(hint);
      }
    }catch{} // A missing hint cannot prevent a normal boot.
    const bundle=await Promise.race([pack,
      new Promise(resolve=>{timer=setTimeout(()=>resolve(null),1600);})]);
    return {bundle};
  }catch{return null;}
  finally{clearTimeout(timer);}
}

// Only pin exact same-site URLs. Browsers without import maps, or a
// revision not listed by the pack, keep the original module graph.
function chartImportTags(bundle){
  const empty={aliases:'',hints:''};
  if(!bundle)return empty;
  const {chartAliases,chartHints}=bundle;
  const safe=xs=>Array.isArray(xs)&&xs.length<=150&&xs.every(x=>typeof x==='string'&&/^[a-z0-9-]+[.]js[?]v=[0-9]{1,8}$/.test(x));
  if(!safe(chartAliases)||!safe(chartHints))return empty;
  const target='./src/chart-core-pack.js?v=100090';
  const imports=Object.fromEntries(chartAliases.map(name=>['./src/'+name,target]));
  return {aliases:'<script type="importmap">'+JSON.stringify({imports})+'</script>',
    hints:chartHints.map(name=>'<link rel="modulepreload" href="src/'+name+'" data-adam-chart-hint>').join('')};
}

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

export function prepareTerminalBoot(html, { turkish = false, version = releaseVersion, warm = null, timeout = 90000, slowAfter = 10000 } = {}) {
  const shell = bustTerminalAssets(html, version).replace(
    /(<meta\b[^>]*\bname=["']viewport["'][^>]*\bcontent=["'])([^"']*)(["'])/i,
    (tag, open, content, close) => /interactive-widget\s*=/i.test(content) ? tag :
      open + content + ', interactive-widget=resizes-content' + close);
  if (/\sdata-adam-starting(?:\s|>)/i.test(shell)) return shell;
  if (!/<html\b[^>]*>/i.test(shell) || !/<head\b[^>]*>/i.test(shell) || !/<body\b[^>]*>/i.test(shell)) return shell;
  const {aliases,hints}=chartImportTags(warm?.bundle);
  const missionCss = Number(version) >= 75 ? '<link rel="stylesheet" href="src/mission-shell.css?v=' + version + '">' : '';
  const tabIcon = Number(version) >= 99891 ? '<link rel="icon" type="image/svg+xml" href="media/adam-tab.svg?v=' + version + '">' : '';
  const message = turkish ? 'Yükleniyor…' : 'Loading…';
  const failureCopy = turkish ? {
    files:'Grafik yüklenemedi (AÇ-01). Bağlantını kontrol edip giriş ekranından tekrar dene.',
    limited:'Sunucuya çok fazla istek gönderildi (AÇ-01). Bir süre bekleyip tekrar dene.',
    unavailable:'Sunucu grafik dosyasını göndermedi (AÇ-01). Giriş ekranına dönebilirsin.',
    server:'Sunucu grafik dosyasını iletemedi (AÇ-01). Biraz sonra tekrar dene.',
    recovering:'Grafik dosyaları yeniden yükleniyor',
    startup:'Grafik açılırken uygulama hatası oluştu (AÇ-02).',
    restart:'Giriş ekranına dönüp tekrar dene.',
    restartOffline:'Bağlantı geri gelince giriş ekranına dönüp tekrar dene.',
    styles:'Grafik düzeni yüklenemedi (AÇ-05). Giriş ekranına dönüp tekrar dene.',
    offline:'Bağlantı kesildi. Bağlantı gelirse açılış yeniden kontrol edilecek (AÇ-04).',
    offlineFailed:'Bağlantı kesildi ve açılış dosyası alınamadı. Bağlantı geldikten sonra tekrar dene (AÇ-04).',
  } : {
    files:'The chart could not load (BOOT-01). Check your connection and try again from sign-in.',
    limited:'Too many requests (BOOT-01). Wait a while before trying again.',
    unavailable:'The server did not provide the chart file (BOOT-01). You can return to sign-in.',
    server:'The server could not send a chart file (BOOT-01). Try again later.',
    recovering:'Retrying chart files',
    startup:'The application encountered an error while starting the chart (BOOT-02).',
    restart:'Try again from sign-in.',
    restartOffline:'Reconnect, then try again from sign-in.',
    styles:'The chart layout could not load (BOOT-05). Return to sign-in and try again.',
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
    let failure='', elapsed='loading',attempts=0,timer=null,entry=null,waiting=false,detail='',fileCopy=copy.files;
    const delays=[400,1300];
    const bootStart=Math.max(0,(globalThis.performance?.now?.()??0)-1000);
    let attemptStart=bootStart;
    const detach=()=>{clearTimeout(timer);timer=null;waiting=false;};
    const loading=()=>document.documentElement.hasAttribute('data-adam-starting')&&status.isConnected;
    const sync=(focus=false)=>{
      if(!loading())return;
      const offline=navigator.onLine===false;
      const recovering=failure==='files'&&waiting;
      // Reconnecting cannot replay a module that already ran and threw.
      // Keep its diagnosis; only the next step depends on connectivity.
      const phase=failure==='startup'?'startup':
        offline?((failure==='files'&&!recovering)||failure==='styles'?'offline-failed':'offline'):
        recovering?'recovering':failure||elapsed;
      const messages={loading:${JSON.stringify(message)},slow:${JSON.stringify(slow)},stalled:${JSON.stringify(stalled)},
        recovering:copy.recovering+' · '+(attempts+1)+'/'+delays.length+'…',
        files:fileCopy+detail,styles:copy.styles,
        startup:copy.startup+' '+(offline?copy.restartOffline:copy.restart),
        offline:copy.offline,'offline-failed':copy.offlineFailed};
      if(status.dataset.phase===phase&&status.textContent===messages[phase])return;
      if(phase==='loading')delete status.dataset.phase;else status.dataset.phase=phase;
      status.textContent=messages[phase];
      retry.hidden=phase==='loading'||(phase==='recovering'&&elapsed==='loading')||(phase==='offline'&&!failure);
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
    // Resource timing is advisory. Only show a local filename and a real
    // HTTP error, never a complete URL, password, or the user's chart data.
    const failedAsset=rootUrl=>{
      try{
        const files=globalThis.performance?.getEntriesByType?.('resource')??[];
        // Only a script response for this exact root can establish its status.
        const script=item=>item.initiatorType==='script'&&Number.isFinite(item.startTime)&&item.startTime>=attemptStart;
        const root=files.findLast(item=>script(item)&&item.name===rootUrl);
        if(!Number.isInteger(root?.responseStatus))return null;
        const describe=(name,code,nested)=>({
          detail:' '+name+' · HTTP '+code,
          message:code===429?copy.limited:code>=500?copy.server:code===408?copy.files:copy.unavailable,
          // A transient root failure can recover. A failed nested module
          // remains failed in this document even with a new root URL.
          stop:nested||(code<500&&code!==408)
        });
        const code=root.responseStatus;
        if(code>=400&&code<=599)return describe('observatory.js',code,false);
        if(code<200||code>=300)return null;
        // Chromium may retain a failed modulepreload as the only request
        // for that import, even after retrying the root. Prefer actual script
        // failures. Only fall back to exact, versioned static imports emitted
        // by this boot, and never resurrect a superseded preload failure.
        const latest=new Set();
        let required,hint=null;
        for(let i=files.length-1;i>=0;i--){
          const item=files[i];
          if(!Number.isFinite(item.startTime)||item.startTime<bootStart||latest.has(item.name))continue;
          const direct=script(item)&&item.startTime>=root.startTime;
          if(!direct&&item.initiatorType!=='other'&&item.initiatorType!=='link')continue;
          latest.add(item.name);
          if(!Number.isInteger(item.responseStatus)||item.responseStatus<400||item.responseStatus>599||
             !terminalScript(item.name,true))continue;
          const name=new URL(item.name).pathname.split('/').pop();
          if(name==='observatory.js'||name==='chart-core-pack.js'||name==='adam-reading-copy.js')continue;
          if(direct)return describe(name,item.responseStatus,true);
          required??=new Set(Array.from(document.head.querySelectorAll('link[data-adam-chart-hint]'),link=>link.href));
          if(!hint&&required.has(item.name))hint=describe(name,item.responseStatus,true);
        }
        return hint;
      }catch{}
      return null;
    };
    // A script element error means the module graph never ran. Do not
    // replay runtime errors or slow downloads that may still initialize.
    const schedule=()=>{
      if(!loading()||!waiting||timer!==null||navigator.onLine===false)return;
      timer=setTimeout(()=>{
        timer=null;
        if(!loading()||!waiting||failure!=='files'||navigator.onLine===false)return;
        const url=new URL(entry.src);
        url.searchParams.set('bootRetry',String(++attempts));
        const next=document.createElement('script');
        next.type='module';next.src=url.href;
        if(entry.integrity)next.integrity=entry.integrity;
        if(entry.nonce)next.nonce=entry.nonce;
        if(entry.crossOrigin!==null)next.crossOrigin=entry.crossOrigin;
        if(entry.referrerPolicy)next.referrerPolicy=entry.referrerPolicy;
        entry=next;waiting=false;failure='';
        // Keep feedback visible during the actual transfer, including
        // when the document was already slow before the first failure.
        status.textContent=copy.recovering+' · '+attempts+'/'+delays.length+'…';
        status.dataset.phase='recovering';
        attemptStart=globalThis.performance?.now?.()??0;
        document.head.appendChild(next);
      },delays[attempts]);
    };
    const recordFailure=kind=>{
      if(!loading())return;
      if(kind==='startup')detach();
      if(failure!=='startup')failure=kind;
      sync(!waiting);
    };
    // A failed stylesheet does not block module execution. Remember actual
    // failures before the entry module arrives, ignoring preload hints.
    const gateScript=document.currentScript;
    // Only after unlock: overlap the optional text with the chart download.
    // Share the outcome, never a module, and leave retries to the reader.
    if(${Boolean(aliases)}&&navigator.onLine!==false&&!navigator.connection?.saveData){
      const href=new URL('src/adam-reading-copy.js?v=99988',location.href).href;
      const settled=import(href).then(()=>({ok:true}),error=>({ok:false,error}));
      status.readingWarm={href,settled};
    }
    const failedSheets=new WeakSet();
    const noteSheet=event=>{
      const link=event.target;
      if(event.isTrusted&&link?.tagName==='LINK'&&link.rel==='stylesheet')failedSheets.add(link);
    };
    document.addEventListener('error',noteSheet,true);
    let styleGate;
    status.waitForChartStyles=()=>{
      if(styleGate)return styleGate;
      document.removeEventListener('error',noteSheet,true);
      const allowed=new Set(['observatory','classic-quality','mission-shell'].map(
        name=>new URL('src/'+name+'.css?v=${version}',location.href).href));
      const pending=[];
      for(let node=gateScript.nextElementSibling;node?.tagName==='LINK';){
        const link=node;node=link.nextElementSibling;
        if(link.rel!=='stylesheet'||link.attributes.length!==2||!allowed.delete(link.href))break;
        if(link.disabled||link.sheet&&!failedSheets.has(link))continue;
        const original=link.href;
        pending.push(new Promise(ready=>{
          const observe=(node,recover)=>{
            const settle=event=>{
              if(!event.isTrusted)return;
              node.removeEventListener('load',settle);
              node.removeEventListener('error',settle);
              if(event.type==='load'&&node.sheet)ready();else recover();
            };
            node.addEventListener('load',settle);
            node.addEventListener('error',settle);
          };
          // Park initialization on a permanent error. The only action is
          // the existing return to sign-in, not a background retry loop.
          const stop=()=>recordFailure('styles');
          const retrySheet=()=>{
            if(link.href!==original||!link.isConnected){stop();return;}
            // Isolate late events from the original node; preserve CSS order.
            const replacement=link.cloneNode(false);
            replacement.href=original+'&styleRetry=1';
            observe(replacement,stop);
            link.replaceWith(replacement);
          };
          if(failedSheets.has(link))retrySheet();else observe(link,retrySheet);
        }));
      }
      styleGate=Promise.all(pending);
      return styleGate;
    };
    document.addEventListener('error',event=>{
      const asset=event.target;
      if(!loading()||failure==='startup'||asset?.tagName!=='SCRIPT'||!terminalScript(asset.src))return;
      if(entry&&asset!==entry||waiting)return;
      const evidence=failedAsset(asset.src);
      detail=evidence?.detail??'';
      fileCopy=evidence?.message??copy.files;
      if(event.isTrusted&&!evidence?.stop&&asset.type==='module'&&attempts<delays.length&&
        (entry||new URL(asset.src).search==='?v=${version}')){
        entry=asset;waiting=true;
      }
      recordFailure('files');
      schedule();
    },true);
    window.addEventListener('error',event=>{if(terminalScript(event.filename,true))recordFailure('startup');});
    window.addEventListener('offline',()=>{clearTimeout(timer);timer=null;sync();});
    window.addEventListener('online',()=>{sync();schedule();});
    setTimeout(() => { elapsed='slow';sync(); }, ${slowDelay});
    setTimeout(() => { elapsed='stalled';sync(); }, ${delay});
    sync();
  })();
  </script>`;
  // Start these exact local sheets early, but let the status paint and arm
  // its timers first. In-body stylesheet links still gate the chart layout.
  let chartCss='';
  const page=shell.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i,head=>{
    // Only move the plain final chart sheet; never extract examples from
    // comments, inline scripts or templates, or reorder a later override.
    const tags=/<!--[\s\S]*?-->|<(script|style|title|noscript|template)\b[^>]*>[\s\S]*?<\/\1\s*>|<[^>]*>/gi;
    return head.replace(tags,(tag,block,offset)=>{
      if(!/^<link\s+rel=(["'])stylesheet\1\s+href=(["'])(?:\.\/)?src\/observatory\.css\?v=\d{1,8}\2\s*\/?>$/.test(tag)||
         /<style\b|<link\b[^>]*\bstylesheet\b/i.test(head.slice(offset+tag.length)))return tag;
      chartCss=tag;
      return '';
    });
  });
  const styles=chartCss+'<link rel="stylesheet" href="src/classic-quality.css?v='+version+'">'+missionCss;
  const preload=styles.replace(/rel=["']stylesheet["']/gi,'rel="preload" as="style"');
  return page
    .replace(/<html\b/i, '<html data-adam-starting')
    .replace(/<head\b[^>]*>/i, head => head + startStyle + aliases + preload)
    .replace(/<\/head>/i, tabIcon + hints + '</head>')
    .replace(/<body\b[^>]*>/i, body => body + gate + styles);
}

export function finishTerminalBoot(doc = document) {
  doc.documentElement.removeAttribute('data-adam-starting');
  doc.getElementById('adam-entry-wait')?.remove();
  doc.getElementById('adam-entry-style')?.remove();
}
