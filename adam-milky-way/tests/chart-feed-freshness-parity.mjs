import assert from 'node:assert/strict';
import {describeMarketReadiness} from '../src/market-readiness.js';
import {describeTradeFeedContext} from '../src/trade-feed-context.js';

const now=1_800_000_000;
for(const interval of [5,60,240]){
  const span=interval*60;
  for(const source of ['biquote','Kraken']){
    for(const extra of [-1,0,1]){
      const age=span+120+extra;
      const lastOpen=now-age-span;
      const bars=Array.from({length:24},(_,i)=>[lastOpen-(23-i)*span,100,102,99,101]);
      const chart={source,interval,lastOpen,now,fetchedAt:now-1,state:'ready',view:'bars',online:true};
      const details=describeMarketReadiness(chart);
      const trade=describeTradeFeedContext({...chart,bars});
      assert.equal(trade.kind,extra>0?'stale':'ready');
      assert.equal(details.kind,extra>0?'stale':'latest',`${source} ${interval}m at ${age}s: chart should agree with the scan's closed-candle age`);
      assert.equal(details.fetchedAt,now-1,'a recent receipt does not make the candle current');
      assert.equal(describeMarketReadiness({...chart,replay:true}).kind,'replay');
      assert.equal(describeMarketReadiness({...chart,source:'CSV'}).kind,'archive');
      assert.equal(describeMarketReadiness({...chart,online:false}).kind,'offline');
      if(source==='biquote')assert.equal(describeMarketReadiness({...chart,marketState:'closed',sessionCheckedAt:now-1}).kind,'closed');
    }
  }
}
console.log('Chart and scanner freshness agree at the exact boundary, from 5m to 4h; archive, replay, offline and closed sessions unchanged.');
