import assert from 'node:assert/strict';
import {readImageIdentity,imageIdentityScope} from '../src/image-identity.js';
import {makeImageEvidenceReport} from '../src/image-evidence-report.js';
import {scanViewportBounds,safeScenarioPlot,scenarioLevelIsVisible,scanClipRect} from '../src/scan-viewport.js';

const instruments=['XAU/USD','BTC/USD','EUR/USD','XCU/USD','COPPERUSDT'].map(name=>({name,code:name.replace('/','')}));
const i=s=>readImageIdentity(s,instruments);
const summary=hit=>hit===null?null:[hit.instrument?.name??null,hit.minutes,hit.interval,hit.candidateMinutes,hit.unsupported,hit.ambiguous];
const evidence={axis:'auto',symbol:'XAU/USD',interval:'240',readAt:'2026-12-10T09:00:00.000Z',geometric:{range:[3700,3800],count:24,direction:'up'},
  levels:[{kind:'low',relativeY:.7,price:3700},{kind:'high',relativeY:.2,price:3800}],
  match:{state:'match',start:1760000000,end:1760014400,label:'Exness',market:'XAU/USD',interval:240,
    provenance:'same-source',contextCheck:'consistent',contextCount:12}};
const report=extra=>makeImageEvidenceReport({...evidence,...extra});
const cases=[
  ['slashed MT5 gold suffix',()=>assert.deepEqual(summary(i('XAU/USDm H4')),['XAU/USD',240,'240',null,false,false])],
  ['spaced slash BTC suffix',()=>assert.deepEqual(summary(i('BTC / USDm H1')),['BTC/USD',60,'60',null,false,false])],
  ['slashed EUR suffix chart period',()=>assert.deepEqual(summary(i('EUR/USDm M5')),['EUR/USD',5,'5',null,false,false])],
  ['compact MT5 ticker and period',()=>assert.equal(i('XAU/USDmH4').interval,'240')],
  ['unknown suffix does not claim instrument',()=>assert.deepEqual(summary(i('XAU/USDz H4')),[null,null,'',240,false,false])],
  ['toolbar period not promoted to linked timeframe',()=>assert.deepEqual(summary(i('XAU/USDm\nH1')),['XAU/USD',null,'',60,false,false])],
  ['OCR text without chart tokens',()=>assert.equal(i('No readable chart'),null)],
  ['two instruments suppress the selected scope',()=>assert.deepEqual(summary(i('XAU/USDm H4\nBTC/USD M5')),[null,null,'',null,false,true])],
  ['two linked periods are ambiguous',()=>assert.deepEqual(summary(i('XAU/USDm H4 H1')),['XAU/USD',null,'',null,false,true])],
  ['recognizes unsupported H2 without enabling it',()=>assert.deepEqual(summary(i('XAU/USDm H2')),['XAU/USD',120,'',null,true,false])],
  ['aggregate copper not confused with OTC',()=>assert.deepEqual(summary(i('COPPER / USDT H1')),['COPPERUSDT',60,'60',null,false,false])],
  ['OTC copper separate from aggregate',()=>assert.deepEqual(summary(i('XCU/USDm H1')),['XCU/USD',60,'60',null,false,false])],
  ['manual symbol cannot borrow another OCR timeframe',()=>assert.deepEqual(imageIdentityScope(i('XAU/USDm H4'),'BTC/USD',''),{symbol:'BTC/USD',interval:''})],
  ['explicit manual timeframe is retained on manual symbol',()=>assert.deepEqual(imageIdentityScope(i('XAU/USDm H4'),'BTC/USD','60'),{symbol:'BTC/USD',interval:'60'})],
  ['missing calibration withholds numerical range',()=>assert.equal(report({axis:'missing'}).observedRange,null)],
  ['unscaled levels keep y only, never prices',()=>assert.deepEqual(report({axis:'missing'}).lines.map(l=>l.approximatePrice),[null,null])],
  ['axis-conflict reason survives redaction',()=>assert.equal(report({axis:'missing',axisReason:'conflicting-scales'}).scale.reason,'conflicting-scales')],
  ['manual calibration leaves OCR label count blank',()=>assert.deepEqual(report({axis:'manual',ticks:8}).scale,{state:'manual',approximate:true,labels:null,reason:null})],
  ['wrong market cannot claim a historical candidate',()=>assert.equal(report({symbol:'BTC/USD'}).history.candidate,null)],
  ['wrong timeframe cannot claim a historical candidate',()=>assert.equal(report({interval:'60'}).history.candidate,null)],
  ['matching selected archive is still an unconfirmed date',()=>{const h=report({}).history;assert.equal(h.dateConfirmed,false);assert.deepEqual(h.candidate,{firstOpenSeconds:1760000000,lastOpenSeconds:1760014400,source:'selected-local-archive',provenance:'same-source'});}],
  ['export does not serialize raw OCR, image data or account fields',()=>assert(!JSON.stringify(report({rawText:'PRIVATE_TOKEN',imageUrl:'blob:PRIVATE_IMAGE',account:'PRIVATE_ACCOUNT',filename:'PRIVATE_FILE'})).includes('PRIVATE_'))],
  ['original landscape is fully contained in 320px portrait frame',()=>assert.deepEqual(scanViewportBounds(320,480,1600,800),[0,160,320,160])],
  ['scenario suppressed when plot intersection is empty',()=>assert.equal(safeScenarioPlot([.2,.1,.55,.2],[],{top:.4,bottom:.9}),null)],
  ['scenario and clipping stay inside visible chart bounds',()=>{
    const area={left:.125,top:.25,right:.75,bottom:.625};
    assert.equal(scenarioLevelIsVisible(area,.125),false);
    assert.deepEqual(scanClipRect(area,[-40,0,320,240],320,240),[0,60,200,150]);
  }],
];
assert.equal(cases.length,25);
for(const [name,check] of cases){check();console.log('PASS '+name);}
console.log('25 deterministic Örümcek cases passed. Synthetic text/geometry only; no OCR accuracy or real-image claim.');
