import assert from 'node:assert/strict';
import { readImageIdentity, imageIdentityScope, imageIdentityEvidence } from '../src/image-identity.js';
import { scanNextStep } from '../src/scan-review.js';
const instruments=[{code:'XAUUSD',name:'XAU/USD'},{code:'BTCUSD',name:'BTC/USD'},{code:'EURUSD',name:'EUR/USD'}];
const parse=text=>readImageIdentity(text,instruments);
for(const [text,symbol,interval] of [
 ['BTCUSDm, H4\nBitcojn vs US Dollar','BTC/USD','240'],
 ['XAUUSDm » H4\nGold vs US Dollar\nM1 M5 M30','XAU/USD','240'],
 ['XAUUSDOm + H1\nGold vs US Dollar','XAU/USD','60'],
 ['XAUUSDOMm ¢ M1\n\nGold vs US Dollar','XAU/USD','1'],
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
const toolbarOnly=parse('Quotes M5\nXAUUSD\nGold vs US Dollar');
assert.equal(toolbarOnly.candidateMinutes,5);
assert.equal(toolbarOnly.minutes,null);
assert.deepEqual(imageIdentityScope(toolbarOnly,'',''),{symbol:'XAU/USD',interval:''});
assert.deepEqual(imageIdentityScope(toolbarOnly,'','5'),{symbol:'XAU/USD',interval:'5'});
const twoSymbols=parse('BTCUSD\nXAUUSD H1');
assert(twoSymbols.ambiguous);
assert.equal(twoSymbols.candidateMinutes,60);
assert.deepEqual(imageIdentityScope(twoSymbols,'BTC/USD',''),{symbol:'BTC/USD',interval:''});
assert.deepEqual(imageIdentityScope(twoSymbols,'BTC/USD','240'),{symbol:'BTC/USD',interval:'240'});
const bound=parse('XAUUSD H1\nQuotes M5');
assert.deepEqual(imageIdentityScope(bound,'XAU/USD',''),{symbol:'XAU/USD',interval:'60'});
assert.deepEqual(imageIdentityScope(bound,'BTC/USD',''),{symbol:'BTC/USD',interval:''});
assert.deepEqual(imageIdentityScope(parse('M5'),'XAU/USD',''),{symbol:'XAU/USD',interval:''});
assert.equal(parse('Quotes M15\nXAUUSD').unsupported,false);
assert.equal(parse('XAUUSDOm H1\nAccount / menu\nGold vs US Dollar').minutes,null);
assert.equal(parse('XAUUOOm M1\nGold vs US Dollar').minutes,null); // too many ticker mismatches
assert.equal(parse('XAUUSDOm H1\nGold vs US Dollar\nBTCUSD').minutes,null); // two symbols still require confirmation

console.log('MT5 header fixtures: attached H1, broker suffix, menu noise, conflicts and manual override; no active chart fallback.');
assert.deepEqual(imageIdentityEvidence(conflict,'',''),{symbolReading:'image',timeframeReading:'conflict'});
assert.deepEqual(imageIdentityEvidence(parse('BTCUSD\nXAUUSD H1'),'',''),{symbolReading:'conflict',timeframeReading:'unbound'});
assert.deepEqual(imageIdentityEvidence(toolbarOnly,'',''),{symbolReading:'image',timeframeReading:'unbound'});
assert.deepEqual(imageIdentityEvidence(bound,'BTC/USD',''),{symbolReading:'manual',timeframeReading:'symbol-changed'});
assert.deepEqual(imageIdentityEvidence(bound,'BTC/USD','240'),{symbolReading:'manual',timeframeReading:'manual'});
assert.equal(parse('XAUUSD M15').timeframeReading,'unsupported');

// The market button must use the same effective identity as the comparison,
// including mixed OCR/manual metadata, not the raw OCR instrument.
const {readFile}=await import('node:fs/promises');
const app=await readFile(new URL('../src/observatory.js',import.meta.url),'utf8');
const methods=app.slice(app.indexOf('function selectedImageMarket()'),app.indexOf('function drawImageMatch()'));
let screenshotMarket=bound,view='image',uploadState='',scanPending=false;
const elements=Object.fromEntries(['image-identity','open-image-market','image-identity-label','image-match-symbol','image-match-interval','lens'].map(id=>[id,{value:''}]));
elements.lens.options=[{value:'5'},{value:'60'},{value:'240'}];
const logs=[];
const scope=()=>imageIdentityScope(screenshotMarket,elements['image-match-symbol'].value,elements['image-match-interval'].value);
const run=(name)=>new Function('imageMatchScope','instrumentsByName','byId','phrase','view','screenshotMarket','uploadState','scanPending','selectInstrument',
  methods+';'+name+'();')(scope,new Map(instruments.map(x=>[x.name,x])),id=>elements[id],(_,tr)=>tr,view,screenshotMarket,uploadState,scanPending,
  instrument=>logs.push([instrument.name,elements.lens.value]));
run('openSelectedImageMarket');
elements['image-match-symbol'].value='BTC/USD';
run('updateImageMarketAction');run('openSelectedImageMarket');
assert.equal(elements['open-image-market'].hidden,true);
elements['image-match-interval'].value='240';
run('updateImageMarketAction');run('openSelectedImageMarket');
assert.equal(elements['open-image-market'].hidden,false);
assert.match(elements['image-identity-label'].textContent,/BTC\/USD.*240 dk/);
scanPending=true;run('updateImageMarketAction');run('openSelectedImageMarket');
assert.equal(elements['open-image-market'].disabled,true);
scanPending=false;screenshotMarket=null;run('updateImageMarketAction');run('openSelectedImageMarket');
assert.equal(elements['image-identity'].hidden,false);
assert.deepEqual(logs,[['XAU/USD','60'],['BTC/USD','240'],['BTC/USD','240']]);

elements['image-match-interval'].value='';
run('updateImageMarketAction');
assert.equal(elements['image-identity'].hidden,false,'a manual symbol alone keeps its context visible');
assert.match(elements['image-identity-label'].textContent,/BTC\/USD.*Zaman dilimini seç/);
assert.equal(elements['open-image-market'].hidden,true);
elements['image-match-symbol'].value='';
elements['image-match-interval'].value='240';
run('updateImageMarketAction');
assert.equal(elements['image-identity'].hidden,false);
assert.match(elements['image-identity-label'].textContent,/Sembol seç.*240 dk/);
assert.equal(elements['open-image-market'].hidden,true);
