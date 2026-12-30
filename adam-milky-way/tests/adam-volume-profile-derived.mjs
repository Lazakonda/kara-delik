import assert from 'node:assert/strict';
import {combineChartBars,fetchExtraChartBars} from '../src/chart-periods.js';
import {parseMarketCandles} from '../src/market.js?v=99958';
import {buildCandleVolumeProfile,candleVolume} from '../src/adam-volume-profile.js?v=99904';
import {buildDerivedVolumeProfile,refreshDerivedVolume,derivedCandleVolume} from '../src/adam-volume-profile-derived.js?v=99950';

const stamp=Math.floor(1800000000/86400)*86400;
function payload(base,target,kind='good'){
  const factor=target/base,open=stamp+target*60*16;
  const values=Array.from({length:factor*16+1},(_,i)=>[stamp+i*base*60,'103','109','100','102',i%2?'101':'108',
    (kind==='zero'?'0':i===factor*16?'9000':kind==='revised'&&i===5?'6':'2'),3]);
  if(kind==='missing')values[5][6]='';
  if(kind==='gap')values.splice(factor*2,1);
  if(kind==='conflict'){
    const dup=[...values[5]];dup[6]='6';values.splice(6,0,dup);
  }
  return {error:[],result:{XXBTZUSD:values,last:open}};
}
for(const [base,target] of [[60,120],[240,480],[240,720]]){
  const context={cadence:target*60,now:stamp+16*target*60};
  const source=(kind)=>parseMarketCandles(payload(base,target,kind),String(base),true,context.now).series;
  const build=(kind)=>combineChartBars(source(kind),base,target,{keepKrakenVolume:true});
  const current=build();
  const profile=buildDerivedVolumeProfile(current,context);
  assert.equal(profile.kind,'ready');
  assert.equal(profile.resolution,base);
  assert.equal(profile.sampleCount,16*target/base);
  assert.equal(profile.count,16);
  assert.equal(profile.last,context.now);
  assert.equal(profile.total,profile.sampleCount*2);
  assert.equal(derivedCandleVolume(current[0],context),target/base*2);
  assert.equal(derivedCandleVolume([...current[0]],context),null);
  assert.equal(derivedCandleVolume(current.at(-1),{...context,now:context.now-1}),null);
  const missing=build('missing');
  assert.equal(derivedCandleVolume(missing[Math.floor(5/(target/base))],context),null);
  assert.equal(derivedCandleVolume(build('zero')[0],context),0);
  assert.deepEqual(profile.bins,buildCandleVolumeProfile(source(),{cadence:base*60,now:context.now}).bins);
  assert(current.every(row=>row.length===5&&candleVolume(row)===undefined));
  assert.equal(buildDerivedVolumeProfile(JSON.parse(JSON.stringify(current)),context).kind,'missing-volume');
  assert.equal(buildDerivedVolumeProfile(combineChartBars(source(),base,target),context).kind,'missing-volume');
  assert.equal(buildDerivedVolumeProfile(current,{...context,now:context.now-1}).kind,'unavailable');
  assert.equal(buildDerivedVolumeProfile(build('missing'),context).kind,'missing-volume');
  assert.equal(buildDerivedVolumeProfile(build('conflict'),context).kind,'missing-volume');
  assert.equal(buildDerivedVolumeProfile(build('zero'),context).kind,'empty-volume');
  assert.equal(buildDerivedVolumeProfile(build('gap'),context).kind,'gap');
  assert.equal(refreshDerivedVolume(current,build()),false);
  assert.equal(refreshDerivedVolume(current,build('revised')),true);
  assert.equal(buildDerivedVolumeProfile(current,context).total,profile.total+4);
  assert.equal(refreshDerivedVolume(current,build('missing')),true);
  assert.equal(buildDerivedVolumeProfile(current,context).kind,'missing-volume');
  assert.equal(refreshDerivedVolume(current,build()),true);
  assert.deepEqual(buildDerivedVolumeProfile(current,context),profile);
  const saved=globalThis.fetch;
  try{
    const now=Date.now()/1000, offset=Math.floor(now/context.cadence)*context.cadence-context.now;
    const reply=payload(base,target);
    for(const row of reply.result.XXBTZUSD)row[0]+=offset;
    let requests=0;
    globalThis.fetch=async url=>{
      requests++;
      const parsed=new URL(url);assert.equal(parsed.origin,'https://api.kraken.com');
      assert.equal(parsed.searchParams.get('interval'),String(base));
      return Response.json(reply);
    };
    const feed=await fetchExtraChartBars(['BTC/USD','XBTUSD'],target);
    assert.equal(requests,1);
    assert.equal(buildDerivedVolumeProfile(feed.series,{cadence:context.cadence,now}).total,profile.total);
  }finally{globalThis.fetch=saved;}
}
console.log('Derived Kraken volume uses complete base candles, with safe refresh, gaps, conflicts, source isolation and one fetch.');
