import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {prepareTerminalBoot} from '../src/release.js';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const fixture='<!doctype html><html><head><script type="module" src="src/observatory.js?v=100"></script></head><body><main>Grafik hazır</main></body></html>';
let respondSlow=()=>{};
const server=createServer((request,response)=>{
 const url=new URL(request.url,'http://localhost');
 if(url.pathname==='/'){
  const mode=url.searchParams.get('mode');
  response.setHeader('Set-Cookie','fixture-mode='+mode+'; SameSite=Lax; Path=/');
  return response.setHeader('Content-Type','text/html; charset=utf-8').end(prepareTerminalBoot(fixture,{turkish:true,timeout:1450,slowAfter:220}));
 }
 if(url.pathname.endsWith('.css'))return response.setHeader('Content-Type','text/css').end('');
 const mode=request.headers.cookie?.match(/fixture-mode=([a-z-]+)/)?.[1];
 if(url.pathname.endsWith('dependency.js')){
  if(mode==='dependency-runtime')return response.setHeader('Content-Type','text/javascript').end('throw new Error("test-private-value");');
  return response.writeHead(503).end();
 }
 if(url.pathname==='/src/observatory.js'){
  response.setHeader('Cache-Control','no-store');
  if(mode==='files')return response.writeHead(503).end();
  response.setHeader('Content-Type','text/javascript');
  if(mode==='runtime')return response.end('throw new Error("test-private-value");');
  if(mode.startsWith('dependency'))return response.end('import "./dependency.js";');
  if(mode==='slow'){
   respondSlow=()=>response.end('document.documentElement.removeAttribute("data-adam-starting");document.getElementById("adam-entry-wait").remove();');
   return;
  }
 }
 response.writeHead(404).end();
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
const url='http://127.0.0.1:'+server.address().port;
try{
 for(const width of [320,390,1440]){
  const context=await browser.newContext({viewport:{width,height:700},isMobile:width<500,hasTouch:width<500});
  const page=await context.newPage();
  page.setDefaultTimeout(5000);
  for(const [mode,phase,code] of [['files','files','AÇ-01'],['dependency','files','AÇ-01'],['runtime','startup','AÇ-02'],['dependency-runtime','startup','AÇ-02']]){
   await page.goto(url+'/?mode='+mode,{waitUntil:'commit'});
   await page.waitForSelector('#adam-entry-status[data-phase='+phase+']');
   const status=await page.locator('#adam-entry-status').textContent();
   assert(status.includes(code)&&!status.includes('test-private-value'));
   const retry=page.getByRole('button',{name:'Giriş ekranına dön'});
   assert(await retry.isVisible());
   assert(await retry.evaluate(element=>element===document.activeElement));
   assert.equal(await page.getByText('Grafik hazır').isVisible(),false);
  }
  await page.goto(url+'/?mode=slow',{waitUntil:'commit'});
  await page.waitForSelector('#adam-entry-status[data-phase=slow]');
  await page.waitForSelector('#adam-entry-status[data-phase=stalled]');
  assert.match(await page.locator('#adam-entry-status').textContent(),/AÇ-03/);
  respondSlow();await page.getByText('Grafik hazır').waitFor();assert.equal(await page.locator('#adam-entry-status').count(),0);
  await page.goto(url+'/?mode=slow',{waitUntil:'commit'});
  await page.waitForSelector('#adam-entry-status[data-phase=slow]');
  await context.setOffline(true);
  await page.waitForSelector('#adam-entry-status[data-phase=offline],#adam-entry-status[data-phase=offline-failed]');
  assert.match(await page.locator('#adam-entry-status').textContent(),/AÇ-04/);
  await context.setOffline(false);
  respondSlow();await context.close();
 }
 console.log('Entry codes: actual root and nested 503, runtime throw, late recovery, and offline event at 320/390/1440.');
}finally{await browser.close();server.closeAllConnections?.();await new Promise(resolve=>server.close(resolve));}
