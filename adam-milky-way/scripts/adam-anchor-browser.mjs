import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const take=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i+1);assert(i>=0&&j>i,a);return source.slice(i,j);};
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<div id=tabs-anchor></div><form><label>ADAM <input id=message></label><button>Sor</button></form><output id=question-answer></output><canvas width=180 height=100></canvas>
<script type=module>
import {mountChartTabs} from '/src/chart-tabs-view.js';
import {readAdamAnchorDrawing,isAdamAnchorFailureQuestion,isAdamAnchorVisibilityQuestion,isAdamAnchorDetailQuestion,isAdamDrawingKeepAmbiguous,readAdamOwnAnchorVisibilityEdit,proveAdamAnchorDrawing,anchorDrawingItem} from '/src/adam-anchor-drawing.js';
import {createGuidedPlayback,paintGuidedPlot,readAdamOverlayRemoval} from '/src/adam-guided-plot.js';
const phrase=(en,tr)=>tr,priceText=String,timeLabel=t=>'Mum '+t;
const form=document.querySelector('form'),answer=document.querySelector('#question-answer'),
 byId=id=>document.getElementById(id),chartBroker='',c=document.querySelector('canvas').getContext('2d');
let bars=[[300,50,80,20,60],[600,60,85,50,70]];const revealed=()=>bars;
const source='biquote',loadedInterval='5';let chartFrame={times:[300,600],min:0,max:100};
const marketDrawings={get:()=>({mode:''})},pairWorkspace={isOpen:()=>false},scenarioSpider={stop(){}};
let verified=0;
const chartReadingDock={isOpen:()=>true,showChart(){},response(){},recordVerified(){verified++;}};
let symbol='XAU/USD',tab=1,frame=null,chartQuestion={},layerMostRecent=false,chartOffset=0,feedWarning=false,clipPlot=false,objectTreeAdamRun=null;
const hiddenAdamRuns=new WeakSet();
const objectTreeScope=()=>symbol;
const chartPanel={querySelector:()=>({dataset:{chartTab:tab+':'+nativeTabs.list().find(t=>t.active)?.id}})};
const nativeTabs=mountChartTabs({before:byId('tabs-anchor'),phrase,getScope:()=>({symbol,interval:loadedInterval,type:'candles'}),
 allowed:()=>true,owner:()=>symbol,read:()=>{throw Error('Same market must not reload');},install:()=>false,openSearch(){}});
const objectTreeCurrentKey=scope=>JSON.stringify([scope,nativeTabs.list().find(t=>t.active)?.id]);
const currentSymbol=()=>[symbol],adamChainProof=()=>!feedWarning,chartTabOwner=()=>symbol,
 guidedIdentity=()=>JSON.stringify([symbol,loadedInterval,source,'bars',null,'ready',600]);
