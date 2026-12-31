import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {forexSymbols,metalSymbols,energySymbols,symbolCode,copperReference} from '../src/instruments.js';
import {marketSearchMatches,resolveChartQuestion} from '../src/market-search.js';
import {readAdamSymbolSwitch} from '../src/adam-symbol-intent.js';
import {readAdamExplicitChartPeriod} from '../src/adam-explicit-chart-period.js';
import {adamChatPhrase} from '../src/adam-chat-phrases.js';
import {correctChartText} from '../src/adam-dialogue.js';

const code=readFileSync('src/observatory.js','utf8');
function take(a,b){
 const i=code.indexOf(a),j=code.indexOf(b,i+1);
 assert(i>=0&&j>i,a);return code.slice(i,j);
}
const scope={forexSymbols,metalSymbols,energySymbols,symbolCode,copperReference,readAdamSymbolSwitch,
 resolveChartQuestion,readAdamExplicitChartPeriod,byId:()=>({options:[{value:'240'}]}),isChartMarketPeriod:()=>true};
const {markets,instruments,read,period}=runInNewContext(
 take('const markets = [','const layerNames =')+
 take('const majorCurrencies =','const knownWorkspaceSymbol')+
 take('const adamChartSymbolShortcuts=','function currentAdamFvgReference(')+
 '({markets,instruments,read:readAdamMarketSwitch,period:readAdamPeriodSwitch})',scope);
const lookup=q=>marketSearchMatches(q,instruments);
const ask=q=>{const input=correctChartText(adamChatPhrase(q));return period(input)??read(input);};
const aliases=[
 ['Bitcoin','BTC/USD'],['BİTCOİN','BTC/USD'],['XBT','BTC/USD'],['XBTUSD','BTC/USD'],['XBT/USD','BTC/USD'],
 ['Ethereum','ETH/USD'],['Solana','SOL/USD'],['NASDAQ 100','NASDAQ 100 CFD'],['Nasdaq100','NASDAQ 100 CFD'],
 ['S&P 500','S&P 500 CFD'],['SP500','S&P 500 CFD'],['Apple','AAPL'],['Microsoft','MSFT'],['NVIDIA','NVDA']
];
for(const [q,name] of aliases){
 const direct=lookup(q).direct;
 assert.equal(direct?.name,name,'picker: '+q);
 const row=markets[direct.group].symbols[direct.symbol];
 assert.equal(row[0],name);assert.equal(direct.code,symbolCode(row));
 for(const cmd of [q+' aç','open '+q+' chart',q+' 4 saat aç']){
  const choice=ask(cmd);
  assert.equal(choice?.instrument?.name,name,cmd);
  assert.equal(choice.instrument.group,direct.group,cmd);
  assert.equal(choice.instrument.symbol,direct.symbol,cmd);
  if(cmd.includes('4 saat'))assert.equal(choice.interval,'240');
 }
}
for(const q of ['BTC/USDT','ETH/USDT','SOL/USDT','XBT/USDT','Bitcoin/USDT','NQ','MNQ','NQH2027','BTC/EUR','XBT/EUR']){
 assert.equal(lookup(q).direct,null,q);
 assert(!ask(q+' aç')?.instrument,q);
}
for(const q of ['Bitcoin açma','Apple veya Microsoft aç','sol kenarı göster','Nasdaq 100 ve Ethereum aç',
 'Bitcoin yerine Ethereum aç','do not open Solana','Nasdaq 100 geçme','BTC ve SP500 4 saat aç']){
 assert(!ask(q)?.instrument,q);
}
for(const q of ['altın','usd','bakır','gümüş'])assert.equal(lookup(q).direct,null,q);
assert.equal(lookup('USTEC').direct.name,'NASDAQ 100 CFD');
assert.equal(lookup('US500').direct.name,'S&P 500 CFD');
assert.equal(instruments.length,167);
for(const item of instruments)assert.equal(lookup(item.name).direct,item,item.name);
console.log('Picker and explicit chart commands agree: 14 names, 42 commands and 167 canonical rows; ambiguous and unsupported targets kept separate.');

// Names shown on the chart and in watch cards use the first two slots;
// lookup-only spellings (such as XBT) must never become localized labels.
const expected=new Map([['BTC/USD','Bitcoin'],['ETH/USD','Ethereum'],['SOL/USD','Solana'],
 ['NASDAQ 100 CFD','NASDAQ 100'],['S&P 500 CFD','S&P 500'],['AAPL','Apple'],['NVDA','NVIDIA'],['MSFT','Microsoft']]);
for(const language of [0,1]){
 const field={replaceChildren(...options){this.list=options;}};
 const context={markets,language,symbolIndex:0,byId:()=>field,Option:function(text){this.text=text;}};
 const fill=runInNewContext(take('function fillSymbols() {','function selectInstrument(')+'fillSymbols',context);
 let total=0;
 for(const [groupIndex,group] of markets.entries()){
  context.groupIndex=groupIndex;fill();
  for(const [i,{text}] of field.list.entries()){
   const name=group.symbols[i][0],alias=lookup(name).direct.aliases;
   assert(!text.includes('undefined'),text);
   if(alias.length)assert(alias[language]?.trim(),name);
   if(expected.has(name))assert.equal(text,name+' · '+expected.get(name));
   total++;
  }
 }
 assert.equal(total,167);
}
console.log('Symbol selector and localized watch labels: all 167 rows in English and Turkish.');
