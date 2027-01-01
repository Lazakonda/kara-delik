import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isAdamHistoricalAnalogs,formatAdamHistoricalAnalogs,isAdamHistorySummary} from '../src/adam-history-summary.js';
import {isAdamQuotedMessage,isAdamEditQuestion} from '../src/adam-chat-phrases.js';
const source=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const start=source.indexOf("  if(chartReadingDock?.isOpen()&&isAdamHistoricalAnalogs(rawMessage)){");
const end=source.indexOf("  if(chartReadingDock?.isOpen()&&isAdamClearChart(rawMessage)){",start);
assert.ok(start>=0&&end>start);
// Use the terminal's actual numeric locale, formatters and scope. Reuse one
// snapshot across languages; changing the wording must not start another study.
const helpers=['phrase','format','timeLabel','adamAnalogScope'].map(name=>{
  const line=source.split('\n').find(s=>s.startsWith('const '+name+' ')||s.startsWith('const '+name+'='));
  assert.ok(line,name);
  return line;
}).join('\n');
const fixture=new Function('isAdamHistoricalAnalogs','formatAdamHistoricalAnalogs','sample',`
  let language=1,text,calls=0;
  ${helpers}
  const chartReadingDock={isOpen:()=>true};
  const ref={symbol:'TEST',provider:'Fixture',period:5,closeTime:1700210000,cadence:300,horizon:12,rows:[]};
  const adamAnalogReferences=new Map([[adamAnalogScope('A',ref.symbol,ref.provider,ref.period),ref]]);
  const scenarioHistoricalAnalogs=()=>{calls++;return sample;};
  const replyAdam=t=>{text=t;};
  function send(rawMessage,{view='bars',replayEnd=null,chartOffset=0,tracked=null,compare=false,pair=false,
    tab='A',symbol='TEST',source='Fixture',loadedInterval='5'}){
    const byId=()=>({open:compare}),pairWorkspace={isOpen:()=>pair};
    const adamFxActiveTab=()=>tab,currentSymbol=()=>[symbol];
    ${source.slice(start,end)}
  }
  return (rawMessage='Geçmişe bak',flags={})=>{
    text='';language=flags.language??1;send(rawMessage,flags);return {text,calls};
  };
`);
const counts={target:11,stop:9,timeLimit:4,noTrigger:0,cancelled:0,ambiguous:0,incomplete:0};
const sample={total:24,finished:24,rate:11/24,barCount:700,firstClose:1700000300,lastClose:1700210000,counts,
  comparison:{rate:8/24,counts:{target:8},finished:24,difference:3/24,sensitivity:'stable'}};
const before=structuredClone(sample);
const run=fixture(isAdamHistoricalAnalogs,formatAdamHistoricalAnalogs,sample);
const tr=run();
assert.equal(tr.calls,1);
assert.match(tr.text,/oranı: %45,8 \(11 \/ 24\)/);
assert.match(tr.text,/Wilson örneklem aralığı: %27,9 – %64,9/);
assert.match(tr.text,/%33,3 \(8 \/ 24\) · \+12,5 yüzde puan/);
assert.match(tr.text,/bugünkü ihtimal veya gerçek dolum değil/);
const en=run('Backtest this plan',{language:0});
assert.equal(en.calls,1);
assert.match(en.text,/rate: 45\.8% \(11 \/ 24\)/);
assert.match(en.text,/Wilson sample interval: 27\.9% – 64\.9%/);
assert.match(en.text,/33\.3% \(8 \/ 24\) · \+12\.5 percentage points/);
const turkish=['Bu planın geçmişine bak','Bu planı geçmişte test et','Benzer kurulumlarda ne olmuş?',
  'Bu planı backtest et','Daha önce benzer durumlarda ne olmuş?','ADAM, bu kurulumun geçmişine bakar mısın?',
  'Lütfen bu planı eski mumlarda dene','Benzer durumlarda ne olmuş?','Bu kurulumu backtest et',
  'Daha önce aynı yerlerde ne olmuş?','BU PLANI GEÇMİŞTE TEST ET'];
const english=['What happened in similar setups?','How did this setup perform in the past?',
  'Please backtest this setup','Check the history of this plan','What happened in similar situations before?'];
for(const [language,questions,expected] of [[1,turkish,tr],[0,english,en]]){
  for(const q of questions){
    assert.ok(!isAdamQuotedMessage(q)&&!isAdamEditQuestion(q)&&!isAdamHistorySummary(q),q);
    assert.deepEqual(run(q,{language}),expected,q);
    for(const bad of ['“'+q+'”','「'+q+'」',q+' ve grafiğe çiz',q+'; temizle',q+' and buy','BTC '+q,'not '+q]){
      assert.equal(isAdamHistoricalAnalogs(bad),false,bad);
    }
  }
}
assert.deepEqual(sample,before);
for(const q of ['Bu planı geçmişte test etme','Bu planın geçmişine bakma','Bu planı backtest etme',
  'Geçmiş test özeti','Backtest results','BTC 4H breakout backtest','Bu planı aç','Do not backtest this setup']){
  assert.equal(isAdamHistoricalAnalogs(q),false,q);
}
for(const flags of [{view:'line'},{replayEnd:0},{replayEnd:25},{chartOffset:12},{tracked:true},{compare:true},{pair:true},
  {tab:'B'},{source:'Other'},{loadedInterval:'15'},{symbol:'OTHER'}]){
  const fresh=fixture(isAdamHistoricalAnalogs,formatAdamHistoricalAnalogs,sample);
  for(const check of [fresh,run]){
    const result=check('Bu planın geçmişine bak',flags);
    assert.equal(result.calls,check===fresh?0:1,JSON.stringify(flags));
    assert.match(result.text,/son mumuna dön|kayıtlı ADAM planı yok/);
    assert.doesNotMatch(result.text,/Wilson|%|Geçmiş benzerlik/);
  }
}
const small=fixture(isAdamHistoricalAnalogs,formatAdamHistoricalAnalogs,
  {...sample,counts:{...counts,target:6},total:19,finished:19,rate:null,comparison:{rate:null}});
const limited=small('Benzer kurulumlarda ne olmuş?').text;
assert.match(limited,/Oran vermek için/);
assert.doesNotMatch(limited,/Wilson|%/);
console.log('ADAM analogs: numeric TR/EN rates, 16 requests, 11 fresh and cached isolation checks and small sample passed.');
