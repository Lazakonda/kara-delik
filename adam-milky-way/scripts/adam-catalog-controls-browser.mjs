import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {adamCatalogIndicatorAliases as catalog} from '../src/adam-layer-command.js';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const take=(from,to)=>{const i=source.indexOf(from),j=source.indexOf(to,i+1);assert(i>=0&&j>i);return source.slice(i,j);};
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><main><form><label>Mesaj <input></label><button>Sor</button></form><button id="apply" hidden>Katman değişikliğini uygula</button><p id="answer" role="status"></p><div id="layers"></div></main>
<script type="module">
import {readAdamLayerCommand,readSmaChoice,unspecifiedSmaDirection,readLayerState,canApplyAdamLayer,adamCatalogIndicatorAliases} from '/src/adam-layer-command.js';
const byId=id=>document.getElementById(id),currentSymbol=()=>['BTC/USD'],phrase=(_,t)=>t,loadedInterval='5',view='bars',state='ready',replayEnd=null,chartOffset=0,spotlight=false;
const enabled=new Set();
let source='Kraken',chartQuestion=null;
const layerNames=Object.fromEntries(Object.keys(adamCatalogIndicatorAliases).map(id=>[id,[id,id]]));
function present(text){byId('answer').textContent=text;}
const chartReadingDock={isOpen:()=>true,showResearchAction(fn){
 const b=byId('apply');b.hidden=!fn;b.onclick=fn;
}};
function suggestLayerUndo(){}
for(const id of Object.keys(layerNames)){
 const b=document.createElement('button');b.dataset.layer=id;b.textContent=id;b.setAttribute('aria-pressed','false');
 b.onclick=()=>{const on=!enabled.has(id);if(on)enabled.add(id);else enabled.delete(id);b.setAttribute('aria-pressed',String(on));};
 byId('layers').append(b);
}
${take('function adamLayerScope()', 'function currentAdamIndicatorReading(')}
function renderChartAnswer(){
 ${take('  if(chartQuestion.smaChoice){','  if(chartQuestion.layerInventory){')}
}
function ask(input){
 chartReadingDock.showResearchAction(null);
 ${take('  const smaDirection=chartReadingDock?.isOpen()?unspecifiedSmaDirection(input):null;','  if(chartReadingDock?.isOpen()&&isAdamLayerInventory(input)){')}
 present('Komut yok');
}
document.querySelector('form').addEventListener('submit',e=>{e.preventDefault();ask(document.querySelector('input').value);});
window.shiftSource=()=>{source='biquote';};
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(path!=='/src/adam-layer-command.js')return res.writeHead(404).end();
 return res.setHeader('content-type','text/javascript').end(await readFile('.'+path));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:760},hasTouch:width<500,isMobile:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor({timeout:5000});
  const input=page.getByLabel('Mesaj'),apply=page.locator('#apply'),answer=page.locator('#answer');
  const ask=async text=>{await input.fill(text);await input.press('Enter');};
  for(const [id,labels] of Object.entries(catalog)){
   const layer=page.locator('[data-layer="'+id+'"]');
   for(const [verb,a,b,word] of [['aç','false','true','açıldı'],['kapat','true','false','kapatıldı']]){
    await ask(labels[0]+' '+verb);
    assert.equal(await layer.getAttribute('aria-pressed'),a);
    await apply.click();
    assert.equal(await layer.getAttribute('aria-pressed'),b);
    assert.match(await answer.textContent(),new RegExp(word));
   }
  }
  await ask('OTE aç');await page.evaluate(()=>window.shiftSource());await apply.click();
  assert.equal(await page.locator('[data-layer="ote"]').getAttribute('aria-pressed'),'false');
  assert.match(await answer.textContent(),/Değişiklik uygulanmadı/);
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log('All 19 catalog indicators: real ADAM route, guarded confirmation, roundtrip controls at 390/1440.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
