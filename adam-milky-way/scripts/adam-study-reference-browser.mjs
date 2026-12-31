import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const take=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i+1);assert(i>=0&&j>i);return source.slice(i,j);};
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<form><label>Mesaj <input></label></form><output></output><input id=lens value=5>
<script type=module>
import {readAdamReadOnlyStudy,pickAdamStudyMark} from '/src/adam-chart-action.js';
import {readAdamBreakExplanation,pinAdamFocusedBreak,pinAdamBreakRow,currentPinnedAdamBreak,formatAdamBreakExplanation,recheckAdamFocusedBreak} from '/src/adam-break-selection.js';
import {filterAdamBreakMarks} from '/src/adam-break-filter.js';
import {describeFvgEvidence as actualFvg} from '/src/adam-fvg-evidence.js';
import {describeBreakEvidence as actualBreak} from '/src/adam-break-evidence.js';
import {refersToAdamChartTopic,adamChartDrawingProof} from '/src/adam-chart-reference.js';
const phrase=(_,tr)=>tr,byId=id=>document.getElementById(id);
let name='BTC/USD',source='Kraken',view='bars',state='ready',replayEnd=null,chartOffset=0,marketRevision=0,request=1,chartBroker='',loadedInterval=5;
const bars=[[300,108,112,105,110],[600,113,116,111,111],[900,120,123,118,121]];
const priceText=String,timeLabel=String,analysis={get marks(){return [mark,['breaks',112,'BOS ↑',0,null,2]];}};
const drawing=['fvg',118,'FVG',0,112],replacement=['fvg',120,'FVG',0,112];
let mark=drawing,chartQuestion,drawn=[],proof=true,paired=false;
const chartReadinessEvidence=({last})=>({lastClosed:last?last+300:null,kind:'latest'});
const currentAdamBreakInventory=()=>null;
const hasAdamBreakReference=()=>Boolean(chartQuestion?.focusedBreakProof??chartQuestion?.breakExplanation?.focused);
const adamFxActiveTab=()=>1,revealed=()=>bars,currentSymbol=()=>[name],visibleCandleEnd=()=>bars.length-chartOffset;
const pairWorkspace={isOpen:()=>paired},chartReadingDock={isOpen:()=>true,showResearchAction(){}};
const describeFvgEvidence=(...args)=>proof?actualFvg(...args):null,describeBreakEvidence=(...args)=>proof?actualBreak(...args):null;
const activeAdamStudyMark=()=>mark;
const adamSameScenarioDrawing=()=>false;
function replyAdam(text){document.querySelector('output').textContent=text;chartQuestion={workspaceReply:text};}
function present(text){document.querySelector('output').textContent=text;}
function renderChartAnswer(){
 ${take('  if(chartQuestion.breakExplanation){','  if(chartQuestion.breakPick){')}
 drawn.push(mark.slice());document.querySelector('output').textContent='Çizildi';}
