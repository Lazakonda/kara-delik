import assert from 'node:assert/strict';
import {compareBrokerBars,mountBrokerPriceCompare} from '../src/broker-price-compare.js';
import {parseCandleCsv} from '../src/history.js';
const feed=[
  [100,100,103,99,102.1],
  [400,102.1,105,101,103.8],
  [700,103.8,107,103,106.2],
];
const own=[
  [100,100,103,99,102.1],
  [400,102.1,105,101,103.8],
  [700,103.8,107,103.1,106.2], // same close, different low
  [1000,106.2,108,105,107],
];
const result=compareBrokerBars(own,feed,{symbol:'XAU/USD',unitsConfirmed:true,interval:'5'});
assert.equal(result.kind,'ready');assert.equal(result.exact,2);
assert.deepEqual(result.rows.map(x=>x.closedAt),[400,700,1000]);
assert.equal(result.rows[2].difference,0);assert.equal(result.rows[2].exact,false);
assert.equal(compareBrokerBars(own,feed,{symbol:'XCU/USD',interval:5}).rows[0].difference,null);
assert.equal(compareBrokerBars(own,feed,{symbol:'XCU/USD',interval:5}).exact,null);
assert.equal(compareBrokerBars(own,feed,{symbol:'XAU/USD',unitsConfirmed:true,interval:1}).kind,'unsupported');
assert.equal(compareBrokerBars(own,[[370,1,2,1,1],[670,1,2,1,1]],{symbol:'EUR/USD',interval:5}).kind,'no-overlap');
assert.equal(compareBrokerBars(own,feed,{symbol:'XAU/USD',unitsConfirmed:true,interval:5,limit:1}).rows.length,1);
const csv='time,open,high,low,close\n2026-12-08T15:00:00+03:00,100,101,98,99';
const local=parseCandleCsv(csv,60), publicBars=[[Date.parse('2026-12-08T12:00:00Z')/1000,100,101.1,98,100]];
const aligned=compareBrokerBars(local,publicBars,{symbol:'XAU/USD',unitsConfirmed:true,interval:60});
assert.equal(aligned.rows[0].difference,-1);
assert.equal(aligned.rows[0].closedAt,Date.parse('2026-12-08T13:00:00Z')/1000);
console.log('Broker comparison: exact UTC open keys; closed-time display; OHLC vs close; unsupported intervals and unverified copper units.');

const mismatch=compareBrokerBars(own,feed,{symbol:'XAU/USD',interval:5});
assert.equal(mismatch.kind,'unverified-units');
assert.equal(mismatch.rows[0].difference,null);
assert.equal(mismatch.coverage.matched,3);
assert.equal(compareBrokerBars(own,feed,{symbol:'xcuusd',interval:5,unitsConfirmed:true}).kind,'unverified-scale');
assert.equal(compareBrokerBars(own,feed,{symbol:'copper/usdt',interval:5,unitsConfirmed:true}).kind,'unverified-scale');
assert.equal(compareBrokerBars(own,[[1700,1,2,1,1]],{symbol:'XAU/USD',interval:5}).kind,'disjoint');
assert.equal(compareBrokerBars(own,feed,{symbol:'XAU/USD',interval:5,now:699}).rows.length,1);
const complete=compareBrokerBars(own,feed,{symbol:'XAU/USD',interval:5,unitsConfirmed:true});
assert.equal(complete.closeEqual,3);assert.equal(complete.exact,2);
assert.equal(complete.rows[2].differences.close,0);
assert.ok(Math.abs(complete.rows[2].differences.low-.1)<1e-10);
const conflict=compareBrokerBars(own,[...feed,[700,100,103,99,102]],{symbol:'XAU/USD',interval:5,unitsConfirmed:true});
assert.equal(conflict.coverage.excluded,1);
assert.equal(conflict.coverage.matched,2);
assert.deepEqual(compareBrokerBars(own,[...feed].reverse(),{symbol:'XAU/USD',interval:5}).rows.map(x=>x.closedAt),[400,700,1000]);

class CompareNode {
  constructor(tag){this.tag=tag;this.children=[];this.events={};this.hidden=false;this.textContent='';}
  append(...nodes){this.children.push(...nodes);}
  replaceChildren(...nodes){this.children=nodes;}
  setAttribute(){}
  addEventListener(name,cb){this.events[name]=cb;}
  after(node){this.sibling=node;}
}
const oldDocument=globalThis.document;
try{
  globalThis.document={createElement:tag=>new CompareNode(tag)};
  const anchor=new CompareNode('div');
  const time=t=>new Date(t*1000).toISOString();
  const mount=mountBrokerPriceCompare(anchor,{
    phrase:(_,tr)=>tr,format:String,time,
    load:async()=>({source:'biquote',publicSymbol:'XAUUSD',series:[[400,3,5,2,4.25]]}),
  });
  const [_,__,button,latest,status,confirm,details]=anchor.sibling.children;
  assert.equal(anchor.sibling.hidden,true);
  mount({symbol:'XAU/USD',interval:5,broker:'Örnek Broker',series:[[400,3,5,2,4.375]]});
  await button.events.click();
  assert.equal(latest.hidden,false);
  assert.equal(latest.children[1].textContent,time(700));
  const cells=latest.children[2].children.map(el=>el.children.map(child=>child.textContent));
  assert.deepEqual(cells,[['Yerel CSV · Örnek Broker','4.375'],['biquote · XAUUSD','4.25'],['Ham fark · CSV − piyasa','Hesaplanmadı']]);
  assert.match(status.textContent,/doğrula/);
  assert.equal(details.hidden,false);
  assert.match(details.children[0].textContent,/kapsamı/);
  const box=confirm.children[0];
  box.checked=true;box.events.change();
  assert.equal(latest.children[2].children[2].children[1].textContent,'+0.125');
  assert.match(status.textContent,/fiyat türü.*teyit edilmez/);
  assert.equal(details.children[2].children.length,1);
  assert.match(details.children[2].children[0].children[1].textContent,/Açılış: 3 · Tepe: 5 · Dip: 2 · Kapanış: 4.375/);
  assert.match(details.children[2].children[0].children[3].textContent,/Kapanış: \+0.125/);
  mount({symbol:'COPPERUSDT',interval:5,broker:'Örnek Broker',series:[[400,3,5,2,4.375]]});
  await button.events.click();
  assert.equal(confirm.hidden,true);
  assert.match(status.textContent,/bileşik bakır/);
  assert.equal(latest.children[2].children[2].children[1].textContent,'Hesaplanmadı');
  mount(null);assert.equal(anchor.sibling.hidden,true);
}finally{globalThis.document=oldDocument;}
console.log('Mobile broker comparison: latest matched pair/source, withheld or signed difference, disclosure evidence, copper guard and scope reset.');
