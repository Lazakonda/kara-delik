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
  assert.deepEqual(errors,[]);
  console.log(width+'x'+height+': connection error, password, and retry fit together; password stays masked and not cleared.');
  await page.close();
 }
}finally{await browser.close();await new Promise(r=>server.close(r));}
