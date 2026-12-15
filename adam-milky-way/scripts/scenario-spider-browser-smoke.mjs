import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const module=await readFile(new URL('../src/scenario-spider.js',import.meta.url),'utf8');
const fixture=`<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Örümcek hareket testi</title><style>
body{background:#0b1524;color:#ecf5fc;font:16px system-ui}canvas{width:100%;max-width:700px}#spider{position:absolute;pointer-events:none}
</style><main><h1>Normal grafik · örnek</h1><canvas id="chart"></canvas><span id="spider" hidden>🕷</span>
<button id="confirmed">Kapanış teyitli</button><button id="again">Örümcek</button><button id="stale">Veri eski</button></main>
<script type="module">
import {createScenarioSpider,scenarioSpiderLocation} from '/scenario-spider.js';
const canvas=document.getElementById('chart'),ctx=canvas.getContext('2d'),crawler=document.getElementById('spider');
canvas.width=Math.min(innerWidth-20,700);canvas.height=250;
const spots=[{role:'trigger',left:12,right:canvas.width-15,y:128},{role:'entry',left:12,right:canvas.width-15,y:110},
 {role:'target',left:12,right:canvas.width-15,y:45},{role:'stop',left:12,right:canvas.width-15,y:205}];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let state={key:'market+pending',roles:['trigger']};
window.heads=[];window.runs=0;window.active=false;window.hiddenChart=false;
const spider=createScenarioSpider({schedule:requestAnimationFrame,cancel:cancelAnimationFrame,canAnimate:()=>!reduced.matches&&!window.hiddenChart,
 onStart:()=>{window.runs++;window.active=true;crawler.hidden=false;},onStop:()=>{window.active=false;crawler.hidden=true;},onPaint:paint});
function paint(){
 ctx.clearRect(0,0,canvas.width,canvas.height);
 const frame=spider.frame(), allowed=spots.filter(p=>state?.roles.includes(p.role));
 for(const p of allowed){
   const f=frame?frame.amounts[p.role]??0:1;
   ctx.strokeStyle=p.role==='trigger'?'#ffd58e':'#7bd7fa';ctx.beginPath();
   ctx.moveTo(p.left,p.y);ctx.lineTo(p.left+(p.right-p.left)*f,p.y);ctx.stroke();
 }
 const head=scenarioSpiderLocation(frame,allowed);
 if(head){const rect=canvas.getBoundingClientRect();crawler.style.transform='translate('+(head.x+rect.x)+'px,'+(head.y-rect.height)+'px)';}
 if(frame?.head&&window.heads.at(-1)!==frame.head.role)window.heads.push(frame.head.role);
 window.drawn=allowed.map(p=>p.role);
}
function present(input,replay=false){state=input;spider.present(state,{replay});paint();}
document.getElementById('confirmed').onclick=()=>present({key:'market+confirmed',roles:['trigger','entry','stop','target']});
document.getElementById('again').onclick=()=>present(state,true);
document.getElementById('stale').onclick=()=>present(null);
window.tickAgain=()=>present(state);
window.flipGuides=(withTrigger,replay=false)=>present({key:'market+confirmed',
 roles:withTrigger?['trigger','entry','stop','target']:['entry','stop','target']},replay);
present(state);
document.body.dataset.ready='yes';
</script>`;
const server=createServer((req,res)=>{
 if(req.url==='/scenario-spider.js'){res.writeHead(200,{'Content-Type':'text/javascript'}).end(module);return;}
 res.writeHead(200,{'Content-Type':'text/html'}).end(fixture);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
const origin='http://127.0.0.1:'+server.address().port;
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:650},isMobile:width===390,hasTouch:width===390});
  await page.clock.install();
  await page.goto(origin);await page.locator('body[data-ready=yes]').waitFor();
  await page.clock.runFor(430);
  assert.deepEqual(await page.evaluate(()=>window.heads),['trigger']);
  assert.deepEqual(await page.evaluate(()=>window.drawn),['trigger']);
  assert.equal(await page.evaluate(()=>window.runs),1);
  await page.evaluate(()=>window.tickAgain());
  await page.clock.runFor(400);
  assert.equal(await page.evaluate(()=>window.runs),1);
  await page.evaluate(()=>window.heads=[]);
  await page.getByRole('button',{name:'Kapanış teyitli'}).click();
  await page.clock.runFor(1750);
  assert.deepEqual(await page.evaluate(()=>window.heads),['trigger','entry','target','stop']);
  assert.equal(await page.evaluate(()=>window.active),false);
  await page.getByRole('button',{name:'Örümcek'}).click();
  assert.equal(await page.evaluate(()=>window.active),true);
  await page.getByRole('button',{name:'Veri eski'}).click();
  assert.deepEqual(await page.evaluate(()=>window.drawn),[]);
  assert.equal(await page.evaluate(()=>window.active),false);
  await page.evaluate(()=>window.flipGuides(false,true));
  await page.clock.runFor(110);
  assert.equal(await page.evaluate(()=>window.active),true);
  await page.evaluate(()=>window.flipGuides(true));
  assert.deepEqual(await page.evaluate(()=>window.drawn),['trigger','entry','target','stop']);
  assert.equal(await page.evaluate(()=>window.active),false,'changed guides paint without waiting for the old sweep');
  await page.close();
 }
 const page=await browser.newPage({viewport:{width:390,height:650},reducedMotion:'reduce'});
 await page.goto(origin);await page.locator('body[data-ready=yes]').waitFor();
 await page.getByRole('button',{name:'Kapanış teyitli'}).click();
 assert.equal(await page.evaluate(()=>window.runs),0);
 assert.equal(await page.evaluate(()=>window.drawn.length),4);
 await page.close();
 console.log('390/1440 Chromium: trigger first, confirmed entry→TP→SL, no refresh replay, manual replay, stale clears, reduced motion static.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
