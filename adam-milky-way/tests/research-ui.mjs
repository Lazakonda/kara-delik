import {chartHistoryPrefix} from '../src/chart-viewport.js';
import {auditBreakoutFilters,appendBreakoutFilterAudit} from '../src/breakout-filter-audit.js';
import {appendBreakoutComparison,compareBreakoutContext} from '../src/breakout-context.js';
import {mountWorkshopContextCard} from '../src/workshop-context-card.js';
import {compareWorkshopReports,mountWorkshopPairControls,optionalWorkshopMode,renderWorkshopPair} from '../src/workshop-comparison.js';
import {makePortableResearch,readPortableResearch,maxPortableBytes} from '../src/research-portable.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import * as research from '../src/research-review.js';
import { minimumStabilityCases, periodStability } from '../src/research-practice.js';
import { formatWorkshopEvidence } from '../src/workshop-evidence.js';
import { formatAdamReport } from '../lab/report-summary.js';
const text = readFileSync(new URL('../src/observatory.js', import.meta.url), 'utf8');
const ui = text.slice(text.indexOf('let researchControls = null;'), text.indexOf('function imageBounds(width, height)'));
assert(ui.includes('renderBenchmark') && ui.includes('exportResearchReport'));

const map = new Map();
class Element {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.listeners = {}; this.dataset = {}; this.children = []; this.value = ''; this.open = false; this.checked = false; this.disabled = false; }
  append(...children) { this.children.push(...children); }
  prepend(...children) { this.children.unshift(...children); }
  before(child) { this.previous ??= child; (this.preceding??=[]).push(child); }
  setAttribute() {}
  set textContent(value) { this.text = value; this.children = []; }
  get textContent() { return [this.text || '', ...this.children.map(child => child.textContent)].filter(Boolean).join(' '); }
  addEventListener(key, fn) { this.listeners[key] = fn; }
  replaceChildren(...children) { this.children = children; this.text = ''; }
  click() { if (this.download) fileName = this.download; }
}
for (const id of ['validation','benchmark-periods','benchmark-status','benchmark-archive','lens']) map.set(id,new Element('div'));
map.get('validation').open = true;
map.get('lens').value = '1';
const ref = new Map();
let fileName = '', blob, archiveDrawer, archiveFocus;
const bars = Array.from({ length: 720 }, (_, i) => {
  const p = 100 + [0,1,2,3,4,5,6,7,8,9,9,8][i % 12];
  return [60 * (i + 1), p, p+.5,p-.5,p];
});
const costs = { horizon:12, total:7, split:true, spread:2, fee:2, slippage:3 };
const env = {
  chartHistoryPrefix,chartOffset:0,chartQuestion:null,renderChartAnswer(){},
  AbortController,
  makePortableResearch,readPortableResearch,maxPortableBytes,runResearchReport:async(...args)=>research.buildResearchReport(...args),
  ...research,auditBreakoutFilters,appendBreakoutFilterAudit,appendBreakoutComparison,compareBreakoutContext,mountWorkshopContextCard,compareWorkshopReports,mountWorkshopPairControls,optionalWorkshopMode,renderWorkshopPair, formatAdamReport, formatWorkshopEvidence, minimumStabilityCases, periodStability, mountResearchCases(){}, timeLabel:date=>String(date), map, byId:id=>map.get(id), view:'bars', bars, replayEnd:null, loadedInterval:'1', source:'CSV', chartBroker:'Test broker',
  state:'ready', language:1, archives:ref, archiveLookups:new Map(), archiveKey:()=> 'archive', currentSymbol:()=> ['TEST/USD'],
  setupMode:()=> 'range-up', setupName:x=>x, historicalSettings:()=>costs, archiveBroker:()=> 'Archive broker',
  revealed:()=> env.replayEnd === null ? bars : bars.slice(0,env.replayEnd), renderReviewControls(){},
  phrase:(english,turkish)=>env.language?turkish:english, dateOnly:n=>new Date(n*1000).toISOString().slice(0,10),
  format:Number, reviewCostSummary:x=>x.total+' bp',
  openChartDrawer: panel=>{archiveDrawer=panel;}, archiveImport:{open:false}, archiveImportTitle:{focus:()=>{archiveFocus=true;}},
  document:{createElement:tag=>new Element(tag)}, Blob, URL:{createObjectURL:b=>{blob=b;return 'blob:report';},revokeObjectURL(){}}, setTimeout:()=>{},
};
map.get('benchmark-periods').ownerDocument=env.document;
const scopeCard=()=>map.get('benchmark-periods').preceding[1];
const context = vm.createContext(env);
const run = code => vm.runInContext(code, context);
run(ui);
run('renderBenchmark(revealed())');
assert.match(map.get('benchmark-periods').previous.textContent,/üç bölümüne sığabilecek pencere: 4 \/ 4 \/ 4.*20 pencere.*2\.637 eşleşen kapanmış mum/);
assert.match(map.get('benchmark-periods').previous.textContent,/40 \/ 16/);
const archiveAction=map.get('benchmark-periods').previous.children[1].children[2];
assert.equal(archiveAction.hidden,false);
assert.equal(archiveAction.textContent,'Eşleşen CSV’yi arşive ekle');
archiveAction.listeners.click();
assert.equal(archiveDrawer,'history');
assert.equal(env.archiveImport.open,true);
assert.equal(archiveFocus,true);

