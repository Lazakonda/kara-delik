import {releaseVersion,releaseLabel} from '../src/release.js';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {join,resolve,sep} from 'node:path';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const root=resolve(new URL('..',import.meta.url).pathname);
const captures=process.env.ADAM_AUDIT_CAPTURES;
if(captures)await mkdir(captures,{recursive:true});
const fixture=`<!doctype html><html lang="tr"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta charset="utf-8"><title>Örümcek OCR örnek grafiği</title><style>body{font-family:system-ui;margin:16px}canvas{max-width:100%;height:auto}output{display:block}</style>
<h1>Örümcek OCR örnek grafiği</h1><canvas id="labels" width="360" height="385"></canvas><output aria-live="polite">Hazır</output>
<button type="button">Fiyat etiketlerini oku</button><script type="module">
import {openPinnedOcr,pinnedPSM} from '/adam-milky-way/src/pinned-ocr.js';
import {ocrCancellation} from '/adam-milky-way/src/ocr-cancellation.js';
Object.defineProperty(AbortSignal,'any',{configurable:true,value:undefined});
Object.defineProperty(AbortSignal,'timeout',{configurable:true,value:undefined});
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d'), output=document.querySelector('output');
ctx.fillStyle='#fff';ctx.fillRect(0,0,360,385);ctx.fillStyle='#111';ctx.font='32px monospace';
const expected=['3725.50','3724.25','3723.00','3721.75','3720.50','3719.25'];
expected.forEach((n,i)=>ctx.fillText(n,130,53+i*55));
document.querySelector('button').onclick=async()=>{let worker;const deadline=ocrCancellation(undefined,40000);
 try{
   output.textContent='Okunuyor';
   worker=await openPinnedOcr(deadline.signal);
   await worker.setParameters({tessedit_pageseg_mode:pinnedPSM.SINGLE_LINE,tessedit_char_whitelist:'0123456789.'});
   const observed=[];
   for(let i=0;i<expected.length;i++){
     const result=await worker.recognize(canvas,{rectangle:{left:120,top:20+i*55,width:180,height:43}});
     observed.push(result.data.text.trim());
   }
   output.textContent=observed.join(' · ');
   document.body.dataset.done='yes';
 }catch(e){output.textContent=String(e);document.body.dataset.done='error';}
 finally{deadline.dispose();worker?.terminate();}
};
document.body.dataset.fixture='ready';
</script></html>`;
const prefix='/adam-milky-way/';
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://local').pathname;
 if(path==='/'){res.writeHead(200,{'Content-Type':'text/html'}).end(fixture);return;}
 if(path===prefix+'index.html'){res.writeHead(200,{'Content-Type':'text/html'}).end(await readFile(resolve(root,'index.html')));return;}
 if(!path.startsWith(prefix+'src/')){res.writeHead(404).end();return;}
 const file=resolve(root,path.slice(prefix.length));
 if(!file.startsWith(resolve(root,'src')+sep)){res.writeHead(404).end();return;}
 try{res.writeHead(200,{'Content-Type':file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':file.endsWith('.webp')?'image/webp':'application/octet-stream'}).end(await readFile(file));}
 catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try {
 if(captures){
   for(const width of [390,1440]){
     const page=await browser.newPage({viewport:{width,height:900}});
     const loading=[];
     page.on('request',r=>loading.push(r.url()));
     await page.goto(origin+prefix+'index.html?v='+releaseVersion,{waitUntil:'domcontentloaded'});
     await page.locator('#access-form').waitFor();
     assert.equal((await page.locator('.access-release').textContent()).trim(),'v'+releaseLabel);
     const lang=page.getByRole('button',{name:'Türkçe',exact:true});
     if(await lang.count())await lang.click();
     await page.screenshot({path:join(captures,'surum-girisi-'+width+'.png')});
     assert(!loading.some(url=>url.includes('/tesseract-assets/')),'entry must not prefetch OCR assets');
     await page.close();
   }
 }
 for(const width of [390,1440]){
  const context=await browser.newContext({viewport:{width,height:760},isMobile:width<500,hasTouch:width<500});
  const requests=[],blocked=[];
  await context.route('**/*',route=>{
   const url=route.request().url();
   if(url.startsWith(origin+'/')||url.startsWith('blob:'+origin+'/')){requests.push(url);return route.continue();}
   blocked.push(url);return route.abort();
  });
  const page=await context.newPage();
  async function visit(){
   await page.goto(origin);
   await page.locator('body[data-fixture=ready]').waitFor();
   await page.getByRole('button',{name:'Fiyat etiketlerini oku'}).click();
   await page.locator('body[data-done]').waitFor({timeout:45000});
   const observed=await page.locator('output').textContent();
   assert.equal(await page.locator('body').getAttribute('data-done'),'yes',observed);
   assert.equal(observed,'3725.50 · 3724.25 · 3723.00 · 3721.75 · 3720.50 · 3719.25');
  }
  await visit();
  const modelRequests=()=>requests.filter(x=>x.includes('/tesseract-assets/')).length;
  assert.equal(modelRequests(),2);
  if(captures)await page.screenshot({path:join(captures,'ocr-soguk-'+width+'.png')});
  await visit();
  assert.equal(modelRequests(),2,'verified warm cache avoids refetch');
  assert.deepEqual(blocked,[]);
  await context.close();
  console.log(width+' px: empty browser storage and blocked external origins; real OCR matched all six labels; reload reused cache.');
 }
} finally {await browser.close();server.close();}
