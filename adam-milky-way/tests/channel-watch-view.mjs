import assert from 'node:assert/strict';
import {channelWatchView, channelWatchGeometry} from '../src/channel-watch-view.js';
const a=1800000000,h=300,end=a+9*h;
const sample={state:'active',active:{startsAt:a,knownAt:a+3*h,roof:102,floor:96,
  roofTests:[{firstAt:a+4*h,lastAt:a+5*h,extremeAt:a+5*h,price:102.2,outcome:'rejected'}],
  floorTests:[{firstAt:a+6*h,lastAt:a+6*h,extremeAt:a+6*h,price:95.9,outcome:'touched'}]},
  previous:{startsAt:a-4*h,knownAt:a-2*h,endsAt:a,roof:96,floor:91},
  transition:{branches:[{id:'hold-new',side:'up'},{id:'return-old',side:'down'}]}};
const plain=channelWatchView(sample,{cutoff:end,expanded:false});
assert.equal(plain.lines.length,2);
assert.deepEqual(plain.lines.map(x=>[x.role,x.price,x.start,x.end]),[['roof',102,a,end],['floor',96,a,end]]);
assert.deepEqual(plain.counts,{roof:1,floor:1});
assert.deepEqual(plain.attempts,[]);
assert.deepEqual(plain.branches,[]);
const opened=channelWatchView(sample,{cutoff:end,expanded:true});
assert.equal(opened.lines.length,4);
assert.equal(opened.attempts.length,2);
assert.equal(opened.attempts[0].choseAt,a+5*h);
assert.equal(opened.branches.length,2);
assert(opened.lines.filter(x=>x.historical).every(x=>x.end===a));
assert.equal(channelWatchView(sample,{cutoff:a+2*h}).lines.length,0);
assert.deepEqual(channelWatchView(sample,{cutoff:a+5*h}).counts,{roof:1,floor:0});
assert.deepEqual(channelWatchView({...sample,state:'forming',active:null},{cutoff:end}).lines,[]);
assert.equal(channelWatchView({...sample,state:'forming',active:null},{cutoff:end,expanded:true}).branches.length,2);
assert.equal(channelWatchView({...sample,state:'candle-gap',active:null},{cutoff:end,expanded:true}).lines.length,0,'data gaps cannot show outdated bands');
const marks=channelWatchGeometry(opened,{x:t=>(t-a)/h*20+12,y:p=>150-p,left:12,right:192,top:14,bottom:130});
assert.equal(marks.lines.length,2,'old band ending exactly at visible left edge does not occupy screen');
assert.equal(marks.attempts.length,2);
assert.equal(marks.attempts[0].x,112);
assert.equal(channelWatchGeometry(plain,{x:()=>NaN,y:()=>NaN,left:12,right:192,top:14,bottom:130}).lines.length,0);
console.log('Channel presentation: only two active edges by default; explicit reveal, real candle coordinates, cutoff, clipping, and empty forming/gap states.');
const {mountChannelWatch}=await import('../src/channel-watch-view.js');
class Stub {
  constructor(doc){this.ownerDocument=doc;this.child=[];this.hidden=false;this.open=false;this.listeners={};}
  append(...nodes){this.child.push(...nodes);}
  replaceChildren(...nodes){this.child=nodes;}
  addEventListener(k,fn){this.listeners[k]=fn;}
}
const doc={createElement:()=>new Stub(doc)},host=new Stub(doc),reveals=[];
const ui=mountChannelWatch(host,{onReveal:value=>reveals.push(value)});
const [summary,detail]=host.child[0].child,tr=(_,v)=>v;
const options={identity:'USD',phrase:tr,cutoff:end};
assert.equal(ui.update(sample,options).lines.length,2);
assert.equal(summary.textContent,'Çatı 1 · Zemin 1');
assert.equal(detail.child[2].child.length,0);
host.child[0].open=true;
host.child[0].listeners.toggle();
assert.equal(ui.update(sample,options).lines.length,4);
assert.equal(detail.child[2].child[0].textContent,'Çatı · 1800001500 · 102.2 · geri dönüş');
assert.equal(detail.child[3].child.length,2);
assert.deepEqual(reveals,[true]);
assert.equal(ui.update(sample,{...options,identity:'EUR'}).lines.length,2,'source/symbol changes collapse details');
assert.equal(ui.isOpen(),false);
assert.equal(ui.update({state:'candle-gap'},options),null);
assert.equal(host.child[0].hidden,true);

const {channelWatchMilestones}=await import('../src/channel-watch-view.js');
const transition={breakAt:20,confirmedAt:25,newBandKnownAt:30,returnedAt:45};
assert.deepEqual(channelWatchMilestones({transition},32),[
 {id:'break',at:20},{id:'retest',at:25},{id:'accepted',at:30}
]);
assert.deepEqual(channelWatchMilestones({transition:{breakAt:30,confirmedAt:20,newBandKnownAt:25}},32),[
 {id:'break',at:30}
]);
assert.deepEqual(channelWatchMilestones({transition:{breakAt:20,returnedAt:25}},30),[
 {id:'break',at:20},{id:'returned',at:25}
]);
