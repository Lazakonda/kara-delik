// Optional engineering smoke test. Use a local Playwright installation and a
// throwaway encrypted fixture; no production credentials or private uploads.
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { randomBytes, pbkdf2Sync, createCipheriv } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const pkg = process.env.ADAM_PLAYWRIGHT_MODULE || 'playwright';
const testedBrowserModule=await import(pkg);
const chromium=testedBrowserModule.chromium??testedBrowserModule.default?.chromium;
const root = dirname(fileURLToPath(new URL('../index.html', import.meta.url)));
const [index, launcher, release, accessStyles, missionStyles] = await Promise.all(['index.html','src/access.js','src/release.js','src/access.css','src/mission-shell.css'].map(x=>readFile(join(root,x),'utf8')));
const version = release.match(/releaseVersion = '(\d+)'/)[1];
const clear = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="src/observatory.css?v=31"><script type="module" src="./src/observatory.js?v=31"></script></head><body><main><h1>Fixture terminal</h1><div id="watch-anchor"></div><output id="fixture-chart" aria-label="Fixture chart"></output></main></body></html>';
const password = randomBytes(20).toString('hex');
const salt = randomBytes(16), iv = randomBytes(12), key = pbkdf2Sync(password,salt,600000,32,'sha256');
const cipher = createCipheriv('aes-256-gcm',key,iv);
const ciphertext=Buffer.concat([cipher.update(clear,'utf8'),cipher.final(),cipher.getAuthTag()]);
const payload=JSON.stringify({format:1,salt:salt.toString('base64'),iv:iv.toString('base64'),ciphertext:ciphertext.toString('base64')});
const seen=[];
const sourceAssets=new Map(await Promise.all((await readdir(join(root,'src'))).filter(name=>/^[a-z][a-z0-9-]*\.js$/.test(name)&&name!=='observatory.js').map(async name=>['/src/'+name,['text/javascript',await readFile(join(root,'src',name),'utf8')]])));
const scenarioFixture=`
import { finishTerminalBoot } from './release.js?v=${version}';
import { mountTradeDesk } from './trade-desk.js';
const span=3600, at=Math.floor(Date.now()/1000)-5;
const series=Array.from({length:27},(_,i)=>{const c=100+.25*i;return [at-(27-i)*span,c-.12,c+.9,c-.35,c];});
const chart=document.getElementById('fixture-chart');
let interrupt=false, connected=true, adaptive=false;
const edge=Math.floor((Date.now()/1000-1)/300)*300;
const adaptiveSeries=Array.from({length:312},(_,i)=>{const p=100+i*.03;return [edge+(i-312)*300,p-.02,p+.42,p-.58,p];});
window.scanFixture=(event)=>{
  if(event==='adaptive'){interrupt=false;adaptive=true;return;}
  if(event==='arm'){interrupt=true;return;}
  connected=event==='online';
  window.dispatchEvent(new Event(event));
};
mountTradeDesk(document,{
  anchor:document.querySelector('h1'),watchAnchor:document.getElementById('watch-anchor'),phrase:(_en,tr)=>tr,
  symbols:()=>interrupt?['BTC/USD','ETH/USD']:['BTC/USD'],currentCost:()=>0,levelMode:()=>adaptive?'adaptive':'standard',online:()=>connected,
  load:async (symbol,interval,signal)=>{
    if(adaptive&&symbol==='BTC/USD'&&interval==='5')return {source:'Kraken',series:adaptiveSeries};
    if(interrupt&&symbol==='ETH/USD')return new Promise((_,reject)=>{
      signal.addEventListener('abort',()=>reject(signal.reason),{once:true});
    });
    if(symbol!=='BTC/USD'||interval!=='60')throw Error('unexpected fixture scope');return {source:'Kraken',series};},
  formatPrice:n=>Number(n).toFixed(2),formatTime:n=>String(n),
  openChart:(symbol,interval,mode,plan)=>{chart.dataset.scope=JSON.stringify([symbol,String(interval),mode,plan?.source,plan?.closedAt,plan?.entry]);chart.textContent='Fixture chart: '+symbol;}
});
document.body.dataset.fixture='ready';finishTerminalBoot();`;
const server=http.createServer((request,response)=>{
 const url = new URL(request.url,'http://localhost');
 seen.push(url.pathname+url.search);
 const entries = {
  '/':['text/html',index.replace(/<link[^>]+fonts\.googleapis[^>]*>/,'')],
  '/src/access.css':['text/css',accessStyles],
  '/src/mission-shell.css':['text/css',missionStyles],
  '/src/galaxy-photo.css':['text/css',''],
  '/src/access.js':['text/javascript',launcher],
  '/src/release.js':['text/javascript',release],
  '/src/terminal.v31.enc.json':['application/json',payload],
  '/src/observatory.css':['text/css','h1 { color: rgb(12, 34, 56) }'],
  '/src/observatory.js':['text/javascript',scenarioFixture],
 };
 const entry = entries[url.pathname]??sourceAssets.get(url.pathname);
 if (!entry) {response.writeHead(404).end();return;}
 response.writeHead(200,{'Content-Type':entry[0]}).end(entry[1]);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try {
 const executablePath=process.env.ADAM_CHROMIUM_PATH;
 browser=await chromium.launch(executablePath ? {executablePath,args:['--no-sandbox']} : {});
 const widths=[320,360,390,414,480,620,768,980,1280,1440];
 const lap=Math.max(1,Number(process.env.ADAM_AUDIT_LAP)||1), width=widths[(lap-1)%widths.length];
 const context=await browser.newContext({ viewport:{width,height:width<=480?760:900},
   isMobile:width<=480,hasTouch:width<=480,reducedMotion:'reduce',locale:'en-US' });
 const page=await context.newPage();
 page.on('request',request=>{ if(!request.url().startsWith('http://127.0.0.1:')) errors.push('Unexpected external request'); });
 const errors=[]; page.on('pageerror',error=>errors.push(String(error)));
 await page.goto('http://127.0.0.1:'+server.address().port+'/');
 await page.getByLabel(index.match(/aria-label="(Release [^"]+)"/)[1]).waitFor();
 const box = await page.getByRole('button',{name:'Open terminal'}).boundingBox();
 assert(box && box.height>=44,'The main action must have a large tap area');
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'The login must fit the viewport');
 await page.waitForFunction(()=>[...document.scripts].some(x=>(x.src||'').includes('access.js')));
 await page.waitForFunction(()=>{
   const gpu=document.querySelector('canvas[data-galaxy-renderer=webgl2]');
   if(gpu)return gpu.width>=innerWidth&&gpu.height>0;
   const canvas=document.querySelector('#access-galaxy');
   const ctx=canvas?.getContext('2d');if(!ctx)return false;
   const pixel=ctx.getImageData(canvas.width>>1,canvas.height>>1,1,1).data;
   return canvas.width>=innerWidth&&pixel[3]>0;
 });
 await page.getByRole('button',{name:'Türkçe'}).click();
 await page.getByLabel('Parola',{exact:true}).fill('incorrect fixture value');
 await page.getByRole('button',{name:'Terminali aç'}).click();
 await page.getByText('Parola yanlış.',{exact:true}).waitFor();
 assert(!seen.some(url=>url.includes('observatory.js')));
 await page.getByLabel('Parola',{exact:true}).fill(password);
 await page.getByRole('button',{name:'Terminali aç'}).click();
 await page.getByRole('heading',{name:'Fixture terminal'}).waitFor();
 await page.locator('body[data-fixture="ready"]').waitFor();
 assert(seen.includes('/src/observatory.js?v='+version));
 assert(seen.includes('/src/observatory.css?v='+version));
 assert(!seen.includes('/src/observatory.js?v=31'));
 await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
 await page.getByRole('button',{name:/^Gün içi/}).click();
 const card=page.locator('.trade-desk-card[data-kind="scenario"] > .trade-plan:not(.trade-scan-confirmation)').first();
 await card.getByRole('button',{name:'Takibe al',exact:true}).click();
 await card.getByRole('button',{name:'Grafiği aç: BTC/USD',exact:true}).click();
 const chart=page.locator('#fixture-chart');
 await page.getByText('Fixture chart: BTC/USD',{exact:true}).waitFor();
 const selected=JSON.parse(await chart.getAttribute('data-scope'));
 assert.deepEqual(selected.slice(0,2),['BTC/USD','60']);
 assert(['breakout','pullback'].includes(selected[2])&&selected[3]==='Kraken');
 assert(Number.isFinite(selected[4])&&Number.isFinite(selected[5]),'Scan selection must pass fixed anchor and trigger');
 await page.getByRole('button',{name:'Takiptekiler (1)',exact:true}).click();
 await page.getByRole('combobox',{name:'Takiptekileri filtrele'}).selectOption('pending');
 const watch=page.getByRole('button',{name:'Grafiği aç: BTC/USD',exact:true});
 await watch.waitFor();
 await chart.evaluate(el=>el.removeAttribute('data-scope'));
 await watch.click();
 assert.deepEqual(JSON.parse(await chart.getAttribute('data-scope')),selected,'Opening watch must restore the same scenario');
 await page.evaluate(()=>window.scanFixture('arm'));
 await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
 await page.getByRole('button',{name:/^Gün içi/}).click();
 await page.getByText('Kapanmış mumlar taranıyor · 1/2',{exact:true}).waitFor();
 await page.evaluate(()=>window.scanFixture('offline'));
 const offlineCard=page.locator('.trade-desk-card[data-kind="offline"]').filter({hasText:'BTC/USD'});
 await offlineCard.getByRole('heading',{name:'BTC/USD',exact:true}).waitFor();
 await page.getByRole('heading',{name:'ETH/USD',exact:true}).waitFor();
 await page.evaluate(()=>window.scanFixture('online'));
 const retained=page.locator('.trade-desk-card[data-kind="scenario"] > .trade-plan:not(.trade-scan-confirmation)').first();
 await retained.getByRole('button',{name:'Grafiği aç: BTC/USD',exact:true}).waitFor();
 const detail=retained.locator('details');
 await detail.locator('summary').click();
 const action=retained.getByRole('button',{name:'Grafiği aç: BTC/USD',exact:true});
 await action.focus();
 await page.evaluate(()=>window.scanFixture('online'));
 assert.equal(await detail.getAttribute('open'),'','Refresh must keep the details open');
 assert(await action.evaluate(el=>el===document.activeElement),'Refresh must preserve keyboard focus');
 await page.getByRole('button',{name:'Yalnızca okunamayanları yeniden tara (1)',exact:true}).waitFor();
 await page.getByRole('button',{name:'Yeniden tara',exact:true}).click();
 await page.getByText('Kapanmış mumlar taranıyor · 1/2',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Taramayı durdur',exact:true}).click();
 await page.getByText(/Tarama durduruldu/).waitFor();
 await retained.getByRole('button',{name:'Grafiği aç: BTC/USD',exact:true}).waitFor();
 await page.getByRole('button',{name:'Yalnızca okunamayanları yeniden tara (1)',exact:true}).waitFor();
 await page.getByRole('button',{name:'Grafiğe geç',exact:true}).click();
 await page.evaluate(()=>window.scanFixture('adaptive'));
 await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
 await page.getByRole('button',{name:/^Kısa vadeli/}).click();
 const adaptiveCard=page.locator('.trade-adaptive-result');
 await adaptiveCard.getByText(/teyit için mum kapanışı bekleniyor/).waitFor();
 assert(!((await adaptiveCard.textContent()).includes('TP')));
 await adaptiveCard.getByRole('button',{name:'Grafiği aç: BTC/USD',exact:true}).click();
 const adaptiveScope=JSON.parse(await chart.getAttribute('data-scope'));
 assert.deepEqual(adaptiveScope.slice(0,4),['BTC/USD','5','breakout','Kraken']);
 assert(adaptiveScope[4]>0&&adaptiveScope[5]>0);
 assert.deepEqual(errors,[]);
 console.log('Chromium entry fixture: '+width+'px, Turkish switch, wrong password, correct unlock, versioned assets, rendered reduced-motion sky, touch target, no overflow, real scan and watch controls, same chart handoff, interrupted pair retention and focus preservation.');
} finally {
 await browser?.close();
 await new Promise(resolve=>server.close(resolve));
}
