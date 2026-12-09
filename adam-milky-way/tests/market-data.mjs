import assert from 'node:assert/strict';
import { fetchBars, parseMarketCandles, parseOhlcNumber, parseOhlcTime, validBar } from '../src/market.js';
import { parseArchive, parseCandleCsv } from '../src/history.js';

const now = 1_704_070_200;
const stamp = 1_704_067_200;
const candle = (openTime, prices = [100,106,98,104], isOpen = false) =>
  ({ openTime,open:prices[0],high:prices[1],low:prices[2],close:prices[3],isOpen });
assert.equal(parseOhlcTime('2024-01-01T00:00:00Z'),stamp);
assert.equal(parseOhlcTime('2024/01/01 03:00+03:00'),stamp);
assert.equal(parseOhlcTime('2024-01-01T00:00:00.123456789Z'),stamp+.123);
assert.equal(parseOhlcTime('2024-01-01'),stamp);
assert.equal(parseOhlcTime(String(stamp*1000)),stamp);
for (const str of ['2024-02-30T00:00:00Z','2024-13-01','2024-01-01T24:01:00Z','2024-01-01T00:00:60Z','2024-01-01T00:00+15:00','1,704,067,200']) {
  assert(Number.isNaN(parseOhlcTime(str)),str);
}
assert.equal(parseOhlcNumber(' -1,08e-2 ',true),-.0108);
for (const bad of [null, '', ' ', '0x10', '1,2,3', 'Infinity']) assert(Number.isNaN(parseOhlcNumber(bad,true)));
assert.equal(validBar([stamp, , 110, 80, 95]),false);
assert.equal(validBar([stamp,-10,0,-20,-11]),true);

const biquote = parseMarketCandles({ bars:[
  null, candle('invalid'), candle('2024-01-01T00:00:00Z',['100','106','98','104']),
  candle('2024-01-01T00:05:00Z',[null,1,0,.5]),
  candle('2024-01-01T00:10:00Z',[11,12,10,11],true),
  candle('2024-01-01T02:00:00Z'), candle('2024-01-01T00:15:00Z'),
]}, '5', false, now);
assert.deepEqual(biquote,{source:'biquote',series:[[stamp,100,106,98,104],[stamp+900,100,106,98,104]]});
const kraken = parseMarketCandles({ error:[],result:{ XXBTZUSD:[
  [stamp,'100','106','98','104','105','1',16],
  [stamp+300,null,'106','0','104'],
  null,
  [stamp+1200,'102','107','101','106'],
  [stamp+1500,'104','108','101','107'], // provider's current row must not count
],last:stamp+1200 }}, 5, true, now);
assert.deepEqual(kraken,{source:'Kraken',series:[[stamp,100,106,98,104],[stamp+1200,102,107,101,106]]});
assert.throws(()=>parseMarketCandles({result:{X:[],Y:[]}},5,true,now),/No candles/);
assert.throws(()=>parseMarketCandles(null,5,true,now),/No candles/);
assert.throws(()=>parseMarketCandles({bars:[null]},5,false,now),/No closed candles/);
assert.throws(()=>parseMarketCandles({bars:[candle(stamp)]},'1',false,now),/Unsupported market interval/);

const header='time,open,high,low,close\n';
assert.deepEqual(parseCandleCsv(header+'2024-01-01T03:00:00+03:00,100,106,98,104',1),[[stamp,100,106,98,104]]);
assert.throws(()=>parseCandleCsv(header+'2024-02-30T00:00:00Z,100,106,98,104',1),error=>error.message==='row'&&error.row===2);
assert.throws(()=>parseCandleCsv(header+'2024-01-01T00:00:00Z,0x10,106,0,104',1),error=>error.message==='row'&&error.row===2);
assert.throws(()=>parseCandleCsv(header+stamp+',100,106,98,104\n'+stamp+',100,106,98,104',1),error=>error.message==='duplicate'&&error.row===3);
assert.throws(()=>parseCandleCsv(header+stamp+',100,106,98,104\n'+(stamp+90)+',100,106,98,104',1),error=>error.message==='interval'&&error.row===3);
assert.equal(parseArchive(header+Array.from({length:36},(_,i)=>(stamp+i*60)+',100,106,98,104').join('\n'),1).length,36);
const saved=globalThis.fetch;
let requests=0;
globalThis.fetch=async function(url,{signal}){
  requests++;
  assert(url.startsWith('https://biquote.io/api/XAUUSD/ohlc?'));
  assert.equal(new URL(url).searchParams.get('interval'),'1h');
  assert(signal instanceof AbortSignal);
  return {ok:true,async json(){return {symbol:'XAUUSD',interval:'1h',bars:[candle('2024-01-01T00:00:00Z')]};}};
};
try {
  await assert.rejects(fetchBars(['XAU/USD',false],'1'),/Unsupported market interval/);
  assert.equal(requests,0);
  assert.equal((await fetchBars(['XAU/USD',false],'60',new AbortController().signal)).source,'biquote');
  assert.equal(requests,1);
} finally {globalThis.fetch=saved;}
console.log('Market data: committed candle parsing, invalid-row isolation, scope and strict OHLC/CSV time passed.');