${take('function runAdamReadOnlyStudy(', 'function activeAdamStudyMark(')}
${take('function focusedBreakProofScope(openAt){','function focusAdamBreakCandle(')}
${take('function explicitAdamChartDrawing(input){','function isAdamChartPlot(')}
function ask(submitted){
 ${take('  const readOnlyStudy=chartReadingDock?.isOpen()?readAdamReadOnlyStudy(submitted):null;','  const qualifiedRemoval=chartReadingDock?.isOpen()?')}

 ${take('  if(adamSameScenarioDrawing(submitted))return;','  const saved=chartReadingDock?.isOpen()?')}
 const input=submitted;
 ${take('  const breakExplanation=chartReadingDock?.isOpen()?readAdamBreakExplanation(input,','  const breakRow=chartReadingDock?.isOpen()?')}
 const fromAdam=true,compatibleScope=true;
 ${take('  if(fromAdam&&runAdamReferencedStudyDrawing(input,compatibleScope))return;', '  const remembered=fromAdam&&compatibleScope?').replace('input,compatibleScope','submitted,compatibleScope')}
 replyAdam('Açık, adlı komut');
}
document.querySelector('form').onsubmit=e=>{e.preventDefault();ask(document.querySelector('form input').value);};
window.fixture={
 reset(verified=true){
  name='BTC/USD';source='Kraken';chartOffset=0;marketRevision=0;request=1;paired=false;proof=true;mark=drawing;drawn=[];
  bars.length=3;bars[2]=[900,120,123,118,121];
  chartQuestion=verified?{study:'fvg',studyReference:currentAdamChartDrawingProof(bars,mark,true)}:null;
 },
 change(which){
  if(which==='symbol')name='XAU/USD';
  if(which==='provider')source='biquote';
  if(which==='pan')chartOffset=1;
  if(which==='reload')request++;
  if(which==='revision')marketRevision++;
  if(which==='replace')mark=replacement;
  if(which==='candle')bars.push([1200,122,126,120,124]);
  if(which==='close')bars[2]=[900,120,123,118,122];
  if(which==='pair')paired=true;
  if(which==='unconfirmed')proof=false;
 },
 focusBreak(){
   const openAt=bars[2][0],row=actualBreak(analysis.marks[1],bars,300);
   chartQuestion={focusedBreakProof:pinAdamFocusedBreak(focusedBreakProofScope(openAt),openAt,row)};
 },
 drawn:()=>drawn
};
window.fixture.reset();document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.js$/.test(path))return res.writeHead(404).end();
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
  const input=page.getByLabel('Mesaj'),answer=page.locator('output');
  const ask=async text=>{await input.fill(text);await input.press('Enter');};
  const fixture=(action,value)=>page.evaluate(([a,v])=>window.fixture[a](v),[action,value]);
  await ask('Bunu grafikte çiz');assert.equal(await answer.textContent(),'Çizildi');
  assert.deepEqual(await fixture('drawn'),[['fvg',118,'FVG',0,112]]);
  for(const change of ['symbol','provider','pan','reload','revision','replace','candle','close','pair','unconfirmed']){
   await fixture('reset',true);await fixture('change',change);await ask('Bunu grafikte çiz');
   assert.match(await answer.textContent(),/doğrulayamadım.*Bir şey çizmedim/,change);
   assert.deepEqual(await fixture('drawn'),[],change);
  }
  await fixture('reset',false);await ask('Onu işaretle');assert.match(await answer.textContent(),/Bir şey çizmedim/);
  await ask('FVG çiz');assert.equal(await answer.textContent(),'Açık, adlı komut');
  await fixture('reset',false);await ask('Çizmeden son FVG nerede?');
  assert.match(await answer.textContent(),/FVG · 112 – 118 · yukarı · Mum kapanışı: 1200/);
  assert.deepEqual(await fixture('drawn'),[]);
  await ask('Grafiği değiştirmeden son BOS nerede?');
  assert.match(await answer.textContent(),/BOS · 112 · yukarı · Mum kapanışı: 1200/);
  assert.deepEqual(await fixture('drawn'),[]);
  await ask('Çizmeden son FVG’yi grafikte çiz');
  assert.match(await answer.textContent(),/Grafiği değiştirmedim/);
  assert.deepEqual(await fixture('drawn'),[]);
  await fixture('change','replace');await ask('Sadece son FVG nerede, çizmeden söyle');
  assert.match(await answer.textContent(),/doğrulayamadım.*Bir şey çizmedim/);
  await fixture('change','pair');await ask('Grafiğe dokunmadan son BOS nerede?');
  assert.match(await answer.textContent(),/yüklü mumları doğrulayamıyorum/);
  assert.deepEqual(await fixture('drawn'),[]);
  await fixture('reset',false);await fixture('focusBreak');
  await ask('Kırılım teyitli mi, yoksa sadece fitil mi?');
  assert.match(await answer.textContent(),/mum kapanışıyla teyit edildi/);
  assert.match(await answer.textContent(),/Önceki kapanış: 111\s+Teyit kapanışı: 121/);
  assert.deepEqual(await fixture('drawn'),[]);
  await ask('Bu CHoCH onaylı mı?');
  assert.match(await answer.textContent(),/doğrulayamadım.*sadece fitil olduğu anlamına gelmez/);
  assert.doesNotMatch(await answer.textContent(),/Teyit kapanışı: 121/);
  await fixture('reset',false);await fixture('focusBreak');await fixture('change','provider');
  await ask('BOS teyitli mi?');
  assert.match(await answer.textContent(),/doğrulayamadım.*sadece fitil olduğu anlamına gelmez/);
  await fixture('reset',false);await ask('Kırılım kapanışla teyitli mi?');
  assert.match(await answer.textContent(),/doğrulayamadım.*sadece fitil olduğu anlamına gelmez/);
  assert.deepEqual(await fixture('drawn'),[]);
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Referenced study drawing requires the same confirmed mark, scope, chart snapshot and candle; memory never authorizes drawing; selected confirmation distinguishes closing proof from an unverified break.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
