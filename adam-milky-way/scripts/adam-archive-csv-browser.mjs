import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {buildAdamCandleCsv} from '../src/adam-candle-csv.js';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const sourceCode=await readFile('src/observatory.js','utf8');
const get=(from,to)=>{
 const a=sourceCode.indexOf(from),b=sourceCode.indexOf(to,a+from.length);
 assert(a>=0&&b>a);
 return sourceCode.slice(a,b);
};
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<div><div id="chart-tabs-anchor"></div></div>
<input id="archive" type="file" aria-label="CSV dosyası" multiple>
<input id="csv" type="file" aria-label="Grafik CSV"><output id="csv-status"></output>
<button id="chart-accept" type="button">Grafik CSV onayla</button>
<button id="archive-preview" type="button">Arşiv CSV önizle</button>
<button id="archive-preview-cancel" type="button">Önizlemeyi durdur</button>
<button id="chat-stop" type="button">Yanıtı durdur</button>
<button id="archive-accept" type="button">Arşiv CSV onayla</button>
<form><label>ADAM <input id="message"></label><button>Sor</button></form><output></output>
<select id=lens><option selected value=5>5 dk</option></select>
<script type=module>
import {readAdamArchiveCsv,checkAdamArchivePlan} from '/src/adam-archive-csv.js';
import {mountChartTabs} from '/src/chart-tabs-view.js';
import {parseCsvFile} from '/src/csv-import.js';
import {loadArchive as readStored,replaceArchiveIfUnchanged} from '/src/archive-store.js';
import {planArchiveImport,sameSeries} from '/src/data-audit.js';
import {normalizeAdam} from '/src/adam-conversation.js';
import {withinRequestBudget} from '/src/request-budget.js';
let language=1,nextRead='',releaseRead=null,swapOnRender=false;
const phrase=(en,tr)=>language?tr:en,byId=id=>document.getElementById(id);
function loadArchive(key){
 const action=nextRead;nextRead='';
 if(action==='timeout')return Promise.reject(new DOMException('Fixture deadline','TimeoutError'));
 if(action==='hold')return new Promise(resolve=>{releaseRead=()=>{releaseRead=null;resolve(readStored(key));};});
 return readStored(key);
}
let view='bars',state='ready',replayEnd=null,chartOffset=0,loadedInterval='5',symbol='XAU/USD';
let chartUpload=0,csvMessage,source='biquote',bars=[],lastChart=null;
let archiveFilesToPreview=null,archiveRead=0,chartQuestion,historyMessage,lastArchiveImport=null;
let clock=Date.now();Date.now=()=>clock;
const pendingImports={archive:null,chart:null},archives=new Map(),contextSeries=new Map(),currentSymbol=()=>[symbol],pairWorkspace={isOpen:()=>false};
const archiveKey=()=>symbol+'|5',chartTabOwner=()=>symbol,brokerFields=()=>['',''];
const chartTabs=mountChartTabs({before:byId('chart-tabs-anchor'),phrase,getScope:()=>({symbol,interval:'5',type:'candles'}),
 allowed:()=>true,owner:chartTabOwner,openSearch:()=>{},read:()=>{},install:()=>false,onActiveChange:onChartCsvTabChange});
