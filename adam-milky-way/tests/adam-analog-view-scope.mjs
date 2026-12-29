import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isAdamHistoricalAnalogs} from '../src/adam-history-summary.js';
const source=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const start=source.indexOf("  if(chartReadingDock?.isOpen()&&isAdamHistoricalAnalogs(rawMessage)){");
const end=source.indexOf("  if(chartReadingDock?.isOpen()&&isAdamClearChart(rawMessage)){",start);
assert.ok(start>=0&&end>start);
const run=new Function('isAdamHistoricalAnalogs',`
  const chartReadingDock={isOpen:()=>true},rawMessage='Geçmişe bak',source='Kraken',loadedInterval='5';
  const adamFxActiveTab=()=>'A',currentSymbol=()=>['BTC/USD'],adamAnalogScope=(...x)=>JSON.stringify(x);
  const phrase=(_en,tr)=>tr,format=String,timeLabel=String,language='tr';
  const ref={rows:[]},adamAnalogReferences=new Map([[adamAnalogScope('A','BTC/USD','Kraken','5'),ref]]);
  let text,calls=0;
  const scenarioHistoricalAnalogs=()=>{calls++;return {};};
  const formatAdamHistoricalAnalogs=()=>'verified-current-snapshot';
  const replyAdam=t=>{text=t;};
  function send({view='bars',replayEnd=null,chartOffset=0,tracked=null,compare=false,pair=false}={}){
    const byId=()=>({open:compare}),pairWorkspace={isOpen:()=>pair};
    ${source.slice(start,end)}
  }
  return flags=>{ text='';calls=0;delete ref.result;send(flags);return {text,calls};};
`)(isAdamHistoricalAnalogs);
assert.deepEqual(run(),{text:'verified-current-snapshot',calls:1});
for(const flags of [{replayEnd:0},{replayEnd:25},{chartOffset:12},{tracked:true},{compare:true},{pair:true}]){
  const result=run(flags);
  assert.equal(result.calls,0,'Current snapshot cannot be used in '+JSON.stringify(flags));
  assert.notEqual(result.text,'verified-current-snapshot');
}
console.log('ADAM analog command does not expose the current-plan snapshot in replay, past views or comparisons.');
