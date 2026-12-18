import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const code=await readFile('src/observatory.js','utf8');
const section=(first,last)=>code.slice(code.indexOf(first),code.indexOf(last,code.indexOf(first)));
const template=`<!doctype html><html lang=tr><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><link rel=stylesheet href=/src/observatory.css>
<section id=chart-context><p id=chart-feed></p></section><output id=question-answer></output>
<script type=module>
import {describeChartDecision} from '/src/chart-decision-summary.js';
import {chartEntryLine} from '/src/chart-entry-status.js';
import {adamPlotScope,adamPlotVerdict} from '/src/adam-plot-contract.js';
import {adaptiveDisplayMessage,adaptiveReferenceDisplay} from '/src/chart-level-display.js';
const chartReadingDock=null;
const byId=id=>document.getElementById(id),phrase=(_,tr)=>tr,view='bars',state='ready',source='Kraken',loadedInterval='5';
const currentSymbol=()=>['BTC/USD'],analysis={atr:2,highShift:4,lowShift:4,low:100,high:119,setup:true,entry:777};
const revealed=()=>[[1700000000,100,119,99,110]],timeLabel=String,priceText=String,quoteBasis=()=>'spot';
const chartQuestion={name:'BTC/USD',interval:'5',intent:'levels',plot:true}, frozenTradePlan={entry:110};
let currentScenarioWeave={scope:adamPlotScope('BTC/USD','5','Kraken'),
 levels:{entry:110,target:125,stop:100},projectedRoles:['entry','stop','target']};
window.roles=roles=>{currentScenarioWeave={...currentScenarioWeave,projectedRoles:roles};renderChartAnswer();};
const scenarioReason=()=>'', eligibleFrozenLevels=()=>({entry:777,target:888,stop:666});
let input={readiness:'latest',feedKind:'ready',now:50,validUntil:51,decision:{kind:'adaptive',reason:'observed',trial:'active',levels:{entry:110,target:125,stop:100}}};
const chartDecisionInput=()=>input;
let updateChartDecision=null;
const mountChartDecision=()=>context=>{byId('chart-feed').textContent=describeChartDecision(context,phrase).text;};
${section('function renderChartDecisionSummary()','function chartLevelStatus()')}
${section('function renderChartAnswer(',"byId('question-form').addEventListener(")}
window.expensive=trial=>adaptiveReferenceDisplay({kind:'observed',trial,reason:'not-confirmed',levels:null,
  trigger:110,pendingBracket:{entry:110,target:125,stop:100},pendingCostFit:false});
window.feed=(flags)=>{input={...input,...flags};renderChartDecisionSummary();};
renderChartAnswer();renderChartDecisionSummary();document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://local').pathname;
 if(path==='/')return res.setHeader('content-type','text/html').end(template);
 if(!/^\/src\/[a-z-]+\.(?:js|css)$/.test(path))return res.writeHead(404).end();
 try{return res.setHeader('content-type',path.endsWith('.css')?'text/css':'text/javascript').end(await readFile('.'+path));}
 catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:740},isMobile:width<500,hasTouch:width<500});
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});
  page.on('requestfailed',r=>console.error('request failed',r.url(),r.failure()?.errorText));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor({timeout:5000});
  const answer=page.locator('#question-answer');
  assert.match(await answer.textContent(),/110\nTP 125\nSL 100/);
  assert.match(await answer.textContent(),/grafikte işaretli/);
  await page.evaluate(()=>window.roles(['trigger']));
  assert.match(await answer.textContent(),/Tam planın çizildiği doğrulanmadı/);
  assert.doesNotMatch(await answer.textContent(),/Giriş, TP ve SL grafikte işaretli/);
  await page.evaluate(()=>window.roles(['entry','stop','target']));
  for(const feed of ['offline','paused','history','stale','closed']){
   await page.evaluate(readiness=>window.feed({readiness}),feed);
   const dataReason=(await page.locator('#chart-feed').textContent()).split(' · ')[0];
   assert.ok((await answer.textContent()).includes(dataReason));
   assert.doesNotMatch(await answer.textContent(),/\bTP\b|777|yükseliyor/);
  }
  await page.evaluate(()=>window.feed({readiness:'latest',now:51}));
  assert.doesNotMatch(await answer.textContent(),/\bTP\b|777/);
  await page.evaluate(()=>window.feed({now:50}));
  assert.match(await answer.textContent(),/110\nTP 125\nSL 100/);
  for(const trial of ['waiting','retested']){
    await page.evaluate(trial=>window.feed({decision:window.expensive(trial)}),trial);
    assert.match(await page.locator('#chart-feed').textContent(),/Masraf sonrası hedef riski karşılamıyor/);
    assert.match(await answer.textContent(),/tetik fiyatında bile hedef, masraf sonrası riski karşılamıyor/);
    assert.doesNotMatch(await answer.textContent(),/\bTP\b|\bSL\b|777|kapanışı bekleniyor/);
  }
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);
  console.log(width+'px: answer and chart agree after offline, pause, history, stale, closure, expiry and return.');
  await page.close();
 }
}finally{await browser?.close();await new Promise(r=>server.close(r));}
