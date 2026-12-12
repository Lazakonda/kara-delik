import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,sep} from 'node:path';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const root=resolve(new URL('..',import.meta.url).pathname);
const fixture=`<!doctype html><html lang="tr" class="mission-shell"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="/src/observatory.css"><title>Otomatik senaryo · ADAM</title>
<main id="terminal"><section id="chart-panel" class="panel"><p class="label">ÖRNEK / SENTETİK MUM</p><div id="strip"></div><div id="plot"></div></section>
<button id="wick">Fitil</button><button id="close">Teyitli mum</button><button id="offline">Çevrimdışı</button><button id="online">Çevrimiçi</button>
<button id="other">Kaynağı değiştir</button></main>
<script type="module">
import {standardPendingChartPlan,retainStandardChartPlan} from '/src/chart-automatic-scenario.js';
import {pinnedTradeView} from '/src/trade-follow.js';
import {chartEntryStatus} from '/src/chart-entry-status.js';
import {chartLevelDisplay} from '/src/chart-level-display.js';
import {confirmedEntryExpiresAt} from '/src/confirmed-chart-levels.js';
import {mountScenarioTriggerStrip,scenarioTriggerDisplay} from '/src/scenario-trigger-display.js';
import {scenarioPreview} from '/src/scenario-preview.js';
const t=1800000000,step=Number(new URL(location.href).searchParams.get('interval')||'5')*60;
const interval=String(step/60), wave=[100,101,102,103,104,105,106,107,108,109,109,108];
const base=Array.from({length:24},(_,i)=>{const q=wave[i%12];return [t-(24-i)*step,q,q+.5,q-.5,q];});
const context={symbol:'TEST/USD',source:'Kraken',interval,view:'bars',state:'ready'};
const options={mode:'range-up',now:t+1,horizon:12,cost:0};
const phrase=(_en,tr)=>tr, update=mountScenarioTriggerStrip(document.getElementById('strip'));
let bars=base,plan=null,offline=false;
const draw=()=>{
 if(offline||!plan||plan.source!==context.source){update(null);document.getElementById('plot').replaceChildren();return;}
 const read=pinnedTradeView(plan,context,bars,{now:options.now});
 const decision=chartLevelDisplay('standard',chartEntryStatus({plan,read,matching:true,hasBars:true,
   view:'bars',state:'ready',online:true,follow:true,feedReady:true,cost:0}),null,plan);
 const allow=scenarioTriggerDisplay({plan,decision,now:options.now,validUntil:confirmedEntryExpiresAt(plan,read),automatic:true});
 update(allow,phrase,x=>x.toFixed(2));
 const graph=scenarioPreview(document,bars,{phrase,trigger:allow?.trigger,levels:allow?.levels});
 document.getElementById('plot').replaceChildren(...(graph?[graph]:[]));
};
plan=standardPendingChartPlan(base,context,options);
window.anchor=plan.entry;
const x=plan.entry, wick=[t,x-.05,x+.06,x-.06,x-.02],close=[t+step,x-.03,x+.08,x-.08,x+.03];
function apply(data,now){
 bars=data;options.now=now;
 if(!retainStandardChartPlan(plan,bars,context,options))plan=null;
 draw();
}
document.getElementById('wick').onclick=()=>apply([...base,wick],t+step+1);
document.getElementById('close').onclick=()=>apply([...base,wick,close],t+2*step+1);
document.getElementById('offline').onclick=()=>{offline=true;draw();};
document.getElementById('online').onclick=()=>{offline=false;draw();};
document.getElementById('other').onclick=()=>{context.source='biquote';draw();};
draw();document.body.dataset.ready='yes';
</script></html>`;
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://test');
 if(url.pathname==='/'){res.writeHead(200,{'Content-Type':'text/html'}).end(fixture);return;}
 if(!url.pathname.startsWith('/src/')){res.writeHead(404).end();return;}
 const file=resolve(root,url.pathname.slice(1));
 if(!file.startsWith(resolve(root,'src')+sep)){res.writeHead(404).end();return;}
 try{res.writeHead(200,{'Content-Type':file.endsWith('.css')?'text/css':'text/javascript'}).end(await readFile(file));}
 catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
const origin='http://127.0.0.1:'+server.address().port;
try{
 for(const [width,interval] of [[320,'5'],[390,'60'],[1440,'240']]){
  const page=await browser.newPage({viewport:{width,height:700},isMobile:width<500,hasTouch:width<500});
  const problems=[];page.on('pageerror',e=>problems.push(e.message));
  await page.goto(origin+'/?interval='+interval);
  await page.locator('body[data-ready=yes]').waitFor();
  const panel=page.locator('.chart-trigger-strip');
  await panel.getByText(/Otomatik senaryo tetiği/).waitFor();
  const trigger=panel.locator('[data-level=trigger] dd'),before=await trigger.textContent();
  assert.equal(before,(await page.evaluate(()=>window.anchor)).toFixed(2));
  assert(!await panel.locator('[data-level=entry]').isVisible());
  await page.getByRole('button',{name:'Fitil',exact:true}).click();
  assert.equal(await trigger.textContent(),before);
  assert.equal(await panel.locator('dl > div:visible').count(),1);
  await page.getByRole('button',{name:'Teyitli mum',exact:true}).click();
  assert.equal(await trigger.textContent(),before);
  assert.equal(await panel.locator('dl > div:visible').count(),4);
  assert.notEqual(await panel.locator('[data-level=entry] dd').textContent(),before);
  await page.getByRole('button',{name:'Çevrimdışı',exact:true}).click();assert(!await panel.isVisible());
  await page.getByRole('button',{name:'Çevrimiçi',exact:true}).click();assert.equal(await trigger.textContent(),before);
  await page.getByRole('button',{name:'Kaynağı değiştir',exact:true}).click();assert(!await panel.isVisible());
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(problems,[]);
  console.log(width+' px · '+interval+'m: auto without click, fixed trigger through wick and confirmation, hidden offline/wrong source.');
  await page.close();
 }
}finally{await browser.close();await new Promise(r=>server.close(r));}
