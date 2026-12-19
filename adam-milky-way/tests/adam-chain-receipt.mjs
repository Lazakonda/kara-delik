import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {interpretDialogue} from '../src/adam-dialogue.js';

const file=await readFile(new URL('../src/observatory.js',import.meta.url),'utf8');
function take(start,end){
  const a=file.indexOf(start),b=file.indexOf(end,a+1);
  assert(a>=0&&b>a);
  return file.slice(a,b);
}
const fixture=new Function(`
  let symbol='XAU/USD', loadedInterval='5', source='biquote', chartType='candles', lens='5', chartOffset=0,
    chartBroker='', feedWarning=false, marketRevision=0, request=0, published=[], effects=[], lines=[],
    verifyHook=null, installMode='normal', open=true, painted=[true,true], spotlight='', custom=null, chartQuestion=null;
  const closed=[300,1,3,.5,2];let bars=[closed];
  const phrase=(en,tr)=>tr,currentSymbol=()=>[symbol],byId=()=>({value:lens});
  const chartReadingDock={isOpen:()=>open,response(){},recordVerified(text){lines.push(text);verifyHook?.();}};
  const layerSnapshot=()=>({key:symbol+':'+loadedInterval,custom,ids:[]});
  let adamAverage={get painted(){return painted;}};
  const adamStudyScope=()=>({symbol,interval:loadedInterval,source});
  const canUseChartTabs=()=>!feedWarning&&lens===loadedInterval;
  const chartTabTarget=scope=>scope.symbol==='EUR/USD'?{symbol:['EUR/USD',false]}:
    scope.symbol==='XAU/USD'?{symbol:['XAU/USD',false]}:null;
  const chartTabOwner=()=>JSON.stringify([request,symbol,lens,chartType]);
  const applyAdamRequest=(step,receipt)=>effects.push({step,receipt,symbol,source});
  const replyAdam=text=>published.push(text);
  const adamContext={enabled:()=>false},replayEnd=null,renderChartAnswer=()=>{};
  const answerAdamClosedCandle=receipt=>effects.push({receipt,symbol,kind:'closedCandle'});
  let prepare;
  const readChartTab=()=>new Promise(resolve=>{prepare=resolve;});
  function installChartTab(packet,scope){
    symbol=scope.symbol;lens=loadedInterval=scope.interval;request++;
    bars=installMode==='other-candles'?[...packet.bars]:packet.bars;
    source=installMode==='other-source'?'Kraken':packet.result.source;
    return true;
  }
  function changeIndicators(first){
    custom={type:first.type,periods:first.periods};
    if(installMode==='after-edit')request++;
    if(installMode==='edit-throws')throw Error('render');
    return {changed:true,text:'Gösterge eklendi'};
  }
  ${take('function adamCustomIsVisible(', 'function changeIndicators(')}
  ${take('function adamDialogueOwner(', 'function readAdamDialogue(')}
  ${take('function runAdamDialogue(', 'function liveAdamScenarioProof(')}
  return {run:runAdamDialogue, finish:(kind='ready')=>{
    const candles=[closed];prepare({kind,bars:candles,result:{series:candles,source:'biquote'}});
  },setMode:mode=>installMode=mode, setPaint:value=>painted=value,close:()=>open=false,
  cancel:()=>{chartQuestion.dialogueJob.abort();chartQuestion=null;},change:()=>{symbol='EUR/USD';request++;},
  beforeAction:()=>{verifyHook=()=>request++;},future:()=>{bars=[[Math.floor(Date.now()/1000),1,3,.5,2]];},
  state:()=>({symbol,effects,published,lines,chartQuestion})};
`);
const plan=interpretDialogue('EUR/USD 5 dk aç ve EMA 9 ve 21 kur sonra bunu test et',{},part=>
  part.toLowerCase().includes('eur')?{kind:'resolved',instrument:{name:'EUR/USD'},interval:'5'}:null);
assert.equal(plan.steps.length,2);
const settle=()=>new Promise(resolve=>setImmediate(resolve));
{
  const f=fixture();f.run(plan);assert.equal(f.state().effects.length,0);f.finish();await settle();
  assert.equal(f.state().effects.length,1);assert.equal(f.state().effects[0].symbol,'EUR/USD');
  assert.match(f.state().effects[0].receipt,/EUR\/USD · 5 dk · biquote\nGösterge eklendi/);
  assert.equal(f.state().lines.length,2);
}
for(const mode of ['other-candles','other-source','after-edit','edit-throws']){
  const f=fixture();f.setMode(mode);f.run(plan);f.finish();await settle();
  assert.equal(f.state().effects.length,0,mode);
  assert.match(f.state().published.at(-1),/uygulamadım|durdurdum/);
}
for(const paint of [[],[true],[true,false],Array(2)]){
  const f=fixture();f.setPaint(paint);f.run(plan);f.finish();await settle();
  assert.equal(f.state().effects.length,0);assert.match(f.state().published.at(-1),/Sonraki adım uygulanmadı/);
}
{
  const f=fixture();f.run(plan);f.change();f.finish();await settle();
  assert.equal(f.state().effects.length,0);assert.match(f.state().published.at(-1),/Grafik değişti/);
}
for(const action of ['cancel','close','beforeAction']){
  const f=fixture();f.run(plan);f[action]();f.finish();await settle();assert.equal(f.state().effects.length,0,action);
}
{
  const f=fixture();f.future();f.run({steps:plan.steps});
  assert.equal(f.state().effects.length,0);assert.match(f.state().published.at(-1),/kapanmış mumların doğrulanmasını bekle/);
}
{
  const f=fixture();f.run(plan);f.finish('unavailable');await settle();
  assert.equal(f.state().symbol,'XAU/USD');assert.equal(f.state().effects.length,0);
}
console.log('ADAM chains: only the verified chart and fully painted indicator can continue; cancelled, stale-context and failed loads stop.');

const typed=raw=>interpretDialogue(raw,{},()=>({kind:'resolved',instrument:{name:'EUR/USD'},interval:'5'}));
{
  const f=fixture();f.run(typed('EUR/USD 5 dk aç ve CHoCH czi'));f.finish();await settle();
  const q=f.state().chartQuestion;
  assert.equal(q.name,'EUR/USD');assert.equal(q.pinnedSource,'biquote');
  assert.equal(q.breakFilter,'CHoCH');assert.equal(q.studyDrawing,'requested');assert.equal(q.verifiedStudyOnly,true);
  assert.match(q.actionReceipt,/EUR\/USD · 5 dk · biquote/);
}
{
  const f=fixture();f.run(typed('EUR/USD 5 dk aç ve son kapanan mumu oku'));f.finish();await settle();
  assert.deepEqual(f.state().effects,[{receipt:'EUR/USD · 5 dk · biquote',symbol:'EUR/USD',kind:'closedCandle'}]);
}
