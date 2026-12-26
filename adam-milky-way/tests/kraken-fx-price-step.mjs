import assert from 'node:assert/strict';
import {createKrakenFxPriceSteps,readKrakenFxPriceStep,withinFxTipTolerance,fxVerifiedPriceText} from '../src/kraken-fx-price-step.js';
import {readFxChannelDrawing} from '../src/sloped-channel.js';
const btc=['BTC/USD','XBTUSD'], eth=['ETH/USD','ETHUSD'];
const payload={error:[],result:{XXBTZUSD:{altname:'XBTUSD',wsname:'XBT/USD',tick_size:'0.250',pair_decimals:3}}};
const step=readKrakenFxPriceStep(payload,btc);
assert.deepEqual(step,{increment:.25,decimals:2,source:'Kraken',symbol:'BTC/USD'});
for(const [bad,pair=btc] of [
  [payload,['BTC/USD','ETHUSD']],[payload,eth],[payload,['BTC/USD']],
  [{...payload,error:['exception']}],[{...payload,result:{...payload.result,OTHER:{}}}],
  [{...payload,result:{XXBTZUSD:{...payload.result.XXBTZUSD,wsname:'XBT/EUR'}}}],
  [{...payload,result:{XXBTZUSD:{...payload.result.XXBTZUSD,tick_size:'0'}}}],
  [{...payload,result:{XXBTZUSD:{...payload.result.XXBTZUSD,tick_size:'1e-2'}}}],
  [{...payload,result:{XXBTZUSD:{...payload.result.XXBTZUSD,pair_decimals:1}}}],
]) assert.equal(readKrakenFxPriceStep(bad,pair),null);
assert.equal(withinFxTipTolerance(101,101,.10,step),true);
assert.equal(withinFxTipTolerance(101,101.25,.10,step),false,'provider step is not a minimum tolerance');
assert.equal(withinFxTipTolerance(101,101.25,.25,step),true);
assert.equal(withinFxTipTolerance(101,101.25,.25-1e-8,step),false);
assert.equal(withinFxTipTolerance(1010,1012.5,1,{increment:2.5}),false,'price and tick scaling preserves grouping');
assert.equal(withinFxTipTolerance(1010,1012.5,2.5,{increment:2.5}),true);
assert.equal(withinFxTipTolerance(1.9,2,.1,null),false,'no metadata preserves raw comparison');
assert.equal(withinFxTipTolerance(1.9,2,.1,{increment:.1}),true,'decimal noise does not split same-distance ticks');
assert.equal(withinFxTipTolerance(101.04,101.12,.10,step),true,'off-grid historical prices are not rounded to current tick');
assert.equal(fxVerifiedPriceText(120.1,step,'en-US',String),'120.10');
assert.equal(fxVerifiedPriceText(120.1,null,'en-US',String),'120.1');
let now=0,calls=0,finish;
const p=createKrakenFxPriceSteps({now:()=>now,request:(url,options)=>{
  calls++;
  assert.equal(new URL(url).searchParams.get('pair'),'XBTUSD');
  assert.equal(options.credentials,'omit');
  assert.equal(options.redirect,'error');
  return new Promise(resolve=>{finish=resolve;});
}});
const pending=p.warm(btc);
assert.equal(p.warm(btc),pending);
assert.equal(calls,1);assert.equal(p.read(btc),null);
finish(Response.json(payload));
assert.deepEqual(await pending,step);
assert.deepEqual(p.read(btc),step);assert.equal(p.read(eth),null);
assert.equal(await p.warm(['BTC/USD','BTCUSDT']),null);assert.equal(calls,1);
now=3600000;assert.equal(p.read(btc),null);
const next=p.warm(btc);
finish(Response.json({error:['failed']}));
assert.equal(await next,null);
assert.equal(await p.warm(btc),null);assert.equal(calls,2,'bad response is not retried every paint');
let cancelled=false;
const oversized=createKrakenFxPriceSteps({request:async()=>new Response(new ReadableStream({
  start(c){c.enqueue(new Uint8Array(16*1024+1));},cancel(){cancelled=true;},
}))});
assert.equal(await oversized.warm(btc),null);assert.equal(cancelled,true);
const bars=Array.from({length:40},(_,i)=>{
  const p=100+[0,1,0,-1][i%4];
  return [1800057600+i*300,p,p+1,p-1,p];
});
const cutoff=bars.at(-1)[0]+300;
const neutral=readFxChannelDrawing(bars,5,cutoff,{zones:true,events:true});
const provider=readFxChannelDrawing(bars,5,cutoff,{zones:true,events:true,priceStep:step});
assert.deepEqual(provider.priceStep,step);
assert.deepEqual(neutral.levels,provider.levels,'explicit tick does not change unrelated confirmed zones');
assert.equal(neutral.priceStep,undefined,'unverified charts keep the prior calculation and notation');
console.log('FX Kraken step: verified same provider/pair, bounded metadata, exact tolerance without flooring, fallback unchanged.');
