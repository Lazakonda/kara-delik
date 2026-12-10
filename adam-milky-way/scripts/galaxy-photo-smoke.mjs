// Optional Chromium check of the real photo path. ADAM_GALAXY_FIXTURES can point
// at local copies of the two publishers' images for deterministic/offline runs.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const pw=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const browser=await (pw.chromium??pw.default?.chromium).launch({
 executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
const server=createServer(async (req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname;
 if(path==='/scene'){
   res.writeHead(200,{'content-type':'text/html'}).end(`<!doctype html>
     <meta name="viewport" content="width=device-width,initial-scale=1">
     <style>body{margin:0;background:#050608}canvas{width:100vw;height:100vh;display:block}</style>
     <canvas id="universe-stars"></canvas><script type="module">
     import{mountGalaxyScene}from'/src/galaxy-scene.js';
     window.scene=mountGalaxyScene(document.querySelector('canvas'),{withFlight:false});window.scene.setCinematic(true);
     </script>`);
   return;
 }
 if(path!=='/'&&!/^\/src\/[a-z0-9.-]+\.(?:js|css)$/.test(path)&&!/^\/media\/(?:m100|milky-way)-preview\.webp$/.test(path)){res.writeHead(404).end();return;}
 try{
   const file=path==='/'?'index.html':'.'+path;
   const mime=path==='/'?'text/html':path.endsWith('.css')?'text/css':path.endsWith('.webp')?'image/webp':'text/javascript';
   res.writeHead(200,{'content-type':mime}).end(await readFile(file));
 }catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const root='http://127.0.0.1:'+server.address().port;
const fixtures=process.env.ADAM_GALAXY_FIXTURES;
try{
 for(const [width,height] of [[390,760],[1440,900],[3840,2160]]){
  const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'no-preference'});
  if(fixtures){
   await ctx.route('https://cdn.esahubble.org/**',async route=>route.fulfill({body:await readFile(join(fixtures,route.request().url().includes('/large/')?'m100-full.jpg':'m100-screen.jpg')),contentType:'image/jpeg',headers:{'access-control-allow-origin':'*'}}));
   await ctx.route('https://cdn.eso.org/**',async route=>route.fulfill({body:await readFile(join(fixtures,route.request().url().includes('/publicationjpg/')?'eso-full.jpg':'eso-screen.jpg')),contentType:'image/jpeg',headers:{'access-control-allow-origin':'*'}}));
  }
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(root);
  const photo=page.locator('.photo-sky:not([hidden])');
  const shot=photo.locator('img'),plate=photo.locator('.photo-sky-plate');
  await shot.waitFor({timeout:18000});
  assert.equal(await page.getByRole('link',{name:'NASA, ESA'}).count(),1);
  const btn=await page.getByRole('button',{name:'Open terminal',exact:true}).boundingBox();
  assert(btn.height>=44);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  if(width>=2400)await page.waitForFunction(()=>document.querySelector('.photo-sky img')?.naturalWidth>=3400);
  if(width>=2400)await page.waitForTimeout(350);
  if(process.env.ADAM_GALAXY_CAPTURE)await page.screenshot({path:join(process.env.ADAM_GALAXY_CAPTURE,'m100-'+width+'.png')});
  await page.goto(root+'/scene');
  await shot.waitFor({timeout:18000});
  await page.getByText('Milky Way / Samanyolu  ·  ESO/S. Brunier').waitFor();
  if(width>=2400)await page.waitForFunction(()=>document.querySelector('.photo-sky img')?.naturalWidth>=3800);
  const transform=()=>plate.evaluate(el=>getComputedStyle(el).transform);
  const a=await transform();
  await page.waitForTimeout(400);
  assert.notEqual(await transform(),a);
  assert.equal(await plate.evaluate(el=>el.getAnimations().length),1);
  if(width>=2400)await page.waitForTimeout(350);
  if(process.env.ADAM_GALAXY_CAPTURE)await page.screenshot({path:join(process.env.ADAM_GALAXY_CAPTURE,'milky-way-'+width+'.png')});
  await page.evaluate(()=>window.scene.pause());
  await page.waitForTimeout(90);
  const b=await transform();await page.waitForTimeout(135);assert.equal(b,await transform());
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>document.querySelector('.photo-sky-plate').getAnimations().length===0);
  assert.deepEqual(errors,[]);
  console.log(`${width}×${height}: actual credited M100 and Milky Way photographs, one transform animation, pause, reduced motion, no overflow.`);
  await ctx.close();
 }
}finally{await browser.close();server.close();}
