import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const script=source.slice(source.indexOf('const startupHash=location.hash;'));
const fixture=`<!doctype html><html lang=tr data-adam-starting class=mission-shell><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<link rel=stylesheet href=/src/mission-shell.css><button id=before>Başka düğme</button>
<section id=terminal><div class=mission-dock><h2 class=mission-view-title>Piyasa grafiği</h2>
<button type=button>İşlem masası</button><nav><a href=#terminal>Grafik</a></nav></div></section>
<dialog id=drawer><button id=tool>Arşivde kal</button></dialog>
<script type=module>
import {afterTerminalVisible,focusChartEntry,terminalEntryRoute,tradeDeskHash} from '/src/entry-route.js';
import {finishTerminalBoot} from '/src/release.js';
const byId=id=>document.getElementById(id);
const drawerSections=[{dataset:{drawerPanel:'history'}}];
// Exercise the post-mount branch without the authenticated workspace.
// The production dock moves into the separate workspace menu on mount.
const workbench={},drawer=byId('drawer');
const chartReadingDock={open:({focus})=>{document.body.dataset.reader=focus?'focused':'background';}};
if(location.search==='?mounted'){
  const menu=document.createElement('details');
  document.body.prepend(menu);
  menu.append(document.querySelector('.mission-dock'));
  document.documentElement.classList.add('mw-focus');
}
const tradeDesk={beginAutoScan:()=>document.body.dataset.scan='ready'},workspaceRoute={openDesk:()=>{byId('drawer').showModal();}};
const missionShell={openAtlas:()=>byId('before').focus()},localizeWorkspaceNav={route:()=>{}};
const openLinkedPanel=()=>{byId('drawer').showModal();byId('tool').focus();};
window.focusChartEntry=()=>focusChartEntry(document,byId('terminal'));
${script}
</script></html>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://test').pathname;
 if(path==='/')return res.setHeader('Content-Type','text/html').end(fixture);
 if(!/^\/src\/[a-z0-9.-]+\.(js|css)$/.test(path))return res.writeHead(404).end();
 try{return res.setHeader('Content-Type',path.endsWith('.css')?'text/css':'text/javascript').end(await readFile('.'+path));}catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const [width,height] of [[320,330],[390,760],[1440,900]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:width<500,hasTouch:width<500});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  const ready=()=>page.locator('body[data-scan=ready]').waitFor();
  await page.goto(url+'/#old-section');await ready();
  assert.equal(new URL(page.url()).hash,'#terminal');
  assert(await page.getByRole('heading',{name:'Piyasa grafiği'}).evaluate(e=>document.activeElement===e));
  assert.equal(await page.locator('dialog[open]').count(),0);
  await page.keyboard.press('Tab');
  assert(await page.getByRole('button',{name:'İşlem masası'}).evaluate(e=>document.activeElement===e));
  await page.locator('#before').focus();
  assert.equal(await page.evaluate(()=>window.focusChartEntry()),false);
  assert.equal(await page.evaluate(()=>document.activeElement.id),'before');
  await page.goto(url+'/?mounted#terminal');await ready();
  assert.equal(await page.evaluate(()=>document.activeElement.id),'terminal');
  assert.equal(await page.locator('body').getAttribute('data-reader'),width>=1180?'background':null);
  await page.goto(url+'/?history#history');await ready();
  assert.equal(await page.evaluate(()=>document.activeElement.id),'tool');
  await page.goto(url+'/?verify#islem-masasi');await ready();
  await page.locator('dialog[open]').waitFor();
  assert.equal(await page.evaluate(()=>document.activeElement.id),'tool');
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(width+' px: ordinary launch focuses chart heading and next action; already focused and deep-linked controls are untouched.');
 }
}finally{await browser.close();await new Promise(r=>server.close(r));}
