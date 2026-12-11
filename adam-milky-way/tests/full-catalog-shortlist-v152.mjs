import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {forexSymbols,metalSymbols,energySymbols} from '../src/instruments.js';
import {scanShortlist,scanTradeDesk,deferredScanSymbols,refreshScanResult} from '../src/trade-desk.js';
const levels={entry:101,stop:99,target:108};
const at=1800000000;
const candidate=(symbol,ratio,proof=false)=>({symbol,interval:'5',source:'Kraken',kind:'scenario',closedAt:at,
 confirmation:{status:proof?'eligible':'unproven',execution:{ratio},expiresAt:at+600,levels,cost:2}});
const adaptive=(symbol,ratio,extra={})=>({symbol,interval:'5',source:'Kraken',kind:'scenario',closedAt:at,
 adaptiveRead:{trial:'active',levels,remainingRatio:ratio,...extra}});
const setup=[...Array.from({length:12},(_,i)=>candidate('sample-'+i,i+1)),candidate('evidence',1.5,true),
 adaptive('third',10.1),adaptive('too-late',99,{expiry:at+1}),adaptive('managed',100,{trial:'managed',levels:{...levels,management:true}}),
 {symbol:'waiting',kind:'scenario'},{symbol:'error',kind:'unavailable'},candidate('sample-11',5)];
const refreshed=setup.map(r=>refreshScanResult(r,{now:at+10,cost:2}));
const best=scanShortlist(refreshed);
assert.equal(best.length,10);
assert.deepEqual(best.slice(0,5).map(r=>r.symbol),['evidence','sample-11','sample-10','third','sample-9']);
assert.equal(new Set(best.map(x=>x.symbol)).size,10);
assert(!best.some(r=>['too-late','managed','error','waiting'].includes(r.symbol)));
assert.deepEqual(scanShortlist([{symbol:'wait',kind:'scenario'}]),[]);
const terminal=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const catalogSource=terminal.slice(terminal.indexOf('const markets = '),terminal.indexOf('const layerNames'));
const all=[...new Set(vm.runInNewContext(catalogSource+'markets.flatMap(m=>m.symbols.map(s=>s[0]))',{forexSymbols,metalSymbols,energySymbols}))];
assert(all.length>100&&all.includes('AAPL')&&all.includes('NVDA')&&all.includes('MSFT'));
for(const [style,interval] of [['fast','5'],['intraday','60'],['swing','240']]){
 const seen=[];let progress=[];
 const result=await scanTradeDesk(style,[...all,all[0]],async(name,actual)=>{
  seen.push(name);assert.equal(actual,interval);return {source:'Kraken',series:[]};
 },undefined,{allMarkets:true,pace:0,onProgress:(done,total)=>progress=[done,total]});
 assert.deepEqual(seen,all);assert.deepEqual(progress,[all.length,all.length]);
 assert.equal(result.length,all.length);assert(!result.some(row=>row.kind==='scenario'));
}
const unscanned=await scanTradeDesk('fast',all,async name=>{
 if(name===all[0])throw Error('HTTP 429');
 return {source:'Kraken',series:[]};
},undefined,{allMarkets:true,pace:0});
assert.equal(unscanned.length,all.length);
assert.deepEqual(deferredScanSymbols(unscanned),[all[0],...all.slice(2)]);
assert.match(terminal,/otherSymbols:\(\)=>\[\.\.\.instrumentsByName.keys\(\)\]/);
console.log('All chart names across all three cadences; late winners enter top 10; no filler, old entry, duplicate, or forced setup.');
