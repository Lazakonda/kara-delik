import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {liquidityZoneMarks,liquidityZones} from '../src/liquidity-zones.js';
import {readGreyZoneQuestion} from '../src/adam-layer-command.js';

const source=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
function take(a,b){
  const i=source.indexOf(a),j=source.indexOf(b,i+1);
  assert(i>=0&&j>i);return source.slice(i,j);
}
// Exercise the actual chat answer. No application or trading actions exist here.
const reply=new Function('liquidityZoneMarks','liquidityZones','phrase','timeLabel',
  'data','chartOffset','analysis','chartQuestion','status','Date',
  take('function historicalLiquidityMarks(', 'function activeAdamLayerControl(')+
  'const marketRevision=1,chartWindow=()=>30,chartRightSlots=0,replayEnd=null,loadedInterval=5;'+
  'const adamLayerOwner=()=>1,currentAdamNamedLayerStatus=()=>({kind:status}),priceText=String;'+
  'const revealed=()=>data;let result;function present(value){result=value;}function run(){'+
  take('  if(chartQuestion.greyHelp){','  if(chartQuestion.layerCommandResult){')+
  '}run();return result;');

const data=Array.from({length:32},(_,i)=>[(i+1)*300,92,94,90,92]);
const label=t=>new Date(t*1000).toISOString()+' UTC';
for(const tr of [true,false])for(const detail of [true,false]){
  const q=detail?(tr?'gri detay':'grey zone details'):(tr?'gri neden yok?':'why are grey zones missing?');
  const phrase=(en,tu)=>tr?tu:en;
  const ask=(rows,end=rows.length,status='on',owner=1)=>{
    const question={greyHelp:readGreyZoneQuestion(q),greyOwner:owner};
    assert.equal(question.greyHelp,detail?'detail':'visibility');
    // An unverified or panned view may have no current marks.
    return reply(liquidityZoneMarks,liquidityZones,phrase,label,rows,rows.length-end,
      {marks:[]},question,status,{now:()=>1800000000000});
  };
  assert.match(ask(data),tr?/Aralık çizgileri/:/Range lines/);
  assert.match(ask(data,9),tr?/en az 12 mum.*: 9/:/at least 12 candles.*: 9/);
  assert.doesNotMatch(ask(data,12),/12 mum|12 candles/);
  const cases=[
    [b=>b.fill(93,1),tr?/Fiyatı hiç değişmeyen/:/no price range/,0],
    [b=>b[0]+=300,tr?/zaman boşluğu/:/time gap/,1],
    [b=>b[0]-=300,tr?/eşleşmiyor/:/do not match/,1],
    [b=>b[1]=NaN,tr?/tutarsız/:/inconsistent/,0],
    [b=>b[3]=100,tr?/tutarsız/:/inconsistent/,0],
    [b=>b[0]=1800000000,tr?/doğrulanamadı/:/not be verified/,0]
  ];
  for(const [change,pattern,count] of cases){
    const rows=structuredClone(data);change(rows.at(-1));
    const before=structuredClone(rows),msg=ask(rows);
    assert.match(msg,pattern);assert(msg.includes(': '+count));
    if(count)assert(msg.includes(label(rows.at(-1)[0]+300)));
    assert.deepEqual(rows,before);
    assert.equal(ask(rows,31),ask(data,31));
    for(const state of ['off','hidden','outside-focus','unavailable'])
      assert.doesNotMatch(ask(rows,rows.length,state),pattern);
    assert.doesNotMatch(ask(rows,rows.length,'on',2),pattern);
  }
  const hole=structuredClone(data);
  hole.splice(27,1);
  const msg=ask(hole);
  assert.match(msg,tr?/zaman boşluğu.*sayısı: 4/s:/time gap.*available: 4/s);
  const bounded=new Proxy(hole.concat(data),{get(rows,k){
    if(typeof k==='string'&&/^\d+$/.test(k))assert(+k<hole.length,'future candle');
    return rows[k];
  }});
  assert.equal(ask(bounded,hole.length),msg);
  const large=Array.from({length:721},(_,i)=>[(i+1)*300,92,94,90,92]);
  large[0].fill(93,1);
  assert.match(ask(large),tr?/Aralık çizgileri/:/Range lines/);
}
console.log('Grey diagnostics: TR/EN chat, short window, flat, gap, order, invalid, right-edge cutoff and layer guards passed.');
