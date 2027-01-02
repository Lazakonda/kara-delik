import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const start=source.indexOf('function runAdamCandleCsv('),end=source.indexOf('function runAdamAnchorDrawing(',start);
assert(start>=0&&end>start);
const routeStart=source.indexOf('  const csv=chartReadingDock?.isOpen()?readAdamCandleCsvIntent(');
const routeEnd=source.indexOf('  if(chartReadingDock?.isOpen()&&isAdamAnchorFailureQuestion',routeStart);
assert(routeStart>=0&&routeEnd>routeStart);
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<form><label>ADAM <input id=message></label><button>Sor</button></form><output></output><select id=lens><option value=5 selected>5 dk</option></select>
<script type=module>
import {normalizeAdam} from '/src/adam-conversation.js';
import {readAdamCandleCsvIntent,buildAdamCandleCsv} from '/src/adam-candle-csv.js';
import {downloadAdamCsv} from '/src/adam-report-csv.js';
let english=false,market='XAU/USD',tracked=null,paired=false;
const byId=id=>document.getElementById(id),phrase=(en,tr)=>english?en:tr;
const chartReadingDock={isOpen:()=>true};
const t=Math.floor(Date.now()/1000/300)*300;
const bars=[[t-900,2,5,1,3],[t-600,3,7,2,4],[t,5,9999,3,6]];
let view='bars',state='ready',replayEnd=null,chartOffset=0,loadedInterval='5',source='biquote';
const currentSymbol=()=>[market],pairWorkspace={isOpen:()=>paired},replyAdam=text=>document.querySelector('output').textContent=text;
${source.slice(start,end)}
document.querySelector('form').addEventListener('submit',e=>{
 e.preventDefault();replyAdam('');
 const rawMessage=byId('message').value;
 ${source.slice(routeStart,routeEnd)}
});
window.fixture={replay(){replayEnd=1;},wrongPeriod(){replayEnd=null;loadedInterval='15';},
 index(name){market=name;english=true;loadedInterval='5';bars[0][0]=t-1200;},
 block(kind){tracked=kind==='tracked'?{}:null;paired=kind==='pair';chartOffset=kind==='history'?4:0;
   state=kind==='loading'?'loading':'ready';replayEnd=kind==='replay'?1:null;loadedInterval=kind==='period'?'15':'5';}
};
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const p=new URL(req.url,'http://fixture').pathname;
 if(p==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.js$/.test(p))return res.writeHead(404).end();
 try{return res.setHeader('content-type','text/javascript').end(await readFile('.'+p));}catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:700},hasTouch:width<500,isMobile:width<500,acceptDownloads:true});
  const errors=[],downloads=[];page.on('pageerror',e=>errors.push(e.message));page.on('download',d=>downloads.push(d));
  await page.clock.setFixedTime(new Date('2026-12-20T12:01:30Z'));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor({timeout:5000});
  const ask=async text=>{await page.getByLabel('ADAM').fill(text);await page.getByRole('button',{name:'Sor'}).click();};
  await ask('CSV indir');assert.match(await page.locator('output').textContent(),/Hangi CSV/);
  const arrived=page.waitForEvent('download',{timeout:5000});
  await ask('bu grafiğin son 50 kapanmış mumunu CSV indir');
  const file=await arrived;assert.match(file.suggestedFilename(),/^samanyolu-xau-usd-5dk-/);
  const data=await readFile(await file.path(),'utf8');
  assert.equal(data.trim().split('\r\n').length,3);assert.doesNotMatch(data,/9999/);
  assert.match(await page.locator('output').textContent(),/2 kapanmış mum \(UTC\).*daha az mum yüklü/);
  await page.evaluate(()=>window.fixture.replay());await ask('mumları CSV olarak kaydet');
  assert.match(await page.locator('output').textContent(),/Dosya oluşturmadım/);
  await page.evaluate(()=>window.fixture.wrongPeriod());await ask('mumları CSV olarak kaydet');
  assert.match(await page.locator('output').textContent(),/Dosya oluşturmadım/);
  assert.equal(downloads.length,1);
  for(const [name,slug] of [['NASDAQ 100 CFD','nasdaq-100-cfd'],['S&P 500 CFD','s-p-500-cfd']]){
    await page.evaluate(name=>window.fixture.index(name),name);
    await ask('Download CSV');
    const example=(await page.locator('output').textContent()).match(/try “([^”]+)”/)[1];
    for(const text of [example+'?','“'+example+'”','Mumları CSV indir?',example+' and buy','Do not download candles as CSV']){
      await ask(text);assert.equal(await page.locator('output').textContent(),'',text);
    }
    const pending=page.waitForEvent('download',{timeout:5000});
    await ask(example);
    const file=await pending;
    assert(file.suggestedFilename().startsWith('samanyolu-'+slug+'-5dk-'));
    const rows=(await readFile(await file.path(),'utf8')).trim().split('\r\n');
    assert.equal(rows.length,3);
    assert.deepEqual(rows.slice(1).map(row=>row.split(',')[0]),['2026-12-20T11:40:00.000Z','2026-12-20T11:50:00.000Z']);
    assert.deepEqual(rows.slice(1).map(row=>row.split(',').slice(1).join(',')),
      ['2,5,1,3,'+name+',biquote,5','3,7,2,4,'+name+',biquote,5']);
    assert.match(await page.locator('output').textContent(),/2 closed candles \(UTC\).*fewer candles loaded.*time gaps preserved/);
  }
  for(const kind of ['tracked','pair','history','loading','replay','period']){
    await page.evaluate(kind=>window.fixture.block(kind),kind);
    await ask('Download the last 50 closed candles as CSV');
    assert.match(await page.locator('output').textContent(),/No file was created/,kind);
  }
  assert.equal(downloads.length,3);assert.deepEqual(errors,[]);await page.close();
 }
 console.log('ADAM candle CSV: real browser download bytes and blocked wrong scopes at 320/390/1440.');
}finally{await browser.close();server.close();}
