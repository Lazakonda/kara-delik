import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {scenarioPreview,previewCandles} from '../src/scenario-preview.js';
import {chartDiscontinuities} from '../src/chart-viewport.js';
import {scenarioFor} from '../src/market.js';
import {scanTradeDesk,refreshScanResult,scanPreviewReference} from '../src/trade-desk.js';

class El{
 constructor(tag){this.tag=tag;this.children=[];this.attrs={};}
 append(...nodes){this.children.push(...nodes);}
 setAttribute(k,v){this.attrs[k]=String(v);}
}
const doc={createElement:t=>new El(t),createElementNS:(_,t)=>new El(t)};
const now=1700000000,step=300;
const wave=[100,101,102,103,104,105,106,107,108,109,109,108];
const base=Array.from({length:24},(_,i)=>{const p=wave[i%12];return [now+i*step,p,p+.5,p-.5,p];});
assert.equal(previewCandles([{fake:true}]).length,0);
assert.equal(scenarioPreview(doc,[],{trigger:100}),null);
const model=scenarioFor(base,'range-up'),at=now+24*step,entry=model.entry+.03;
const bar=[at,model.entry-.03,entry+.03,model.entry-.04,entry];
const opts={now:()=>at+step+10,costBps:0};
const row=(await scanTradeDesk('fast',['TEST/USD'],async()=>({series:[...base,bar],source:'Kraken'}),undefined,opts))[0];
assert(row.confirmation?.levels);assert.equal(row.confirmation.status,'unproven','technical reference without independent sample');
const chart=scenarioPreview(doc,row.candles,{levels:row.confirmation.levels});
assert.deepEqual(chart.children[0].children.filter(n=>n.tag==='text').map(n=>n.textContent),['Entry','SL','TP']);
for(const side of [1,-1]){
  const managed=scenarioPreview(doc,base,{levels:{entry:100,stop:100+side,target:100+6*side,management:true}});
  assert.deepEqual(managed.children[0].children.filter(n=>n.tag==='text').map(n=>n.textContent),['Initial close','SL','TP']);
  assert.match(managed.children[0].attrs['aria-label'],/exit management.*no new entry/i);
  assert.match(managed.children[1].textContent,/exit management.*no new entry/i);
}
assert.equal(scanPreviewReference(row).trigger,row.confirmation.plan.entry);
const gone=refreshScanResult(row,{now:at+step+11,cost:200});
assert.equal(gone.confirmation.levels,null);
assert.equal(scanPreviewReference(gone).trigger,null,'cost change must not draw the old trigger as current');
const elapsed=refreshScanResult({...row,mode:undefined},{now:row.confirmation.expiresAt,cost:0});
assert.equal(elapsed.confirmation.reason,'window');
assert.equal(scanPreviewReference(elapsed).trigger,null);
const risk={...row,confirmation:{...row.confirmation,levels:null,reason:'risk'}};
assert.equal(scanPreviewReference(risk).trigger,null);
const waiting={kind:'scenario',mode:'breakout',entry:100};
assert.equal(scanPreviewReference(waiting).trigger,100);
const adaptivePending={kind:'scenario',adaptiveRead:{kind:'observed',trial:'retested',trigger:100,pendingCostFit:true}};
assert.equal(scanPreviewReference(adaptivePending).trigger,100);
assert.equal(scanPreviewReference({...adaptivePending,adaptiveRead:{...adaptivePending.adaptiveRead,pendingCostFit:false}}).trigger,null);
assert.equal(scanPreviewReference(offlinePlaceholder()).trigger,null);
function offlinePlaceholder(){return refreshScanResult(row,{online:false,now:at+step+11,cost:0});}

