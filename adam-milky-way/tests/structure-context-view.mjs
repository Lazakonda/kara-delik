import assert from 'node:assert/strict';
import {readPriorChannel,mountStructureContext} from '../src/structure-context-view.js';
const t=1800000000,span=300;
const base=Array.from({length:20},(_,i)=>[t+i*span,100,103,99,101]);
const close=[t+20*span,102,108,101,104], series=[...base,close];
assert.deepEqual(readPriorChannel(series,5,t+21*span),{upper:103,lower:99,close:104,relation:'above'});
assert.equal(readPriorChannel(series,5,t+21*span-1),null,'never consume an open candle');
assert.equal(readPriorChannel(series.filter((_,i)=>i!==11),5,t+21*span),null,'do not bridge data gaps');
const nextDown=[...base,[t+20*span,100,101,97,98]];
assert.equal(readPriorChannel(nextDown,5,t+21*span).relation,'below');
class El{
 constructor(tag){this.tag=tag;this.children=[];}
 append(...nodes){this.children.push(...nodes);}
 after(node){this.sibling=node;}
}
const anchor=new El('p');anchor.ownerDocument={createElement:t=>new El(t)};
const render=mountStructureContext(anchor,{phrase:(_,tr)=>tr,price:String,time:String});
render(series,{source:'Kraken',intervalMinutes:5,verified:false,now:t+21*span});
assert.equal(anchor.sibling.hidden,true);
render(series,{source:'Kraken',intervalMinutes:5,verified:true,now:t+21*span});
assert.equal(anchor.sibling.hidden,false);
assert.match(anchor.sibling.children[0].textContent,/Grafik yapısı/);
assert.match(anchor.sibling.children[2].textContent,/99 – 103/);
assert.match(anchor.sibling.children[3].textContent,/sinyali veya kazanma oranı değil/);
console.log('Structure context: prior channel excludes current bar, rejects gaps, and keeps unverified candles hidden.');
