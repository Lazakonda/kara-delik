// Adverse network test: no login, real workspace, storage or provider data.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {prepareTerminalBoot,releaseVersion} from '../src/release.js';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const sheets=['observatory','classic-quality','mission-shell'];
const html='<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">'+
 '<link rel="stylesheet" href="src/observatory.css?v=31"><script type="module" src="./src/observatory.js?v=31"></script></head>'+
 '<body><main>Chart fixture</main></body></html>';
let held,release,boot,requests;
const server=createServer((request,response)=>{
 const {pathname,search}=new URL(request.url,'http://localhost');
 if(pathname==='/'||pathname==='/start')return response.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(pathname==='/'?boot:'<!doctype html><title>Start</title>');
 if(search!=='?v='+releaseVersion)return response.writeHead(404).end();
 requests.push(pathname);
 if(pathname==='/src/observatory.js')return response.writeHead(200,{'Content-Type':'text/javascript'}).end(
  'window.mounts=(window.mounts||0)+1;window.firstStyle=getComputedStyle(document.body).getPropertyValue("--sheet").trim();'+
  'document.documentElement.removeAttribute("data-adam-starting");document.getElementById("adam-entry-wait").remove();');
 if(!sheets.some(name=>pathname==='/src/'+name+'.css'))return response.writeHead(404).end();
 const send=()=>response.writeHead(200,{'Content-Type':'text/css'}).end('body{--sheet:'+pathname.slice(5,-4)+'}');
 if(pathname==='/src/'+held+'.css')release=send;else send();
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440])for(const sheet of sheets){
  const tr=width!==1440,write=width!==320;
  held=sheet;release=null;requests=[];
  boot=prepareTerminalBoot(html,{turkish:tr,slowAfter:250,timeout:800});
  const page=await browser.newPage({viewport:{width,height:720},isMobile:width<500});
  page.setDefaultTimeout(4500);
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  try{
   if(write){
    await page.goto(url+'/start');
    await page.evaluate(source=>{document.open();document.write(source);document.close();},boot);
   }else await page.goto(url+'/',{waitUntil:'commit'});
   await page.waitForFunction(()=>document.getElementById('adam-entry-status')?.dataset.phase==='stalled',null,{polling:50});
   assert.equal(typeof release,'function');
   assert.equal(await page.evaluate(()=>window.mounts??0),0,'chart must wait for layout');
   assert.equal(await page.locator('main').isVisible(),false);
   assert(await page.locator('#adam-entry-status').isVisible());
   assert.match(await page.locator('#adam-entry-status').textContent(),tr?/AÇ-03/:/BOOT-03/);
   assert(await page.getByRole('button',{name:tr?'Giriş ekranına dön':'Return to sign-in'}).isVisible());
   if(!write)await page.waitForFunction(()=>performance.getEntriesByName('first-contentful-paint').length>0);
   release();release=null;
   await page.locator('main').waitFor();
   assert.equal(await page.evaluate(()=>window.mounts),1);
   assert.equal(await page.evaluate(()=>window.firstStyle),'mission-shell');
   assert.deepEqual(await page.evaluate(()=>Array.from(document.styleSheets,s=>s.href&&new URL(s.href).pathname).filter(Boolean)),sheets.map(s=>'/src/'+s+'.css'));
   for(const name of [...sheets.map(x=>x+'.css'),'observatory.js'])assert.equal(requests.filter(x=>x==='/src/'+name).length,1,name+' requested once');
   assert.deepEqual(errors,[]);
   console.log(width,sheet,write?'document.write':'navigation','visible retry before CSS, styled chart after release');
  }finally{release?.();await page.close();}
 }
}finally{await browser.close();server.closeAllConnections?.();await new Promise(resolve=>server.close(resolve));}
