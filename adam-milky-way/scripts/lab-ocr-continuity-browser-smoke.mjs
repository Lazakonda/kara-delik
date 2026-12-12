import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,sep} from 'node:path';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const root=resolve(new URL('..',import.meta.url).pathname);
const prior=process.env.ADAM_OCR_BASELINE?resolve(process.env.ADAM_OCR_BASELINE):null;
const fixture='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><main></main><script type="module">'+
 `import {mountOcrComparison} from '/lab/ocr-compare.js';
 let remoteRuns=0,localRuns=0;
 mountOcrComparison(document.querySelector('main'),{deadlineMs:110,
   readSpider:async()=>{document.body.dataset.local=String(++localRuns);return {heading:'XAUUSD H1'};},
   readTrOCR:()=>{document.body.dataset.remote=String(++remoteRuns);return new Promise(resolve=>{window.finish=()=>resolve('XAUUSD H1');});}
 });
 document.body.dataset.ready='yes';`+'</script>';
const server=createServer(async(req,res)=>{
 let path=new URL(req.url,'http://local').pathname;
 if(path==='/stall'){res.writeHead(200,{'Content-Type':'text/html'}).end(fixture);return;}
 const f=resolve(root,path.slice(1));
 if(!f.startsWith(root+sep)){res.writeHead(404).end();return;}
 try{
  const type=f.endsWith('.html')?'text/html':f.endsWith('.css')?'text/css':f.endsWith('.js')?'text/javascript':f.endsWith('.webp')?'image/webp':'application/octet-stream';
  res.writeHead(200,{'Content-Type':type}).end(await readFile(prior&&path==='/lab/ocr-compare.js'?resolve(prior,'lab/ocr-compare.js'):f));
 }catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [390,1440]){
  const context=await browser.newContext({viewport:{width,height:760},isMobile:width<500,hasTouch:width<500});
  const blocked=[];
  await context.route('**/*',route=>{
   const url=route.request().url();if(url.startsWith(origin+'/')||url.startsWith('blob:'+origin+'/'))return route.continue();
   blocked.push(url);return route.abort();
  });
  if(prior)await context.addInitScript(()=>{
   const set=window.setTimeout;window.setTimeout=(fn,ms,...args)=>set(fn,ms===90000?110:ms,...args);
  });
  const page=await context.newPage(), problems=[];page.on('pageerror',e=>problems.push(e.message));
  await page.goto(origin+'/stall');
  const button=page.getByRole('button',{name:'İki okuyucuyu karşılaştır',exact:true});
  await button.click();
  await page.waitForFunction(()=>document.querySelector('.ocr-compare-results').children.length===2);
  if(prior){assert(await button.isDisabled(),'old deadline leaves the only button disabled');await context.close();continue;}
  assert(!await button.isDisabled(),'deadline does not strand the local reader');
  await button.click();
  await page.getByText(/ikinci bir model başlatılmadı/).waitFor();
  assert.equal(await page.locator('body').getAttribute('data-local'),'2');
  assert.equal(await page.locator('body').getAttribute('data-remote'),'1');
  assert.equal(await page.locator('.ocr-compare-results > div').count(),1,'only local results shown on retry');
  await page.evaluate(()=>window.finish());
  await button.click();
  await page.waitForFunction(()=>document.body.dataset.remote==='2');
  await page.evaluate(()=>window.finish());
  await page.waitForFunction(()=>document.querySelector('.ocr-compare-results').children.length===2);
  await page.goto(origin+'/lab/index.html');
  const run=page.getByRole('button',{name:'Tesseract',exact:true});
  await run.click();
  const output=page.locator('#ocr pre').first();
  await output.getByText(/XAUUSD M1 1710\.45/).waitFor({timeout:40000});
  assert.deepEqual(blocked,[]);
  assert.deepEqual(problems,[]);
  console.log(width+'px: retry local after remote timeout; no overlap; standalone engine reads exact local sample with external requests blocked.');
  await context.close();
 }
 if(prior)console.log('Baseline reproduced: timed-out remote comparison leaves the only OCR button disabled.');
} finally{await browser.close();await new Promise(r=>server.close(r));}