const sameArchiveFileScope=s=>!!s&&s.symbol===symbol&&s.interval===5;
const showBrokerChart=(series,label,interval)=>{lastChart={series,label,interval};};
const log=()=>{};
const openArchiveCsvPicker=()=>{byId('archive').focus();return true;};
const renderChartAnswer=()=>document.querySelector('form + output').textContent=chartQuestion.archiveCsv.text;
const clearHistory=()=>{historyMessage=null;};
const draw=()=>{};
const renderDataImports=()=>{},renderHistory=()=>{
 if(swapOnRender&&pendingImports.archive){
  // A replacement preview may have identical inputs and rows but is not the chat receipt.
  swapOnRender=false;pendingImports.archive={...pendingImports.archive,fromAdam:Boolean(language)};
 }
},labelArchivePicker=()=>{},updateNavigation=()=>{},renderBenchmark=()=>{},revealed=()=>[];
const brokerImportIssue=e=>e.message==='csv-identity'?['CSV identity mismatch','CSV kimliği uyuşmuyor']:null;
const archivePreviewButton=byId('archive-preview');
${get('let archivePreviewJob=null','// UTC offset changes')}
byId('chat-stop').onclick=()=>{chartQuestion?.dialogueJob?.abort();chartQuestion=null;};
${get('async function previewArchiveFiles(', 'function adamArchiveScope(')}
${get('function adamArchiveScope(', 'function renderDataImports(')}
${get('function cancelDataImport(', 'function exportPreImport(')}
${get('async function applyDataImport(', 'async function undoDataImport(')}
${get('let chartCsvRead=null;', 'function useImageResult(')}
byId('chart-accept').addEventListener('click',()=>applyDataImport('chart'));
byId('archive-preview').addEventListener('click',()=>previewArchiveFiles());
byId('archive-accept').addEventListener('click',()=>applyDataImport('archive'));
byId('archive').addEventListener('change',e=>{
 stopArchivePreview();archiveRead++;pendingImports.archive=null;
 archiveFilesToPreview={symbol,interval:5,files:[...e.target.files]};
});
document.querySelector('form').addEventListener('submit',e=>{
 e.preventDefault();
 const command=readAdamArchiveCsv(byId('message').value,normalizeAdam);
 if(command)void runAdamArchiveCsv(command);else chartQuestion=null;
});
window.fixture={switch(){symbol='EUR/USD';},back(){symbol='XAU/USD';},advance(ms){clock+=ms;},
 lang:value=>{language=value;},next:value=>{nextRead=value;},held:()=>!!releaseRead,
 release:()=>releaseRead(),swap:()=>{swapOnRender=true;},
 addIdentical:()=>chartTabs.add(symbol,{focus:false}),
 switchOnRead(){
  const method=FileReader.prototype.readAsArrayBuffer;
  FileReader.prototype.readAsArrayBuffer=function(...args){
   FileReader.prototype.readAsArrayBuffer=method;
   this.addEventListener('abort',()=>{document.body.dataset.chartReadAborted='yes';},{once:true});
   method.apply(this,args);
   document.querySelector('[role=tab][aria-selected=false]').click();
  };
 },
 armAbort(kind){
  const readerMethod=FileReader.prototype.readAsArrayBuffer,blobMethod=Blob.prototype.arrayBuffer;
  delete document.body.dataset.csvReadAborted;
  const cancel=()=>byId(kind==='chat'?'chat-stop':'archive-preview-cancel').click();
  const restore=()=>{FileReader.prototype.readAsArrayBuffer=readerMethod;Blob.prototype.arrayBuffer=blobMethod;};
  Blob.prototype.arrayBuffer=function(...args){
   restore();const pending=blobMethod.apply(this,args);cancel();return pending;
  };
  FileReader.prototype.readAsArrayBuffer=function(...args){
   restore();
   this.addEventListener('abort',()=>{document.body.dataset.csvReadAborted=kind;},{once:true});
   readerMethod.apply(this,args);cancel();
  };
 },
 debug:()=>({previewReading:Boolean(archivePreviewJob),previewCancelled:archivePreviewCancelled,historyMessage,pending:pendingImports.archive,lastArchiveImport,pendingChart:pendingImports.chart,lastChart}),stored:()=>readStored('XAU/USD|5').then(x=>x??[]),
};
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/(?:vendor\/)?[a-z0-9.-]+\.js$/.test(path))return res.writeHead(404).end();
 try{return res.setHeader('content-type','text/javascript').end(await readFile('.'+path));}
 catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