assert.match(map.get('benchmark-periods').previous.textContent,/CSV arşivi/);
assert.equal(map.get('benchmark-periods').children.length,0);
map.get('benchmark-archive').checked=true;
env.archiveLookups.set('archive','loading');
run('renderBenchmark(revealed())');
assert.match(map.get('benchmark-periods').previous.textContent,/arşiv aranıyor/);
assert.equal(map.get('benchmark-periods').previous.children[1].children[0].disabled,true);
env.archiveLookups.set('archive','unavailable');
run('renderBenchmark(revealed())');
assert.match(map.get('benchmark-periods').previous.textContent,/Yerine grafik verisi kullanılmadı/);
map.get('benchmark-archive').checked=false;
env.archiveLookups.clear();
run('renderBenchmark(revealed())');
const preview = () => map.get('benchmark-periods').previous.textContent;
assert.match(preview(), /30\.000/);
assert.doesNotMatch(preview(), /en fazla 720 kapanmış mum/);
assert.match(preview(), /performansı doğrulamak için değil/);
env.language = 0;
env.source = 'biquote';
env.bars = bars.slice(0,168); // Documented provider cap on H1, lower than the app ceiling.
env.loadedInterval = '60';
run('renderBenchmark(revealed())');
assert.match(preview(), /biquote · 60 min · 168 closed candles/);
assert.match(preview(), /up to 720 closed candles; the provider may return fewer/);
assert.match(preview(), /explore, not validate performance/);
assert.doesNotMatch(preview(), /30,000/);
env.source='CSV';
env.bars=bars;
env.loadedInterval='1';
env.language=1;
await run('runResearchFromChart()');
assert.match(map.get('benchmark-periods').textContent,/Sonraki bağımsız test/);
const [brief,summary]=map.get('benchmark-periods').children;
assert.match(brief.textContent,/Veri kaynağı TEST\/USD · Test broker/);
assert.match(brief.textContent,/Sonuçlanan örnek/);
assert.match(brief.textContent,/Maliyet sonrası ortalama/);
assert.equal(summary.open,false);
assert.equal(brief.children.at(-1).tagName,'DETAILS');
assert.equal(brief.children.at(-1).open,false);
assert.match(map.get('benchmark-periods').textContent,/arka arkaya net kayıp/i);
assert.match(map.get('benchmark-status').textContent,/7 bp/);
await run('exportResearchReport()');
assert(fileName.endsWith('.json'));
const result = JSON.parse(await blob.text());
assert.equal(result.input.candles,720);
assert.equal(result.source.broker,'Test broker');
assert.equal(result.settings.cost.total,7);
assert.equal(scopeCard().dataset.kind,'same');
costs.total = 10;
run('renderBenchmark(revealed())');
assert.equal(scopeCard().dataset.kind,'previous');
assert.match(scopeCard().textContent,/Önceki rapor · girdiler değişti/);
run('exportResearchReport()');
assert.equal(JSON.parse(await blob.text()).settings.cost.total,7);
env.replayEnd = 104;
ref.set('archive', { series:bars });
map.get('benchmark-archive').checked = true;
await run('runResearchFromChart()');
run('exportResearchReport()');
const replay = JSON.parse(await blob.text());
assert.equal(replay.input.candles,104);
assert.equal(replay.input.replayCutoff,bars[103][0]);
assert.match(scopeCard().textContent,/Veri sınırı/);
assert.equal(replay.source.broker,'Archive broker');
assert.match(preview(), /104 kapanmış mum/);
assert.match(preview(), /30\.000/);
assert.doesNotMatch(preview(), /en fazla 720 kapanmış mum/);
env.replayEnd = null;
ref.set('archive', { series: Array.from({ length:30020 }, (_, i)=>[60 * (i+1), ...bars[i%720].slice(1)]) });
run('renderBenchmark(revealed())');
assert.match(preview(), /30000 kapanmış mum/);
assert.equal(archiveAction.hidden,true);
assert.match(preview(), /Yalnızca en son 30000 mum dahil edilir/);
assert.doesNotMatch(preview(), /performansı doğrulamak için değil/);
env.language = 0;
run('renderBenchmark(revealed())');
assert.match(map.get('benchmark-periods').textContent,/Later holdout/);
console.log('Research DOM: preflight, on-demand run, frozen export, stale input badge, replay archive cutoff, TR/EN passed.');

