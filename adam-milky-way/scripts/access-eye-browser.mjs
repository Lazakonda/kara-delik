import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {checkEntryLabels} from './entry-labels-browser.mjs';
import {shadowEyeFrame} from '../src/access-eye.js';
assert(shadowEyeFrame(0).opening<.04);
assert(shadowEyeFrame(520).opening>.9);
assert(shadowEyeFrame(720).light>.9);
assert(shadowEyeFrame(780).sweep>shadowEyeFrame(500).sweep);
assert.deepEqual(shadowEyeFrame(1480),{opening:1,irisScale:1,sweep:1,light:0,ring:0});
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const server=createServer(async(req,res)=>{
 const pathname=new URL(req.url,'http://fixture').pathname;
 if(pathname==='/eye-motion-fixture'){
  res.setHeader('Content-Type','text/html; charset=utf-8');
  return res.end(`<!doctype html><meta name=viewport content="width=device-width, initial-scale=1"><style>body{margin:0}canvas{display:block;width:min(90vw,520px);height:250px;margin:80px auto}</style><canvas id=fixture-eye></canvas><script type=module>
 import {mountAccessEye,drawAccessEye} from '/src/access-eye.js';
 const c=document.getElementById('fixture-eye');
 mountAccessEye(c,(g,r,dpr,elapsed)=>{drawAccessEye(c,g,r,dpr,elapsed);window.eyeMotion={x:g.x,y:g.y,elapsed};},{touchDrag:true});
 </script>`);
 }
 const file=pathname==='/'?'index.html':/^\/src\/[\w.-]+\.(?:css|js)$/.test(pathname)?pathname.slice(1):null;
 if(!file)return res.writeHead(404).end();
 const type=file==='index.html'?'text/html':file.endsWith('.css')?'text/css':'text/javascript';
 try{return res.setHeader('Content-Type',type+'; charset=utf-8').end(await readFile(file));}
 catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
const base='http://127.0.0.1:'+server.address().port;
// Observe the actual rendered pupil path before raster colour blending.
const tracePupil=()=>{
 const proto=CanvasRenderingContext2D.prototype, arc=proto.arc,fill=proto.fill;
 const paths=new WeakMap();
 proto.arc=function(x,y,r,...rest){
   paths.set(this,{x,y,r});
   return arc.call(this,x,y,r,...rest);
 };
 proto.fill=function(...args){
   const point=paths.get(this);
   if(this.canvas.id==='access-eye'&&this.fillStyle==='#1a0a18'&&point){
     const p=this.getTransform().transformPoint(point);
     window.pupilPaint={x:p.x/this.canvas.width,y:p.y/this.canvas.height,n:point.r};
   }
   return fill.apply(this,args);
 };
};
const pupil=()=>window.pupilPaint??null;

try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:760},reducedMotion:'reduce',hasTouch:width<500,isMobile:width<500});
  await page.route('https://**',route=>route.abort());
  await page.addInitScript(()=>{
   window.eyePaints=0;
   const proto=CanvasRenderingContext2D.prototype,clear=proto.clearRect;
   proto.clearRect=function(...args){
    if(this.canvas.id==='access-eye')window.eyePaints++;
    return clear.apply(this,args);
   };
  });
  await page.goto(base);
  await page.waitForFunction(()=>window.eyePaints>0);
  const result=await page.evaluate(async()=>{
   const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
   const canvas=document.querySelector('#access-eye');
   await document.fonts.ready;await frame();await frame();await frame();
   const before=window.eyePaints,bitmap=canvas.toDataURL();
   const distance=Math.min(64,document.documentElement.scrollHeight-innerHeight);
   let moves=0;
   for(let i=0;i<10;i++){
    const y=canvas.getBoundingClientRect().top;
    window.scrollTo(0,i%2?0:distance);await frame();await frame();await frame();
    if(y!==canvas.getBoundingClientRect().top)moves++;
   }
   return {moves,extra:window.eyePaints-before,unchanged:canvas.toDataURL()===bitmap};
  });
  assert.deepEqual(result,{moves:10,extra:0,unchanged:true},width+'px: scrolling a static eye');
  const count=await page.evaluate(()=>window.eyePaints);
  await page.setViewportSize({width:width+32,height:760});
  await page.waitForFunction(n=>window.eyePaints>n,count,{timeout:3500});
  await page.close();
 }
 console.log('Reduced motion: 30 scrolls without repainting; resizing refreshes the eye at all three widths.');
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:760},hasTouch:width<500,isMobile:width<500,deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(tracePupil);
  await page.addInitScript(()=>{
   function firstEyeFrame(){
    const c=document.getElementById('access-eye');
    if(c?.width&&c.height){
     const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
     let filled=0,pale=0;
     for(let i=0;i<d.length;i+=4)if(d[i+3]>180){
      filled++;
      if(d[i]>235&&d[i+1]>200&&d[i+2]>180)pale++;
     }
     if(filled>20){window.firstEyePale=pale/(d.length/4);window.firstEyeAt=performance.now();return;}
    }
    requestAnimationFrame(firstEyeFrame);
   }
   requestAnimationFrame(firstEyeFrame);
  });
  await page.goto(base);
  const canvas=page.locator('#access-eye');
  await canvas.waitFor({state:'visible'});
  await page.waitForFunction(()=>performance.now()-window.firstEyeAt>1520);
  const eye=await canvas.boundingBox(),initial=await page.waitForFunction(pupil,undefined,{timeout:5000}).then(h=>h.jsonValue());
  assert(await page.evaluate(()=>window.firstEyePale<.011),'entry first painted frame must be closed');
  assert(initial.n>=2&&initial.x>.39&&initial.x<.63,JSON.stringify(initial));
  const left=eye.x+eye.width*.20,right=eye.x+eye.width*.80;
  const top=eye.y+eye.height*.18,bottom=eye.y+eye.height*.83;
  const touch=width<500?await page.context().newCDPSession(page):null;
  const nativeMove=async(x,y)=>{
   if(!touch)return page.mouse.move(x,y);
   await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:Math.round(x),y:Math.round(y)}]});
   await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  };
  const midX=eye.x+eye.width*.5,midY=eye.y+eye.height*.51;
  const see=(expr)=>page.waitForFunction(`((p)=>p&&(${expr}))((${pupil})())`,undefined,{timeout:4500});
  // The integrated entry is a real tap/mouse smoke. Exercise all
  // directions below in an isolated fixture using the same production canvas
  // controller so native mobile gesture cleanup cannot race the next sample.
  await nativeMove(right,midY);
  await see(`p.x > ${initial.x+.024}`);
  assert.equal(await canvas.getAttribute('aria-hidden'),null);
  assert.equal(await canvas.locator('..').getAttribute('aria-hidden'),'true');
  assert(await page.locator('#access-password').isVisible());
  if(process.env.ADAM_EYE_PREVIEW)await page.screenshot({path:process.env.ADAM_EYE_PREVIEW+'-'+width+'.png'});
  await page.locator('#access-password').fill('sample-not-a-real-password');
  assert.equal(await page.locator('#access-password').getAttribute('type'),'password');
  assert(await page.evaluate(()=>document.activeElement.id==='access-password'));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);
  await touch?.detach();
  await page.close();
 }
 for(const [width,kind] of [[390,'touch'],[1440,'mouse']]){
  const page=await browser.newPage({viewport:{width,height:760},isMobile:width<500,hasTouch:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/eye-motion-fixture');
  await page.waitForFunction(()=>window.eyeMotion?.elapsed===1480);
  const move=(x,y)=>page.evaluate(({x,y,kind})=>{
   const rect=document.getElementById('fixture-eye').getBoundingClientRect();
   document.dispatchEvent(new PointerEvent('pointermove',{pointerType:kind,bubbles:true,clientX:rect.left+rect.width*x,clientY:rect.top+rect.height*y}));
  },{x,y,kind});
  await move(.80,.51);await page.waitForFunction(()=>window.eyeMotion.x>.45&&Math.abs(window.eyeMotion.y)<.035);
  await move(.20,.51);await page.waitForFunction(()=>window.eyeMotion.x<-.45&&Math.abs(window.eyeMotion.y)<.035);
  await move(.50,.15);await page.waitForFunction(()=>window.eyeMotion.y<-.28&&Math.abs(window.eyeMotion.x)<.035);
  await move(.50,.87);await page.waitForFunction(()=>window.eyeMotion.y>.28&&Math.abs(window.eyeMotion.x)<.035);
  // An active gaze must still follow the pointer as the canvas scrolls,
  // and the next pointer movement must use its updated screen position.
  await page.addStyleTag({content:'body{min-height:150vh}'});
  await move(.50,.51);await page.waitForFunction(()=>Math.abs(window.eyeMotion.y)<.005);
  await page.evaluate(()=>window.scrollTo(0,60));
  await page.waitForFunction(()=>window.eyeMotion.y>.24,undefined,{timeout:4000});
  await move(.50,.51);await page.waitForFunction(()=>Math.abs(window.eyeMotion.y)<.005,undefined,{timeout:4000});
  assert.deepEqual(errors,[]);await page.close();
 }
 const accessible=await browser.newPage({viewport:{width:390,height:760},reducedMotion:'reduce',hasTouch:true,isMobile:true});
 await accessible.addInitScript(tracePupil);
 await accessible.goto(base);const still=await accessible.waitForFunction(pupil,undefined,{timeout:5000}).then(h=>h.jsonValue());
 await accessible.touchscreen.tap(380,150);
 await accessible.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
 assert.deepEqual(await accessible.evaluate(pupil),still);
 await accessible.setViewportSize({width:390,height:420});
 await accessible.locator('#access-eye').waitFor({state:'hidden'});
 assert(await accessible.locator('#access-password').isVisible());
 await accessible.close();
 await checkEntryLabels(browser);
 console.log('Locked entry: actual rendered iris movement, four movement directions, touch, reduced motion, short viewport and password form at 320/390/1440.');
}finally{await browser.close();server.close();}
