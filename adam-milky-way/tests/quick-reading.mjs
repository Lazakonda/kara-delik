import assert from 'node:assert/strict';
import { parseQuickReading } from '../src/quick-reading.js';
const symbols = ['XAU/USD','XAG/USD','BTC/USD','EUR/JPY','USD/TRY','EUR/TRY','NVDA'].map(name => ({ name, code: name.replace('/','') }));
function check(text, name, interval) {
  const result = parseQuickReading(text, symbols);
  assert.equal(result.instrument?.name, name, text);
  assert.equal(result.interval, interval, text);
}
check('Altın 4 saatlik', 'XAU/USD', '240');
check('  XAUUSDm H1  ', 'XAU/USD', '60');
check('  XAU / USD H1  ', 'XAU/USD', '60');
check('BTC/USD 5 dk', 'BTC/USD', '5');
check('EURJPY', 'EUR/JPY', '60');
check('dolar', 'USD/TRY', '60');
check('NVDA', 'NVDA', '60');
check('euro', 'EUR/TRY', '60');
for (const [input,error] of [['', 'empty'],['merhaba','unknown'],['FOO/USD','unknown'],['LTCUSD','unknown'],
  ['EURJPY ile BTC','multiple'],['XAUUSD M15','timeframe'],['XAUUSD M1','timeframe'],['XAUUSD H1 H4','timeframe']]) {
  assert.equal(parseQuickReading(input,symbols).error,error,input);
}
console.log('Quick reading recognizes symbols, Turkish names and timeframes without falling back to another instrument.');
