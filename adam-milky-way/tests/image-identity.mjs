import assert from 'node:assert/strict';
import { readImageIdentity, imageIdentityScope } from '../src/image-identity.js';
import { scanNextStep } from '../src/scan-review.js';
const instruments=[{code:'XAUUSD',name:'XAU/USD'},{code:'BTCUSD',name:'BTC/USD'},{code:'EURUSD',name:'EUR/USD'}];
const parse=text=>readImageIdentity(text,instruments);
for(const [text,symbol,interval] of [
 ['BTCUSDm, H4\nBitcojn vs US Dollar','BTC/USD','240'],
 ['XAUUSDm » H4\nGold vs US Dollar\nM1 M5 M30','XAU/USD','240'],
 ['XAUUSDOm + H1\nGold vs US Dollar','XAU/USD','60'],
 ['XAUUSDm ¢ Hi\nGold vs US Dollar\nXAUUSDH1','XAU/USD','60'],
 ['XAU/USD · 1 SA','XAU/USD','60'],
 ['XAU USDm + M1\nGold vs US Dollar','XAU/USD','1'],
]){
 assert.deepEqual(imageIdentityScope(parse(text),'',''),{symbol,interval},text);
}
const conflict=parse('XAUUSD H1\nXAUUSD M5');
assert(conflict.ambiguous);
assert.equal(imageIdentityScope(conflict,'','').interval,'');
assert.equal(imageIdentityScope(parse('XAUUSD H1\nBTCUSD H1'),'','').symbol,'');
assert.deepEqual(imageIdentityScope(null,'',''),{symbol:'',interval:''});
assert.deepEqual(imageIdentityScope(conflict,'BTC/USD','240'),{symbol:'BTC/USD',interval:'240'});
assert.deepEqual(scanNextStep({bodies:50,structure:true,axis:'auto',resolvedIdentity:false,ambiguousIdentity:true}),['conflicting-identity','identity']);
assert(parse('XAUUSD M15').unsupported);
assert.equal(imageIdentityScope(parse('XAUUSD M15'),'','1').interval,'1');
console.log('MT5 header fixtures: attached H1, broker suffix, menu noise, conflicts and manual override; no active chart fallback.');
