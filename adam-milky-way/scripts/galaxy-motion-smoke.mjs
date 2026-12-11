// Checks a playing media element, independently moving entry stars, and
// the idle/leave lifecycle. Run from adam-milky-way/.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const p=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const browser=await (p.chromium??p.default?.chromium).launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://local').pathname;
  const scene=path==='/scene';
  if(path!=='/'&&!scene&&!/^\/(?:src|media)\/[a-z0-9.-]+\.(?:css|js|webp)$/.test(path)){res.writeHead(404).end();return;}
  try{
    const html=scene?`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#03060a}canvas{width:100vw;height:100vh;display:block}</style><canvas id="universe-stars"></canvas><script type="module">import {mountGalaxyScene} from '/src/galaxy-scene.js';window.terminalSky=mountGalaxyScene(document.querySelector('canvas'));</script>`:await readFile(path==='/'?'index.html':'.'+path);
    res.writeHead(200,{'content-type':scene||path==='/'?'text/html':path.endsWith('.webp')?'image/webp':path.endsWith('.css')?'text/css':'text/javascript'}).end(html);
  }catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
try{
 const url='http://127.0.0.1:'+server.address().port;
 const deep=process.env.ADAM_DEEP_FIXTURE;
 const page=await browser.newPage(deep?{viewport:{width:1920,height:1080},deviceScaleFactor:2}:{viewport:{width:1440,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 let hits=0,deepHits=0,failFlight=false;const clip=process.env.ADAM_FLIGHT_FIXTURE;
 // Optional media contain original frames for slow or offline test runs.
 const serve=fixture=>async route=>{
  if(!fixture){await route.continue();return;}
  const range=route.request().headers()['range'];
  const data=await readFile(fixture),contentType=fixture.endsWith('.webm')?'video/webm':'video/mp4';
  const m=/^bytes=(\d+)-(\d*)$/.exec(range||'');
  const headers={'access-control-allow-origin':'*','accept-ranges':'bytes'};
  if(m){const lo=+m[1],hi=m[2]?Math.min(data.length-1,+m[2]):data.length-1;
    await route.fulfill({status:206,headers:{...headers,'content-range':`bytes ${lo}-${hi}/${data.length}`},contentType,body:data.subarray(lo,hi+1)});}
  else await route.fulfill({status:200,headers,contentType,body:data});
 };
 await page.route('https://cdn.eso.org/videos/**',async route=>{hits++;return failFlight?route.abort():serve(clip)(route);});
 if(deep){
  await page.route('https://svs.gsfc.nasa.gov/vis/**',async route=>{deepHits++;return serve(deep)(route);});
  await page.route('https://cdn.esahubble.org/**',route=>route.abort());
 }
 await page.goto(url);
 const stars=page.locator('.photo-sky-depth');
 await stars.waitFor();
 const snapshot=()=>stars.evaluate(el=>el.toDataURL());
 const start=await snapshot();
 await page.waitForTimeout(500);
 assert.notEqual(await snapshot(),start);
 await page.mouse.move(8,60);
 await page.waitForFunction(()=>parseInt(document.querySelector('.photo-sky-plate').style.translate,10)>=4);
 await page.mouse.move((deep?1920:1440)-8,80);
 await page.waitForFunction(()=>parseInt(document.querySelector('.photo-sky-plate').style.translate,10)<=-4);
 assert.equal(hits,0,'the entry does not fetch the movie');
 await page.goto(url+'/scene');
 await page.locator('.photo-sky:not([hidden])').waitFor();
 assert.equal(hits,0,'chart background does not fetch the movie');
 await page.evaluate(()=>window.terminalSky.setCinematic(true));
 const visibleVideo=page.locator('.photo-sky--film video');
 await visibleVideo.waitFor({timeout:35000});
 const nextFrame=()=>visibleVideo.evaluate(el=>new Promise(resolve=>{
  el.requestVideoFrameCallback((_,m)=>resolve([m.mediaTime,m.presentedFrames]));
 }));
 const first=await nextFrame();
 const newer=await nextFrame();
 assert(newer[0]>first[0]&&newer[1]>first[1],'decoded frames must change, not just CSS');
 await page.getByText('3D · ESO/M. Kornmesser/L. Calçada').waitFor();
 assert.equal(deepHits,0,'large video is not preloaded');
 if(deep){
  await visibleVideo.evaluate(v=>{v.currentTime=49.25;});
  await page.getByText(/Intergalactic.*NASA/).waitFor({timeout:30000});
  assert(deepHits>0);
  assert.match(await visibleVideo.getAttribute('src'),/_4k\.mp4$/);
  assert.equal(await visibleVideo.evaluate(v=>v.videoWidth),3840);
  assert.equal(await visibleVideo.evaluate(v=>v.videoHeight),2160);
  const d0=await nextFrame(),d1=await nextFrame();
  assert(d1[0]>d0[0]&&d1[1]>d0[1]);
 }
 if(process.env.ADAM_GALAXY_CAPTURE)await page.screenshot({path:process.env.ADAM_GALAXY_CAPTURE+'/flight-live.png'});
 await page.evaluate(()=>window.terminalSky.setCinematic(false));
 await visibleVideo.waitFor({state:'hidden'});
 assert.equal(await page.locator('.photo-sky-film').getAttribute('src'),null);
 const lastHits=hits;
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.evaluate(()=>window.terminalSky.setCinematic(true));
 assert.equal(hits,lastHits,'reduced-motion does not start the film');
 // The alternative must keep rendering real moving depth even if both
 // video variants are unavailable. It is not a still-image-only fallback.
 await page.emulateMedia({reducedMotion:'no-preference'});
 failFlight=true;
 await page.evaluate(()=>window.terminalSky.setCinematic(true));
 await page.waitForFunction(()=>!document.querySelector('.photo-sky-film').hasAttribute('src')&&
   !document.querySelector('.photo-sky-depth').hidden);
 assert.equal(hits-lastHits,2,'desktop tries one compact fallback');
 const fallbackFrame=await snapshot();
 await page.waitForTimeout(450);
 assert.notEqual(await snapshot(),fallbackFrame);
 await page.evaluate(()=>window.terminalSky.setCinematic(false));
 await stars.waitFor({state:'hidden'});
 assert.deepEqual(errors,[]);
 console.log('Entry stars and camera respond independently; decoded theater frames move; close unloads; reduced-motion remains still.'+(deep?' Native 3840×2160 NASA chapter decoded after ESO.':''));
}finally{await browser.close();server.close();}