const offline=refreshScanResult(row,{now:at+step+11,online:false,cost:0});
assert(offline.candles.length>0);assert.equal(offline.confirmation,undefined);
const wick=(await scanTradeDesk('fast',['TEST/USD'],async()=>({series:[...base,[at,model.entry-.03,entry+.03,model.entry-.04,model.entry-.01]],source:'Kraken'}),undefined,opts))[0];
assert.equal(wick.confirmation,undefined);assert(previewCandles(wick.candles).length>=2);
const noMarket=(await scanTradeDesk('fast',['TEST/USD'],async()=>({source:'Kraken',series:base.map(([t])=>[t,100,100,100,100])}),undefined,{...opts,now:()=>at+1}))[0];
assert.equal(noMarket.kind,'none');assert(scenarioPreview(doc,noMarket.candles));
const gapped=base.map((bar,i)=>[bar[0]+(i>=12?step*3:0),...bar.slice(1)]);
const interrupted=(await scanTradeDesk('fast',['TEST/USD'],async()=>({source:'Kraken',series:gapped}),undefined,
  {now:()=>gapped.at(-1)[0]+step+1,costBps:0}))[0];
assert.equal(interrupted.kind,'gap');
assert.equal(interrupted.confirmation,undefined);
const gapFigure=scenarioPreview(doc,interrupted.candles,{interval:interrupted.interval});
assert.match(gapFigure.children[1].textContent,/1 candle sequence break/);
const svg=gapFigure.children[0];
const marks=svg.children.filter(n=>n.attrs['data-candle-gap']);
assert.equal(marks.length,1);
assert.equal(svg.children.filter(n=>n.tag==='text').length,0,'gap must not invent price levels');
const barsDrawn=svg.children.filter(n=>n.tag==='rect'&&!n.attrs['data-candle-gap']);
assert.equal(barsDrawn.length,24);
assert(+barsDrawn[12].attrs.x- +barsDrawn[11].attrs.x > +barsDrawn[1].attrs.x- +barsDrawn[0].attrs.x);
const ordinary=scenarioPreview(doc,base,{interval:5});
assert.doesNotMatch(ordinary.children[1].textContent,/sequence break/);
assert(!ordinary.children[0].children.some(n=>n.attrs['data-candle-gap']));

// A few seconds of timestamp rounding should not appear as a missing candle
// in the scan thumbnail but remain unmarked on the normal chart.
for(const interval of [1,5,60,240]){
  const cadence=interval*60,skew=Math.floor(cadence*.1);
  const withSkew=base.map((bar,i)=>[now+i*cadence+(i>=8?skew:0)+(i>=16?cadence:0),...bar.slice(1)]);
  const expected=chartDiscontinuities(withSkew,interval);
  assert.deepEqual(expected,[16]);
  const preview=scenarioPreview(doc,withSkew,{interval});
  assert.equal(preview.children[0].children.filter(n=>n.attrs['data-candle-gap']).length,expected.length);
  assert.match(preview.children[0].attrs['aria-label'],/1 candle sequence break/);
}


const js=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const route=js.slice(js.indexOf('function showImageScenarioOnChart'),js.indexOf('function runScanReviewAction'));
const calls=[];
const ctx=vm.createContext({view:'image',uploadState:'',scanPending:false,imageUrl:'current-image',imageScenarios:{up:[]},imageMarks:[],
  chart:{tabIndex:-1,focus:()=>calls.push('focus')},document:{querySelector:()=>null},
  closeChartDrawer:()=>calls.push('close'),chooseScreenshotLayer:mode=>calls.push(mode),requestAnimationFrame:fn=>fn(),
  stage:{scrollIntoView:()=>calls.push('scroll')},reduced:{matches:true},openChartDrawer:()=>calls.push('explain')});
vm.runInContext(route+'\nshowImageScenarioOnChart();',ctx);
assert.deepEqual(calls,['close','estimated','focus','scroll']);
assert.equal(ctx.chart.tabIndex,0);
assert.match(js,/if \(action === 'review'\) \{ showImageScenarioOnChart\(\); return; \}/);
console.log('Scenario previews: screenshot route, honest empty state, candle previews, technical Entry/TP/SL, offline, cost-change and wick safeguards.');
