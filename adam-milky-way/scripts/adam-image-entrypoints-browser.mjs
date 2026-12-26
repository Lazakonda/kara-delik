import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const observe=await readFile('src/observatory.js','utf8');
const start=observe.indexOf('function lookupUploadedChart('),end=observe.indexOf('function restingQuote()',start);
assert(start>=0&&end>start);
const imageOwner=observe.match(/function adamImageRouteOwner\(\)\{[^}]+\}/)?.[0]??
 'function adamImageRouteOwner(){return adamDialogueOwner();}';
const html=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<button id="quick-image">Görsel seç</button><input type="file" id="image"><div id="chart-panel"><div id="stage" style="width:220px;height:100px">Canlı grafik</div></div>
<section id="adam" hidden><div class="adam-context-row"></div></section><textarea id="text"></textarea>
<script type="module">
import {mountChartTabs} from '/src/chart-tabs-view.js';
import {mountImageRoute,readLocalHeading} from '/src/adam-image-route.js';
import {detectChartHeading} from '/src/image-axis.js';
import {screenshotAccept} from '/src/screenshot-input.js';
const markets=[{name:'BTC/USD',code:'BTCUSD',aliases:['btc']},{name:'XAU/USD',code:'XAUUSD',aliases:['altin']}];
let language='tr';
const phrase=(en,tr)=>language==='tr'?tr:en,byId=id=>document.getElementById(id),stage=byId('stage'),pane=byId('adam');
const chartReadingDock={open:()=>{pane.hidden=false;}};
let chart='XAU/USD · 60',updates=0,oldPreviews=0,preflights=0,reads=0,nextHeading='',lastHeading='',feedReady=true,epoch=0;
const loadScreenshot=()=>{oldPreviews++;};
const chartPanel=byId('chart-panel'),adamDialogueOwner=()=>epoch,pairWorkspace=null;
const objectTreeCurrentKey=scope=>JSON.stringify([scope,epoch,chartPanel.querySelector('[data-chart-tab][aria-selected=true]')?.dataset.chartTab||'primary']);
${imageOwner}
const tabs=mountChartTabs({before:stage,phrase,getScope:()=>{const [symbol,interval]=chart.split(' · ');return {symbol,interval,type:'candles'};},
 allowed:()=>true,owner:adamDialogueOwner,read:async()=>null,install:()=>false,openSearch:()=>{}});
let readGate=null,openGate=null;
const gate=()=>{const g={waiting:false};g.promise=new Promise(r=>g.release=r);return g;};
const adamImageRoute=mountImageRoute({pane,phrase,instruments:markets,intervals:()=>['5','60'],
 owner:adamImageRouteOwner,detect:detectChartHeading,read:async(file,signal,detect)=>{
  reads++;
  const delay=readGate;
  if(delay){delay.waiting=true;await delay.promise;}
  lastHeading=nextHeading||await readLocalHeading(file,signal,detect);
  return lastHeading;
 },resolve:text=>markets.find(m=>m.name===text.trim())?.name,
 open:async({symbol,interval},signal,active,sameOrigin)=>{
  preflights++;signal.throwIfAborted();
  const delay=openGate;
  if(delay){delay.waiting=true;await delay.promise;}
  if(!active()||sameOrigin&&!sameOrigin())return 'changed';
  if(!feedReady)return 'failed';
  chart=symbol+' · '+interval;updates++;epoch++;return 'ready';
 }});
