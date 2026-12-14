import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const app=await readFile('src/observatory.js','utf8');
const navigation=(await readFile('src/workspace-nav.js','utf8')).replace('export function','function');
const pick=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)));
const mount=pick('function showBrokerChart',"byId('csv').addEventListener")+
  pick('function focusArchiveChart','const archiveWorkshop=');
const html=`<!doctype html><html lang=tr><meta name=viewport content="width=device-width,initial-scale=1">
<style>body{margin:0;color:#eff9ff;background:#071422;font:16px system-ui}#stage{height:160px;margin:16px;background:#132d41}dialog{max-width:calc(100vw - 40px)}canvas{max-width:100%}</style>
<section id=stage><h1>BTC/USD · 5 dk</h1><canvas id=chart width=230 height=100 tabindex=0></canvas></section>
<div style="height:1500px" aria-hidden=true></div><nav><a href="#history" id=launch>Arşiv</a></nav>
<dialog id=drawer><h2>Yerel arşiv</h2><button type=button id=close>Vazgeç</button><button id=open-broker-archive>Bu arşivin grafiğini aç</button></dialog>
<select id=lens hidden><option value=5>5 dk</option></select><details id=replay></details>
<script>
const byId=id=>document.getElementById(id),chart=byId('chart'),stage=byId('stage'),drawer=byId('drawer');
const reduced={matches:true}, archiveBroker=()=> 'Mock', currentSymbol=()=>['BTC/USD'], archiveKey=()=> 'BTC/USD|5|mock';
const archives=new Map([[archiveKey(),{series:Array.from({length:50},(_,i)=>[1700000000+i*300,100,102,99,101])}]]);
let chartUpload=0,marketFetchedAt=0,activeTrackId='old-journal-record',view,state,source,chartBroker,loadedInterval,feedWarning,historyResult,historyMatch,
 historyMessage,comparisonBars,comparisonState,hovered,bars,replayEnd,chartOffset;
let frozenTradePlan={symbol:'BTC/USD'},frozenReport={n:20},chartLevelOrigin={mode:'adaptive'},
 autoPin=true,frozenAutoMode='breakout',dismissedConfirmation='old',keyboardCandle=1700000000;
const renewMarketRequest=()=>{},stopReplay=()=>{},stopHistorySearch=()=>{},showUploadStatus=()=>{},resetTrace=()=>{},releaseScreenshot=()=>{},rememberWorkspace=()=>{};
const closeChartDrawer=()=>drawer.close(),trace=()=>{};
const render=()=>{document.body.dataset.state=JSON.stringify({activeTrackId,source,chartBroker,loadedInterval,num:bars.length,replayEnd,frozenTradePlan,frozenReport,chartLevelOrigin,autoPin,frozenAutoMode,dismissedConfirmation,keyboardCandle});};
${mount}
${navigation}
simplifyWorkspaceNav(document.querySelector('nav'),drawer,(_,tr)=>tr);
byId('launch').addEventListener('click',event=>{event.preventDefault();drawer.showModal();});
byId('close').onclick=()=>drawer.close();
drawer.addEventListener('close',()=>document.body.dataset.closeEvents=String(Number(document.body.dataset.closeEvents??0)+1));
</script></html>`;
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const [width,height] of [[320,330],[390,760],[1440,900]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<500,isMobile:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setContent(html);
  const menu=page.locator('nav summary'),launch=page.getByRole('link',{name:'Arşiv',exact:true});
  await menu.click();await launch.click();
  await page.getByRole('button',{name:'Vazgeç',exact:true}).click();
  await page.locator('body[data-close-events="1"]').waitFor();
  assert(await menu.evaluate(n=>document.activeElement===n),'ordinary dismissal returns focus to More');
  await menu.click();await launch.click();
  assert(await page.evaluate(()=>scrollY>100),'archive opened away from the chart');
  await page.getByRole('button',{name:'Bu arşivin grafiğini aç',exact:true}).click();
  await page.locator('body[data-close-events="2"]').waitFor();
  const result=await page.evaluate(()=>({state:JSON.parse(document.body.dataset.state),active:document.activeElement.id,
    top:document.querySelector('#stage').getBoundingClientRect().top,open:Boolean(document.querySelector('dialog[open]'))}));
  assert.equal(result.open,false);
  assert.equal(result.active,'chart');
  assert(result.top>=0&&result.top<height-100);
  assert.deepEqual(result.state,{activeTrackId:'',source:'CSV',chartBroker:'Mock',loadedInterval:'5',num:50,replayEnd:null,
    frozenTradePlan:null,frozenReport:null,chartLevelOrigin:null,autoPin:false,frozenAutoMode:'',dismissedConfirmation:'',keyboardCandle:null});
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(width+' px: archive opens the correct CSV on a focused and visible chart, without old journal overlays.');
 }
}finally{await browser.close();}
