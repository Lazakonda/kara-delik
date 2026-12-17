import assert from 'node:assert/strict';
import {createChannelChartReader, paintChannelWatch} from '../src/channel-watch-chart.js';
const reader=createChannelChartReader(), t=1800000000, step=300;
const seed=[[95,98,94,96],[96,100,95,98],[98,99,92,94],[94,97,90,93],
 [93,99,92,98],[98,100.1,96,98],[98,99,92,95],[95,97,90.1,94],[94,98,92,96]];
const bars=[...seed,[96,100,95,98],[98,100,95,96]].map((b,i)=>[t+i*step,...b]);
const read={bars,interval:'5',symbol:'TEST/USD',source:'fixture',ready:true,now:t+bars.length*step};
const a=reader(read);
assert(a?.snapshot.active,'qualifying closed band should be available');
assert.deepEqual([a.snapshot.active.roofTests.length,a.snapshot.active.floorTests.length],[1,0]);
assert.equal(reader(read),a,'animation reuses the current closed-bar reading');
assert.deepEqual(reader({...read,bars:[...bars,[read.now,100,150,90,145]]}).snapshot,a.snapshot,
  'open candle cannot change the channel or counters');
for(const override of [{ready:false},{interval:'1'},{source:'CSV'},{symbol:''}]){
  assert.equal(reader({...read,...override}),null);
}
assert.notEqual(reader({...read,source:'other'}).identity,a.identity);
assert.equal(reader({...read,bars:bars.filter((_,i)=>i!==7)}),null,'short post-gap series cannot reuse the old band');
assert.equal(reader({...read,now:t+step*7}),null,'only the visible closed prefix can seed');
const commands=[];
const cx=new Proxy({}, {get:(_,key)=>(...args)=>commands.push([key,...args])});
const plot={x:v=>v,y:v=>v,left:0,right:100,top:0,bottom:100};
const line={role:'roof',price:80,start:20,end:105};
const got=paintChannelWatch(cx,{lines:[line],attempts:[{role:'roof',price:80,choseAt:50}]},plot);
assert.equal(got.lines.length,1);
assert.deepEqual(commands.find(c=>c[0]==='lineTo'),['lineTo',100,80]);
assert(commands.some(c=>c[0]==='arc'),'expanded details can mark a closed-bar test');
console.log('Chart channel reads only closed candles, resets on gaps and isolates source; canvas overlay stays in plot.');
