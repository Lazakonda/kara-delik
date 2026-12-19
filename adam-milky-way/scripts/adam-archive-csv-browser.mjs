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
<input id="archive" type="file" aria-label="CSV dosyası" multiple>
<form><label>ADAM <input id="message"></label><button>Sor</button></form><output></output>
<select id=lens><option selected value=5>5 dk</option></select>
<script type=module>
import {readAdamArchiveCsv,checkAdamArchivePlan} from '/src/adam-archive-csv.js';
import {parseCsvFile} from '/src/csv-import.js';
import {loadArchive,replaceArchiveIfUnchanged} from '/src/archive-store.js';
import {planArchiveImport,sameSeries} from '/src/data-audit.js';
import {normalizeAdam} from '/src/adam-conversation.js';
import {withinRequestBudget} from '/src/request-budget.js';
const phrase=(en,tr)=>tr,language=1,byId=id=>document.getElementById(id);
let view='bars',state='ready',replayEnd=null,chartOffset=0,loadedInterval='5',symbol='XAU/USD';
let archiveFilesToPreview=null,archiveRead=0,archivePreviewJob=null,archivePreviewCancelled=false,
    archivePreviewTimedOut=false,archivePreviewOffsetChanged=false,chartQuestion,historyMessage,lastArchiveImport=null;
let clock=Date.now();Date.now=()=>clock;
const pendingImports={archive:null},archives=new Map(),contextSeries=new Map(),currentSymbol=()=>[symbol],pairWorkspace={isOpen:()=>false};
const archiveKey=()=>symbol+'|5',chartTabOwner=()=>symbol,brokerFields=()=>['',''];
const sameArchiveFileScope=s=>!!s&&s.symbol===symbol&&s.interval===5;
const dataImportControls=()=>({pending:pendingImports.archive?.key===archiveKey()?pendingImports.archive:null});
const openArchiveCsvPicker=()=>{byId('archive').focus();return true;};
const renderChartAnswer=()=>document.querySelector('output').textContent=chartQuestion.archiveCsv.text;
const clearHistory=()=>{historyMessage=null;};
const renderDataImports=()=>{},renderHistory=()=>{},labelArchivePicker=()=>{},updateNavigation=()=>{},renderBenchmark=()=>{},revealed=()=>[];
const brokerImportIssue=e=>e.message==='csv-identity'?['CSV identity mismatch','CSV kimliği uyuşmuyor']:null;
const stopArchivePreview=()=>{const job=archivePreviewJob;archivePreviewJob=null;job?.controller.abort();};
${get('async function previewArchiveFiles(', 'function adamArchiveScope(')}
${get('function adamArchiveScope(', 'function dataImportControls(')}
${get('function cancelDataImport(', 'function exportPreImport(')}
${get('async function applyDataImport(', 'async function undoDataImport(')}
byId('archive').addEventListener('change',e=>{
 archiveRead++;pendingImports.archive=null;
 archiveFilesToPreview={symbol,interval:5,files:[...e.target.files]};
});
document.querySelector('form').addEventListener('submit',e=>{
 e.preventDefault();
 const command=readAdamArchiveCsv(byId('message').value,normalizeAdam);
 if(command)void runAdamArchiveCsv(command);else chartQuestion=null;
});
window.fixture={switch(){symbol='EUR/USD';},back(){symbol='XAU/USD';},advance(ms){clock+=ms;},
 debug:()=>({historyMessage,pending:pendingImports.archive,lastArchiveImport}),stored:()=>loadArchive('XAU/USD|5').then(x=>x??[]),
 externalEdit:async()=>{const key=archiveKey();const rows=await loadArchive(key);
   const patch=rows.concat([[rows.at(-1)[0]+300,100,150,99,140]]);
   await replaceArchiveIfUnchanged(key,rows,patch);
 }};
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
  const page=await browser.newPage({viewport:{width,height:700},hasTouch:width<500,isMobile:width<500});
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e);});
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor({timeout:8000});
  const ask=async text=>{await page.getByLabel('ADAM').fill(text);await page.getByRole('button',{name:'Sor'}).click();};
  const text=async pattern=>{try{await page.getByText(pattern).waitFor({timeout:5000});}catch(e){console.error('Reply:',await page.locator('output').textContent(),await page.evaluate(()=>window.fixture.debug()));throw e;}};
  const attach=async f=>page.getByLabel('CSV dosyası').setInputFiles(f);
  const act=(name,v)=>page.evaluate(([name,v])=>window.fixture[name](v),[name,v]);
  const approve='CSV aktarımını onayla';
  await ask(approve);await text(/geçerli ve güncel önizleme yok/);
  await ask('CSV içe aktar');await text(/CSV’yi seç/);
  await attach(fixture('EUR/USD'));await ask('CSV önizle');await text(/kimliği uyuşmuyor/);
  assert.equal((await act('stored')).length,0);
  await attach(fixture());await ask('CSV önizle');await text(/40 yeni mum/);
  assert.equal((await act('stored')).length,0);
  await ask('CSV önizlemesini iptal et');await text(/Dosya seçimin duruyor/);
  await ask(approve);await text(/geçerli ve güncel önizleme yok/);
  await ask('CSV önizle');await text(/40 yeni mum/);
  await act('switch');await ask(approve);await text(/geçerli ve güncel önizleme yok/);
  await act('back');await ask('CSV önizle');await text(/40 yeni mum/);
  await act('advance',181000);await ask(approve);await text(/geçerli ve güncel önizleme yok/);
  assert.equal((await act('stored')).length,0);
  await ask('CSV önizle');await text(/40 yeni mum/);
  await ask(approve);await text(/Arşiv bu cihaza kaydedildi/);
  const rows=await act('stored');assert.equal(rows.length,40);assert.equal(rows.at(-1)[4],100);
  await attach(fixture('XAU/USD',10,40,101));await ask('CSV önizle');await text(/üzerine yazmayacağım/);
  await ask(approve);await text(/geçerli ve güncel önizleme yok/);
  assert.deepEqual(await act('stored'),rows);
  await attach(fixture('XAU/USD',10,40));await ask('CSV önizle');await text(/10 yeni mum/);
  await act('externalEdit');await ask(approve);await text(/Arşiv kaydı doğrulanmadı/);
  assert.equal((await act('stored')).length,41);assert.equal((await act('stored')).at(-1)[4],140);
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('ADAM archive CSV: actual worker parsing and IndexedDB write, mismatched, expired, cancelled and conflicting archives at 320/390/1440.');
}finally{await browser.close();server.close();}
