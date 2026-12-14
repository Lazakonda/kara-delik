import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://test').pathname;
 if(path==='/')return res.setHeader('Content-Type','text/html').end(await readFile('index.html'));
 if(path.endsWith('.enc.json'))return res.writeHead(503).end();
 if(!/^\/src\/[a-z0-9.-]+\.(js|css)$/.test(path))return res.writeHead(404).end();
 try{return res.setHeader('Content-Type',path.endsWith('.css')?'text/css':'text/javascript').end(await readFile('.'+path));}
 catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const [width,height] of [[320,260],[390,330],[667,280],[1440,800]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:width<500,hasTouch:width<667,reducedMotion:'reduce',locale:'tr-TR'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  const input=page.getByLabel('Parola',{exact:true}),submit=page.getByRole('button',{name:'Terminali aç',exact:true});
  const status=page.locator('#access-status');
  assert(await status.evaluate(n=>getComputedStyle(n).display!=='none'));
  await input.fill('synthetic fixture password');
  await submit.click();
  await status.getByText('Terminal yüklenemedi. Bağlantını kontrol edip tekrar dene.',{exact:true}).waitFor();
  const dimensions=await page.evaluate(()=>{
   const r=id=>document.getElementById(id).getBoundingClientRect();
   return {password:r('access-password'),status:r('access-status'),submit:r('access-submit'),width:innerWidth,
    height:innerHeight,noOverflow:document.documentElement.scrollWidth<=innerWidth+1,active:document.activeElement.id};
  });
  assert(dimensions.password.bottom<=dimensions.status.top&&dimensions.status.bottom<=dimensions.submit.top);
  assert(dimensions.password.top>=0&&dimensions.submit.bottom<=dimensions.height&&dimensions.noOverflow, JSON.stringify({width,height,dimensions}));
  assert(dimensions.submit.height>=44);
  assert.equal(dimensions.active,'access-submit');
  assert.equal(await input.inputValue(),'synthetic fixture password');
  await input.fill('retry');
  assert.equal(await status.textContent(),'');
  assert.equal(await input.getAttribute('type'),'password');

  // Use the public entry path, hold the synthetic network failure, then
  // navigate to the language control while the submission is pending.
  await page.reload();
  let onRequest; const requested=new Promise(ready=>onRequest=ready);
  await page.route(/\.enc\.json(?:\?|$)/,route=>{onRequest(()=>route.fulfill({status:503,body:''}));});
  const password=page.locator('#access-password'),retry=page.locator('#access-submit');
  const language=page.locator('#access-language');
  await password.fill('synthetic fixture password');
  await retry.click();
  assert.equal(await status.getAttribute('data-state'),'loading');
  await language.focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('html').getAttribute('lang'),'en');
  assert.equal(await language.evaluate(el=>el===document.activeElement),true);
  await (await requested)();
  await status.getByText('The terminal could not load. Check your connection and try again.',{exact:true}).waitFor();
  assert.equal(await language.evaluate(el=>el===document.activeElement),true,'a late network error must not steal focus');
  assert.equal(await password.inputValue(),'synthetic fixture password');
  assert.equal(await retry.isEnabled(),true);
  assert.deepEqual(errors,[]);
  console.log(width+'x'+height+': connection error, password, and retry fit together; password stays masked and not cleared.');
  await page.close();
 }
}finally{await browser.close();await new Promise(r=>server.close(r));}
