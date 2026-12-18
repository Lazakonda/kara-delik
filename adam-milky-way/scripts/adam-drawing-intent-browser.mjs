import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const take=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i+1);assert(i>=0&&j>i);return source.slice(i,j);};
const html=`<!doctype html><meta name=viewport content="width=device-width, initial-scale=1">
<form><label>ADAM <input id=message></label><button>Gönder</button></form><p id=answer role=status></p>
<script type=module>
import {createGuidedPlayback,readAdamOverlayRemoval} from '/src/adam-guided-plot.js';
import {readAdamLayerCommand} from '/src/adam-layer-command.js';
import {createMarketDrawingState} from '/src/manual-market-drawings.js';
const phrase=(en,tr)=>tr, el=id=>document.getElementById(id);
let symbol='XAU/USD',chartQuestion=null,draws=0;
const clearGuided={hidden:false},guided=createGuidedPlayback({paint(){},allowed:()=>false,schedule:()=>1,cancel(){}});
const guidedIdentity=()=>JSON.stringify([symbol,'5','biquote','bars',null,'ready',300]);
const manual=createMarketDrawingState();manual.setScope('manual');manual.select('horizontal');manual.point({time:300,price:7});
window.seed=(kind)=>guided.start({identity:guidedIdentity(),count:1,examples:kind==='ict'?[{label:'FVG'}]:null,plan:kind==='plan'?{ok:true}:null});
window.change=s=>{symbol=s;};
window.state=()=>({overlay:Boolean(guided.get()),manual:manual.get().items.length,draws});
function draw(){draws++;}
function renderChartAnswer(){el('answer').textContent=chartQuestion.workspaceReply;}
document.querySelector('form').addEventListener('submit',e=>{
 e.preventDefault();const input=el('message').value;
 ${take('    const overlayRemoval=','    const remove=readAdamChartObjectRemoval')}
 const layer=readAdamLayerCommand(input);if(layer){el('answer').textContent=layer.id+' '+layer.enabled;return;}
 const fromAdam=true,instrument=null,intent='summary',key=input.toLowerCase(),tokens=input.split(' '),chartReadingDock={};
 ${take("  if(fromAdam&&intent==='summary'&&!instrument&&","  const plot=intent==='levels'")}
 el('answer').textContent='Son fiyat bandı';
});
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.js$/.test(path))return res.writeHead(404).end();
 try{res.setHeader('content-type','text/javascript').end(await readFile('.'+path));}
 catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:700},hasTouch:width<500,isMobile:width<500});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));page.setDefaultTimeout(5000);
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor();
  const ask=async (value,result)=>{
   await page.locator('#message').fill(value);await page.getByRole('button',{name:'Gönder'}).click();
   assert.match(await page.locator('#answer').textContent(),result,value);
  };
  await page.evaluate(()=>window.seed('ict'));
  await ask('geri sil grafikteki nesneleri',/Henüz hiçbir çizimi silmedim/);
  await page.evaluate(()=>window.change('BTC/USD'));
  await ask('grafikte çizimi sil',/kaldırabileceğim bir ADAM çizimi yok/);
  assert.equal(await page.evaluate(()=>window.state().overlay),true);
  await page.evaluate(()=>window.change('XAU/USD'));
  await ask('grafikten ıct sil',/ICT\/SMC işaretlerimi kaldırdım/);
  assert.deepEqual(await page.evaluate(()=>window.state()),{overlay:false,manual:1,draws:1});
  await page.evaluate(()=>window.seed('plan'));
  await ask('ıctyi sil',/ADAM ICT\/SMC çizimi yok/);
  assert.equal(await page.evaluate(()=>window.state().overlay),true);
  await ask('grafikten çizimleri sil',/son ADAM çizimini kaldırdım/);
  assert.equal(await page.evaluate(()=>window.state().overlay),false);
  await ask('kanal geçişlerini çiz grafikte',/channelWatch true/);
  await ask('geri falan bir şey',/Bu isteği anlayamadım/);
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log('ADAM real drawing handlers at 320/390/1440: natural requests, chart scope, manual drawing untouched, no bulk deletion.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
