import assert from 'node:assert/strict';
import {scenarioRegime,contextualScenario} from '../src/scenario-regime.js';
const start=1700002800; assert.equal(start%3600,0);
const width=3600;
const make=(f,n=25)=>Array.from({length:n*12},(_,i)=>{
 const c=f(Math.floor(i/12));return [start+300*i,c,c+.1,c-.1,c];
});
const cutoff=start+24*width;
const up=make(i=>100+.25*i),down=make(i=>100-.25*i),side=make(i=>100+(i%2)*.5);
const ctx=scenarioRegime(up,5,cutoff+299);
assert.equal(ctx.asOf,cutoff);
assert.deepEqual(ctx,scenarioRegime(up.slice(0,288),5,cutoff),'ignore the unfinished hourly bucket');
assert.deepEqual(ctx,scenarioRegime(up.map((b,i)=>i<288?b:[b[0],NaN,NaN,NaN,NaN]),5,cutoff),'never read future prices');
assert.equal(ctx.kind,'trend');assert.equal(ctx.dir,1);
assert.equal(scenarioRegime(down,5,cutoff).dir,-1);
const range=scenarioRegime(side,5,cutoff);
assert.equal(range.kind,'range');
assert.equal(contextualScenario({direction:1,mode:'breakout'},ctx),'matches');
assert.equal(contextualScenario({direction:-1,mode:'pullback'},ctx),'different-regime');
assert.equal(contextualScenario({direction:1,mode:'range-up'},range),'matches');
assert.equal(contextualScenario({direction:1,mode:'range-up'},ctx),'different-regime');
assert.equal(scenarioRegime(up.filter((_,i)=>i!==58),5,cutoff),null);
assert.equal(scenarioRegime(up,5,cutoff-1),null);
console.log('Context adapts to higher timeframe trend/range; rejects gaps and uses no partial or future candles.');
const {mountStructureContext}=await import('../src/structure-context-view.js');
class El {
  constructor(){this.children=[];}
  append(...nodes){this.children.push(...nodes);}
  after(node){this.panel=node;}
}
const anchor=new El();anchor.ownerDocument={createElement:()=>new El()};
const show=mountStructureContext(anchor,{phrase:(_en,tr)=>tr});
const opts={intervalMinutes:5,source:'Kraken',verified:true,now:cutoff};
show(up,opts);
assert.match(anchor.panel.children[0].textContent,/Yükseliş trendi/);
assert.match(anchor.panel.children[2].textContent,/Piyasa modu \(1 sa\)/);
assert.match(anchor.panel.children[2].textContent,/TP\/SL ve teyit kuralları değişmez/);
show(side,opts);
assert.match(anchor.panel.children[0].textContent,/Yatay piyasa/);
show(up.filter((_,i)=>i!==58),opts);
assert.match(anchor.panel.children[2].textContent,/üst zaman dilimi mumu yetersiz/);
show(up,{...opts,verified:false});
assert(anchor.panel.hidden);
