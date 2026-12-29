import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const fixture=`<!doctype html><input id=outside><form id=access-form><input type=password id=access-password>
<button type=submit id=access-submit></button><button type=button id=access-reveal></button></form>
<button id=access-language></button><p id=access-status></p><canvas id=access-galaxy></canvas>
<script type=module src="/src/access.js"></script>`;
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://local').pathname;
  if(path==='/')return res.setHeader('content-type','text/html').end(fixture);
  const publicFiles={
    '/public/':['index.html','text/html'],
    '/public/preview.html':['preview.html','text/html'],
    '/public/src/access.css':['src/access.css','text/css'],
    '/public/media/adam-tab.svg':['media/adam-tab.svg','image/svg+xml']
  };
  if(Object.hasOwn(publicFiles,path)){
    const [file,type]=publicFiles[path];
    return res.setHeader('content-type',type+'; charset=utf-8').end(await readFile(file));
  }
  if(path==='/src/galaxy-scene.js')return res.setHeader('content-type','text/javascript').end(
    'export function mountGalaxyScene(){return {pause(){document.body.dataset.motion="paused";},resume(){document.body.dataset.motion="running";},destroy(){}};}');
  if(!/^\/src\/(access|release|motion-preference)\.js$/.test(path))return res.writeHead(404).end();
  try{return res.setHeader('content-type','text/javascript').end(await readFile('.'+path));}catch{return res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
  for(const width of [320,1440]){
    const context=await browser.newContext({viewport:{width,height:760}});
    const first=await context.newPage(),second=await context.newPage();
    const url='http://127.0.0.1:'+server.address().port;
    await Promise.all([first,second].map(tab=>tab.goto(url)));
    await first.locator('body[data-motion=running]').waitFor();
    await second.evaluate(()=>localStorage.setItem('adam-scene-motion-paused','1'));
    await first.locator('body[data-motion=paused]').waitFor();
    await first.locator('#access-password').focus();
    await second.evaluate(()=>localStorage.removeItem('adam-scene-motion-paused'));
    assert.equal(await first.locator('body').getAttribute('data-motion'),'paused');
    await first.locator('#outside').focus();
    await first.locator('body[data-motion=running]').waitFor();
    await second.evaluate(()=>localStorage.setItem('adam-scene-motion-paused','1'));
    await first.locator('body[data-motion=paused]').waitFor();
    await second.evaluate(()=>localStorage.clear());
    await first.locator('body[data-motion=running]').waitFor();
    await context.close();console.log(width+' px: two-tab motion preference sync; focused password stays still.');
    const visitor=await browser.newContext({javaScriptEnabled:false,viewport:{width,height:760}});
    await visitor.route('https://www.product-tower.com/**',route=>route.abort());
    const page=await visitor.newPage();
    const gate=url+'/public/';
    await page.goto(gate);
    assert(await page.locator('#access-password').isVisible());
    await page.getByRole('link',{name:'See an example analysis'}).click();
    assert.equal(page.url(),gate+'preview.html');
    assert(await page.getByRole('heading',{name:'See what ADAM marks on a chart.'}).isVisible());
    assert(await page.getByText('Illustrative data · Not live market data',{exact:true}).isVisible());
    assert(await page.getByRole('img',{name:'Illustrative candlesticks and Volume Profile'}).isVisible());
    assert.equal(await page.locator('form, script, #access-password').count(),0);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    const fontSizes=await page.locator('svg text').evaluateAll(nodes=>nodes.map(node=>
      Number.parseFloat(getComputedStyle(node).fontSize)*node.getScreenCTM().a));
    assert(fontSizes.length>0&&fontSizes.every(size=>size>=12),width+'px: preview labels must render at 12 px or larger');
    assert(await page.getByText('Look at similar past setups',{exact:true}).isVisible());
    await page.getByRole('link',{name:'Türkçe açıklama'}).click();
    assert.equal(page.url(),gate+'preview.html#turkce');
    await page.getByRole('link',{name:'Back to sign-in'}).click();
    assert.equal(page.url(),gate);
    assert(await page.locator('#access-password').isVisible());
    await visitor.close();console.log(width+' px: password-free sample, accessible chart, Turkish note and return to sign-in.');
  }
}finally{await browser.close();server.close();}
