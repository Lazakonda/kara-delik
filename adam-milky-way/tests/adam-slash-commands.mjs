import assert from 'node:assert/strict';
import {readAdamLayerCommand} from '../src/adam-layer-command.js';
import {readAdamVolumeProfile} from '../src/adam-volume-profile.js';
import {readAdamWatchLevelIntent} from '../src/adam-watch-level-intent.js';
import {isAdamStructureRequest} from '../src/adam-guided-plot.js';
import {readScenarioRequest} from '../src/adam-scenario-request.js';
import {isAdamHelp} from '../src/adam-help.js';
import {adamSlashMatches} from '../src/adam-slash-commands.js';
import {isAdamChannelSummary} from '../src/adam-channel-summary.js';
import {readFvgInventory} from '../src/adam-fvg-inventory.js';
import {isAdamChartDataQuestion} from '../src/adam-chart-data-question.js';
import {isAdamResearchPreflight} from '../src/adam-research-preflight.js';
import {isAdamHistorySummary} from '../src/adam-history-summary.js';
import {isAdamResearchCompareSummary} from '../src/adam-research-compare-summary.js';
assert.deepEqual(adamSlashMatches('/FVG').map(x=>x.id),['fvg','fvg-goster','fvg-liste']);
assert.equal(adamSlashMatches('/kır')[0].id,'kirilim');
assert.deepEqual(adamSlashMatches('/ör'),[]);
assert.equal(adamSlashMatches('fiyatı /ör'),null);
assert.equal(adamSlashMatches('/or '),null);
assert.equal(adamSlashMatches('/bilinmeyen').length,0);
assert.deepEqual(adamSlashMatches('/').map(x=>x.id),['yardim','gri','vp','fvg','fvg-goster','fx','ict','bos','kirilim','yon','baski','zaman','kirilim-liste','fvg-liste','kanal','kaynak','alarm-durumu','analiz','test-onizle','test-ozeti','karsilastirma-ozeti']);
assert.equal(adamSlashMatches('https://www.example.com'),null);
for(const [id,matches] of Object.entries({'fvg-liste':readFvgInventory,kanal:isAdamChannelSummary,
  kaynak:isAdamChartDataQuestion,'test-onizle':isAdamResearchPreflight,'test-ozeti':isAdamHistorySummary,'karsilastirma-ozeti':isAdamResearchCompareSummary})){
  const cmd=adamSlashMatches('/'+id)[0];assert.equal(cmd.id,id);
  assert(matches(cmd.tr),cmd.tr);assert(matches(cmd.en),cmd.en);
}
for(const [id,aliases,verify] of [
  ['gri',['GRİ','gr','grey','gray','snipe','sn'],q=>assert.deepEqual(readAdamLayerCommand(q),{id:'reaction',enabled:true})],
  ['yardim',['help','komutlar','ne-var'],q=>assert(isAdamHelp(q),q)],
  ['kaynak',['veri-kaynagi','VERİ-KAYNAĞI','data-source'],q=>assert(isAdamChartDataQuestion(q),q)],
  ['test-onizle',['backtest-preview'],q=>assert(isAdamResearchPreflight(q),q)],
  ['test-ozeti',['backtest-summary'],q=>assert(isAdamHistorySummary(q),q)],
  ['vp',['VP','hacim-profili','HACİM-PROFİLİ','volume-profile','volumeprofile'],q=>assert.equal(readAdamVolumeProfile(q),'show')],
  ['fx',['FX'],q=>assert.equal(readAdamWatchLevelIntent(q)?.fx,true)],
  ['ict',['ICT','ıct'],q=>assert.equal(isAdamStructureRequest(q),true)],
  ['analiz',['an','analiz-et','analyze','analyse'],q=>assert.deepEqual(readScenarioRequest(q,()=>null,false),
    {kind:'scan',symbol:null,interval:null,plot:false,focus:'read',tour:true})]
]){
  const rows=adamSlashMatches('/'+id);
  assert.equal(rows.length,1);assert.equal(rows[0].id,id);
  for(const key of aliases)assert.deepEqual(adamSlashMatches('/'+key),rows,key);
  for(const value of [rows[0].tr,rows[0].en])verify(value);
  for(const text of ['“/'+id+'”','text /'+id,'/'+id+' çizme','/'+id+'?','/'+id+'/fx'])
    assert.equal(adamSlashMatches(text),null,text);
}
assert.deepEqual(adamSlashMatches('/backtest').map(x=>x.id),['test-onizle','test-ozeti']);
assert.deepEqual(adamSlashMatches('/volume').map(x=>x.id),['vp']);
for(const q of ['“/ne-var”','/help istemiyorum','/hacim-profili çizme','skip /backtest-summary','/data-source?'])
  assert.equal(adamSlashMatches(q),null,q);
for(const q of ['/helpful','/ne-varsa','/volume-profile-off','/backtest-run'])
  assert.deepEqual(adamSlashMatches(q),[],q);
assert.deepEqual(adamSlashMatches('/grilik'),[]);
assert.equal(adamSlashMatches('/f')[0].id,'fvg');
assert.equal(adamSlashMatches('/a')[0].id,'alarm-durumu');
console.log('Slash menu: existing commands only; no accidental URL or inline trigger.');
