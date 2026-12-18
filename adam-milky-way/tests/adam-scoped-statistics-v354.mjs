import assert from 'node:assert/strict';
import {readScopedAdamStatistic} from '../src/adam-scoped-statistics.js';
const catalog=[
 {name:'BTC/USD',code:'BTCUSD',aliases:['Bitcoin','BTC']},
 {name:'XAU/USD',code:'XAUUSD',aliases:['Altın','Gold']},
 {name:'XCU/USD',code:'XCUUSD',aliases:['Bakır']},
 {name:'COPPERUSDT',code:'COPPERUSDT',aliases:['Bakır']},
];
assert.equal(readScopedAdamStatistic('Son 20 mumun kaçı yeşil?',catalog).kind,'active');
assert.equal(readScopedAdamStatistic('BTC/USD: Son 20 mumun kaçı yeşil?',catalog).symbol,'BTC/USD');
assert.equal(readScopedAdamStatistic('BTCUSD 3 kırmızı günden sonra ne sıklıkla yeşil kapanıyor?',catalog).streak.unit,'days');
assert.equal(readScopedAdamStatistic('Altın, son 20 mumun yön dağılımı',catalog).symbol,'XAU/USD');
assert.equal(readScopedAdamStatistic('Bakır: Son 20 mumun yön dağılımı',catalog).kind,'ambiguous');
assert.equal(readScopedAdamStatistic('Yanlış sembol: Son 20 mumun kaçı yeşil?',catalog).kind,'unknown');
assert.equal(readScopedAdamStatistic('BTC/USD XAU/USD: Son 20 mumun kaçı yeşil?',catalog).kind,'unknown');
assert.equal(readScopedAdamStatistic('BTC/USD: Son 20 mumun kaçı yeşil? Al',catalog),null);
console.log('Named statistical scope is exact, does not silently select another symbol.');
