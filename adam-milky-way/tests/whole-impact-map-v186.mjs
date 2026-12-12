import assert from 'node:assert/strict';
import {measureImpact} from '../scripts/impact-map.mjs';
const report=measureImpact(undefined,['src/scenario-regime.js','src/workspace-backup.js']);
assert.deepEqual(report.split,[],'one cache revision per runtime asset across all entry points');
assert(Object.values(report.surfaces).every(row=>row.reachable));
assert(report.affectedEntryPoints.includes('terminal'));
for(const name of ['Tarama','Takiptekiler','Arşiv'])assert(report.surfaces[name].affected,name);
assert(measureImpact(undefined,['src/workshop-comparison.js']).surfaces['Atölye'].affected);
console.log('Runtime dependency map: '+report.runtimeAssets+' assets, '+report.edges+' connections, '+Object.keys(report.surfaces).length+' reachable critical surfaces, no split cache keys.');
