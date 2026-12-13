import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {journalArchiveReplay} from '../src/journal-archive-replay.js';
const b=Array.from({length:1020},(_,i)=>[1700000000+i*300,100+i,106+i,97+i,102+i]);
const stored=b.slice(510,526);
const image={broker:'Demo',provenance:'same-source',contextCheck:'consistent',start:stored[0][0],end:stored.at(-1)[0],candles:stored};
const a=journalArchiveReplay(image,b,'5');
assert.equal(a.series.length,720);
assert.equal(a.cursor,481);
assert.equal(a.series[a.cursor-1][0],image.end);
assert.equal(journalArchiveReplay(image,b.slice(0,526),5).cursor,481);
const revision=b.map((bar,i)=>i===515?[bar[0],bar[1],bar[2]+1,bar[3],bar[4]]:bar);
assert.deepEqual(revision[525],stored.at(-1));
assert.equal(journalArchiveReplay(image,revision,5),null,'unchanged last candle alone is insufficient');
assert.equal(journalArchiveReplay({...image,provenance:'other-source'},b,5),null);
assert.equal(journalArchiveReplay(image,b.filter((_,i)=>i!==515),5),null);
assert.equal(journalArchiveReplay(image,b,60),null);
const app=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const portion=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)));
const fields={replay:{},journal:{open:true},lens:{options:[{value:'5'}]},'broker-archive-name':{}};
const seen=[], scroll=[];
let pending;
const env=vm.createContext({
  request:2,chartUpload:0,screenshotUpload:0,byId:key=>fields[key],
  drawer:{open:true},activeDrawer:'journal',archives:new Map(),
  instrumentsByName:new Map([['XAU/USD',{group:1,symbol:3}]]),brokerArchiveKey:()=> 'XAU/USD|5|Demo',
  loadArchive:()=>new Promise(r=>pending=r),journalArchiveReplay,phrase:(_en,tr)=>tr,
  stopReplay(){},showUploadStatus(){},resetTrace(){},releaseScreenshot(){},rememberWorkspace(){},currentSymbol:()=>['XAU/USD'],
  renewMarketRequest(){},closeChartDrawer(){},render:()=>seen.push(env.replayEnd),trace:()=>seen.push(env.replayEnd),
  refreshLabels(){},chart:{focus(){}},stage:{scrollIntoView:()=>scroll.push(1)},reduced:{matches:true},
});
vm.runInContext(portion('function showBrokerChart','byId(\'csv\').addEventListener')+
  portion('let journalArchiveRequest','function appendJournalImageLinks'),env);
const record={symbol:'XAU/USD',interval:'5m',image};
const button={},feedback={};
let open=env.openJournalMatchedArchive(record,button,feedback);
pending(revision);await open;
assert.equal(seen.length,0);assert.match(feedback.textContent,/uyuşmuyor/);
open=env.openJournalMatchedArchive(record,button,feedback);
env.drawer.open=false;pending(b);await open;
assert.equal(seen.length,0,'closing the drawer withdraws the pending navigation');
env.drawer.open=true;
open=env.openJournalMatchedArchive(record,button,feedback);
pending(b);await open;
assert.deepEqual(seen,[481,481],'first render and trace must both use the matched candle cutoff');
assert.equal(fields.replay.open,true);
assert.equal(env.revealed?.()?.at(-1)?.[0]??env.bars[env.replayEnd-1][0],image.end);
assert.equal(scroll.length,1);
console.log('Journal replay validates the entire same-source window and mounts directly at its final recorded candle.');
