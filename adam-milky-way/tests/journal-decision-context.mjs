import assert from 'node:assert/strict';
import {decisionSnapshotText,describeChartDecision} from '../src/chart-decision-summary.js';
import {makeJournalBackup,parseJournalBackup,validateJournalEntry} from '../src/journal-backup.js';

const savedAt=1797100000;
const snapshot=describeChartDecision({readiness:'closed',feedKind:'closed'});
const decisionContext={data:snapshot.data,entry:snapshot.entry,savedAt};
const note={id:'journal-context',symbol:'XAU/USD',time:savedAt-3600,source:'biquote',mode:'pullback',side:0,
  levels:[],interval:'60m',note:'Piyasa kapalıyken not aldım.',decisionContext};
const clean=validateJournalEntry(note);
assert.deepEqual(clean.decisionContext,decisionContext);
assert.equal(decisionSnapshotText(clean.decisionContext,(_,tr)=>tr),
  'Veri: Kaynak piyasayı kapalı bildiriyor · Giriş: Giriş seviyesi gösterilmiyor');
assert.deepEqual(parseJournalBackup(JSON.stringify(makeJournalBackup([note],{}))).entries[0],clean);
assert.equal(validateJournalEntry({...note,decisionContext:{...decisionContext,entry:'technical'}}).decisionContext,undefined);
assert.equal(validateJournalEntry({...note,decisionContext:{...decisionContext,data:'__proto__'}}).decisionContext,undefined);
assert.equal(validateJournalEntry({...note,decisionContext:{...decisionContext,savedAt:'1'}}).decisionContext,undefined);
assert.equal(validateJournalEntry({...note,side:1,levels:[10,9,12]}).decisionContext,undefined);
assert.equal(validateJournalEntry({...note,decisionContext:undefined}).decisionContext,undefined);
const history=describeChartDecision({readiness:'replay',feedKind:'ready',decision:{reason:'technical',kind:'standard',levels:{entry:10,target:12,stop:9}},now:1,validUntil:20});
assert.equal(history.entry,'history-only','replay cannot record a live reference as its reason');
console.log('Saved journal context remains informational and round-trips without adding trade levels; prior notes still load.');
