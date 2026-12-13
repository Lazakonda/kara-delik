import assert from 'node:assert/strict';
import {metalSymbols,energySymbols,forexSymbols,symbolCode} from '../src/instruments.js';
import {marketSearchMatches,resolveChartQuestion} from '../src/market-search.js';
const catalog=[...forexSymbols,...metalSymbols,...energySymbols].map(item=>({
 name:item[0],code:symbolCode(item),aliases:item[4]??[],category:['Piyasa'],
}));
const search=input=>marketSearchMatches(input,catalog);
const ask=input=>resolveChartQuestion(input,catalog);
assert.equal(search('usd').direct,null);
assert(search('usd').matches.length>10);
assert.equal(search('USD-TRY').direct.name,'USD/TRY');
assert.equal(search('bakır').direct,null);
assert.equal(search('COPPERUSDT').direct.name,'COPPERUSDT');
assert.equal(search('xcuusd').direct.name,'XCU/USD');
assert.equal(search('EURJ').direct.name,'EUR/JPY');
assert.equal(ask('XAU USD 4 saat hedef?').instrument.name,'XAU/USD');
assert.equal(ask('altın ne durumda').instrument.name,'XAU/USD');
assert.equal(ask('XAU/USD ve EUR/JPY').choices.length,2);
assert.equal(ask('altın ve gümüş').instrument,null);
assert.equal(ask('ABC/USD TP ne?').unknown,true);
assert.equal(ask('XAU/USD ve ABC/USD').unknown,true);
assert.equal(ask('bakır').instrument,null);
assert.equal(ask('OTC bakır').instrument.name,'XCU/USD');
assert.equal(ask('bakır OTC').instrument.name,'XCU/USD');
assert.equal(ask('COPPERUSDT için SL?').instrument.name,'COPPERUSDT');
assert.equal(ask('hedef ve TP/SL nerede').unknown,undefined);
assert.equal(ask('TASTYXAUEURCODE').instrument,null);
console.log('Search and question: exact pair precedence, safe ambiguous matches, named gold, distinct OTC copper, unknown pairs and TP/SL.');
