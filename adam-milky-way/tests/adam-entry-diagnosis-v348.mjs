import assert from 'node:assert/strict';
import {isAdamEntryDiagnosis,explainAdamEntryStatus} from '../src/adam-entry-diagnosis.js';
import {describeChartDecision} from '../src/chart-decision-summary.js';
const phrase=(_,tr)=>tr;
for(const q of ['Giriş neden bekliyor?','TP ve SL neden yok?', 'Kurulum neyi bekliyor?'])assert(isAdamEntryDiagnosis(q),q);
for(const q of ['TP çiz','Giriş neden bekliyor? XAUUSD long aç','BOS nedir?'])assert(!isAdamEntryDiagnosis(q),q);
const report=input=>explainAdamEntryStatus(describeChartDecision(input,phrase),phrase).join(' ');
assert.match(report({readiness:'stale',feedKind:'ready',decision:{reason:'waiting'}}),/güncel kapanmış mumları bekle/);
assert.doesNotMatch(report({readiness:'stale',feedKind:'ready',decision:{reason:'waiting'}}),/Fitil teması/);
assert.match(report({readiness:'latest',feedKind:'ready',decision:{reason:'waiting'},planMode:'pullback'}),/Önce geri test, ardından ayrı/);
assert.match(report({readiness:'latest',feedKind:'ready',decision:{reason:'waiting'}}),/Fitil teması/);
assert.match(report({readiness:'latest',feedKind:'ready',decision:{kind:'standard',reason:'technical',
  levels:{entry:10,stop:9,target:12}},validUntil:100,now:110}),/Eski teyit giriş süresinin dışında/);
assert.match(report({readiness:'latest',feedKind:'ready',decision:{kind:'standard',reason:'technical',
  levels:{entry:10,stop:9,target:12}},validUntil:100,now:90}),/teknik referans var/);
assert.equal(explainAdamEntryStatus(null,phrase),null);
console.log('ADAM entry diagnosis: canonical chart reason, no guessed price level or action.');
