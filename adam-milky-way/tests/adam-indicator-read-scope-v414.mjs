import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {adamSmaEvidence,formatAdamSmaReading} from '../src/adam-sma-reading.js';
import {adamSmaCrossEvidence,formatAdamSmaCross} from '../src/adam-sma-cross-reading.js';
import {adamRsiAtrEvidence,formatAdamRsiAtrReading} from '../src/adam-rsi-atr-reading.js';
const app=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const code=app.slice(app.indexOf('function currentAdamIndicatorReading('),app.indexOf('function adamPriceAlarmScope('));
let paired=false,compare=false,lens='5',owner='first',nativeTab='one';
const bars=Array.from({length:80},(_,i)=>[300*(i+1),i+2,i+4,i+1,i+3]);
const env={bars,visibleCandleEnd:()=>bars.length,loadedInterval:'5',source:'Kraken',chartBroker:'',view:'bars',state:'ready',
 replayEnd:null,chartOffset:0,currentSymbol:()=>['BTC/USD'],chartTabOwner:()=>owner,adamFxActiveTab:()=>nativeTab,
 pairWorkspace:{isOpen:()=>paired},byId:id=>id==='lens'?{value:lens}:{open:compare},
 chartReadinessEvidence:({last,minutes})=>({kind:'latest',lastClosed:last+minutes*60}),
 Date:{now:()=>1e9},phrase:en=>en,priceText:String,timeLabel:String,format:String,
 adamSmaEvidence,formatAdamSmaReading,adamSmaCrossEvidence,formatAdamSmaCross,adamRsiAtrEvidence,formatAdamRsiAtrReading};
const context=vm.createContext(env);vm.runInContext(code,context);
function read(kind,request){context.kind=kind;context.request=request;return vm.runInContext('currentAdamIndicatorReading(request,kind)',context);}
for(const [kind,req] of [['sma',[20]],['rsiAtr',['rsi','atr']],['cross','recent']]){
 const first=read(kind,req);assert(first.rows?.length);
 paired=true;assert.equal(read(kind,req).rows,null,'paired chart must not answer with primary chart indicator values');paired=false;
 compare=true;assert.equal(read(kind,req).rows,null);compare=false;
 lens='60';assert.equal(read(kind,req).rows,null);lens='5';
 env.state='loading';assert.equal(read(kind,req).rows,null);env.state='ready';
 owner='second';assert.notEqual(read(kind,req).scope,first.scope,'same-symbol tab changes must invalidate receipt');owner='first';
 nativeTab='two';assert.notEqual(read(kind,req).scope,first.scope,'native tab sharing the same series must invalidate the receipt');nativeTab='one';
 assert.deepEqual(read(kind,req).rows,first.rows);
}
console.log('SMA, RSI/ATR and SMA crossing are confined to one ready loaded chart; same-symbol ownership changes invalidate the read.');
