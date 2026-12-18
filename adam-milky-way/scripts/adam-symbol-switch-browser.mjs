import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const take=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i+1);assert(i>=0&&j>i);return source.slice(i,j);};
const html=`<!doctype html><meta name=viewport content="width=device-width, initial-scale=1">
<form><label>ADAM <input id=message></label><button>Gönder</button></form>
<input id=market-search><select id=lens><option value=15 selected>15 dk</option><option value=240>4 saat</option></select><p id=answer role=status></p>
<script type=module>
import {readAdamSymbolSwitch,adamSymbolSwitchReceipt} from '/src/adam-symbol-intent.js';
import {readAdamExplicitChartPeriod} from '/src/adam-explicit-chart-period.js';
import {resolveChartQuestion} from '/src/market-search.js';
import {createMarketDrawingState} from '/src/manual-market-drawings.js';
const byId=id=>document.getElementById(id),phrase=(en,tr)=>tr;
const instruments=[{name:'XAU/USD',code:'XAUUSD',symbol:0,group:0,aliases:['altın']},{name:'EUR/USD',code:'EURUSD',symbol:1,group:0,aliases:[]},{name:'BTC/USD',code:'XBTUSD',symbol:2,group:0,aliases:[]},{name:'XAU/EUR',code:'XAUEUR',symbol:3,group:0,aliases:['altın']},{name:'COPPERUSDT',code:'COPPERUSDT',symbol:4,group:0,aliases:['bakır']},{name:'XCU/USD',code:'XCUUSD',symbol:5,group:0,aliases:['OTC bakır']}];
const instrumentsByName=new Map(instruments.map(i=>[i.name,i]));
const enabled=new Set(['sessions','sma20']),chartType='line';let loadedInterval='15';
const isChartMarketPeriod=x=>['15','240'].includes(x);
let groupIndex=0,symbolIndex=0,chartQuestion=null,view='bars',replayEnd=null,state='ready',source='biquote',bars=[[1]],loads=0,chartShown=0;
const drawing=createMarketDrawingState();drawing.setScope('XAU/USD');drawing.select('horizontal');drawing.point({time:300,price:7});
const currentSymbol=()=>[instruments[symbolIndex].name],refreshLabels=()=>{};
function loadMarket(){loads++;loadedInterval=byId('lens').value;state='loading';bars=[];renderChartAnswer();}
const chartReadingDock={};let feedIssue=null;
const present=(text,kind)=>{byId('answer').textContent=text;if(kind==='ready')chartShown++;};
function renderChartAnswer(){
 ${take('  if(chartQuestion.symbolSwitch){','  if(chartQuestion.workspaceReply)')}
 if(chartQuestion.choices){present(chartQuestion.choices.join(' · '));return;}
 present(chartQuestion.workspaceReply||'Sembol bulunamadı');
}
${take('function selectInstrument(instrument) {','function adamStudyScope(){')}
${take('const adamChartSymbolShortcuts=','function getAdamDraftIntent(input){')}
document.querySelector('form').addEventListener('submit',event=>{
 event.preventDefault();const input=byId('message').value;
 ${take('    const period=readAdamPeriodSwitch(input);','    const overlayRemoval=')}
 present('Başka araç');
});
window.finish=(ok)=>{state=ok?'ready':'error';bars=ok?[[2]]:[];renderChartAnswer();};
window.scope=()=>({symbol:currentSymbol()[0],interval:loadedInterval,type:chartType,enabled:[...enabled],manual:drawing.get().items.length,loads,chartShown});
window.replay=()=>{replayEnd=5;};
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.js$/.test(path))return res.writeHead(404).end();
 try{res.setHeader('content-type','text/javascript').end(await readFile('.'+path));}catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:680},hasTouch:width<500,isMobile:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(5000);
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor();
  const answer=page.locator('#answer');
  const ask=async (value,expected)=>{
   await page.locator('#message').fill(value);await page.getByRole('button',{name:'Gönder'}).click();
   assert.match(await answer.textContent(),expected,value);
  };
  await ask('bakır grafiğini aç',/COPPERUSDT · XCU\/USD/);
  assert.equal((await page.evaluate(()=>window.scope())).loads,0);
  await ask('EURUSD’ye geç',/yükleniyor/);
  assert.equal((await page.evaluate(()=>window.scope())).chartShown,0);
  await page.evaluate(()=>window.finish(true));
  assert.match(await answer.textContent(),/açıldı: EUR\/USD/);
  assert.deepEqual(await page.evaluate(()=>window.scope()),{symbol:'EUR/USD',interval:'15',type:'line',enabled:['sessions','sma20'],manual:1,loads:1,chartShown:1});
  await ask('grafikte BTC aç',/yükleniyor/);
  await page.evaluate(()=>window.finish(false));
  assert.match(await answer.textContent(),/BTC\/USD seçildi ama mumları yüklenemedi/);
  assert.equal((await page.evaluate(()=>window.scope())).chartShown,1);
  await ask('BTC’yi 4 saatlik aç',/yükleniyor/);
  await page.evaluate(()=>window.finish(true));
  assert.equal((await page.evaluate(()=>window.scope())).interval,'240');
  assert.match(await answer.textContent(),/BTC\/USD/);
  await page.evaluate(()=>window.replay());
  await ask('EURUSD’ye geç',/mum tekrarından çık/);
  assert.equal((await page.evaluate(()=>window.scope())).loads,3);
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('ADAM real symbol submit/selector/response at 320/390/1440, controlled candle result, preserved settings and manual objects.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
