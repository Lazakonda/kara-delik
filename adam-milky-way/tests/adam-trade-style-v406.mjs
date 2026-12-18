import assert from 'node:assert/strict';
import {readAdamTradeStyle,readAdamStyleInterval,isAdamStyleDraw} from '../src/adam-trade-style.js';
for(const [prompt,style,interval] of [
 ['XAUUSD scalpçıya göre işlem önerisi ver grafikte çiz','scalp','5'],
 ['XAUUSD gün içi işlem planını grafikte çiz','day','60'],
 ['daytarde göre işlem ver','day','60'],
 ['swing’e göre işlem önerisi ver','swing','240'],
])assert.deepEqual([readAdamTradeStyle(prompt)?.id,readAdamTradeStyle(prompt)?.interval],[style,interval]);
assert.equal(readAdamTradeStyle('scalp ve swing işlem önerisi')?.kind,'choose');
assert.equal(readAdamTradeStyle('scalp swing farkı ne'),null);
assert.equal(readAdamTradeStyle('swing işlem planını grafikte çizme'),null);
assert.equal(readAdamTradeStyle('swing işlem istemiyorum'),null);
assert.equal(readAdamStyleInterval('5 dakikada açıkla'),'5');
assert.equal(readAdamStyleInterval('1 saatlik işlem planı'),'60');
assert.equal(readAdamStyleInterval('swing 5 dk mı 4 saat mi'),'ambiguous');
assert.equal(isAdamStyleDraw('gün içi işlem planını grafikte çiz'),true);
assert.equal(isAdamStyleDraw('grafikte çizme'),false);
console.log('Trading style routing for 5m, 1h and 4h; no execution, ambiguous interval and negations withheld.');
