import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const html=`<!doctype html><html class="mission-shell"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/src/observatory.css"><link rel="stylesheet" href="/src/mission-shell.css">
<button id="reopen">Günlük</button>
<dialog id="parent"><button id="start">Yedeği aç</button></dialog>
<script type="module">
import * as restore from '/src/restore-scope.js';
const owner=document.querySelector('#parent'),phrase=(_,tr)=>tr;
const long=' : Başka oturumlarda kaydedilen kayıtlar kontrol edilir, çakışan mevcut kayıtlar korunur.';
const groups=['Arşivler','Günlük','Takiptekiler','Ayarlar'].map((name,i)=>({key:name,label:name+long,disabled:i===0}));
window.writes=[];window.current=true;
document.querySelector('#reopen').onclick=()=>owner.showModal();
document.querySelector('#start').onclick=async()=>{
 const flow=restore.beginJournalRestore?.(owner,()=>window.current);
 try{
  await new Promise(r=>window.finishRead=r);
  if(flow&&!flow.current())return;
  const selection=await restore.chooseRestoreScope(document,groups,phrase,{signal:flow?.signal});
  if(selection&&(!flow||flow.current()))window.writes.push([...selection]);
 }finally{flow?.dispose();}
};
owner.showModal();document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://local').pathname;
 if(path==='/')return res.setHeader('content-type','text/html').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.(js|css)$/.test(path))return res.writeHead(404).end();
 try{return res.setHeader('content-type',path.endsWith('.css')?'text/css':'text/javascript').end(await readFile('.'+path));}
 catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
 for(const [width,height] of [[320,330],[390,760],[667,375],[1440,900]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<=667,isMobile:width<500});
  page.setDefaultTimeout(4000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor();
  const scope=page.locator('.restore-scope'),start=page.locator('#start');
  await start.click();
  await page.evaluate(()=>{document.querySelector('#parent').close();});
  await page.locator('#parent').waitFor({state:'hidden'});
  await page.evaluate(()=>window.finishRead());
  await page.waitForTimeout(100);
  assert(!await scope.isVisible(),'closing the journal while reading must not open a stale preview');
  assert.deepEqual(await page.evaluate(()=>window.writes),[]);
  await page.locator('#reopen').click();
  await start.click();await page.evaluate(()=>window.finishRead());await scope.waitFor();
  await page.evaluate(()=>document.querySelector('#parent').close());
  await scope.waitFor({state:'detached'});
  assert.deepEqual(await page.evaluate(()=>window.writes),[]);
  await page.locator('#reopen').click();
  await start.click();await page.evaluate(()=>window.finishRead());await scope.waitFor();
  const cancel=scope.getByRole('button',{name:'Vazgeç'});
  const apply=scope.getByRole('button',{name:'Seçilenleri yükle'});
  for(const button of [cancel,apply]){
   const reaches=await button.evaluate(node=>{
    const r=node.getBoundingClientRect();
    return r.height>=44&&r.top>=0&&r.bottom<=innerHeight&&node.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
   });
   assert(reaches,'restore action must stay reachable at '+width+'x'+height);
  }
  assert(await scope.evaluate(node=>node.scrollWidth<=node.clientWidth+1));
  const labelsFit=await scope.locator('.restore-scope-choice').evaluateAll(nodes=>nodes.every(label=>{
   const r=label.getBoundingClientRect(), text=label.querySelector('span').getBoundingClientRect();
   return text.top>=r.top-1&&text.bottom<=r.bottom+1;
  }));
  assert(labelsFit,'wrapped labels must not overlap adjacent sections');

  assert(await scope.getByRole('checkbox',{name:/^Arşivler/}).isDisabled());
  await scope.getByRole('checkbox',{name:/^Takiptekiler/}).uncheck();
  await scope.getByRole('checkbox',{name:/^Ayarlar/}).uncheck();
  await apply.click();await scope.waitFor({state:'detached'});
  assert.deepEqual(await page.evaluate(()=>window.writes),[['Günlük']]);
  assert.deepEqual(errors,[]);
  console.log(width+'x'+height+': no stale restore; actions accessible and only selected section applied.');
  await page.close();
 }
}finally{await browser?.close();await new Promise(r=>server.close(r));}
