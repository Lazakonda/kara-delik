import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readAdamLayerCommand as read,canApplyAdamLayer as apply,adamCatalogIndicatorAliases as catalog} from '../src/adam-layer-command.js';
const examples={
 fib:'Fibonacci',fvg:'FVG',ob:'Emir bloğunu',structure:'Yapıyı',breaks:'BOS / CHoCH',liquidity:'Likiditeyi',
 levels:'Giriş / SL / TP katmanını',smt:'SMT',density:'Fiyat temaslarını',channelWatch:'Kanal geçişlerini',
 sma20:'SMA 20',sma50:'SMA 50',sweep:'Likidite süpürmesini',mss:'Yapı değişimi (MSS)',gapLife:'FVG durumunu',
 ote:'OTE bölgesini',sessions:'Seansları',gann:'Gann fanını',prior:'Önceki NY aralığını'
};
assert.deepEqual(Object.keys(examples).sort(),Object.keys(catalog).sort());
const source=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const region=source.slice(source.indexOf('const layerNames = {'),source.indexOf('const lessonKeys'));
const initial=/const layerNames = \{([^}]+)\}/.exec(region)[1];
const extended=/Object\.assign\(layerNames, \{([^}]+)\}/.exec(region)[1];
const labels=t=>[...t.matchAll(/([a-z0-9]+)\s*:\s*\[/gi)].map(m=>m[1]);
const explicit=[...region.matchAll(/layerNames\.([a-z0-9]+)\s*=/gi)].map(m=>m[1]);
assert.deepEqual([...new Set([...labels(initial),...labels(extended),...explicit])].sort(),Object.keys(catalog).sort());
for(const [id,label] of Object.entries(examples)){
 for(const [verb,enabled] of [['aç',true],['kapat',false]]){
  assert.deepEqual(read(label+' '+verb),{id,enabled},label+' '+verb);
  const plan={id,enabled,before:!enabled,scope:'source:A'};
  const control={scope:plan.scope,ready:true,actual:!enabled,before:!enabled,spotlight:false};
  assert(apply(plan,control));
  assert(!apply(plan,{...control,scope:'source:B'}));
  assert(!apply(plan,{...control,actual:enabled}));
 }
}
for(const input of ['Emir aç','FVG durumunu açma','XAUUSD Fibonacci aç','FVG ve OTE aç','Giriş SL TP aç','RSI aç','kâr garantisi aç'])assert.equal(read(input),null,input);
assert.deepEqual(read('Turn off the Gann fan layer'),{id:'gann',enabled:false});
assert.deepEqual(read('Kanal geçişlerini grafikte çiz'),{id:'channelWatch',enabled:true});
console.log('19 catalog controls: enable/disable, scope and guard coverage');

// Native tabs can change without reloading data or changing chartTabOwner.
// A pending confirmation must still belong to the exact tab and provider.
{
 const {createChartTabs}=await import('../src/chart-tabs-state.js');
 const {readLayerState}=await import('../src/adam-layer-command.js');
 const body=source.slice(source.indexOf('function adamLayerScope()'),source.indexOf('function currentAdamCustomSetup()'));
 const scope={symbol:'BTC/USD',interval:'5',type:'candles'},chartTabs=createChartTabs(scope);
 const control=new Function('chartTabs','readLayerState',`
   const currentSymbol=()=>['BTC/USD'],loadedInterval='5',source='Kraken',view='bars',state='ready',bars=[[1,2,3,1,2]];
   const replayEnd=null,chartOffset=0,spotlight=false,enabled=new Set(),chartTabOwner=()=>'unchanged';
   let paired=false,chartBroker='one';
   const pairWorkspace={isOpen:()=>paired},lens={value:'5'},compare={open:false};
   const el={dataset:{layer:'liquidity'},getAttribute:()=> 'false'},layers={querySelectorAll:()=>[el]};
   const byId=id=>({layers,lens,'pair-compare':compare})[id];
   ${body}
   return {read:()=>activeAdamLayerControl('liquidity'),lens,compare,broker:x=>chartBroker=x,pair:x=>paired=x};
 `)(chartTabs,readLayerState);
 const before=control.read(),pending={id:'liquidity',enabled:true,before:false,scope:before.scope};
 const accepts=()=>apply(pending,control.read());
 assert(accepts());
 const original=chartTabs.list()[0].id;
 assert(chartTabs.add(scope));
 assert(!accepts(),'same symbol, timeframe and provider, different native tab');
 assert(chartTabs.commit(chartTabs.stage(original),scope));assert(accepts());
 control.broker('two');assert(!accepts());control.broker('one');
 control.lens.value='15';assert(!accepts());control.lens.value='5';
 control.pair(true);assert(!accepts());control.pair(false);
 control.compare.open=true;assert(!accepts());control.compare.open=false;
 assert(accepts());
 console.log('Pending layer actions match the exact native tab, provider and selected chart.');
}
