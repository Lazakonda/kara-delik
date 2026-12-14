import assert from 'node:assert/strict';
import vm from 'node:vm';
import {withinRequestBudget} from '../src/request-budget.js';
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
  AbortController,withinRequestBudget,
  request:2,chartUpload:0,screenshotUpload:0,byId:key=>fields[key],
  frozenTradePlan:{symbol:'XAU/USD'},frozenReport:{state:'old'},chartLevelOrigin:{mode:'adaptive'},
  autoPin:true,frozenAutoMode:'breakout',dismissedConfirmation:'old',keyboardCandle:1700000000,
  drawer:{open:true,close(){this.open=false;},addEventListener(){}},activeDrawer:'journal',archives:new Map(),
  instrumentsByName:new Map([['XAU/USD',{group:1,symbol:3}]]),brokerArchiveKey:()=> 'XAU/USD|5|Demo',
  loadArchive:()=>new Promise(r=>pending=r),journalArchiveReplay,phrase:(_en,tr)=>tr,
  stopReplay(){},stopHistorySearch(){},showUploadStatus(){},resetTrace(){},releaseScreenshot(){},rememberWorkspace(){},currentSymbol:()=>['XAU/USD'],
  renewMarketRequest(){},render:()=>seen.push(env.replayEnd),trace:()=>seen.push(env.replayEnd),
  refreshLabels(){},chart:{focus(){}},stage:{scrollIntoView:()=>scroll.push(1)},reduced:{matches:true},
});
vm.runInContext(portion('function showBrokerChart','byId(\'csv\').addEventListener')+
  portion('function focusArchiveChart()',"byId('open-broker-archive').addEventListener")+
  portion('let journalArchiveRequest','function appendJournalImageLinks')+
  portion('function closeChartDrawer()',"byId('open-chart-drawer').addEventListener"),env);
const record={symbol:'XAU/USD',interval:'5m',image};
const button={},feedback={};
let open=env.openJournalMatchedArchive(record,button,feedback);
pending(revision);await open;
assert.equal(seen.length,0);assert.match(feedback.textContent,/uyuşmuyor/);
open=env.openJournalMatchedArchive(record,button,feedback);
const firstRead=pending;
env.closeChartDrawer();
assert.equal(button.disabled,false);
assert.equal(feedback.textContent,'');
env.drawer.open=true;firstRead(b);await open;
assert.equal(seen.length,0,'closing then reopening before the asynchronous read resolves cannot revive navigation');
open=env.openJournalMatchedArchive(record,button,feedback);
const superseded=pending;
const newer=env.openJournalMatchedArchive(record,button,feedback);
superseded(b);await open;
assert.equal(button.disabled,true,'an old completion cannot re-enable the new request');
pending(revision);await newer;
assert.equal(seen.length,0);
env.drawer.open=true;
open=env.openJournalMatchedArchive(record,button,feedback);
pending(b);await open;
assert.deepEqual(seen,[481,481],'first render and trace must both use the matched candle cutoff');
assert.equal(fields.replay.open,true);
assert.equal(env.frozenTradePlan,null);assert.equal(env.frozenReport,null);
assert.equal(env.chartLevelOrigin,null);assert.equal(env.autoPin,false);
assert.equal(env.dismissedConfirmation,'');assert.equal(env.keyboardCandle,null);
assert.equal(env.revealed?.()?.at(-1)?.[0]??env.bars[env.replayEnd-1][0],image.end);
assert.equal(scroll.length,1);
console.log('Journal replay validates the entire same-source window and mounts directly at its final recorded candle.');

// A render pass may move the row, but must keep the same feedback and
// disabled state. Filtering that row out invalidates the pending navigation.
env.document={
 activeElement:null,
 createElement:()=>({events:{},isConnected:true,disabled:false,setAttribute(){},addEventListener(name,fn){this.events[name]=fn;},
  focus(){env.document.activeElement=this;}})
};
const saved={...record,id:'saved-image'};
const [action,notice]=env.journalArchiveAction(saved);
env.drawer.open=true;open=env.openJournalMatchedArchive(saved,action,notice);
const [rerendered,reused]=env.journalArchiveAction(saved);
assert.equal(rerendered,action);assert.equal(reused,notice);
assert.match(reused.textContent,/kontrol ediliyor/);assert.equal(rerendered.disabled,true);
env.settleJournalArchiveActions({contains:node=>node===action},null);
assert.equal(rerendered.disabled,true);
const before=seen.length;env.settleJournalArchiveActions({contains:()=>false},null);
assert.equal(action.disabled,false);assert.equal(notice.textContent,'');
pending(b);await open;
assert.equal(seen.length,before,'filtering out the clicked record must cancel the old archive open');
const [returned]=env.journalArchiveAction(saved);
assert.notEqual(returned,action,'discard detached handles');
env.settleJournalArchiveActions({contains:node=>node===returned},returned);
assert.equal(env.document.activeElement,returned,'keyboard focus returns on a normal redraw');

env.withinRequestBudget=(parents,delay,operation)=>{
  assert.equal(delay,12000);
  return withinRequestBudget(parents,5,operation);
};
env.drawer.open=true;
await env.openJournalMatchedArchive(saved,returned,notice);
assert.equal(returned.disabled,false);
const priorSeen=seen.length,late=pending;
assert.match(notice.textContent,/zamanında yanıt vermedi/);
late(b);await Promise.resolve();
assert.equal(seen.length,priorSeen,'a later response after deadline cannot drive navigation');
