import assert from 'node:assert/strict';
import {parseMarketCandles} from '../src/market.js';
import {scanFailureReason} from '../src/trade-desk.js';
const t=1800000000, now=t+900;
for(const kraken of [true,false]){
 const candle=(time,close,open=false)=>kraken?[time,100,110,90,close]:{openTime:time,open:100,high:110,low:90,close,isOpen:open};
 const data=(...bars)=>kraken?{result:{XXBTZUSD:[...bars,candle(t+900,103)]}}:{bars};
 const one=candle(t,104), other=candle(t,106), next=candle(t+300,103);
 for(const order of [[one,other],[other,one]])assert.throws(
  ()=>parseMarketCandles(data(...order,next),5,kraken,now),/Conflicting closed candles/);
 assert.deepEqual(parseMarketCandles(data(one,one,next),5,kraken,now).series,[[t,100,110,90,104],[t+300,100,110,90,103]]);
 if(kraken)assert.equal(parseMarketCandles({result:{XXBTZUSD:[next,candle(t+300,109)]}},5,true,now).series[0][4],103);
 else assert.equal(parseMarketCandles(data(next,candle(t+300,109,true)),5,false,now).series[0][4],103);
}
assert.equal(scanFailureReason(new Error('Conflicting closed candles')),'conflicting-candles');
console.log('Kraken and biquote: conflicting duplicates rejected regardless of order; exact duplicates and open rows handled.');
