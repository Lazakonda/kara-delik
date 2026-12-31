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
${take('function currentFvgList(request) {','function focusedBreakProofScope(')}
${take('function focusAdamFvgCandle(', 'function adamStatisticScope(')}
function renderChartAnswer(){
 const present=text=>{byId('answer').textContent=text;};
 ${take('  if(chartQuestion.fvgFocus){','  if(chartQuestion.imageMarket){')}
 ${take('  if(chartQuestion.fvgFollowup){','  if(chartQuestion.fvgInventory){')}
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
  await page.close();
  console.log(width+'px '+lang+': FVG contact, formation, list and changed-tab refusal in chart dock.');
 }
}finally{await browser?.close();server.closeAllConnections?.();await new Promise(resolve=>server.close(resolve));}