${observe.slice(start,end)}
window.fixture={
 language(value){language=value;},
 addIdentical(){return tabs.add(chart.split(' · ')[0],{focus:false});},
 delay(which){if(which==='read')readGate=gate();else openGate=gate();},
 waiting(which){return Boolean((which==='read'?readGate:openGate)?.waiting);},
 release(which){const held=which==='read'?readGate:openGate;if(which==='read')readGate=null;else openGate=null;held.release();},
 setup(heading='',ready=true){pane.hidden=true;adamImageRoute.dismiss();nextHeading=heading;feedReady=ready;},
 async makeImage(){
  const c=document.createElement('canvas');c.width=1000;c.height=640;const g=c.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,1000,480);g.fillStyle='#000';g.font='bold 44px Arial';
  g.fillText('BTCUSD M5',20,62);
  return new File([await new Promise(r=>c.toBlob(r,'image/png'))],'chart.png',{type:'image/png'});
 },
 async send(v,plain=false){const file=plain?new File(['chart notes only'],'chart.png',{type:'image/png'}):await this.makeImage(),data=new DataTransfer();data.items.add(file);
  if(v==='picker'){byId('image').files=data.files;byId('image').dispatchEvent(new Event('change',{bubbles:true}));}
  if(v==='drop')stage.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:data}));
  if(v==='paste')document.body.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:data}));
  if(v==='editable')return byId('text').dispatchEvent(new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:data}));
 },
 state:()=>({chart,updates,oldPreviews,preflights,reads,lastHeading,opened:!pane.hidden})
};
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/(?:[a-z0-9.-]+\/)*[a-z0-9.-]+\.(?:m?js|gz|wasm)$/i.test(path))return res.writeHead(404).end();
 try{res.setHeader('content-type',path.endsWith('.js')?'text/javascript':'application/octet-stream').end(await readFile('.'+path));}
 catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:720},hasTouch:width<500,isMobile:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(9000);
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor();
  const status=page.locator('.adam-image-route>[role=status]');
  const setup=(heading,ready=true)=>page.evaluate(([h,r])=>window.fixture.setup(h,r),[heading,ready]);
  const send=kind=>page.evaluate(k=>window.fixture.send(k),kind);
  const state=()=>page.evaluate(()=>window.fixture.state());
  const changeLanguage=language=>page.evaluate(l=>window.fixture.language(l),language);
  for(const language of ['tr','en']){
   await changeLanguage(language);
   const expected=language==='tr'?'Dosya içeriği desteklenen bir görselle eşleşmiyor.':
    'The file contents do not match a supported image.';
   for(const entry of ['picker','drop','paste']){
    await setup('BTCUSD M5');
    const before=await state();
    await page.evaluate(entry=>window.fixture.send(entry,true),entry);
    await status.getByText(expected,{exact:true}).waitFor({timeout:3000});
    const after=await state();
    assert.equal(after.reads,before.reads);
    assert.equal(after.preflights,before.preflights);
    assert.equal(after.chart,before.chart);
   }
  }
  await changeLanguage('tr');
  await setup(width===1440?'':'BTCUSD M5');await send('picker');
  try{await status.getByText('BTC/USD · 5 dk · Grafik açıldı',{exact:true}).waitFor({timeout:36000});}catch(e){console.log(width,await state(),await status.textContent(),errors);throw e;}
  assert.match((await state()).lastHeading,/BTCUSD\s*M5/i);
  await setup('XAUUSD H1');await send('drop');
  await status.getByText('XAU/USD · 60 dk · Grafik açıldı',{exact:true}).waitFor();
  await setup('BTCUSD M5');await send('paste');
  await status.getByText('BTC/USD · 5 dk · Grafik açıldı',{exact:true}).waitFor();
  await setup('BTCUSD M5');assert.equal(await send('editable'),true);
  assert.equal((await state()).opened,false);
  await setup('BTCUSD M5\nXAUUSD H1');await send('drop');
  await status.getByText('Sembol ve süreyi kontrol et.',{exact:true}).waitFor();
  assert.equal((await state()).preflights,3);
  await page.getByRole('textbox',{name:'Sembol',exact:true}).fill('XAU/USD');
  await page.getByRole('combobox',{name:'Zaman dilimi'}).selectOption('60');
  await page.getByRole('button',{name:'Grafiği aç',exact:true}).click();
  await status.getByText('XAU/USD · 60 dk · Grafik açıldı',{exact:true}).waitFor();
  await setup('BTCUSD M5',false);await send('paste');
  await status.getByText(/Mumlar alınamadı/).waitFor();
  assert.equal((await state()).chart,'XAU/USD · 60');
  assert.equal((await state()).updates,4);assert.equal((await state()).oldPreviews,0);
  const sibling=await page.evaluate(()=>window.fixture.addIdentical());
  assert.equal(sibling.kind,'ready');
  assert.equal(await page.getByRole('tab',{name:'XAU/USD · 1 sa',exact:true}).count(),2);
  const handoff=async(which,destination)=>{
   await page.evaluate(which=>window.fixture.delay(which),which);
   await send('picker');
   await page.waitForFunction(which=>window.fixture.waiting(which),which);
   const previous=(await page.locator('[data-chart-tab][aria-selected=true]').getAttribute('data-chart-tab'));
   await page.locator('[data-chart-tab][aria-selected=false]').click();
   assert.notEqual(await page.locator('[data-chart-tab][aria-selected=true]').getAttribute('data-chart-tab'),previous);
   await page.evaluate(which=>window.fixture.release(which),which);
   try{await status.getByText(destination,{exact:true}).waitFor({timeout:3500});}
   catch(error){console.log('Image lookup outcome:',which,width,await state(),await status.textContent());throw error;}
   assert.equal((await state()).chart,'XAU/USD · 60');
   assert.equal((await state()).updates,4);
  };
  await setup('BTCUSD M5');
  await handoff('read','Sembol ve süreyi kontrol et.');
  assert.equal((await state()).preflights,5,'A late heading must not preflight from an identical sibling tab');
  await setup('BTCUSD M5');
  await handoff('open','Grafik değişti. Seçimini kontrol et.');
  assert.equal((await state()).preflights,6);
  await page.getByRole('button',{name:'Grafiği aç',exact:true}).click();
  await status.getByText('BTC/USD · 5 dk · Grafik açıldı',{exact:true}).waitFor();
  assert.equal((await state()).updates,5,'Explicit review on the selected tab remains available');
  console.log('ADAM image lookup requires review after switching to an identical chart tab at '+width+'px.');
  // The descriptive heading supplies an H1 hint for gold, not for a manually selected BTC chart.
  await setup('Gold vs US Dollar H1');await send('picker');
  await status.getByText('Sembol ve süreyi kontrol et.',{exact:true}).waitFor();
  const symbol=page.getByRole('textbox',{name:'Sembol',exact:true});
  const period=page.getByRole('combobox',{name:'Zaman dilimi'});
  const open=page.getByRole('button',{name:'Grafiği aç',exact:true});
  assert.equal(await symbol.inputValue(),'XAU/USD');
  assert.equal(await period.inputValue(),'60');
  const before=await state();
  await symbol.fill('BTC/USD');
  assert.equal(await period.inputValue(),'','changing the instrument must drop its old OCR timeframe');
  await open.click();
  await status.getByText('Listede olan bir sembol ve geçerli süre seç.',{exact:true}).waitFor();
  assert.equal((await state()).preflights,before.preflights);
  await period.selectOption('5');await open.click();
  await status.getByText('BTC/USD · 5 dk · Grafik açıldı',{exact:true}).waitFor();
  assert.equal((await state()).updates,before.updates+1);
  console.log('A manual image symbol change cannot inherit the previous OCR timeframe at '+width+'px.');
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Mislabeled text files are rejected before screenshot decoding or OCR; the selected chart stays unchanged.');
 console.log('Image picker, drop and paste: shared chart route, actual local heading OCR on synthetic PNG, ambiguity and unchanged chart on data failure.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