const fixture=(symbol='XAU/USD',start=0,count=40,n=100)=>{
 const bars=Array.from({length:count},(_,i)=>[1700000100+(i+start)*300,100,150,90,n]);
 const {csv}=buildAdamCandleCsv(bars,{symbol,source:'biquote',interval:5,now:1750000000});
 return {name:'candles.csv',mimeType:'text/csv',buffer:Buffer.from(csv)};
};
try{
 for(const width of [320,390,1440]){
  const context=await browser.newContext({viewport:{width,height:700},hasTouch:width<500,isMobile:width<500});
  const page=await context.newPage();
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e);});
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor({timeout:8000});
  const ask=async text=>{await page.getByLabel('ADAM').fill(text);await page.getByRole('button',{name:'Sor'}).click();};
  const text=async pattern=>{try{await page.getByText(pattern).waitFor({timeout:5000});}catch(e){console.error('Reply:',await page.locator('form + output').textContent(),await page.evaluate(()=>window.fixture.debug()));throw e;}};
  const attach=async f=>page.getByLabel('CSV dosyası').setInputFiles(f);
  const act=(name,v)=>page.evaluate(([name,v])=>window.fixture[name](v),[name,v]);
  const approve='CSV aktarımını onayla';
  const chartPicker=page.getByLabel('Grafik CSV');
  const chartApply=page.getByRole('button',{name:'Grafik CSV onayla'});
  await act('addIdentical');
  await act('switchOnRead');
  await chartPicker.setInputFiles(fixture());
  await page.waitForFunction(()=>document.body.dataset.chartReadAborted||window.fixture.debug().pendingChart);
  assert.equal(await page.locator('body').getAttribute('data-chart-read-aborted'),'yes',
    'switching to the other identical chart must stop the in-flight read');
  await chartApply.click();
  assert.equal((await act('debug')).lastChart,null);
  await chartPicker.setInputFiles(fixture());
  await page.waitForFunction(()=>window.fixture.debug().pendingChart);
  await page.locator('[role=tab][aria-selected=false]').click();
  await chartApply.click();
  assert.equal((await act('debug')).lastChart,null,'a ready preview cannot be applied on the other identical chart');
  console.log('Chart CSV reading and preview stay with their originating identical native tab at '+width+'.');
  // Native manual import must respect identity even outside ADAM chat.
  await page.getByLabel('Grafik CSV').setInputFiles(fixture('EUR/USD'));
  await page.waitForFunction(()=>!window.fixture.debug().pendingChart&&!!document.querySelector('#csv-status').textContent,
    null,{timeout:3500}).catch(async()=>{
    assert.equal((await act('debug')).pendingChart,null,'a EUR/USD export cannot become an XAU/USD chart preview');
    throw new Error('Expected chart CSV identity feedback');
  });
  await page.getByRole('button',{name:'Grafik CSV onayla'}).click();
  assert.equal((await act('debug')).lastChart,null);
  await page.getByLabel('Grafik CSV').setInputFiles(fixture());
  await page.waitForFunction(()=>window.fixture.debug().pendingChart?.symbol==='XAU/USD');
  await page.getByRole('button',{name:'Grafik CSV onayla'}).click();
  assert.equal((await act('debug')).lastChart.series.length,40);
  const legacy=fixture();
  legacy.buffer=Buffer.from(legacy.buffer.toString().trim().split('\r\n').map(line=>line.split(',').slice(0,5).join(',')).join('\r\n'));
  await page.getByLabel('Grafik CSV').setInputFiles(legacy);
  await page.waitForFunction(()=>window.fixture.debug().pendingChart?.symbol==='XAU/USD');
  await page.getByRole('button',{name:'Grafik CSV onayla'}).click();
  assert.equal((await act('debug')).lastChart.series.length,40,'legacy OHLC files still follow manual selection');
  await attach(fixture('EUR/USD'));
  await page.getByRole('button',{name:'Arşiv CSV önizle'}).click();
  await page.waitForFunction(()=>window.fixture.debug().historyMessage?.[1].includes('kimliği uyuşmuyor'));
  await page.getByRole('button',{name:'Arşiv CSV onayla'}).click();
  assert.equal((await act('stored')).length,0);
  console.log('Native chart and archive CSV reject a different declared symbol at '+width);
  await ask(approve);await text(/geçerli ve güncel önizleme yok/);
  await ask('CSV içe aktar');await text(/CSV’yi seç/);
  await attach(fixture('EUR/USD'));await ask('CSV önizle');await text(/kimliği uyuşmuyor/);
  assert.equal((await act('stored')).length,0);
  await attach(fixture());
  for(const kind of ['native','chat']){
   await act('armAbort',kind);
   if(kind==='native')await page.getByRole('button',{name:'Arşiv CSV önizle'}).click();
   else await ask('CSV önizle');
   await page.waitForFunction(()=>window.fixture.debug().previewCancelled&&!window.fixture.debug().previewReading);
   assert.equal(await page.locator('body').getAttribute('data-csv-read-aborted'),kind,
    'Stopping an archive preview must abort the browser file read');
   assert.equal((await act('debug')).pending,null);
   assert.equal((await act('stored')).length,0);
  }
  await ask('CSV önizle');await text(/40 yeni mum/);
  console.log('Native and chat archive cancellation aborts the CSV read and retains the selected file at '+width+'.');
  assert.equal((await act('stored')).length,0);
  await ask('CSV önizlemesini iptal et');await text(/Dosya seçimin duruyor/);
  await ask(approve);await text(/geçerli ve güncel önizleme yok/);
  await ask('CSV önizle');await text(/40 yeni mum/);
  await act('switch');await ask(approve);await text(/geçerli ve güncel önizleme yok/);
  await act('back');await ask('CSV önizle');await text(/40 yeni mum/);
  await act('advance',181000);await ask(approve);await text(/geçerli ve güncel önizleme yok/);
  assert.equal((await act('stored')).length,0);
  await ask('CSV önizle');await text(/40 yeni mum/);
  for(const uncertain of ['CSV aktarımını onayla?','Confirm CSV import?', 'CSV aktarımını onayla？', '“CSV aktarımını onayla”', 'CSV önizlemesini iptal et?']){
   const before=(await act('debug')).pending;
   assert(before);
   await ask(uncertain);
   await page.waitForFunction(async()=>document.querySelector('form + output').textContent.includes('Komut uygulanmadı')||
    (await window.fixture.stored()).length>0);
   assert.equal((await act('stored')).length,0,'a CSV question or quotation must not save');
   assert.deepEqual((await act('debug')).pending,before,'a question leaves the preview unchanged');
  }
  await ask(approve);await text(/Arşiv bu cihaza kaydedildi/);
  console.log('Quoted and question-form archive CSV commands do not write or consume the preview at '+width+'.');
  const rows=await act('stored');assert.equal(rows.length,40);assert.equal(rows.at(-1)[4],100);
  // A saved first batch must never become the reply to a later interrupted preview.
  const previewReply=async command=>{
   await ask(command);
   await page.waitForFunction(()=>!window.fixture.debug().previewReading&&
    !/kontrol ediliyor|Checking the selected CSV/.test(document.querySelector('form + output').textContent),null,{timeout:5000});
   return page.locator('form + output').textContent();
  };
  for(const tr of [true,false]){
   await act('lang',Number(tr));
   const preview=tr?'CSV önizle':'Preview CSV';
   await attach(fixture('XAU/USD',10,40));
   for(const reason of ['timeout','cancel']){
    if(reason==='timeout')await act('next','timeout');else await act('armAbort','native');
    const reply=await previewReply(preview);
    assert.match(reply,reason==='timeout'?(tr?/yanıt vermedi.*tekrar/i:/did not respond.*again/i):
     (tr?/iptal edildi.*seçimin duruyor/i:/cancelled.*selection is kept/i));
    assert.doesNotMatch(reply,/Arşiv kaydedildi|Archive saved|3 dakika|3 minutes/i);
    assert.equal((await act('debug')).pending,null);
    await ask(tr?approve:'Confirm CSV import');await text(tr?/geçerli ve güncel önizleme yok/:/no matching, current preview/i);
    assert.deepEqual(await act('stored'),rows);
   }
   assert.match(await previewReply(preview),tr?/10 yeni mum/:/10 new candles/);
   await ask(tr?'CSV önizlemesini iptal et':'Cancel CSV preview');await text(tr?/Dosya seçimin duruyor/:/selection is kept/i);
   await act('next','hold');await ask(preview);
   await page.waitForFunction(()=>window.fixture.held(),null,{timeout:5000});
   await attach(fixture('XAU/USD',5,40));await act('release');
   await text(tr?/dosya seçimi değişti/i:/selection changed/i);
   assert.equal((await act('debug')).pending,null);assert.deepEqual(await act('stored'),rows);
   await act('swap');
   assert.match(await previewReply(preview),tr?/önizleme değişti/i:/preview changed/i);
   assert.equal((await act('debug')).pending.fromAdam,tr);
   await ask(approve);await text(tr?/geçerli ve güncel önizleme yok/:/no matching, current preview/i);
   assert.deepEqual(await act('stored'),rows);
  }
  await act('lang',1);
  console.log('TR/EN: timeout, native cancel, retry, file and receipt replacement preserve the saved 40 rows at '+width+'.');
  await attach(fixture('XAU/USD',10,40,101));await ask('CSV önizle');await text(/üzerine yazmayacağım/);
  await ask(approve);await text(/geçerli ve güncel önizleme yok/);
  assert.deepEqual(await act('stored'),rows);
  await attach(fixture('XAU/USD',10,40));await ask('CSV önizle');await text(/10 yeni mum/);
  const other=await page.context().newPage();
  await other.goto('http://127.0.0.1:'+server.address().port);
  await other.locator('body[data-ready=yes]').waitFor();
  await other.getByLabel('CSV dosyası').setInputFiles(fixture('XAU/USD',1,40,100));
  await other.getByRole('button',{name:'Arşiv CSV önizle'}).click();
  await other.waitForFunction(()=>window.fixture.debug().pending?.plan?.newBars===1);
  await other.getByRole('button',{name:'Arşiv CSV onayla'}).click();
  await other.waitForFunction(()=>!!window.fixture.debug().lastArchiveImport);
  await other.close();
  await ask(approve);await text(/Arşiv kaydı doğrulanmadı/);
  const after=await act('stored');
  assert.deepEqual(after,[...rows,[rows.at(-1)[0]+300,100,150,90,100]]);
  console.log('An older CSV archive preview cannot overwrite a confirmed import from another browser tab at '+width);
  assert.deepEqual(errors,[]);await context.close();
 }
 console.log('ADAM archive CSV: actual worker parsing and IndexedDB write, mismatched, expired, cancelled and conflicting archives at 320/390/1440.');
}finally{await browser.close();server.close();}
