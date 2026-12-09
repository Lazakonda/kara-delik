import assert from 'node:assert/strict';
import {makeImageEvidenceReport} from '../src/image-evidence-report.js';
const input={symbol:'BTC/USD',interval:'240',palette:'standard',readAt:'2026-12-08T22:00:00.000Z',axis:'missing',
  axisReason:'conflicting-scales',symbolManual:true,intervalManual:true,bodies:172,wicks:150,
  geometric:{range:[40,72], count:32,direction:'up'},account:'private',imageUrl:'blob:private',rawText:'password',
  levels:[{kind:'high',relativeY:.2,price:72},{kind:'low',relativeY:.7,price:40}],
  match:{state:'match',start:1600,end:1700,label:'private-broker-account',market:'BTC/USD',interval:240,
    provenance:'same-source', contextCheck:'consistent', contextCount:12, search:{checked:42}, observed:[[1,2,3,4]]}};
const report=makeImageEvidenceReport(input);
assert.equal(report.symbolOrigin,'manual');
assert.equal(report.imageIncluded,false);
assert.equal(report.observedRange,null);
assert.deepEqual(report.lines.map(x=>x.approximatePrice),[null,null]);
assert.equal(report.history.dateConfirmed,false);
assert.equal(report.history.candidate,null);
assert(!/private|password|blob:|observed":\[/.test(JSON.stringify(report)));
const scaled=makeImageEvidenceReport({...input,axis:'auto',ticks:8});
assert.deepEqual(scaled.observedRange,[40,72]);assert.deepEqual(scaled.lines.map(x=>x.approximatePrice),[72,40]);
assert.equal(scaled.history.candidate.source,'selected-local-archive');
const conflict=makeImageEvidenceReport({...input,match:{state:'context-conflict',contextCheck:'conflict',contextCount:12}});
assert.equal(conflict.history.candidate,null);
assert.equal(conflict.history.state,'context-conflict');
assert.equal(makeImageEvidenceReport({...input,symbol:'ETH/USD'}).history.candidate,null);
console.log('Portable evidence is source-scoped, strips the image/account, and never invents prices or verified dates.');
