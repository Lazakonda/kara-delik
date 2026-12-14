// Actual research workers and comparison UI; all candles are deterministic test fixtures.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const pw=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const fixture=`<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="/src/observatory.css"><style>
body{margin:10px;font:16px system-ui;color:#e1edff;background:#101a2d}main{max-width:900px} button,select{font:inherit}</style>
<main><h2>Atölye</h2><div id="tools"></div><button type="button" id="run">Senaryoları karşılaştır</button><button type="button" id="scope">Başka grafiğe geç</button><div id="results" aria-live="polite"></div></main>
<script type="module">
import {mountWorkshopContextCard} from '/src/workshop-context-card.js';
import {auditBreakoutFilters,appendBreakoutFilterAudit} from '/src/breakout-filter-audit.js';
import {runResearchReport} from '/src/research-report-runner.js';
import {compareWorkshopReports,mountWorkshopPairControls,renderWorkshopPair} from '/src/workshop-comparison.js';
const el=id=>document.getElementById(id),tr=(_,t)=>t;
const name=m=>({'range-up':'Bant üstü kırılım','range-down':'Bant altı kırılım',breakout:'Trend kırılımı',pullback:'Geri çekilme'}[m]);
const options={primary:'range-up',busy:false,canExport:false,phrase:tr,setupName:name};
const controls=mountWorkshopPairControls(el('tools'),()=>{});
controls.update(options);
let seed=3452,price=100;
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
const candles=Object.freeze(Array.from({length:1200},(_,i)=>{
  const open=price;price+=(random()-.5)*.8+Math.sin(i*.047)*.12;
  return Object.freeze([1700002800+i*300,open,Math.max(open,price)+random()*.15,Math.min(open,price)-random()*.15,price]);
}));
const showContext=mountWorkshopContextCard(el('results'));
const time=t=>new Date(t*1000).toISOString().slice(0,16)+' UTC';
showContext({report:null});
el('run').onclick=async()=>{
 const second=controls.select.value;if(!second)return;
 controls.update({...options,busy:true});
 const settings={symbol:'XAU/USD',source:'CSV archive',broker:'Test örneği',interval:'5',horizon:12,cap:30000,cutoff:null,
   mode:options.primary,createdAt:'2026-12-12T18:00:00.000Z',cost:{total:8,split:true,spread:4,fee:2,slippage:2}};
 const alternate={...settings,symbol:'BTC/USD',source:'Kraken',broker:'',interval:'60',cutoff:1700010000,mode:'breakout'};
 let visible=settings;
 const running={settings,candles:1200,modes:[options.primary,second]};
 const preview=()=>showContext({report:null,input:{settings:visible,size:{candles:1200}},run:running,currentSecondMode:visible===alternate?'pullback':second,phrase:tr,time,modeName:name});
 preview();
 el('scope').onclick=()=>{visible=alternate;preview();};
 await new Promise(resolve=>window.resumeTest=resolve);
 try{
  const signal=AbortSignal.timeout(30000);
  const a=await runResearchReport(candles,{...settings,mode:options.primary},signal);
  const b=await runResearchReport(candles,{...settings,mode:second},signal);
  const pair=compareWorkshopReports(a,b);if(!pair)throw Error('pair');
  const view=(settings,stale,imported=false)=>showContext({report:a,input:{settings,size:{candles:1200}},stale,imported,reportSecondMode:pair.second.mode,currentSecondMode:settings===alternate?'pullback':second,phrase:tr,time,modeName:name});
  view(visible,visible!==settings);
  el('scope').onclick=()=>view(alternate,true);
  renderWorkshopPair(el('results'),pair,{phrase:tr,setupName:name,element:(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text}),time:t=>new Date(t*1000).toISOString().slice(0,16)+' UTC',format:n=>n.toFixed(2)});
  appendBreakoutFilterAudit(el('results'),auditBreakoutFilters(candles,a.periods.later.cases,5,8),{phrase:tr,cost:8,format:String});
  window.workshopPair=pair;
  controls.update({...options,canExport:true});
 }catch(e){el('results').textContent=String(e);}
};
document.body.dataset.ready='yes';
</script></html>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://local').pathname;
 if(path==='/'){res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'}).end(fixture);return;}
 if(!/^\/src\/[a-z0-9.-]+\.(?:js|css)$/.test(path)){res.writeHead(404).end();return;}
 try{res.writeHead(200,{'Content-Type':path.endsWith('.js')?'text/javascript':'text/css'}).end(await readFile('.'+path));}
 catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await (pw.chromium??pw.default?.chromium).launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:760}});
  const errors=[],external=[];page.on('pageerror',e=>errors.push(String(e)));
  page.on('request',r=>{if(!r.url().startsWith(origin+'/'))external.push(r.url());});
  await page.goto(origin);
  await page.locator('[data-ready=yes]').waitFor();
  await page.getByLabel('İkinci senaryo (isteğe bağlı)').selectOption('range-down');
  await page.getByRole('button',{name:'Senaryoları karşılaştır'}).click();
  const context=page.locator('.workshop-context-card');
  await context.getByRole('heading',{name:'Test sürüyor · veri sabit'}).waitFor();
  await page.getByRole('button',{name:'Başka grafiğe geç'}).click();
  const running=context.locator('.workshop-context-grid > div');
  assert.match(await running.first().textContent(),/Test edilen veri.*XAU\/USD.*5 dk/);
  assert.match(await running.last().textContent(),/Şu anki girdiler.*BTC\/USD.*60 dk/);
  assert.match(await running.first().textContent(),/Bant üstü kırılım.*Bant altı kırılım/);
  assert.match(await running.last().textContent(),/Trend kırılımı.*Geri çekilme/);
  await page.evaluate(()=>window.resumeTest());
  await page.getByRole('heading',{name:'İki senaryo, aynı mumlar'}).waitFor({timeout:30000});
  await context.getByRole('heading',{name:'Önceki rapor · girdiler değişti'}).waitFor();
  const scope=context.locator('.workshop-context-grid > div');
  assert.match(await scope.first().textContent(),/XAU\/USD.*Test örneği.*5 dk.*1200 mum/);
  assert.match(await scope.last().textContent(),/BTC\/USD.*Kraken.*60 dk.*1200 mum.*Veri sınırı/);
  assert.match(await scope.first().textContent(),/Bant üstü kırılım.*Bant altı kırılım/);
  assert.doesNotMatch(await scope.first().textContent(),/Geri çekilme/);
  assert.match(await scope.last().textContent(),/Trend kırılımı.*Geri çekilme/);
  assert(await context.evaluate(node=>node.scrollWidth<=node.clientWidth+1));
  const experiment=page.locator('.breakout-filter-audit');
  await experiment.locator('summary').click();
  assert.match(await experiment.textContent(),/birebir aynı kurulum pencerelerinde.*8 bp/);
  assert.match(await experiment.textContent(),/Eşleşen referans.*Filtre ile.*kıyaslanamadı/);
  assert(await experiment.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  const pair=await page.evaluate(()=>window.workshopPair);
  assert.equal(pair.input.candles,1200);
  assert.equal(pair.settings.cost.total,8);assert.equal(pair.settings.horizon,12);
  assert.equal(pair.first.later.candles,360);assert.equal(pair.second.later.candles,360);
  assert.equal(pair.first.mode,'range-up');assert.equal(pair.second.mode,'range-down');
  assert(pair.first.later.resolved>0&&pair.second.later.resolved>0);
  assert.notEqual(pair.first.later.meanNet,pair.second.later.meanNet);
  assert.match(await page.locator('.workshop-pair').textContent(),/20’den az.*üstün kural seçilmez/);
  assert(await page.getByRole('button',{name:'Karşılaştırmayı indir (JSON)'}).isVisible());
  const rects=await page.locator('.workshop-pair-grid article').evaluateAll(rows=>rows.map(x=>x.getBoundingClientRect().toJSON()));
  assert.equal(rects.length,2);
  assert(width<500?rects[0].y<rects[1].y:Math.abs(rects[0].y-rects[1].y)<1);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(width+'px: two actual worker runs, same 1200 candles and cost, later results, small-sample warning, separate past report and current chart scope, responsive layout.');
  await page.close();
 }
}finally{await browser.close();server.close();}
