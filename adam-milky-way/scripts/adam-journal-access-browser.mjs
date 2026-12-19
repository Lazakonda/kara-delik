import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {parseJournalBackup} from '../src/journal-backup.js';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const take=(from,to)=>{
 const a=source.indexOf(from),b=source.indexOf(to,a+from.length);
 assert(a>=0&&b>a);return source.slice(a,b);
};
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<form><label>ADAM <input id=message></label><button>Sor</button></form><output></output>
<button type=button id=journal-export>Yedekle</button><p id=note></p>
<script type=module>
import {readAdamJournalAccess,adamJournalRows} from '/src/adam-journal-access.js';
import {makeJournalBackup,parseJournalBackup,maxJournalBytes} from '/src/journal-backup.js';
import {readPaperDecisions} from '/src/paper-replay.js';
import {normalizeAdam} from '/src/adam-conversation.js';
const phrase=(_,tr)=>tr,byId=id=>document.getElementById(id),timeLabel=String,setupName=String;
const chartReadingDock={isOpen:()=>true};
let view='bars',symbol='XAU/USD',downloads=0;
const currentSymbol=()=>[symbol],journalKey='adam-milky-way-journal-v1';
const sides=[{id:'gold',symbol:'XAU/USD',interval:'5m',time:1700000300,side:1,mode:'breakout',note:'PRIVATE_GOLD',source:'biquote'},
 {id:'bitcoin',symbol:'BTC/USD',interval:'15m',time:1700000600,side:-1,mode:'pullback',note:'PRIVATE_BTC',source:'Kraken'}];
const paper={id:'paper-gold',symbol:'XAU/USD',interval:'15',time:1700000400,anchor:[100,105,95,102],
 decision:'skip',note:'PRIVATE_PAPER',mode:'pullback',ruleVersion:'2',source:'biquote',horizon:12,createdAt:1700000400000};
const journalControls={safety:{recordDownload(){downloads++;}}},journalPaperOutcomes={};
const allJournalOutcomes=()=>({});
let journal,journalStorageBaseline;
function put(entries,paperRows){
 journal=entries;const raw=JSON.stringify({version:3,entries,paper:paperRows});
 localStorage.setItem(journalKey,raw);journalStorageBaseline=raw;
}
put(sides,[paper]);
const replyAdam=value=>document.querySelector('output').textContent=value;
const setJournalBackupStatus=(messages)=>{byId('note').textContent=messages[1];};
${take('function ensureCurrentJournal() {','function persistJournal(')}
${take('function downloadLocalJournal(){','const restoreTimeoutMessage=')}
document.querySelector('form').addEventListener('submit',e=>{
 e.preventDefault();const submitted=byId('message').value;
 ${take('  const journalAccess=chartReadingDock?.isOpen()?readAdamJournalAccess','  const workshopRun=')}
});
window.fixture={
 symbol(v){symbol=v;}, image(){view='image';}, bars(){view='bars';},
 changed(){localStorage.setItem(journalKey,'[]');}, reset(){put(sides,[paper]);}, empty(){put([],[]);},
 count:()=>downloads, state:()=>localStorage.getItem(journalKey)
};
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/(?:vendor\/)?[\w.-]+\.js$/.test(path))return res.writeHead(404).end();
 try{return res.setHeader('content-type','text/javascript').end(await readFile('.'+path));}
 catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:700},hasTouch:width<500,isMobile:width<500,acceptDownloads:true});
  const errors=[],files=[];page.on('pageerror',e=>errors.push(e.message));page.on('download',d=>files.push(d));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor({timeout:5000});
  const ask=async text=>{await page.getByLabel('ADAM').fill(text);await page.getByRole('button',{name:'Sor'}).click();};
  const output=()=>page.locator('output').textContent();
  const action=(name,v)=>page.evaluate(([name,v])=>window.fixture[name](v),[name,v]);
  const state=await action('state');
  await ask('Bu sembolün günlüğünü listele');
  const gold=await output();
  assert.match(gold,/XAU\/USD.*Deneme kararı.*Senaryo/s);assert.doesNotMatch(gold,/BTC|PRIVATE/);
  await ask('Son 1 günlük kaydını listele');assert.match(await output(),/\(1\/2\)/);
  await action('symbol','BTC/USD');await ask('Bu sembolün günlüğü');
  assert.match(await output(),/BTC\/USD.*Düşüş|BTC\/USD.*aşağı/s);assert.doesNotMatch(await output(),/XAU|PRIVATE/);
  await action('image');await ask('Bu sembolün günlüğü');assert.match(await output(),/Önce bir sembol grafiği aç/);
  await action('bars');await ask('Günlüğü yedekle');assert.match(await output(),/tüm sembollerin/);
  assert.equal(await action('count'),0);
  const first=page.waitForEvent('download',{timeout:5000});
  await ask('Tüm yerel günlüğü JSON yedekle');const file=await first;
  assert.equal(file.suggestedFilename(),'adam-milky-way-journal.json');
  const data=parseJournalBackup(await readFile(await file.path(),'utf8'));
  assert.deepEqual(data.entries.map(x=>x.id),['gold','bitcoin']);assert.equal(data.paper[0].id,'paper-gold');
  assert.match(await output(),/Yerel senaryo: 2.*Deneme kararı: 1/);
  assert.equal(await action('state'),state);
  const second=page.waitForEvent('download',{timeout:5000});
  await page.getByRole('button',{name:'Yedekle',exact:true}).click();assert.equal((await second).suggestedFilename(),file.suggestedFilename());
  await action('changed');await ask('Bu sembolün günlüğünü listele');assert.match(await output(),/başka bir sekmede değişti/);
  await ask('Tüm yerel günlüğü yedekle');assert.match(await output(),/başka bir sekmede değişti/);
  await action('empty');await ask('Tüm yerel günlüğü yedekle');assert.match(await output(),/Yedeklenecek.*yok/);
  assert.equal(files.length,2);assert.deepEqual(errors,[]);await page.close();
 }
 console.log('ADAM Journal: exact symbol, no private notes in list, native and chat real JSON downloads, stale and empty guards at 320/390/1440.');
}finally{await browser.close();server.close();}
