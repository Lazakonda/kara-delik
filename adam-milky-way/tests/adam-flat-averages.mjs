import assert from 'node:assert/strict';
import {averageSeries,crosses,testAverage} from '../src/adam-conversation.js';
import {closedSmaSeries} from '../src/closed-sma-series.js';
import {technicalReport,studyValues} from '../src/adam-technical.js';
import {readFive} from '../src/adam-five.js';

const cfg={cadence:300,now:1760000000,scope:'Fixture',phrase:en=>en,priceText:String,timeLabel:String};
const make=closes=>closes.map((x,i)=>[1700000100+i*300,x,x*1.01,x*.99,x]);
const flat=(n,x)=>Array(n).fill(x);
const request=readFive('Teknik özet ver').steps[0];
const avg=(bars,period,type)=>averageSeries(bars,{...cfg,period,type});
const native=(bars,period)=>closedSmaSeries(bars,{...cfg,period});
const prices=[100,140.55,0.1,0.0004,3350.01,101500.1,1.11557,0.549,398.6];
for(const x of prices){
  const rows=make(flat(120,x)),snapshot=structuredClone(rows),v=studyValues(rows);
  for(const [line,n,y] of [[v.ema20,20,x],[v.ema50,50,x],[v.macd,26,0],[v.signal,34,0],[v.hist,34,0]]){
    assert(line.slice(0,n-1).every(p=>p===null));
    assert(line.slice(n-1).every(p=>p===y));
  }
  for(const type of ['SMA','EMA']){
    const lines=[20,50].map(period=>{
      const line=avg(rows,period,type);
      assert.deepEqual(line,native(rows,period));
      assert(line.slice(period-1).every(p=>p===x));
      return line;
    });
    assert.deepEqual(crosses(...lines),[]);
    for(const periods of [[20],[20,50]]){
      const r=testAverage(rows,{...cfg,type,periods,bps:10});
      for(const part of [r.first,r.last]){
        assert.equal(part.open,false);assert.deepEqual(part.trades,[]);assert.equal(part.net,0);
      }
    }
  }
  for(const tr of [false,true]){
    const r=technicalReport(rows,request,{...cfg,phrase:(en,t)=>tr?t:en});
    assert.match(r.text,tr?/EMA 20 \/ 50  yatay/:/EMA 20 \/ 50  flat/);
    assert.match(r.text,tr?/MACD  0 · çizgi sinyale eşit/:/MACD  0 · line equals signal/);
    assert.doesNotMatch(r.text,/↑|↓|NaN|Infinity/);
    for(const key of ['EMA 20 / 50','MACD'])assert(r.studies.find(s=>s.label===key).points.every(p=>p===0));
  }
  for(const period of [20,50]){
    const moving=make([...Array.from({length:70},(_,i)=>x*(2+i/100)),...flat(period,x)]);
    const m=avg(moving,period,'EMA'),s=avg(moving,period,'SMA');
    assert.equal(s.at(-1),x);assert.deepEqual(s,native(moving,period));
    assert(m.at(-1)>x,'EMA retains history after prices flatten');
    assert.equal(m.at(-1),m.at(-2)+2/(period+1)*(x-m.at(-2)));
    for(const broken of ['gap','invalid']){
      const series=structuredClone(moving);
      if(broken==='invalid')series[69][4]=null;
      else series[69][0]--;
      for(const points of [avg(series,period,'EMA'),avg(series,period,'SMA'),native(series,period)]){
        assert.equal(points.at(-2),null);assert.equal(points.at(-1),x);
      }
    }
  }
  for(const side of [-1,1]){
    const moved=make([...flat(120,x),x*(1+side*1e-10)]);
    const current=studyValues(moved);
    assert.deepEqual(current.ema50.slice(0,-1),v.ema50);
    assert.equal(Math.sign(current.ema20.at(-1)-current.ema50.at(-1)),side);
    assert.equal(Math.sign(current.hist.at(-1)),side);
    for(const type of ['EMA','SMA']){
      const lines=[20,50].map(n=>avg(moved,n,type));
      assert.deepEqual(crosses(...lines),[[120,side]]);
      assert.equal(Math.sign(lines[0].at(-1)-lines[1].at(-1)),side);
    }
    const open=moved.at(-1)[0]+1;
    assert.deepEqual(technicalReport(moved,request,{...cfg,now:open}),technicalReport(rows,request,cfg));
  }
  assert.deepEqual(rows,snapshot);
}
console.log('Flat-close EMA, SMA, MACD: exact seeds, mixed snapshots, separate history, gaps, small moves and closed-only backtests passed.');
