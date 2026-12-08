import assert from 'node:assert/strict';
import { parseBrokerCsv, parseBrokerOffset, brokerArchiveKey, isLiveInterval } from '../src/broker-data.js';
import { matchImageSources } from '../src/screenshot-match.js';

assert.equal(parseBrokerOffset('UTC+03:00'), 180);
assert.equal(parseBrokerOffset('-0430'), -270);
assert.equal(parseBrokerOffset('Z'), 0);
for (const wrong of ['+14:01','+2:99','UTC','Europe/Istanbul']) assert.throws(()=>parseBrokerOffset(wrong), /timezone/);
assert.equal(isLiveInterval('1'), false);
assert.equal(isLiveInterval(60), true);
assert.notEqual(brokerArchiveKey('XAU/USD','1','A'),brokerArchiveKey('XAU/USD','1','B'));
assert.equal(brokerArchiveKey('XAU/USD','1',' Exness  Demo '),brokerArchiveKey('XAU/USD','1','exness demo'));

const time = Date.UTC(2026,10,12,10,0)/1000;
const now = time + 61 * 60;
const pattern = i => [100 + i * 1.17,102 + i * 1.17,99 + i * 1.17,101 + i * 1.17];
function mt(sep, { missing = false, duplicate = false, conflict = false } = {}) {
  const head=['<DATE>','<TIME>','<OPEN>','<HIGH>','<LOW>','<CLOSE>','<TICKVOL>'].join(sep);
  const rows=[];
  for(let i=0;i<60;i++) {
    const stamp=new Date((time+i*60+180*60)*1000).toISOString();
    const format=x=>sep===';'?x.toFixed(2).replace('.',','):x.toFixed(2);
    const row=[stamp.slice(0,10).replaceAll('-','.'),stamp.slice(11,19),...pattern(i).map(format),'23'];
    if (!missing || i!==22) rows.push(row);
    if ((duplicate||conflict)&&i===20)rows.push(conflict?[...row.slice(0,6).map((v,j)=>j===5?format(pattern(i)[0]):v),'23']:row);
  }
  return [head,...rows.map(row=>row.join(sep))].join('\n');
}
for(const sep of ['\t',',',';']) {
  const result=parseBrokerCsv(mt(sep,{missing:true,duplicate:true}),1,{offset:180,now,minimum:36,coverage:.75});
  assert.equal(result.series[0][0],time);
  assert.equal(result.quality.count,59);
  assert.equal(result.quality.duplicate,1);
  assert.equal(result.quality.gaps,1);
  assert.equal(result.quality.missing,1);
}
const only = mt('\t').split('\n').slice(1).join('\n');
assert.equal(parseBrokerCsv(only,1,{offset:180,now}).series[0][0],time);
assert.equal(parseBrokerCsv('TIME,OPEN,HIGH,LOW,CLOSE\n2026-11-12T10:00:00Z,100,102,99,101',1,{offset:180,now}).series[0][0],time);
assert.throws(()=>parseBrokerCsv(mt('\t',{conflict:true}),1,{offset:180,now}), error=>error.message==='duplicate' && error.row===23);
assert.throws(()=>parseBrokerCsv(mt('\t'),5,{offset:180,now}), /interval/);
assert.throws(()=>parseBrokerCsv('time,open,high,low,close\n2026-02-30T10:00:00,100,102,99,101',1,{offset:180,now}), error=>error.message==='row'&&error.row===2);
assert.equal(parseBrokerCsv(mt('\t'),1,{offset:180,now:time+59*60+1}).quality.openRows,1);
const {series}=parseBrokerCsv(mt('\t'),1,{offset:180,now});
const expected=series.slice(18,34);
const observed=expected.map(row=>row.slice(1));
const same={label:'Exness Demo',candles:series,sameSource:true};
const other={label:'public series',candles:series.map(([stamp,...rest])=>[stamp-86400,...rest]),sameSource:false};
assert.deepEqual(matchImageSources(observed,[other,same],60).candles,expected);
assert.equal(matchImageSources(observed,[other],60).provenance,'other-source');
assert.equal(matchImageSources(observed,[],60).state,'no-data');
const alternatives={...same,candles:[...series,...series.map(([stamp,...rest])=>[stamp+86400,...rest])]};
let uncertain=matchImageSources(observed,[alternatives,other],60);
assert.equal(uncertain.state,'ambiguous');
assert.equal(uncertain.provenance,'same-source');
assert.equal(uncertain.candidates.length,2);
console.log('Broker CSV / timezone / format / gap / duplicate / source-priority / M1 matching fixtures passed.');