const gui={xFor:t=>t===300?30:t===600?150:NaN,yFor:p=>100-p,left:10,right:170,top:5,bottom:96};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const guided=createGuidedPlayback({paint:draw,allowed:()=>!reduced,schedule:fn=>(frame=fn,fn),cancel:()=>{frame=null;}});
function resetGuided(){guided.stop();}
function replyAdam(text){chartQuestion={workspaceReply:text};renderChartAnswer();}
function renderChartAnswer(){if(!chartQuestion.guidedPending)answer.textContent=chartQuestion.workspaceReply??'';}
function draw(){
 c.clearRect(0,0,180,100);c.fillStyle='#fff';c.fillRect(2,2,2,2); // a manually drawn mark
 objectTreeAdamRun=null;
 const active=guided.get();if(!active||active.identity!==guidedIdentity())return;
 objectTreeAdamRun=active;
 if(hiddenAdamRuns.has(active))return;
 const item=anchorDrawingItem(active.anchor.proof,{...gui,title:active.anchor.label});
 active.visible=paintGuidedPlot(c,{frame:active.frame,items:item?[item]:[],box:clipPlot?[10,5,25,30]:[10,5,170,96],phrase,animate:!reduced});
}
${take('function startGuided(','function runAdamSavedDrawing(')}
form.addEventListener('submit',e=>{
 e.preventDefault();
 const submitted=document.querySelector('#message').value;
 ${take('  if(chartReadingDock?.isOpen()&&isAdamAnchorFailureQuestion(submitted))','  if(adamSameScenarioDrawing(submitted))')}
 const remove=readAdamOverlayRemoval(submitted);
 if(remove){guided.clear(remove,guidedIdentity(),{animate:true});draw();}
});
window.fixture={
 async addSameTab(){await nativeTabs.add(symbol);return nativeTabs.list().map(row=>row.id);},
 verifyCount:()=>verified,
 tick(t){const fn=frame;frame=null;fn?.(t);},
 pixel(x,y){return Math.max(...[[-1,-1],[0,0],[1,0],[0,1]].map(([dx,dy])=>c.getImageData(x+dx,y+dy,1,1).data[3]))>0;},
 setSymbol(s){symbol=s;},running:()=>Boolean(guided.get()?.running),
 reduceBars(){bars=bars.slice(-1);},restoreBars(){bars=[[300,50,80,20,60],[600,60,85,50,70]];},
 hideFrame(){chartFrame=null;},restoreFrame(){chartFrame={times:[300,600],min:0,max:100};},
 expire(){if(chartQuestion.anchorFailure)chartQuestion.anchorFailure.at-=91000;},
 clip(value){clipPlot=value;},paint(){draw();},hide(value){const run=guided.get();if(value)hiddenAdamRuns.add(run);else hiddenAdamRuns.delete(run);draw();},weak(value){feedWarning=value;},switchTab(delta=1){tab+=delta;},
 cancel(){chartQuestion=null;resetGuided();draw();},clear(){resetGuided();draw();}
};
draw();document.body.dataset.ready='yes';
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
 for(const [width,reducedMotion] of [[320,'reduce'],[390,'no-preference'],[1440,'no-preference']]){
  const page=await browser.newPage({viewport:{width,height:700},isMobile:width<500,hasTouch:width<500,reducedMotion});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor({timeout:5000});
  const ask=async text=>{await page.getByLabel('ADAM').fill(text);await page.getByRole('button',{name:'Sor'}).click();};
  const tick=t=>page.evaluate(t=>window.fixture.tick(t),t);
  const pixel=(x,y)=>page.evaluate(([x,y])=>window.fixture.pixel(x,y),[x,y]);
  await ask('3.650 seviyesine yatay çizgi çiz');assert.match(await page.locator('#question-answer').textContent(),/Binlik/);
  await ask('65 seviyesine yatay çizgi çiz');
  await ask('Çizdin mi?');assert.match(await page.locator('#question-answer').textContent(),/henüz doğrulanmadı/);
  await tick(0);await tick(855);
  if(reducedMotion==='no-preference')assert.equal(await pixel(145,35),false);
  await tick(1400);assert(await pixel(145,35));
  await ask('Az önce çizdiğin çizgi grafikte mi?');
  assert.match(await page.locator('#question-answer').textContent(),/görünür: Yatay çizgi/);
  await ask('Az önce çizdiğin çizgi hangi seviyede?');
  assert.match(await page.locator('#question-answer').textContent(),/Yatay çizgi\nÇizgi seviyesi: 65$/);
  assert(await pixel(145,35));assert(!await page.evaluate(()=>window.fixture.running()));
  const storageBeforeKeep=await page.evaluate(()=>JSON.stringify({...localStorage}));
  await ask('Bu çizimi sakla');
  assert.match(await page.locator('#question-answer').textContent(),/Gizlemek mi, kaydetmek mi.*Kendi çizgini gizle.*Elle yaptığın çizimleri.*değiştirmedim/);
  assert(await pixel(145,35));assert(await pixel(2,2));
  assert(!await page.evaluate(()=>window.fixture.running()));
  assert.equal(await page.evaluate(()=>JSON.stringify({...localStorage})),storageBeforeKeep);
  await ask('Çizdin mi?');
  assert.match(await page.locator('#question-answer').textContent(),/görünür: Yatay çizgi/);
  await ask('Az önce çizdiğin çizgiyi gizle');
  assert.match(await page.locator('#question-answer').textContent(),/silmeden gizledim/);
  assert.equal(await pixel(145,35),false);assert(await pixel(2,2));
  await ask('Çizdiğin çizginin fiyatı kaç?');
  assert.match(await page.locator('#question-answer').textContent(),/Çizgi seviyesi: 65\nÇizgi gizli/);
  assert.equal(await pixel(145,35),false);
  await ask('Kendi çizgini gizle');
  assert.match(await page.locator('#question-answer').textContent(),/zaten gizli/);
  await page.evaluate(()=>window.fixture.clip(true));
  await ask('Kendi çizgini tekrar göster');
  assert.match(await page.locator('#question-answer').textContent(),/önceki görünürlük ayarı korundu/i);
  await page.evaluate(()=>{window.fixture.clip(false);window.fixture.paint();});
  assert.equal(await pixel(145,35),false);
  await ask('Kendi çizgini tekrar göster');
  assert.match(await page.locator('#question-answer').textContent(),/yeniden gösterdim/);
  assert(await pixel(145,35));assert(await pixel(2,2));
  await page.evaluate(()=>window.fixture.switchTab());
  await ask('Kendi çizgini gizle');
  assert.match(await page.locator('#question-answer').textContent(),/doğrulayamadım.*değiştirmedim/);
  assert(await pixel(145,35));
  await page.evaluate(()=>window.fixture.switchTab(-1));
  await page.evaluate(()=>window.fixture.hide(true));
  await ask('Çizdin mi?');assert.match(await page.locator('#question-answer').textContent(),/var ama gizli/);
  assert.equal(await pixel(145,35),false);
  await page.evaluate(()=>{window.fixture.hide(false);window.fixture.clip(true);window.fixture.paint();});
  await ask('Çizdin mi?');assert.match(await page.locator('#question-answer').textContent(),/şu anda görünür olduğunu doğrulayamıyorum/);
  await page.evaluate(()=>{window.fixture.clip(false);window.fixture.paint();});
  await ask('Çizdin mi?');assert.match(await page.locator('#question-answer').textContent(),/görünür: Yatay çizgi/);
  await ask('9000 seviyesine yatay çizgi çiz');assert.match(await page.locator('#question-answer').textContent(),/dışında/);
  assert(await pixel(145,35));
  await ask('Çizdin mi?');assert.match(await page.locator('#question-answer').textContent(),/son isteğe ait tamamlanmış bir çizgiyi doğrulayamıyorum/);
  await ask('Neden grafikte çizmedin?');assert.match(await page.locator('#question-answer').textContent(),/dışındaydı/);
  assert(await pixel(145,35));assert(!await page.evaluate(()=>window.fixture.running()));
  await page.evaluate(()=>window.fixture.expire());
  await ask('Neden grafikte çizmedin?');assert.match(await page.locator('#question-answer').textContent(),/neden çizilmediğini doğrulayamıyorum/);
  await page.evaluate(()=>window.fixture.hideFrame());
  await ask('65 seviyesine yatay çizgi çiz');
  await ask('Neden grafikte çizmedin?');assert.match(await page.locator('#question-answer').textContent(),/görünür aralığını doğrulayamadım/);
  await page.evaluate(()=>{window.fixture.restoreFrame();window.fixture.reduceBars();});
  await ask('önceki mumun dibinden son kapanan mumun dibine trend çizgisi çiz');
  await ask('Neden grafikte çizmedin?');assert.match(await page.locator('#question-answer').textContent(),/mumları doğrulayamadım/);
  await page.evaluate(()=>window.fixture.setSymbol('EUR/USD'));
  await ask('Neden grafikte çizmedin?');assert.match(await page.locator('#question-answer').textContent(),/neden çizilmediğini doğrulayamıyorum/);
  await page.evaluate(()=>{window.fixture.setSymbol('XAU/USD');window.fixture.restoreBars();});
  await ask('çizgileri sil');await tick(1500);await tick(2300);
  assert.equal(await pixel(145,35),false);assert(await pixel(2,2));
  await ask('son kapanan muma dikey çizgi çiz');await tick(3000);await tick(4500);
  assert(await pixel(150,65));
  await ask('Çizdiğin çizginin fiyatı kaç?');
  assert.match(await page.locator('#question-answer').textContent(),/Dikey çizgi\nMum zamanı: Mum 600.*sabit bir fiyatı yok/);
  await ask('önceki mumun dibinden son kapanan mumun dibine trend çizgisi çiz');
  await tick(5000);await tick(6450);
  assert(await pixel(90,65));assert.match(await page.locator('#question-answer').textContent(),/Trend çizgisi/);
  await ask('Son çizdiğin çizginin noktaları nerede?');
  assert.match(await page.locator('#question-answer').textContent(),/Başlangıç: Mum 300 · 20\nBitiş: Mum 600 · 50/);
  assert(await pixel(90,65));
  await ask('son kapanan muma dikey çizgi çiz');
  await page.evaluate(()=>window.fixture.setSymbol('EUR/USD'));await tick(7000);await tick(8450);
  await ask('Çizdiğin çizginin fiyatı kaç?');
  assert.match(await page.locator('#question-answer').textContent(),/noktalarını doğrulayamadım/);
  assert.equal(await pixel(150,65),false);assert(await pixel(2,2));
  await page.evaluate(()=>window.fixture.setSymbol('XAU/USD'));
  await ask('65 seviyesine yatay çizgi çiz');
  if(reducedMotion==='no-preference')await tick(9000);
  await page.evaluate(()=>window.fixture.clip(true));
  await tick(10400);
  await ask('Neden grafikte çizmedin?');
  assert.match(await page.locator('#question-answer').textContent(),/çizimin grafikte göründüğünü doğrulayamadım/i);
  assert.equal(await pixel(145,35),false);assert(await pixel(2,2));
  await page.evaluate(()=>window.fixture.clip(false));
  await ask('65 seviyesine yatay çizgi çiz');
  if(reducedMotion==='no-preference')await tick(11000);
  await page.evaluate(()=>window.fixture.weak(true));
  await tick(12400);
  await ask('Neden grafikte çizmedin?');
  assert.match(await page.locator('#question-answer').textContent(),/hâlâ geçerli olduğunu doğrulayamadım/i);
  assert.equal(await pixel(145,35),false);assert(await pixel(2,2));
  await page.evaluate(()=>window.fixture.weak(false));
  await ask('65 seviyesine yatay çizgi çiz');
  if(reducedMotion==='no-preference')await tick(13000);
  await page.evaluate(()=>window.fixture.switchTab());
  await tick(14400);
  await ask('Neden grafikte çizmedin?');
  assert.match(await page.locator('#question-answer').textContent(),/neden çizilmediğini doğrulayamıyorum/);
  assert.equal(await pixel(145,35),false);
  await ask('65 seviyesine yatay çizgi çiz');
  await page.evaluate(()=>window.fixture.cancel());
  await tick(16000);
  await ask('Neden grafikte çizmedin?');
  assert.match(await page.locator('#question-answer').textContent(),/neden çizilmediğini doğrulayamıyorum/);
  assert.equal(await pixel(145,35),false);assert(await pixel(2,2));
  const ids=await page.evaluate(()=>window.fixture.addSameTab());
  const origin=page.locator('[data-chart-tab="'+ids[0]+'"]'),other=page.locator('[data-chart-tab="'+ids[1]+'"]');
  await origin.click();
  const proofCount=await page.evaluate(()=>window.fixture.verifyCount());
  await ask('65 seviyesine yatay çizgi çiz');
  await other.click();
  assert.equal(await other.getAttribute('aria-selected'),'true');
  const rendered=await page.evaluate(()=>{window.fixture.tick(17000);return window.fixture.running();});
  assert.equal(rendered,false,'The first frame after switching an identical tab must cancel the draw.');
  assert.equal(await page.evaluate(()=>window.fixture.verifyCount()),proofCount);
  assert.equal(await pixel(145,35),false);assert(await pixel(2,2));
  assert.match(await page.locator('#question-answer').textContent(),/Çizimi doğrulayamadan grafik değişti/);
  await ask('65 seviyesine yatay çizgi çiz');await tick(18000);await tick(20000);
  assert(await pixel(145,35));assert.equal(await page.evaluate(()=>window.fixture.verifyCount()),proofCount+1);
  console.log('ADAM in-flight drawing stops before painting on a different identical tab at '+width+'px.');
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('ADAM anchored horizontal, vertical and trend canvas drawing/undo passed at 320/390/1440.');
}finally{await browser.close();server.close();}
