import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const src=await readFile('src/observatory.js','utf8');
const take=(from,to)=>{
 const a=src.indexOf(from),b=src.indexOf(to,a+from.length);
 assert(a>=0&&b>a);return src.slice(a,b);
};
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<form><label>ADAM <input id="message"></label><button>Sor</button></form><output></output>
<button id=stop>Durdur</button><div id=workshop></div><input type=checkbox id=benchmark-archive>
<select id=lens><option selected value=5>5 dk</option><option value=15>15 dk</option></select>
<script type=module>
import {readAdamWorkshopRun,adamWorkshopRunGate} from '/src/adam-workshop-run.js';
import {readAdamResearchPreflight,formatAdamResearchPreflight} from '/src/adam-research-preflight.js';
import {normalizeAdam} from '/src/adam-conversation.js';
import {maxResearchCandles,researchSampleCeiling,researchSampleRange} from '/src/research-review.js';
import {mountWorkshopPairControls,optionalWorkshopMode,compareWorkshopReports} from '/src/workshop-comparison.js';
import {makePortableResearch,readPortableResearch,maxPortableBytes} from '/src/research-portable.js';
import {runResearchReport as actualRun} from '/src/research-report-runner.js';
import {withinRequestBudget} from '/src/request-budget.js';
import {readLocalUtf8File} from '/src/restore-scope.js';
import {formatWorkshopEvidence} from '/src/workshop-evidence.js';
const phrase=(_,tr)=>tr,language=1,byId=id=>document.getElementById(id);
const chartReadingDock={isOpen:()=>true,showResearchAction(){}},pairWorkspace={isOpen:()=>false};
let chartQuestion,view='bars',state='ready',loadedInterval='5',source='biquote',chartBroker='',chartOffset=0,
 replayEnd=null,symbol='XAU/USD',cost=10,clock=Date.now(),runs=0,held=false;
const archives=new Map(),archiveLookups=new Map(),archiveKey=()=>symbol+'|5',archiveBroker=()=>'',currentSymbol=()=>[symbol],
 chartTabOwner=()=>JSON.stringify([symbol,loadedInterval,view,replayEnd]),setupMode=()=>'breakout',setupName=String,
 historicalSettings=()=>({horizon:12,total:cost,spread:cost,fee:0,slippage:0,split:false,specified:true});
