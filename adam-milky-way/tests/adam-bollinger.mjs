import assert from 'node:assert/strict';
import {technicalReport,bandSeries} from '../src/adam-technical.js';
import {readFive} from '../src/adam-five.js';
const start=172800,cadence=300;
const config={cadence,now:start+cadence*500,phrase:e=>e,scope:'fixture',priceText:String,timeLabel:String};
const make=closes=>closes.map((x,i)=>[start+i*cadence,x,1.01*x,.99*x,x]);
const req=readFive('Bollinger 20 oku').steps.at(-1);
const inspect=(data,request=req,extra={})=>technicalReport(data,request,{...config,...extra});
const fixed=n=>Array(n).fill(100);
for(const x of [100,0.1,140.55,3350.01,0.0004]){
  const data=make(Array(75).fill(x)),before=structuredClone(data);
  const bands=bandSeries(data,{period:20,...config});
  assert.equal(bands.length,3);
  for(const line of bands){
    assert(line.slice(0,19).every(v=>v===null));
    assert(line.slice(19).every(v=>v===x),'flat prices must not widen from summation drift');
  }
  const single=inspect(data);
  assert(!single.verified);assert(!single.studies?.length);
  assert.match(single.text,/bands coincide.*%B is undefined/);
  assert.doesNotMatch(single.text,/in band|NaN|Infinity/);
  const mixed=inspect(data,readFive('Teknik özet ver').steps[0],{phrase:(_,tr)=>tr});
  assert(mixed.verified);assert.match(mixed.text,/Bantlar çakışıyor.*%B tanımsız/);
  assert.doesNotMatch(mixed.text,/Eksik veri|bant içinde/);
  assert.deepEqual(mixed.studies.map(x=>x.label),['EMA 20 / 50','RSI 14','MACD','ATR 14']);
  assert.deepEqual(data,before);
}
const varied=Array.from({length:40},(_,i)=>100+i%3);
const data=make([...varied,...fixed(24),101,102]);
const until=start+data.length*cadence;
const flat=inspect(data.slice(0,-2));
assert(!flat.studies?.length);assert(!flat.verified);
const single=inspect(data.slice(0,-1));
assert(single.verified);assert(!single.studies.length);assert.match(single.details,/two consecutive readings/);
const two=inspect(data).studies[0];
assert.equal(two.until,until);assert.equal(two.cadence,cadence);
assert.equal(two.points.length,2);
assert.deepEqual(two.points,inspect(data.slice(-21)).studies[0].points);
assert.deepEqual(inspect(data,req,{now:until-1}),single,'open candle must not be used');
const gapped=structuredClone(data);gapped.at(-20)[0]++;
assert.match(inspect(gapped).text,/needed: 20.*available: 19/);
const invalid=structuredClone(data);invalid.at(-15)[3]=0;
assert(!inspect(invalid).verified);
assert(!inspect(data,{...req,periods:{bb:201}}).verified);
assert.equal(inspect(make([...varied,...varied,...varied])).studies[0].points.length,60);
const mixed=inspect(data,readFive('RSI ve Bollinger 20 oku').steps[0]);
assert.deepEqual(mixed.studies.map(s=>[s.label,s.points.length,s.until]),[['RSI 14',52,until],['Bollinger 20',2,until]]);

// Independent integer moments: near-equal large prices must not lose
// their real dispersion or drift across the first flat window.
for(const n of [2,5,14,20,50,200]){
 const request={...req,periods:{bb:n}};
 for(const scale of [2**-18,2**-4]){
   const raw=Array.from({length:n+65},(_,i)=>i*31%97);
   const bars=make(raw.map(v=>1e8+v*scale));
   const {points}=inspect(bars,request).studies[0];
   assert.equal(points.length,60);
   for(let j=0;j<60;j++){
     const end=raw.length-j,sample=raw.slice(end-n,end),sum=sample.reduce((a,v)=>a+v,0);
     const squares=sample.reduce((a,v)=>a+v*v,0);
     const ref=50+25*(n*sample.at(-1)-sum)/Math.sqrt(n*squares-sum*sum);
     assert(Math.abs(points.at(-1-j)-ref)<1e-9);
   }
 }
}
for(const [x,relation] of [[101,'above band'],[99,'below band']]){
  const raw=make([...fixed(20),x]);
  const r=inspect(raw);
  assert.match(r.text,new RegExp(relation));
  assert(r.verified);assert.equal(r.studies.length,0);
}
console.log('Bollinger: coincident bands without invented %B; consecutive plots, gaps, mixed indicators, UTC close and 720 moment checks passed.');

// Compare the actual chart paint inputs with the full closed history.
// The first visible window may need up to period-1 earlier candles, never any later ones.
{
  const {readFileSync}=await import('node:fs');
  const src=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
  const start=src.indexOf('function paintAdamBands('),end=src.indexOf('function guardedLayerCommit(',start);
  assert(start>=0&&end>start);
  const chart=src.slice(start,end);
  const sample=make(Array.from({length:1450},(_,i)=>103.17+Math.sin(i*.047)));
  const now=sample.at(-1)[0]+cadence;
  let cases=0;
  for(const gap of [false,true])for(const period of [2,20,200]){
    const series=structuredClone(sample);
    if(gap)series[1211][0]++;
    for(const [firstVisible,ending] of [[0,11],[3,211],[206,325],[1200,1220],[1212,1295],[1410,1450],[1446,1450]]){
      const rendered=[];
      const calculate=(rows,options)=>{
        assert(rows.length<=ending-firstVisible+period-1);
        assert.equal(rows.at(-1)[0],series[ending-1][0]);
        return bandSeries(rows,options);
      };
      const draw=new Function('bandSeries','loadedInterval','paintClosedSmaLine',chart+';return paintAdamBands;')(
        calculate,'5',(_,line)=>{rendered.push(line);return false;});
      draw(null,{type:'BB',periods:[period]},series,{firstVisible,ending,now});
      assert.deepEqual(rendered,bandSeries(series.slice(0,ending),{period,cadence,now}).map(line=>line.slice(firstVisible)));
      cases++;
    }
  }
  assert.equal(cases,42);
  console.log('Bollinger: 42 native viewport slices match full-history rendering with gaps and warm-up.');
}
