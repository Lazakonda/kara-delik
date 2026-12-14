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
  }
}finally{await browser.close();server.close();}
