import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const cut=(start,end)=>source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)));
const shortcut=cut("const watchDialog = byId('trade-desk');","const updatePersonalWorkspace");
assert(shortcut.includes('openDeviceBackup'));
const pageHTML=`<!doctype html><html lang=tr class=mission-shell><meta name=viewport content="width=device-width,initial-scale=1">
<link rel=stylesheet href=/src/mission-shell.css><link rel=stylesheet href=/src/observatory.css>
<main><h1>ADAM</h1><dialog id=backup><h2 tabindex=-1>Yerel yedek</h2><button id=close-backup>Kapat</button></dialog></main>
<script type=module>
import {mountTradeDesk} from '/src/trade-desk.js';
import {followWorkspaceRoute} from '/src/entry-route.js';
import {freezeTradePlan} from '/src/trade-follow.js';
import {mountLocalBackupShortcut} from '/src/workspace-backup-ui.js';
const byId=id=>document.getElementById(id), phrase=(_en,tr)=>tr, backup=byId('backup');
const openDeviceBackup=()=>{backup.showModal();backup.querySelector('h2').focus();};
const journalControls={shortcuts:[]};
const workspaceRoute=followWorkspaceRoute(window,{desk:()=>tradeDesk,closeDrawer:()=>backup.close(),openDrawer:()=>false,showSection:()=>{}});
window.reads=window.obsolete=0;
const tradeDesk=mountTradeDesk(document,{automatic:true,anchor:document.querySelector('h1'),phrase,symbols:()=>[],
 load:(name,interval,signal)=>new Promise((_,reject)=>{
   window.reads++;signal.addEventListener('abort',()=>{window.obsolete++;reject(signal.reason);},{once:true});
 }),openChart:()=>{},formatPrice:String,formatTime:String,onClose:workspaceRoute.deskClosed});
const now=Math.floor(Date.now()/1000),at=Math.floor(now/300)*300-300;
const plan=freezeTradePlan('BTC/USD','5',{source:'Kraken',closedAt:at,mode:'breakout',direction:1,entry:100,stop:95,target:112},12);
tradeDesk.restoreWatch([{plan,savedAt:now}]);
${shortcut}
journalControls.shortcuts.forEach(update=>update(phrase));
byId('close-backup').onclick=()=>backup.close();
workspaceRoute.openDesk();
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://test').pathname;
 if(path==='/')return res.setHeader('Content-Type','text/html').end(pageHTML);
 if(!/^\/src\/[a-z0-9.-]+\.(js|css)$/.test(path))return res.writeHead(404).end();
 try{return res.setHeader('Content-Type',path.endsWith('.css')?'text/css':'text/javascript').end(await readFile('.'+path));}catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const [width,height] of [[320,330],[390,760],[1440,900]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:width<500,hasTouch:width<500});
  page.setDefaultTimeout(5000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/#islem-masasi');
  const desk=page.locator('#trade-desk');
  await desk.waitFor();
  await desk.locator('.trade-watch-tab').click();
  await page.waitForFunction(()=>window.reads===1);
  // Scroll to the real shortcut without claiming to operate the protected production UI.
  const open=desk.getByRole('button',{name:'Yedekle / taşı',exact:true});
  await open.focus();await open.press('Enter');
  assert.equal(await page.locator('dialog[open]').count(),1);
  assert.equal(await page.locator('dialog[open]').getAttribute('id'),'backup');
  assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Yerel yedek');
  assert.equal(await page.evaluate(()=>window.obsolete),1,'watch requests must be cancelled on leaving');
  assert.equal(new URL(page.url()).hash,'#terminal');
  assert.equal(await desk.locator('.trade-auto-strip').count(),0,'one shared scan control returns to the chart');
  await page.locator('#close-backup').click();
  await page.locator('.trade-watch-launch').click();
  await page.waitForFunction(()=>window.reads===2);
  assert.deepEqual(errors,[]);
  console.log(width+' px: backup handoff closes watch cleanly, restores shared controls and restarts checks only on return.');
  await page.close();
 }
} finally {await browser.close();await new Promise(r=>server.close(r));}
