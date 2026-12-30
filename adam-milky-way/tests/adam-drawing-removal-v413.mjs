import assert from 'node:assert/strict';
import {readAdamChartObjectRemoval,readAdamChartClarification} from '../src/chart-object-catalog.js';
import {createMarketDrawingState} from '../src/manual-market-drawings.js';
for(const text of ['fib grafikten kaldır','Grafikten Fibonacci kaldır!','remove fibonacci from the chart','Fibonacci çizimini sil'])assert.equal(readAdamChartObjectRemoval(text)?.id,'fib',text);
for(const text of ['fib kaldırma','fib kaldır?','fib kaldır ve ok sil','bütün grafikleri sil','EURUSD fib grafikten kaldır'])assert.equal(readAdamChartObjectRemoval(text),null,text);
assert.equal(readAdamChartClarification('grafikte çiz'),'draw');
assert.equal(readAdamChartClarification('obp'),'obp');
let m=createMarketDrawingState();
m.setScope('gold');
for(let i=0;i<2;i++){m.select('fib');m.point({time:1,price:i+2});m.point({time:2,price:i+6});}
m.select('horizontal');m.point({time:1,price:2});
m.select('fib');
assert.equal(m.removeLatest('fib'),'cancelled');
assert.equal(m.get().items.length,3);
assert.equal(m.removeLatest('fib'),'removed');
assert.deepEqual(m.get().items.map(e=>e.kind),['fib','horizontal']);
assert.equal(m.get().items[0].a.price,2);
m.setScope('euro');assert.equal(m.removeLatest('fib'),'absent');
m.setScope('');assert.equal(m.removeLatest('fib'),'unavailable');
assert.equal(m.removeLatest('fib','gold'),'removed');
m.setScope('gold');assert.deepEqual(m.get().items.map(e=>e.kind),['horizontal']);
console.log('ADAM removes only the intended scoped drawing, even if price candles are unavailable.');

// Exercise the actual chat handler with real saved drawings, not a
// reimplementation. During paired/replay/pending/stale scopes no deletion.
const {readFileSync}=await import('node:fs');
const {runInNewContext}=await import('node:vm');
const {marketDrawingScope}=await import('../src/manual-market-drawings.js');
const code=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const start=code.indexOf('    const remove=readAdamChartObjectRemoval(input);'),end=code.indexOf('    const clarification=readAdamChartClarification(input);',start);
assert(start>=0&&end>start);
function removalFixture(){
 const model=createMarketDrawingState(),gold=marketDrawingScope({kind:'bars',status:'ready',source:'biquote',symbol:'XAU/USD',interval:'5'});
 model.setScope(gold);model.select('horizontal');model.point({time:1,price:2});
 const env={marketDrawings:model,marketDrawingScope,readAdamChartObjectRemoval,input:'Yatay çizgi kaldır',
  view:'bars',state:'ready',source:'biquote',symbol:'XAU/USD',loadedInterval:'5',lens:'5',chartBroker:'',replayEnd:null,
  paired:false,compare:false,chartQuestion:null,draw(){},renderChartAnswer(){},
  currentSymbol:()=>[env.symbol],pairWorkspace:{isOpen:()=>env.paired},
  byId:id=>id==='lens'?{value:env.lens}:id==='pair-compare'?{open:env.compare}:null};
 runInNewContext('this.remove=()=>{'+code.slice(start,end)+'}',env);
 return {env,model,gold};
}
for(const patch of [{paired:true},{compare:true},{replayEnd:1},{symbol:'EUR/USD'},{source:'Kraken'},{lens:'60'},{state:'loading'},{state:'error'}]){
 const {env,model}=removalFixture();Object.assign(env,patch);env.remove();
 assert.equal(env.chartQuestion.removeDrawing.result,'unavailable',JSON.stringify(patch));
 assert.equal(model.get().items.length,1,JSON.stringify(patch));
}
{
 const {env,model,gold}=removalFixture();model.setScope('');
 env.remove();assert.equal(env.chartQuestion.removeDrawing.result,'removed');
 model.setScope(gold);assert.equal(model.get().items.length,0);
}
