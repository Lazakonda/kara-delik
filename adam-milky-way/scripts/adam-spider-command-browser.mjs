import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
function excerpt(a,b){
 const i=source.indexOf(a),j=source.indexOf(b,i+1);
 assert(i>=0&&j>i,[a,b].join(' / '));
 return source.slice(i,j);
}
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1">
<div id=chart-panel><header><button id=open-chart-drawer>Grafik araçları</button><button id=trace>Örümcekle çiz</button></header><canvas></canvas></div>
<details class=market-question><form id=question-form><input id=question-input><button>Sor</button></form><p id=question-answer role=status></p></details>
<select id=lens><option value=60>1 sa</option></select>
<script type=module>
import {mountChartReadingDock} from '/src/chart-reading-dock.js';
import {resolveChartQuestion,marketSearchKey} from '/src/market-search.js';
import {isAdamSpiderDraw} from '/src/adam-spider-command.js';
const byId=id=>document.getElementById(id),phrase=(en,tr)=>tr,chartPanel=byId('chart-panel');
const instruments=[{name:'XAU/USD',code:'XAUUSD',aliases:['altın']},{name:'EUR/USD',code:'EURUSD'}];
let chartQuestion,view='bars',state='ready',source='fixture',analysis=null,loadedInterval='60';
window.stateTo=next=>state=next;
window.feedTo=next=>{source=next;renderChartAnswer();};
const currentSymbol=()=>['XAU/USD'],revealed=()=>[[0,1,2,0,1]];
let bars=revealed(),tracePoints=[],currentScenarioWeave=null,showSpiderRange=false;
window.sweeps=0;
function draw(){if(showSpiderRange)tracePoints=[[1,2,3]];}
function trace(options){if(options.scenarioReplay)window.sweeps++;}
${excerpt('function runSpiderDrawing()','byId(\'image-scenario-controls\').addEventListener')}
${excerpt('function renderChartAnswer(','function marketButton(')}
const chartReadingDock=mountChartReadingDock({chart:chartPanel,launcherAnchor:byId('open-chart-drawer'),
 form:byId('question-form'),answer:byId('question-answer'),phrase,getContext:()=> 'XAU/USD · 60 dk'});
${excerpt('const traceControl=byId(\'trace\');','const symbolSearch =')}
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const p=new URL(req.url,'http://local').pathname;
 if(p==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/(?:adam-spider-command|market-search|chart-reading-dock)\.js$/.test(p))return res.writeHead(404).end();
 res.setHeader('content-type','text/javascript').end(await readFile('.'+p));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
 for(const width of [360,1440]){
  const page=await browser.newPage({viewport:{width,height:640},isMobile:width===360,hasTouch:width===360});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor({timeout:5000});
  assert.equal(await page.locator('#trace').isVisible(),false);
  await page.getByRole('button',{name:'ADAM',exact:true}).click();
  const ask=async text=>{await page.locator('#question-input').fill(text);await page.getByRole('button',{name:'Sor',exact:true}).click();};
  await ask('Örümcekle çiz');
  assert.match(await page.getByRole('status').textContent(),/Örümcek aktif grafikte çizdi: XAU\/USD · 60 dk/);
  assert.equal(await page.evaluate(()=>window.sweeps),1);
  await page.evaluate(()=>window.feedTo('other'));
  assert.match(await page.getByRole('status').textContent(),/Grafik bağlamı değişti/);
  await ask('EUR/USD grafiğini Örümcekle çiz');
  assert.match(await page.getByRole('status').textContent(),/Önce istediğin sembolü/);
  await page.evaluate(()=>window.stateTo('loading'));await ask('Örümcekle çiz');
  assert.match(await page.getByRole('status').textContent(),/Örümcek çizmedi/);
  await ask('Örümcekle çiz yok');assert.equal(await page.evaluate(()=>window.sweeps),1);
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log('ADAM Spider command works at 360px and 1440px; direct button hidden; loading, mismatched context and negation do not draw.');
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
