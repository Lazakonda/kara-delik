import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const src=await readFile('src/observatory.js','utf8');
const take=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i);return src.slice(i,j);};
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<form><label>Mesaj <input></label></form><output></output><div id=layers><button data-layer=fvg>FVG</button><button data-layer=fib>Fibonacci</button></div><input id=lens value=5>
<script type=module>
import {interpretDialogue} from '/src/adam-dialogue.js';
import {readLayerState} from '/src/adam-layer-command.js';
import {adamLayerTransaction} from '/src/adam-layer-transaction.js';
const phrase=(_,tr)=>tr,byId=id=>document.getElementById(id),layerNames={fvg:['FVG','FVG'],fib:['Fibonacci','Fibonacci']};
const state='ready',view='bars',source='Kraken',loadedInterval='5',replayEnd=null,chartOffset=0,spotlight=false,currentSymbol=()=>['BTC/USD'];
const chartTabs=null,chartTabOwner=()=>source,chartBroker='',bars=[[1,1,2,1,2]],pairWorkspace=null;
let enabled,preset,edits,reads,refuseWrite,lastAdamEdit=null,adamAverage=null;
const chartReadingDock={recordVerified(){}},layerSnapshot=()=>({key:'btc5',ids:[...enabled].sort(),preset,custom:null});
const adamChainProof=()=> 'closed-candle-1';
function syncAdamLayers(ids,p){
 enabled=new Set(ids);preset=p;
 for(const b of byId('layers').children){
   if(refuseWrite&&ids.includes('fvg')&&b.dataset.layer==='fvg')continue;
   b.setAttribute('aria-pressed',String(enabled.has(b.dataset.layer)));
 }
}
const trackIndicatorEdit=()=>edits++;
const replyAdam=text=>{document.querySelector('output').textContent=text;};
const answerAdamClosedCandle=receipt=>{reads++;replyAdam(receipt+'\\nKapanmış mum okundu.');};
${take('function guardedLayerCommit(', 'function adamPresetControlsMatch(')}
${take('function changeIndicators(', 'function suggestLayerUndo(')}
${take('function adamLayerScope()', 'function applyAdamLayerCommand(')}
${take('function runAdamDialogue(dialogue){','function liveAdamScenarioProof(')}
document.querySelector('form').onsubmit=e=>{e.preventDefault();runAdamDialogue(interpretDialogue(document.querySelector('form input').value));};
const button=id=>byId('layers').querySelector('[data-layer='+id+']');
window.fixture={reset(ids){refuseWrite=false;reads=edits=0;for(const b of byId('layers').children)b.disabled=false;syncAdamLayers(ids,'ict');},
 state:()=>({edits,reads,...layerSnapshot()}),disable:id=>button(id).disabled=true,mismatch:id=>button(id).setAttribute('aria-pressed','false'),
 refuse:()=>refuseWrite=true,group(ids){runAdamDialogue({steps:[{kind:'group',ids,enabled:true},{kind:'closedCandle'}]});}};
window.fixture.reset(['fvg']);document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const p=new URL(req.url,'http://fixture').pathname;
 if(p==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[a-z0-9-]+\.js$/.test(p))return res.writeHead(404).end();
 try{return res.setHeader('content-type','text/javascript').end(await readFile('.'+p));}catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:760},hasTouch:width<500,isMobile:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor({timeout:5000});
  const input=page.getByLabel('Mesaj'),answer=page.locator('output');
  const ask=async text=>{await input.fill(text);await input.press('Enter');};
  const fixture=(action,value)=>page.evaluate(([a,v])=>window.fixture[a](v),[action,value]);
  const on='FVG aç, sonra son kapanan mumu oku',off='FVG kapat, sonra son kapanan mumu oku';
  const snapshot=(ids,edits,reads,preset='ict')=>({edits,reads,key:'btc5',ids,preset,custom:null});
  await ask(on);assert.match(await answer.textContent(),/FVG zaten açık.\s+Kapanmış mum okundu/);
  assert.deepEqual(await fixture('state'),snapshot(['fvg'],0,1));
  await fixture('reset',[]);await ask(off);assert.match(await answer.textContent(),/zaten kapalı/);
  assert.deepEqual(await fixture('state'),snapshot([],0,1));
  for(const condition of ['disable','mismatch']){
   await fixture('reset',['fvg']);await fixture(condition,'fvg');await ask(on);
   assert.match(await answer.textContent(),/doğrulayamadım.*Sonraki adım uygulanmadı/s);
   assert.deepEqual(await fixture('state'),snapshot(['fvg'],0,0));
  }
  await fixture('reset',['fvg','fib']);await fixture('group',['fvg','fib']);
  assert.match(await answer.textContent(),/zaten açık.\s+Kapanmış mum okundu/);
  assert.deepEqual(await fixture('state'),snapshot(['fib','fvg'],0,1));
  await fixture('reset',['fvg']);await fixture('disable','fib');await fixture('group',['fvg','fib']);
  assert.match(await answer.textContent(),/Sonraki adım uygulanmadı/);
  assert.deepEqual(await fixture('state'),snapshot(['fvg'],0,0));
  await fixture('reset',[]);await ask(on);
  assert.match(await answer.textContent(),/FVG açıldı.\s+Kapanmış mum okundu/);
  assert.deepEqual(await fixture('state'),snapshot(['fvg'],1,1,''));
  await fixture('reset',[]);await fixture('refuse');await ask(on);
  assert.match(await answer.textContent(),/geri yükledim.*Sonraki adım uygulanmadı/s);
  assert.deepEqual(await fixture('state'),snapshot([],0,0));
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('An already verified layer satisfies the next step without an edit; mismatched, disabled and failed controls stop safely.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
