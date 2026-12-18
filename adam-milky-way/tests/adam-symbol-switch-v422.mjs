import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {readAdamSymbolSwitch,adamSymbolSwitchReceipt} from '../src/adam-symbol-intent.js';
import {resolveChartQuestion} from '../src/market-search.js';
const code=await readFile(new URL('../src/observatory.js',import.meta.url),'utf8');
const i=code.indexOf('const adamChartSymbolShortcuts='),j=code.indexOf('function adamSymbolSwitchContext(',i);
const instruments=[
 {name:'EUR/USD',code:'EURUSD',aliases:[]},{name:'BTC/USD',code:'XBTUSD',aliases:[]},
 {name:'XAU/USD',code:'XAUUSD',aliases:['altın']},{name:'XAU/EUR',code:'XAUEUR',aliases:['altın']},
 {name:'ETH/USD',code:'ETHUSD',aliases:[]},{name:'EUR/GBP',code:'EURGBP',aliases:[]},{name:'WTI',code:'WTI',aliases:[]},{name:'Brent',code:'BRENT',aliases:[]},{name:'SOL/USD',code:'SOLUSD',aliases:[]},
 {name:'COPPERUSDT',code:'COPPERUSDT',aliases:['bakır']},{name:'XCU/USD',code:'XCUUSD',aliases:['OTC bakır']}];
const instrumentsByName=new Map(instruments.map(item=>[item.name,item]));
const read=new Function('readAdamSymbolSwitch','resolveChartQuestion','instruments','instrumentsByName',code.slice(i,j)+'\nreturn readAdamMarketSwitch;')(readAdamSymbolSwitch,resolveChartQuestion,instruments,instrumentsByName);
for(const [input,name] of [['EURUSD’ye geç','EUR/USD'],['EURUSDye geç','EUR/USD'],['bana grafikte BTC aç','BTC/USD'],['open BTC chart','BTC/USD'],['XAU/USD grafiğini aç','XAU/USD'],['ethereum grafiğine geç','ETH/USD'],['altına geç','XAU/USD'],['eurgbp','EUR/GBP'],['wtı geç','WTI'],['brent geç','Brent']])
 assert.equal(read(input)?.instrument?.name,name,input);
assert.equal(read('altın grafiğini aç').instrument.name,'XAU/USD');
assert.deepEqual(read('bakır grafiğini aç').choices,['COPPERUSDT','XCU/USD']);
assert.equal(read('ZZZUSD’ye geç').kind,'unknown');
for(const x of ['EURUSD’ye geçme','BTC açma','BTC işlem aç','EURUSD aç ve BTC aç','FVG göster','Pine editörünü aç'])assert.equal(read(x),null,x);
const plan={symbol:'EUR/USD',interval:'15',type:'line',layerKey:'["sessions","sma20"]'};
const state={...plan,view:'bars',replay:null,state:'ready',source:'biquote',candles:188};
assert.equal(adamSymbolSwitchReceipt(plan,state),'ready');
assert.equal(adamSymbolSwitchReceipt(plan,{...state,state:'loading',candles:0}),'working');
for(const patch of [{symbol:'XAU/USD'},{interval:'60'},{type:'candles'},{layerKey:'[]'},{replay:1},{view:'image'}])assert.equal(adamSymbolSwitchReceipt(plan,{...state,...patch}),'changed');
for(const patch of [{state:'error'},{source:'CSV'},{candles:0}])assert.equal(adamSymbolSwitchReceipt(plan,{...state,...patch}),'unavailable');
console.log('ADAM symbol intent, installed catalog aliases and closed-candle readiness checks passed.');
