import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const app=await readFile('src/observatory.js','utf8');
const start=app.indexOf('let adamH4Settings='),end=app.indexOf('function studyGate(){',start);
assert(start>=0&&end>start);
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1">
<form><label>ADAM <input></label><button>Send</button></form>
<output id=result style="white-space:pre-line"></output><canvas id=plot width=260 height=120></canvas><select id=lens><option>5</option><option>240</option></select><dialog id=pair-compare></dialog><script type=module>
import {withinRequestBudget} from '/src/request-budget.js';
import {normalizeGannSettings,readH4BreakoutGann,compareH4BreakoutGann,readAdamH4Command,formatH4BreakoutReading,paintH4GannBands} from '/src/h4-breakout-gann.js';
import {mountH4BreakoutReport} from '/src/h4-breakout-report-view.js';
const lang=new URLSearchParams(location.search).get('lang'),phrase=(en,tr)=>lang==='tr'?tr:en;
const priceText=n=>String(n),timeLabel=n=>new Date(n*1000).toISOString(),
 byId=id=>document.getElementById(id),studyNotice=()=>phrase('Chart changed.','Grafik değişti.');
const base=1700000000,step=14400;
const bar=(i,o=100,h=102,l=98,c=100)=>[base+i*step,o,h,l,c];
const sample=Array.from({length:104},(_,i)=>bar(i));
sample[20]=bar(20,100,115,98,101);sample[101]=bar(101,100,104,99,103);sample[102]=bar(102,103,107,99,105);
Date.now=()=>1000*(base+105*step);
let view='bars',state='ready',symbol='BTC/USD',source='Kraken',chartBroker='',chartOffset=0,marketConnectionEpoch=1,
 loadedInterval='5',replayEnd=null,tracked=null,uploadState='idle',pairWorkspace=null,bars=[bar(0)],feedWarning=false,
 autoFollow=true,chartQuestion=null,activeTab='chart-1',route='normal',fetches=[];