const oldRun=env.runResearchReport;
env.runResearchReport=(_candles,_settings,signal)=>new Promise((_,reject)=>{
  signal.addEventListener('abort',()=>reject(signal.reason),{once:true});
});
const pending=run('runResearchFromChart()');
const cancel=map.get('benchmark-periods').previous.children[1].children[1];
assert.equal(cancel.hidden,false);
cancel.listeners.click();
await pending;
assert.match(map.get('benchmark-status').textContent,/Test cancelled/);
assert.equal(cancel.hidden,true);
run('exportResearchReport()');
assert.equal(JSON.parse(await blob.text()).input.replayCutoff,bars[103][0]);
env.runResearchReport=oldRun;

const pairCalls=[];
env.runResearchReport=async(candles,settings)=>{
  pairCalls.push({candles,settings});
  return research.buildResearchReport(candles,{...settings,fingerprint:await research.fingerprintCandles(candles)});
};
env.language=1;
env.bars=bars;
env.replayEnd=null;
map.get('benchmark-archive').checked=false;
run('renderBenchmark(revealed())');
const pairUI=run('researchControls.pair');
pairUI.select.value='range-down';
pairUI.select.listeners.change();
assert.equal(run('researchControls.load.textContent'),'Senaryoları karşılaştır');
await run('runResearchFromChart()');
assert.equal(pairCalls.length,2);
assert.equal(pairCalls[0].candles,pairCalls[1].candles);
assert(Object.isFrozen(pairCalls[0].candles));assert(Object.isFrozen(pairCalls[0].candles[0]));
assert.equal(pairCalls[0].settings.createdAt,pairCalls[1].settings.createdAt);
assert.deepEqual(pairCalls[0].settings.cost,pairCalls[1].settings.cost);
assert.notEqual(pairCalls[0].settings.mode,pairCalls[1].settings.mode);
assert.match(map.get('benchmark-periods').children[0].textContent,/İki senaryo, aynı mumlar/);
assert.equal(pairUI.save.hidden,false);
pairUI.save.listeners.click();
assert.equal(fileName,'adam-iki-senaryo-karsilastirma.json');
const paired=JSON.parse(await blob.text());
assert.equal(paired.first.mode,'range-up');assert.equal(paired.second.mode,'range-down');
const prior=run('researchSaved.comparison');
env.runResearchReport=async(candles,settings)=>{
  if(settings.mode==='pullback')throw Error('second failed');
  return research.buildResearchReport(candles,{...settings,fingerprint:await research.fingerprintCandles(candles)});
};
pairUI.select.value='pullback';
pairUI.select.listeners.change();
assert.equal(scopeCard().dataset.kind,'previous');
assert.match(scopeCard().textContent,/Önceki rapor · girdiler değişti/);
const [savedRuleRow,currentRuleRow]=scopeCard().children[1].children;
assert.match(savedRuleRow.textContent,/range-up \/ range-down/);
assert.doesNotMatch(savedRuleRow.textContent,/pullback/);
assert.match(currentRuleRow.textContent,/range-up \/ pullback/);
await run('runResearchFromChart()');
assert.equal(run('researchSaved.comparison'),prior);
assert.match(scopeCard().children[1].children[0].textContent,/range-up \/ range-down/);
assert.match(map.get('benchmark-status').textContent,/hesaplanamadı/);
console.log('Pair UI runs two rules on the same frozen input, exports the pair, and preserves the old result if the second fails.');

// Selecting an older viewport must bound both the chart and independent archive.
// URL or imported report schema keeps its existing replayCutoff key.
env.replayEnd=120;
env.chartOffset=30;
env.language=1;
env.view='bars';env.state='ready';env.source='CSV';env.loadedInterval='1';
ref.set('archive',{series:bars});
map.get('benchmark-archive').checked=true;
const clipped=run('prepareResearch(revealed())');
assert.equal(clipped.settings.cutoff,bars[89][0]);
assert.equal(clipped.size.candles,90);
run('renderBenchmark(revealed())');
assert.match(preview(),/seçili görünümün son mumunda bitiyor/);
env.replayEnd=null;env.chartOffset=40;
assert.equal(run('prepareResearch(revealed())').settings.cutoff,bars[679][0]);
map.get('benchmark-archive').checked=false;
assert.equal(run('prepareResearch(revealed())').size.candles,680);
env.chartOffset=0;
assert.equal(run('prepareResearch(revealed())').settings.cutoff,null);
console.log('Workshop cutoff follows the rightmost historical candle for chart and archive; no later data crosses it.');