const data=()=>Array.from({length:380},(_,i)=>{
 const price=100+i*.05+Math.sin(i/5)*3;
 return [1700000100+i*300,price,price+2,price-2,price+Math.sin(i)*.5];
});
let bars=data();
const revealed=()=>bars,chartHistoryPrefix=(data,offset)=>data.slice(0,data.length-offset),renderBenchmark=()=>{};
const timeLabel=String,openAdamResearchPanel=()=>{};
const runResearchReport=(candles,settings,signal)=>{
 runs++;
 if(!held)return actualRun(candles,settings,signal);
 return new Promise((_,reject)=>{signal.addEventListener('abort',()=>reject(signal.reason),{once:true});});
};
Date.now=()=>clock;
const mountWorkshopContextCard=()=>({}),openChartDrawer=()=>{};
${take('let researchControls = null;','function downloadResearchJSON(')}
function exportResearchReport(){}
mountResearchControls(byId('workshop'));
${take('function currentAdamResearchPreflight(){','function currentAdamComparisonReport(){')}
const present=text=>document.querySelector('output').textContent=text;
function renderChartAnswer(){
 ${take('  if(chartQuestion.workshopRun){','  if(chartQuestion.chartTabAction){')}
 ${take('  if(chartQuestion.researchPreflight){','  if(chartQuestion.breakFocus){')}
}
document.querySelector('form').addEventListener('submit',e=>{
 e.preventDefault();const submitted=byId('message').value;
 ${take('  const workshopRun=chartReadingDock?.isOpen()?readAdamWorkshopRun','  const tabCommand=')}
});
byId('stop').onclick=()=>{chartQuestion?.dialogueJob?.abort();chartQuestion=null;present('Durduruldu');};
window.fixture={
 runs:()=>runs, report:()=>researchSaved?.report??null, busy:()=>researchBusy,
 exported:async()=>{
  const candles=data();
  const settings={symbol:'XAU/USD',source:'CSV',broker:'Local',interval:5,mode:'breakout',horizon:12,
   cost:{total:12,spread:0,fee:0,slippage:0,split:false},cap:maxResearchCandles,cutoff:null,createdAt:'2026-12-25T00:00:00.000Z'};
  return makePortableResearch(await actualRun(candles,settings),candles);
 },
 cancelled:()=>researchCancelled, imported:()=>researchSaved?.imported===true,
 armCancelRead:()=>{
  const fallback=Blob.prototype.text,read=FileReader.prototype.readAsText;
  const restore=()=>{Blob.prototype.text=fallback;FileReader.prototype.readAsText=read;};
  Blob.prototype.text=function(...args){
   restore();
   const result=fallback.apply(this,args);
   researchControls.cancel.click();
   return result;
  };
  FileReader.prototype.readAsText=function(...args){
   restore();
   this.addEventListener('abort',()=>document.body.dataset.portableReadAborted='yes',{once:true});
   read.apply(this,args);
   researchControls.cancel.click();
  };
 },
 cost:n=>{cost=n;}, data:()=>{bars=data();}, symbol:v=>{symbol=v;}, archive:v=>{byId('benchmark-archive').checked=v;},
 tick:m=>{clock+=m;}, hold:()=>{held=true;}
};
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/(?:vendor\/)?[\w.-]+\.js$/.test(path))return res.writeHead(404).end();
 try{return res.setHeader('content-type','text/javascript').end(await readFile('.'+path));}
 catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:700},hasTouch:width<500,isMobile:width<500});
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e);});
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor({timeout:8000});
  const ask=async text=>{await page.getByLabel('ADAM').fill(text);await page.getByRole('button',{name:'Sor'}).click();};
  const reply=async re=>{
   try{await page.locator('output').filter({hasText:re}).waitFor({timeout:12000});}
   catch(e){console.error('Reply:',await page.locator('output').textContent());throw e;}
  };
  const f=(name,v)=>page.evaluate(([name,v])=>window.fixture[name](v),[name,v]);
  const prepare='Geçmiş testi başlat',confirm='Geçmiş testi onayla';
  await ask(confirm);await reply(/güncel test önizlemesi yok/);
  await f('archive',true);await ask(prepare);await reply(/Seçili CSV arşivi yok/);
  await f('archive',false);await ask(prepare);await reply(/Test başlatılmadı.*3 dakika/s);
  assert.equal(await f('runs'),0);
  await ask('evet');assert.equal(await f('runs'),0);
  await f('cost',12);await ask(confirm);await reply(/güncel test önizlemesi yok/);
  await ask(prepare);await f('data');await ask(confirm);await reply(/güncel test önizlemesi yok/);
  await ask(prepare);await f('symbol','EUR/USD');await ask(confirm);await reply(/güncel test önizlemesi yok/);
  await f('symbol','XAU/USD');await ask(prepare);await f('tick',180001);await ask(confirm);await reply(/güncel test önizlemesi yok/);
  assert.equal(await f('runs'),0);
  await ask(prepare);await ask(confirm);await reply(/XAU\/USD · 5 dk · biquote.*emir açılmadı/s);
  const good=await f('report');
  assert.equal(good.source.symbol,'XAU/USD');assert.equal(good.source.intervalMinutes,5);
  assert.equal(good.settings.cost.total,12);assert.equal(good.input.candles,380);assert.equal(await f('runs'),1);
  await ask(confirm);await reply(/güncel test önizlemesi yok/);assert.equal(await f('runs'),1);
  const exported=await f('exported');
  assert(exported);
  const packet={name:'research.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(exported))};
  const picker=page.locator('#workshop').locator('..').locator('input[type=file]');
  await f('armCancelRead');
  await picker.setInputFiles(packet);
  await page.waitForFunction(()=>window.fixture.cancelled()&&!window.fixture.busy());
  assert.equal(await page.locator('body').getAttribute('data-portable-read-aborted'),'yes',
   'Cancelling via the Workshop control must abort the native file read');
  assert.deepEqual(await f('report'),good);assert.equal(await f('runs'),1);
  await picker.setInputFiles(packet);
  await page.waitForFunction(()=>window.fixture.imported()&&!window.fixture.busy());
  const imported=await f('report');
  assert.equal(imported.source.symbol,good.source.symbol);assert.equal(imported.source.provider,'CSV');
  assert.equal(imported.input.candles,good.input.candles);
  assert.equal(await f('runs'),2);
  console.log('Workshop portable import aborts the native file read and retries at '+width+'.');
  await f('hold');await ask(prepare);await ask(confirm);await reply(/geçmiş test çalışıyor/);
  await page.getByRole('button',{name:'Durdur',exact:true}).click();
  await page.waitForFunction(()=>!window.fixture.busy());await reply(/Durduruldu/);
  assert.deepEqual(await f('report'),imported);assert.deepEqual(errors,[]);await page.close();
 }
 console.log('ADAM Workshop chat: actual simulation worker, exact source, costs and candles, stale/absent/expired preview and cancellation at 320/390/1440.');
}finally{await browser.close();server.close();}
