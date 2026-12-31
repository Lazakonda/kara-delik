import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const app=await readFile('src/observatory.js','utf8');
function take(a,b){
 const i=app.indexOf(a),j=app.indexOf(b,i+1);assert(i>=0&&j>i,a);return app.slice(i,j);
}
// Test the actual dock action and mobile dismissal with closed local candles.
const html=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<section id="panel"><button id="anchor">Tools</button><canvas tabindex="0" id="chart"></canvas></section>
<form id="question-form"><input id="question-input"><button>Ask</button></form><p id="answer"></p>
<script type="module">
import {mountChartReadingDock} from '/src/chart-reading-dock.js';
import {pinAdamFvgFollowup,recheckAdamFvgFollowup,formatAdamFvgFirstTouch} from '/src/adam-fvg-followup.js';
import {fvgEvidenceLabels} from '/src/adam-fvg-evidence.js';
import {currentPinnedFvgRow,pinFvgRow} from '/src/adam-fvg-selection.js';
import {verifiedFvgInventory} from '/src/adam-fvg-inventory.js';
import {verifiedAdamBreakInventory,readAdamBreakInventory,isAdamMultiBreakInventory,formatAdamBreakInventory} from '/src/adam-break-inventory.js';
import {readAdamBreakRow,readAdamBreakExplanation,pinAdamBreakRow,currentPinnedAdamBreak,recheckAdamFocusedBreak,formatAdamBreakExplanation} from '/src/adam-break-selection.js';
import {describeBreakEvidence} from '/src/adam-break-evidence.js';
const byId=id=>document.getElementById(id),chart=byId('chart'),phrase=(en,tr)=>location.search==='?tr'?tr:en;
const view='bars',state='ready',source='biquote',chartBroker='fixture',loadedInterval=1,replayEnd=null;
let chartOffset=0,chartRightSlots=5,hovered=null,keyboardCandle=null,chartFrame=null,chartQuestion=null,tab=1;
const chartTabOwner=()=>1,adamFxActiveTab=()=>tab,pairWorkspace={isOpen:()=>false};
const bars=[[60,1,3,1,3],[120,2,7,2,7],[180,5,8,5,8],[240,5,8,5,8]];
while(bars.length<20)bars.push([bars.length*60+60,6,8,6,8]);
const revealed=()=>bars,analysis={marks:[['fvg',5,'FVG',0,3]]},currentSymbol=()=>['XAU/USD'];
const timeLabel=String,priceText=String,chartWindow=()=>24,updateNavigation=()=>{};
const chartReadingDock=mountChartReadingDock({chart:byId('panel'),launcherAnchor:byId('anchor'),
 form:byId('question-form'),answer:byId('answer'),phrase,getContext:()=>currentSymbol()[0]});