const currentSymbol=()=>[symbol],chartTabOwner=()=>symbol+'|'+loadedInterval,adamFxActiveTab=()=>activeTab;
const fetchBars=async (instrument,period)=>{
 fetches.push([instrument[0],period,source]);
 const original=source;
 if(route==='slow')await new Promise(r=>setTimeout(r,180));
 return {source:route==='wrong'?'wrong':original,series:route==='short'?sample.slice(0,100):sample};
};
const reportView=mountH4BreakoutReport({doc:document,phrase,timeLabel});document.body.append(reportView.root);
const draw=()=>{
 const ctx=byId('plot').getContext('2d');ctx.clearRect(0,0,260,120);
 if(adamH4Overlay?.scope===adamH4Scope())
   paintH4GannBands(ctx,{times:sample.map(row=>row[0]),confirmed:adamH4Overlay.confirmed,
     position:index=>index*2+4,step:2,box:[4,4,254,116]});
};
const chartReadingDock={response:()=>{byId('result').textContent='working';}};
function renderChartAnswer(){
 byId('result').textContent=chartQuestion?.workspaceReply??'';
 const model=chartQuestion?.h4Report;
 reportView.show(model?.scope===adamH4Scope()?model:null);
}
function replyAdam(text){chartQuestion={workspaceReply:text};renderChartAnswer();}
${app.slice(start,end)}
document.querySelector('form').onsubmit=e=>{
 e.preventDefault();
 const req=readAdamH4Command(document.querySelector('input').value);
 if(req)askAdamH4(req);else replyAdam('not a study');
};
window.fixture=(next={})=>{
 if(next.stride)sample.forEach((row,i)=>{row[0]=base+next.stride*i;});
 if(next.symbol)symbol=next.symbol;
 if(next.source)source=next.source;
 if(next.route)route=next.route;
 if(next.tab)activeTab=next.tab;
 if(next.interval){loadedInterval=String(next.interval);byId('lens').value=loadedInterval;bars=loadedInterval==='240'?sample:[bar(0)];}
 return {fetches,chartType:loadedInterval,tab:activeTab};
};
</script>`;
const server=createServer(async(req,res)=>{
 const pathname=new URL(req.url,'http://test').pathname;
 if(pathname==='/')return res.setHeader('Content-Type','text/html').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.js$/.test(pathname))return res.writeHead(404).end();
 try{return res.setHeader('Content-Type','text/javascript').end(await readFile('.'+pathname));}catch{return res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const [width,lang] of [[320,'tr'],[390,'tr'],[1440,'en']]){
  const tr=lang==='tr',page=await browser.newPage({viewport:{width,height:780}});
  await page.goto('http://127.0.0.1:'+server.address().port+'/?lang='+lang);
  const answer=page.locator('#result'),panel=page.locator('[data-adam-h4-report]');
  const send=async text=>{await page.getByRole('textbox',{name:'ADAM'}).fill(text);await page.getByRole('button',{name:'Send'}).click();};
  const wait=text=>answer.filter({hasText:text}).waitFor();
  await send(tr?'Gann kontrol':'Check H4 Gann');await wait('BTC/USD');
  assert.match(await answer.textContent(),/Kraken/);
  assert.match(await answer.textContent(),tr?/yön veya işlem sinyali değil/:/not a direction or trade signal/);
  assert.deepEqual((await page.evaluate(()=>window.fixture())).fetches,[['BTC/USD','240','Kraken']]);
  assert.equal((await page.evaluate(()=>window.fixture())).chartType,'5');
  await page.evaluate(()=>window.fixture({symbol:'NASDAQ 100 CFD',source:'biquote',route:'short'}));
  await send('Gann kontrol');await wait('100');
  assert.match(await answer.textContent(),/102/);
  await page.evaluate(()=>window.fixture({symbol:'XAU/USD',source:'biquote',route:'wrong'}));
  await send('Gann kontrol');await wait(tr?/doğrulanamadı/:/could not be verified/);
  assert.doesNotMatch(await answer.textContent(),/BTC\/USD/);
  await page.evaluate(()=>window.fixture({route:'slow'}));
  await send('Gann kontrol');
  await page.evaluate(()=>window.fixture({tab:'chart-2'}));
  await wait(tr?'Grafik değişti.':'Chart changed.');
  assert.equal(await panel.isVisible(),false);
  await page.evaluate(()=>window.fixture({source:'CSV',interval:240,route:'normal'}));
  const before=(await page.evaluate(()=>window.fixture())).fetches.length;
  await send(tr?'4s kırılım testi':'H4 Gann backtest');await wait(tr?/tick boyutunu/:/tick size/);
  assert.equal(await panel.isVisible(),false);
  await send(tr?'4s kırılım testi tick 0,01 çarpan 1 para USD':'H4 Gann backtest tick 0.01 multiplier 1 currency USD');
  await panel.waitFor();
  assert.match(await panel.innerText(),/XAU\/USD.*CSV/s);
  assert.match(await panel.innerText(),tr?/Kapanan işlem.*Net sonuç.*Kâr faktörü/s:/Closed trades.*Net result.*Profit factor/s);
  assert.equal(await panel.locator('svg polyline').count(),2);
  assert.equal((await page.evaluate(()=>window.fixture())).fetches.length,before);
  await send(tr?'Gann zaman pencerelerini çiz':'Draw H4 Gann windows');
  await wait('XAU/USD');
  const pixels=()=>page.locator('#plot').evaluate(el=>el.getContext('2d').getImageData(0,0,260,120).data.some((v,i)=>i%4===3&&v>0));
  assert.equal(await pixels(),true);
  await send('Gann aralıkları 9, 18, 72');
  assert.equal(await pixels(),false);await wait('9 / 18 / 72');
  assert.equal(await panel.isVisible(),false);
  const submit=async command=>{
   await send(command);
   await page.waitForFunction(()=>document.querySelector('#result').textContent!=='working');
   return answer.textContent();
  };
  const unavailable=tr?/doğrulanamadı/:/could not be verified/;
  for(const stride of [3600,14399,14400]){
   const valid=stride===14400;
   await page.evaluate(stride=>window.fixture({symbol:'BTC/USD',source:'Kraken',interval:5,stride}),stride);
   const reading=await submit(tr?'Gann kontrol':'Check H4 Gann');
   assert.match(reading,valid?/BTC\/USD.*Kraken/:unavailable);
   if(!valid)assert.doesNotMatch(reading,/BTC\/USD|Kraken/);
   await page.evaluate(()=>window.fixture({source:'CSV',interval:240}));
   const reply=await submit('H4 Gann backtest tick 0.01 multiplier 1 currency USD');
   assert.equal(await panel.isVisible(),valid);
   if(valid)assert.equal(await panel.locator('svg polyline').count(),2);
   else assert.match(reply,unavailable);
   const drawing=await submit(tr?'Gann zaman pencerelerini çiz':'Draw H4 Gann windows');
   if(!valid)assert.match(drawing,unavailable);
   assert.equal(await pixels(),valid);
  }
  console.log('H4 breakout and Gann verified source, ownership, settings and report at '+width+'px '+lang.toUpperCase()+'.');
  await page.close();
 }
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
