import assert from 'node:assert/strict';
import {attachCandleVolume,buildCandleVolumeProfile} from '../src/adam-volume-profile.js?v=99904';
import {buildMinuteVolumeProfile,readMinuteVolumeSubview} from '../src/adam-volume-profile-minute.js';
const first=1_700_000_100, end=first+3600, now=end+120;
const base=[],minutes=[];
for(let i=0;i<12;i++){
  const t=first+i*300,b=[t,101,104,100,102];
  attachCandleVolume(b,101.8,5);
  base.push(b);
  for(let j=0;j<5;j++) minutes.push([t+j*60,'101','104','100','102',j%2?'103.0':'101.0','1',3]);
}
minutes.push([end,'101','104','100','102','102','999999',999]);
const data={error:[],result:{XXBTZUSD:minutes,last:String(end)}};
const run=(p=data, opts={})=>buildMinuteVolumeProfile(base,p,{pair:'XBTUSD',now,...opts});
const vp=run(), baseline=buildCandleVolumeProfile(base,{cadence:300,now});
assert.equal(vp?.kind,'ready');
assert.equal(vp.total,baseline.total);
assert.equal(vp.sampleCount,60);
assert.equal(vp.count,12);
assert.equal(readMinuteVolumeSubview(vp,base.slice(),now),vp);
assert.equal(readMinuteVolumeSubview(vp,base.slice(1),now),null);
assert.equal(readMinuteVolumeSubview(vp,base.map(x=>[...x]),now),null);
assert.equal(readMinuteVolumeSubview(vp,base,NaN),null);
for(const key of ['lo','hi','first','last','size'])assert.equal(vp[key],baseline[key]);
assert.notDeepEqual(vp.bins,baseline.bins);
assert.equal(run(data,{now:end-1}),null);
assert.equal(run(data,{pair:'ETHUSD'}),null);
for(const damage of [
  a=>a.splice(12,1),a=>a.push(a[2]),a=>a.splice(18,1,a[17]),
  a=>a[4][6]='1.01',a=>a[5][2]='105',a=>a[6][5]='100000',a=>a[0][5]='104.0',a=>a[0][5]='101',
  a=>a[2][1]='1,01',a=>a[7][7]=0,a=>a.at(-1)[0]=end-60,
  a=>a.pop()
]){
  const bad=structuredClone(data);damage(bad.result.XXBTZUSD);assert.equal(run(bad),null);
}
const oldHigh=base[5][2];
base[5][2]=oldHigh+.1;
assert.equal(readMinuteVolumeSubview(vp,base,now),null);
base[5][2]=oldHigh;
assert.equal(readMinuteVolumeSubview(vp,base,now),vp);
attachCandleVolume(base[7],101.9,5);
assert.equal(run()?.kind,'ready','one displayed precision unit from rounding remains accepted');
assert.equal(readMinuteVolumeSubview(vp,base,now),null);
console.log('VP minute reconciliation passed (complete window, identity, OHLC/volume, committed boundary, malformed/duplicate/missing)');
