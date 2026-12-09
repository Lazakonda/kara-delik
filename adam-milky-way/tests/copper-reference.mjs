import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {metalSymbols, marketSnapshots, symbolCode, copperReference} from '../src/instruments.js';
import {quoteBasis, formatMarketPrice, readSnapshotQuote} from '../src/quote-integrity.js';
import {fetchBars} from '../src/market.js';
import {readImageIdentity} from '../src/image-identity.js';
import {brokerArchiveKey} from '../src/broker-data.js';
const copper=metalSymbols.find(([name])=>name===copperReference),otc=metalSymbols.find(([name])=>name==='XCU/USD');
assert(copper);assert(otc);
assert(metalSymbols.indexOf(copper)<metalSymbols.indexOf(otc));
assert.equal(symbolCode(copper),'COPPERUSDT');assert.equal(symbolCode(otc),'XCUUSD');
assert(marketSnapshots.metals.includes('COPPERUSDT'));assert(marketSnapshots.metals.includes('XCU/USD'));
assert(copper[4].includes('Bakır'));assert(!otc[4].includes('Bakır'));
assert.notEqual(brokerArchiveKey(copper[0],'60','Broker Test'),brokerArchiveKey(otc[0],'60','Broker Test'));
const all=[copper,otc].map(s=>({name:s[0],code:symbolCode(s)}));
assert.equal(readImageIdentity('XCUUSDm, H4',all).instrument.name,'XCU/USD');
assert.equal(readImageIdentity('COPPER/USDT, H1',all).instrument.name,'COPPERUSDT');
assert.equal(readImageIdentity('COPPERUSDT, H1',all).interval,'60');
assert.equal(readImageIdentity('COPPERUSDT, H1\nXCUUSD, H1',all).instrument,null);
assert.equal(formatMarketPrice(5.6245,copperReference,5.6245,'tr-TR'),'5,6245');
assert.match(quoteBasis(copperReference,'biquote'),/separate from XCUUSD OTC/);
const at=Date.parse('2026-12-09T12:00:00Z');
const snap={symbol:'COPPERUSDT',bid:5.624,ask:5.625,mid:5.6245,timestamp:new Date(at).toISOString()};
assert.equal(readSnapshotQuote(snap,'COPPERUSDT',at).mid,5.6245);
assert.equal(readSnapshotQuote(snap,'XCUUSD',at),null);
const application=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
assert(application.includes("name === copperReference ? 'copperusdt' : name === 'XCU/USD' ? 'xcuusd'"));
assert(application.includes("priceText(bar[4])"));
const original=globalThis.fetch;
try{
  for(const [minutes,label] of [['5','5m'],['60','1h'],['240','4h']]){
    globalThis.fetch=async input=>{
      const url=new URL(input);
      assert.equal(url.pathname,'/api/COPPERUSDT/ohlc');
      assert.equal(url.searchParams.get('interval'),label);
      return {ok:true,json:async()=>({symbol:'COPPERUSDT',interval:label,bars:[
        {openTime:'2026-12-08T08:00:00Z',open:5.623,high:5.631,low:5.62,close:5.6245,isOpen:false},
        {openTime:'2026-12-08T12:00:00Z',open:5.6245,high:5.64,low:5.61,close:5.6385,isOpen:true},
      ]})};
    };
    const result=await fetchBars(copper,minutes);
    assert.equal(result.series.length,1);
    assert.equal(result.series.at(-1)[4],5.6245);
  }
}finally{globalThis.fetch=original;}
console.log('Copper reference: independent chart, snapshot, screenshot identity and archive; 5m/H1/H4 routing and four decimals.');
