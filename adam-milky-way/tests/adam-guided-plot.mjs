import assert from 'node:assert/strict';
import {readWorkspaceAction as parse} from '../src/adam-local.js';
import {structureExamples,isAdamStructureRequest,sameSetup,plotFrame,createGuidedPlayback} from '../src/adam-guided-plot.js';
for(const [a,id] of Object.entries({'günlüğü aç':'journal','grafiği yakınlaştır':'closer','çizgi grafiğe geç':'line',
 '5 dk yap':'period','alan grafiğini aç':'area','arşivi aç':'history','izleme listesini aç':'watch','alarmları aç':'alerts',
 'grafiği mum yap':'candles','5 dakikaya geç':'period','4 saatlik grafik aç':'period','heikin ashi':'heikin',
 'son 120 mumu göster':'count','son mumlara dön':'latest','grafiği sıfırla':'reset'}))assert.equal(parse(a)?.id,id,a);
for(const a of ['yeni alarm kur','pozisyon aç','emir ver','günlüğü açma','izlemeye ekle','günlüğü nasıl açarım','al','sat','sil'])assert.equal(parse(a),null,a);
assert.equal(parse('4 saatlik grafik aç').interval,'240');
assert.equal(isAdamStructureRequest('ict ve smc istiyorum grafikte çiz'),true);
assert.equal(isAdamStructureRequest('ICT/SMC çiz'),true);
assert.equal(isAdamStructureRequest('ICT ve SMC çizme'),false);
assert.equal(isAdamStructureRequest('ICT çiz ve emir ver'),false);
const bars=[[0,98,100,90,96],[60,95,100,95,100],[120,104,111,103,107]];
const marks=[['fvg',103,'FVG',0,100],['breaks',100,'BOS ↑',0,undefined,2]];
const study=b=>structureExamples(marks,b,60,0,3,180);
assert.deepEqual(study(bars).map(x=>x.label),['FVG','BOS']);
assert.equal(study([bars[0],bars[1],[200,...bars[2].slice(1)]]).length,0);
assert.equal(structureExamples(marks,bars,60,0,3,179).length,0);
assert.equal(structureExamples(marks,bars,60,1,3,180).length,0);
const plan={key:'a',scope:'only',levels:{entry:100,stop:110,target:80}};
assert(sameSetup(plan,plan));
assert(!sameSetup(plan,{...plan,scope:'other'}));
assert(!sameSetup(plan,{...plan,levels:null}));
assert(!sameSetup(plan,{...plan,levels:{...plan.levels,stop:101}}));
assert.equal(plotFrame(0,3).space,0);
assert.equal(plotFrame(1250,3).amountAt(0),1);
assert.equal(plotFrame(1250,3).amountAt(2),0);
assert(plotFrame(3000,3).done);
let frame,allow=true,visible=true,done=null;
const g=createGuidedPlayback({allowed:()=>allow,schedule:f=>{frame=f;return 1},cancel:()=>{frame=null},paint:()=>{g.get().visible=visible;}});
const begin=()=>g.start({count:3,finish:v=>done=v});
begin();frame(0);frame(20);g.stop();assert.equal(done,null);assert.equal(frame,null);
allow=false;begin();frame(0);assert.equal(done,true);
allow=true;visible=false;begin();frame(0);assert.equal(done,false);assert.equal(g.get(),null);
console.log('ADAM · workspace actions, drawing evidence, scope, timing, motion and cancellation OK');

const {isAdamClearChart,isAdamAmbiguousClearChart}=await import('../src/adam-guided-plot.js');
for(const command of ['temizle','Temizle grafiği','ADAM, grafiği temizle!','Clear the chart','bütün çizimleri sil'])
  assert.equal(isAdamClearChart(command),true,command);
for(const command of ['grafiği temizleme','grafiği temizle ve işlem aç','çizim arşivini temizle','geçmişi temizle','FX sil','başka grafiği temizle'])
  assert.equal(isAdamClearChart(command),false,command);
for(const command of ['Temizle?', '“Temizle grafiği”', 'Clear chart?', '“Clear the chart”', 'Bütün çizimleri sil?']){
  assert.equal(isAdamClearChart(command),false,command);
  assert.equal(isAdamAmbiguousClearChart(command),true,command);
}
for(const command of ['temizle','Grafiği temizleme?','“Geçmişi temizle”','Grafiği temizle ve işlem aç?'])
  assert.equal(isAdamAmbiguousClearChart(command),false,command);
const identity=JSON.stringify(['XAU/USD','5','biquote','bars',null,'ready',300]);
const fx={identity,group:'fx',ownerKey:'active-chart',watch:{channel:{request:{fx:true}}}};
const ict={identity,group:'structure',ownerKey:'active-chart',examples:[{}]};
allow=false;visible=true;
const add=item=>{g.start({...item,count:1,finish(){}});frame(0);};
add(fx);add(ict);
assert.equal(g.getRetained()?.group,'fx');
assert.equal(g.clearChart(identity,'other-tab'),0);
assert.equal(g.clearChart(identity,'active-chart'),2);
assert.equal(g.get(),null);
assert.equal(g.getRetained(),null);
add(ict);add(fx);
assert.equal(g.getRetained()?.group,'structure');
assert.equal(g.clear('structure',identity),'removed');
assert.equal(g.get()?.group,'fx');
assert.equal(g.getRetained(),null);