${take('const maximumOffset = ()','const setupMode =')}
const chartReadinessEvidence=({last})=>({lastClosed:last+60,kind:'latest'});
${take('function visibleCandleEnd() {','\n')}
${take('function currentAdamBreakInventory(', 'function adamStatisticScope(')}
${take('function hasAdamBreakReference(){','function getAdamDraftIntent(')}
function ask(input){
 ${take('  const breakExplanation=chartReadingDock?.isOpen()?readAdamBreakExplanation(input,','  const alertDraft=chartReadingDock?.isOpen()?readScopedAdamAlertDraft(')}
 throw Error('Missed command: '+input);
}
function renderChartAnswer(){
 const present=text=>{byId('answer').textContent=text;};
 ${take('  if(chartQuestion.fvgFocus){','  if(chartQuestion.imageMarket){')}
 ${take('  if(chartQuestion.breakFocus){','  if(chartQuestion.fvgInventory){')}
}
function draw(){
 const data=bars;
 ${take('    const ending = data.length - chartOffset;', '    // Analysis, replay, and storage')}
 chartFrame={first:firstVisible,times:closedBars.map(b=>b[0]),closedCount:closedBars.length,rightSlots};
 if(!chartFrame.times.includes(keyboardCandle))keyboardCandle=null;
}
window.testFocus={
 start(kind){
  chartRightSlots=5;keyboardCandle=null;draw();
  const request={count:1,side:null},snapshot=currentFvgList(request);
  const pin=pinAdamFvgFollowup(adamFvgFollowupScope(bars),analysis.marks[0],bars,60);
  chartQuestion=kind==='row'?{fvgPick:{request,index:1,pin:pinFvgRow(snapshot,1),scope:snapshot.scope,snapshot}}:
    {fvgFollowup:{kind,pin}};
  renderChartAnswer();
 },
 setupBreak(down){
  chartRightSlots=5;keyboardCandle=null;chartQuestion=null;
  bars.splice(0,3,...(down?[[60,20,21,18,20],[120,20,21,19,19],[180,19,20,16,17]]:
    [[60,10,12,9,10],[120,10,11,9,11],[180,11,14,10,13]]));
  analysis.marks=[['breaks',down?18:12,down?'CHoCH ↓':'BOS ↑',0,null,2]];draw();
 },
 ask(input){ask(input);return byId('answer').textContent;},
 switchTab(){tab++;},
 read(){return [keyboardCandle,chartFrame.first,chartRightSlots,document.activeElement.id,chartReadingDock.isOpen()];}
};
</script>`;
const server=createServer(async(req,res)=>{
 const p=new URL(req.url,'http://fixture').pathname;
 if(p==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[a-z0-9-]+\.js$/.test(p))return res.writeHead(404).end();
 try{res.setHeader('content-type','text/javascript').end(await readFile('.'+p));}catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
 for(const width of [320,390,1440])for(const lang of ['tr','en']){
  const mobile=width<760,errors=[];
  const page=await browser.newPage({viewport:{width,height:780},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/?'+lang);
  assert.deepEqual(errors,[]);
  for(const kind of ['first-touch','filled','row','stale']){
   if(!await page.evaluate(()=>!document.getElementById('chart-reading-dock').hidden))
     await page.locator('.chart-reading-launch').click();
   await page.evaluate(k=>window.testFocus.start(k),kind);
   assert.deepEqual(errors,[]);
   const touch=kind==='first-touch',at=touch?3:2;
   const name=lang==='tr'?(touch?'Temas mumuna git':'Grafikte muma git'):(touch?'Focus contact candle':'Focus candle on chart');
   const btn=page.getByRole('button',{name,exact:true});
   if(kind==='stale')await page.evaluate(()=>window.testFocus.switchTab());
   if(mobile)await btn.tap();else await btn.press('Enter');
   assert.deepEqual(errors,[]);
   const result=await page.evaluate(()=>window.testFocus.read());
   if(kind==='stale')assert.deepEqual(result.slice(0,3),[null,5,5]);
   else assert.deepEqual(result,[(at+1)*60,at,at,'chart',!mobile]);
  }
  const reopen=async()=>{
   if(await page.locator('#chart-reading-dock').isHidden())await page.locator('.chart-reading-launch').click();
  };
  const ask=message=>page.evaluate(text=>window.testFocus.ask(text),message);
  const tr=lang==='tr',confirm=tr?'Bu kırılım teyitli mi?':'Was this break confirmed?';
  for(const label of ['BOS','CHoCH']){
   await reopen();
   await page.evaluate(down=>window.testFocus.setupBreak(down),label==='CHoCH');
   assert((await ask(tr?'Son 3 kırılımı listele':'List last 3 breaks')).includes(label));
   assert((await ask(tr?'1. '+label+' mumuna git':'Focus '+label+' 1')).includes(label));
   const button=page.getByRole('button',{name:tr?'Kırılım mumuna git':'Focus break candle',exact:true});
   if(mobile)await button.tap();else await button.press('Enter');
   assert.deepEqual(await page.evaluate(()=>window.testFocus.read()),[180,2,2,'chart',!mobile]);
   await reopen();
   assert.match(await ask(confirm),tr?/mum kapanışıyla teyit edildi/:/Confirmed by a candle close/);
   await page.evaluate(()=>window.testFocus.switchTab());
   assert.match(await ask(confirm),tr?/teyit kapanışını doğrulayamadım/:/cannot verify a confirming close/);
  }
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(width+'px '+lang+': FVG contact, formation, BOS/CHoCH focus, confirmation and changed-tab refusal.');
 }
}finally{await browser?.close();server.closeAllConnections?.();await new Promise(resolve=>server.close(resolve));}
