import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {describeChartDecision} from '../src/chart-decision-summary.js';
import {chartEntryLine} from '../src/chart-entry-status.js';
import {adaptiveDisplayMessage} from '../src/chart-level-display.js';
const source=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const answer={dataset:{}};const plan={entry:110};
let decisionInput={readiness:'latest',feedKind:'ready',decision:{kind:'standard',reason:'technical',levels:{entry:110,target:125,stop:100}},validUntil:200,now:199};
const phrases=(_,tr)=>tr;
const ctx=vm.createContext({chartReadingDock:null,
 chartQuestion:{name:'BTC/USD',interval:'5',intent:'levels'},byId:()=>answer,phrase:phrases,
 currentSymbol:()=>['BTC/USD'],loadedInterval:'5',view:'bars',source:'Kraken',state:'ready',
 analysis:{atr:2,low:100,high:115,highShift:1,lowShift:1,setup:true,entry:777},
 eligibleFrozenLevels:()=>null,scenarioReason:()=>'Unverified fallback 777',
 revealed:()=>[[1700000000,100,115,99,110]],timeLabel:String,priceText:String,quoteBasis:()=>'spot',
 chartDecisionInput:()=>decisionInput, describeChartDecision, chartEntryLine,adaptiveDisplayMessage,frozenTradePlan:plan,
});
vm.runInContext(source.slice(source.indexOf('function renderChartAnswer('),source.indexOf("byId('question-form').addEventListener(")),ctx);
const render=extra=>{decisionInput={...decisionInput,...extra};vm.runInContext('renderChartAnswer()',ctx);return answer.textContent;};
assert.match(render(),/^Entry 110\nTP 125\nSL 100 .*emir değil/);
for(const [readiness,label] of [['offline','Çevrimdışı'],['history','Geçmiş mumlar'],['replay','Geçmiş mumlar'],['closed','kapalı'],['stale','eski'],['paused','duraklatıldı']]){
 const result=render({readiness});
 assert.match(result,new RegExp(label,'i'));
 assert.doesNotMatch(result,/\bTP\b|\bSL\b|777|yükseliyor/);
}
assert.doesNotMatch(render({readiness:'latest',feedKind:'gap'}),/\bTP\b|777/);
assert.doesNotMatch(render({readiness:'latest',feedKind:'ready',now:200}),/\bTP\b|777/);
assert.match(render({now:199,decision:{kind:'adaptive',reason:'observed',trial:'active',levels:{entry:111,stop:95,target:134}}}),/111\nTP 134\nSL 95/);
assert.doesNotMatch(render({validUntil:null}),/\bTP\b/);
assert.match(render({decision:{kind:'adaptive',reason:'no-context',levels:null}}),/üst zaman dilimi/);
assert.match(render({readiness:'latest',feedKind:'empty'}),/^Bu grafikte giriş, hedef ve zarar durdurma seviyelerini doğrulayamıyorum/);
ctx.chartQuestion.intent='timeframes';
assert.match(render({readiness:'latest',feedKind:'empty'}),/^Bu grafiği üst zaman dilimiyle henüz karşılaştıramıyorum/);
assert.doesNotMatch(answer.textContent,/Giriş seviyesi/);
ctx.chartQuestion.intent='levels';
assert.match(source,/updateChartDecision\(input,phrase\);\s*if\(chartQuestion\)renderChartAnswer\(input\);/);
console.log('ADAM answers share the chart’s data, decision mode, levels and expiry; offline/replay/stale suppress live interpretations.');
