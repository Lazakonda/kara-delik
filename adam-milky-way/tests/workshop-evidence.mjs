import assert from 'node:assert/strict';
import { assessWorkshopEvidence, formatWorkshopEvidence, workshopEvidenceRules } from '../src/workshop-evidence.js';

function fixture(changes = {}, cost = 3, segments = [
  { resolved:24, meanNet:.05 }, { resolved:26, meanNet:.01 }, { resolved:30, meanNet:.04 },
]) {
  return {
    input:{candles:30000}, settings:{cost:{total:cost}},
    periods:{
      earlier:{dates:[1,60]},
      later:{dates:[61,90],candles:9000, maximumWindows:748, resolved:80, total:130,
        unresolvable:20, meanNet:.03, stress:[{id:'combined',totalCostBps:9,resolved:80,meanNet:.01}], ...changes},
      laterSegments:segments,
    },
  };
}

assert.equal(workshopEvidenceRules.minimumResolved,20);
const missing = assessWorkshopEvidence(null);
assert.equal(missing.kind,'insufficient');
assert.equal(missing.meanNet,null);
assert.equal(missing.unresolvedRate,null);
assert.deepEqual(missing.reasons,['missing-report']);
assert.deepEqual(formatWorkshopEvidence({},'tr-TR').facts,[]);
assert.match(formatWorkshopEvidence({},'en-GB').headline,/No historical report/);

const valid = Object.freeze(fixture());
const untouched = JSON.stringify(valid);
const historyOnly = assessWorkshopEvidence(valid);
assert.equal(historyOnly.kind,'historical-only');
assert.equal(historyOnly.resolved,80);
assert.equal(historyOnly.unresolvedRate,.2); // 20/(80+20), not 20/130
assert.equal(historyOnly.chronological,true);
assert.equal(historyOnly.stability,'consistent');
assert.deepEqual(historyOnly.reasons,[]);
assert.match(formatWorkshopEvidence(valid).facts[1].value,/%20 \(20\/100\)/);
assert.match(formatWorkshopEvidence(valid).caveat,/kârlılığı kanıtlamaz/);
assert.match(formatWorkshopEvidence(valid,'en-GB').caveat,/does not prove profitability/);
assert.equal(JSON.stringify(valid),untouched);

const small = fixture({resolved:10,unresolvable:2,total:14,maximumWindows:16});
assert.equal(assessWorkshopEvidence(small).kind,'insufficient');
assert.match(formatWorkshopEvidence(small).headline,/örnek sayısı az/);
assert.match(formatWorkshopEvidence(small).facts[0].value,/en çok 16 sonuç penceresi/);
const zeroResolved = assessWorkshopEvidence(fixture({resolved:0,unresolvable:0,total:17,meanNet:0}));
assert.equal(zeroResolved.meanNet,null);
assert.equal(zeroResolved.unresolvedRate,null);
const noOutcome = assessWorkshopEvidence(fixture({meanNet:null}));
assert(noOutcome.reasons.includes('small-sample'));

const costFlip = fixture({ stress:[{id:'combined',totalCostBps:9,resolved:80,meanNet:-.007}] });
assert.equal(assessWorkshopEvidence(costFlip).kind,'limited');
assert(assessWorkshopEvidence(costFlip).reasons.includes('cost-sensitive'));
assert.match(formatWorkshopEvidence(costFlip).headline,/eksiye döndü/);
assert.match(formatWorkshopEvidence(costFlip,'en-GB').facts[2].value,/at 9 bp stress/);
assert.match(formatWorkshopEvidence(fixture({},0)).headline,/sıfır maliyet/);
assert(assessWorkshopEvidence(fixture({},null)).reasons.includes('cost-unknown'));
assert.equal(assessWorkshopEvidence(fixture({stress:[{id:'combined',totalCostBps:9,resolved:23,meanNet:-.5}]})).stressedMean,null);

const incomplete = assessWorkshopEvidence(fixture({resolved:20,unresolvable:20,meanNet:-.4}));
assert(incomplete.reasons.includes('high-unresolved'));
assert.equal(incomplete.unresolvedRate,.5);
assert.match(formatWorkshopEvidence(fixture({dates:[50,90]})).headline,/ayrı bir test dönemi doğrulanamadı/);
const countsDisagree = assessWorkshopEvidence(fixture({total:95}));
assert(countsDisagree.reasons.includes('inconsistent-counts'));
assert.equal(countsDisagree.unresolvedRate,null);
assert.equal(countsDisagree.meanNet,null);

const mixed = fixture({},3,[{resolved:20,meanNet:-.1},{resolved:20,meanNet:0},{resolved:20,meanNet:.1}]);
assert.equal(assessWorkshopEvidence(mixed).stability,'mixed');
assert.match(formatWorkshopEvidence(mixed,'en-GB').headline,/changed sign or reached zero/);
const missingSections = fixture({},3,[{resolved:19,meanNet:1},{resolved:140,meanNet:1}]);
assert(assessWorkshopEvidence(missingSections).reasons.includes('periods-not-assessable'));
assert.equal(formatWorkshopEvidence(missingSections).kind,'limited');

console.log('Workshop evidence: cautious holdout, resolution, cost stress, integrity and TR/EN diagnostics passed.');

assert.deepEqual(formatWorkshopEvidence(valid,'en-GB').compact,{sampleCount:'80',afterCosts:'0.03R · 3 bp round-trip'});
assert.equal(formatWorkshopEvidence(small).compact.afterCosts,'Yeterli kanıt yok');
assert.equal(formatWorkshopEvidence(fixture({},0)).compact.afterCosts,'Yeterli kanıt yok');
