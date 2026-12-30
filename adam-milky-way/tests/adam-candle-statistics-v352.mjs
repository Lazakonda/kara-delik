import assert from 'node:assert/strict';
import {readCandleDirectionQuestion,candleDirectionStats} from '../src/adam-candle-statistics.js';
assert.deepEqual(readCandleDirectionQuestion('Son 20 mumun kaçı yeşil?'),{limit:20,focus:'up'});
assert.deepEqual(readCandleDirectionQuestion('Son 30 mumun yön dağılımı'),{limit:30,focus:null});
assert.deepEqual(readCandleDirectionQuestion('Last 20 closed candles red'),{limit:20,focus:'down'});
for(const [question,expected] of [
  ['Son 20 kapanmış mumun kaçı yeşil?',{limit:20,focus:'up'}],
  ['Son 15 kapanan mumdan kaç tanesi kırmızı?',{limit:15,focus:'down'}],
  ['Son 30 kapanmış mumların yön dağılımı nedir?',{limit:30,focus:null}],
  ['Son 7 mumda kaç yeşil var?',{limit:7,focus:'up'}],
  ['How many of the last 20 closed candles are green?',{limit:20,focus:'up'}],
  ['How many red candles in the last 12?',{limit:12,focus:'down'}],
]){
  assert.deepEqual(readCandleDirectionQuestion(question),expected,question);
}
assert.equal(readCandleDirectionQuestion('“Son 20 kapanmış mumun kaçı yeşil?”'),null);
assert.equal(readCandleDirectionQuestion('Son 20 kapanmış mumun kaçı yeşil ve al'),null);
assert.equal(readCandleDirectionQuestion('Son 300 mumun kaçı yeşil?'),null);
assert.equal(readCandleDirectionQuestion('Son 20 mumun kaçı yeşil ve al'),null);
const bars=[[60,1,2,1,2],[120,2,3,1,1],[180,2,2,2,2],[300,2,1,0,3],[360,1,2,1,2]];
const summary=candleDirectionStats(bars,{limit:8,cadence:60,now:400});
assert.deepEqual(summary,{limit:8,checked:3,invalid:1,open:1,gaps:1,firstOpen:60,lastClose:240,counts:{up:1,down:1,flat:1}});
assert.equal(candleDirectionStats([bars[0],bars[0]],{limit:2,cadence:60,now:400}),null);
assert.equal(candleDirectionStats([], {limit:101,cadence:60,now:400}),null);
console.log('Closed-candle counts: actual sampled size, gaps, invalid and open bars.');
