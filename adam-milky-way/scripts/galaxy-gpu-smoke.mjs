const pw=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const chromium=pw.chromium??pw.default?.chromium;
import {createServer} from 'node:http';import {readFile} from 'node:fs/promises';import assert from 'node:assert/strict';
// Run from adam-milky-way/; use software GL only to test shader correctness, not FPS.
const server=createServer(async (req,res)=>{
 const path=new URL(req.url,'http://x').pathname;
 try{
 const file=path==='/'?'/index.html':path, visual=path==='/visual';
 let data=visual?`<!DOCTYPE html><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{margin:0}canvas{width:100vw;height:100vh;display:block}</style><canvas></canvas><script type="module">import{mountGalaxyScene} from '/src/galaxy-scene.js';window.framesPainted=0;window.scene=mountGalaxyScene(document.querySelector('canvas'),{allowSoftware:true,preferPhoto:false,speed:4,onFrame:t=>{window.framesPainted++;window.sceneTime=t;}});window.scene.setCinematic(true)</script>`:await readFile('.'+file,'utf8');
 if(path==='/src/access.js'&&new URL(req.url,'http://x').searchParams.has('gpu-fixture'))data=data.replace('mountGalaxyScene(loginCanvas)','mountGalaxyScene(loginCanvas,{allowSoftware:true,preferPhoto:false})');
 if(path==='/'&&new URL(req.url,'http://x').searchParams.has('gpu-fixture'))data=data.replace('access.js?v=99124','access.js?v=99124&gpu-fixture=1');
 const kind=visual||file.endsWith('.html')?'text/html':file.endsWith('.css')?'text/css':'text/javascript';
 res.writeHead(200,{'Content-Type':kind}).end(data);
 }catch(e){res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const url='http://127.0.0.1:'+server.address().port;
 for(const [width,height] of [[390,760],[1440,900],[3840,2160]]){
  const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',locale:'en-US'});
  const page=await ctx.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(url+'/?gpu-fixture=1');
  const gpu=page.locator('canvas[data-galaxy-renderer=webgl2]');
  await gpu.waitFor({timeout:14000});
  assert.equal(Number(await gpu.getAttribute('width')),width);
  assert.equal(Number(await gpu.getAttribute('height')),height);
  if(process.env.ADAM_GALAXY_CAPTURE)await page.screenshot({path:process.env.ADAM_GALAXY_CAPTURE+'/entry-'+width+'.png'});
  const button=await page.getByRole('button',{name:'Open terminal'}).boundingBox();assert(button.height>=44);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  if(width===1440){
    await page.goto(url+'/visual');await gpu.waitFor();
    if(process.env.ADAM_GALAXY_CAPTURE)await page.screenshot({path:process.env.ADAM_GALAXY_CAPTURE+'/flight-wide.png'});
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.waitForFunction(()=>window.sceneTime>10.5,undefined,{timeout:30000});
    if(process.env.ADAM_GALAXY_CAPTURE)await page.screenshot({path:process.env.ADAM_GALAXY_CAPTURE+'/flight-near.png'});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForTimeout(200);
    const frames=await page.evaluate(()=>window.framesPainted);
    await page.waitForTimeout(250);assert.equal(frames,await page.evaluate(()=>window.framesPainted));
    await page.evaluate(expected=>{
      document.querySelector('canvas:not([data-galaxy-renderer])').style.width='1230px';
      for(let i=0;i<30;i++)window.dispatchEvent(new Event('resize'));
      if(window.framesPainted!==expected)throw Error('The resize burst drew synchronously');
    },frames);
    await page.waitForFunction(expected=>{
      const canvas=document.querySelector('[data-galaxy-renderer=webgl2]');
      return window.framesPainted===expected+1 && canvas.width>0 && canvas.height>0 &&
        Math.abs(canvas.width/canvas.height - 1230/900)<.01;
    },frames);
    await page.waitForTimeout(250);
    assert.equal(await page.evaluate(()=>window.framesPainted),frames+1,'a reduced-motion resize paints exactly one still');
    await gpu.evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
    await gpu.waitFor({state:'detached'});
    await page.waitForFunction(()=>{const c=document.querySelector('canvas');return c?.getContext('2d')?.getImageData(11,11,1,1).data[3]===255});
  }
  assert.deepEqual(errors,[]);
  await ctx.close();console.log(width+'×'+height+': WebGL2 draws, readable entry, no overflow'+(width===1440?', motion, coalesced resize and context-loss fallback pass':''));
 }
}finally{await browser.close();server.close();}
