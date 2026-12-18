import assert from 'node:assert/strict';
import {adamSlashMatches} from '../src/adam-slash-commands.js';
import {isAdamChannelSummary} from '../src/adam-channel-summary.js';
import {readFvgInventory} from '../src/adam-fvg-inventory.js';
import {isAdamChartDataQuestion} from '../src/adam-chart-data-question.js';
import {isAdamResearchPreflight} from '../src/adam-research-preflight.js';
import {isAdamHistorySummary} from '../src/adam-history-summary.js';
import {isAdamResearchCompareSummary} from '../src/adam-research-compare-summary.js';
assert.deepEqual(adamSlashMatches('/FVG').map(x=>x.id),['fvg','fvg-goster','fvg-liste']);
assert.equal(adamSlashMatches('/kır')[0].id,'kirilim');
assert.equal(adamSlashMatches('/ör')[0].id,'orumcek');
assert.equal(adamSlashMatches('fiyatı /ör'),null);
assert.equal(adamSlashMatches('/or '),null);
assert.equal(adamSlashMatches('/bilinmeyen').length,0);
assert.deepEqual(adamSlashMatches('/').map(x=>x.id),['yardim','fvg','fvg-goster','bos','kirilim','yon','baski','zaman','orumcek','kirilim-liste','fvg-liste','kanal','kaynak','alarm-durumu','test-onizle','test-ozeti','karsilastirma-ozeti']);
assert.equal(adamSlashMatches('https://www.example.com'),null);
for(const [id,matches] of Object.entries({'fvg-liste':readFvgInventory,kanal:isAdamChannelSummary,
  kaynak:isAdamChartDataQuestion,'test-onizle':isAdamResearchPreflight,'test-ozeti':isAdamHistorySummary,'karsilastirma-ozeti':isAdamResearchCompareSummary})){
  const cmd=adamSlashMatches('/'+id)[0];assert.equal(cmd.id,id);
  assert(matches(cmd.tr),cmd.tr);assert(matches(cmd.en),cmd.en);
}
console.log('Slash menu: existing commands only; no accidental URL or inline trigger.');
