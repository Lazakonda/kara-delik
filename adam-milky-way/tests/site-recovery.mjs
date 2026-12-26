import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createBiquotePublicClient,retryDelay} from '../src/quote-integrity.js';
import {collectBackupArchives} from '../src/workspace-backup.js';
import {readPaperDecisions,paperOutcome,matchesPaperAnchor,makePaperDecision} from '../src/paper-replay.js';
import {followScenario,scenarioRuleVersion} from '../src/market.js';
const requestBiquoteJson=createBiquotePublicClient();
const path='/api/COPPERUSDT/ohlc?interval=5m';
const tries=[];
const json=await requestBiquoteJson(path,undefined,async (url,{signal})=>{
  assert(signal instanceof AbortSignal);
  tries.push(url);
  if(tries.length===1)throw new TypeError('connection lost');
  return {ok:true,json:async()=>({symbol:'COPPERUSDT'})};
});
assert.deepEqual(tries,['https://biquote.io'+path,'https://api.biquote.io'+path]);
assert.equal(json.symbol,'COPPERUSDT');
for(const status of [404,429]){
 let count=0;
 const requestBiquoteJson=createBiquotePublicClient();
 await assert.rejects(requestBiquoteJson(path,undefined,async()=>{count++;return {ok:false,status};}),new RegExp('HTTP '+status));
 assert.equal(count,1);
}
let count=0;
const controller=new AbortController();
await assert.rejects(requestBiquoteJson(path,controller.signal,async()=>{count++;controller.abort();throw Error('stale');}),{name:'AbortError'});
assert.equal(count,1);
assert.deepEqual([1,2,3,4,5,6].map(retryDelay),[60000,120000,240000,240000,240000,240000]);

const candle=t=>[t,10,12,8,11];
const memory=new Map([
 ['EUR/USD|60',{series:[candle(7200)],memoryOnly:true}],
 ['XCU/USD|60',{series:[candle(10800)],memoryOnly:true}],
 ['USD/JPY|60',{series:[candle(14400)]}],
]);
assert.deepEqual(collectBackupArchives([{key:'EUR/USD|60',series:[candle(3600)]}],memory),
 {partial:false,files:[{key:'EUR/USD|60',series:[candle(3600),candle(7200)]},{key:'XCU/USD|60',series:[candle(10800)]}]});
assert.equal(collectBackupArchives(null,memory).partial,true);

const code=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const launch=readFileSync(new URL('../src/access.js',import.meta.url),'utf8');
assert(launch.indexOf('const submittedPassword')<launch.indexOf('await readPayload()'));
assert(launch.includes('openTerminal(submittedPassword, payload)'));
assert(launch.includes('passwordInput.readOnly = false'));
const slice=(a,b)=>code.slice(code.indexOf(a),code.indexOf(b,code.indexOf(a)));
const listeners=[];
const chartPanel={classList:{contains:()=>true}};
let closes=0,focuses=0,prevented=0,modalOpen=false;
const start=code.indexOf("document.addEventListener('keydown'",code.indexOf("document.addEventListener('fullscreenchange'"));
const end=code.indexOf("new ResizeObserver(renderChartDisplay)",start);
assert(start>=0&&end>start);
new Function('chartPanel','document','closeChartFocus','byId',code.slice(start,end))(
 chartPanel,{addEventListener:(_,fn)=>listeners.push(fn),querySelector:()=>modalOpen?{}:null},
 ()=>closes++,()=>({focus(){focuses++;}}));
assert.equal(listeners.length,1);
const escape=(defaultPrevented=false)=>listeners[0]({key:'Escape',defaultPrevented,preventDefault(){prevented++;}});
escape(true);
modalOpen=true;escape();modalOpen=false;
escape();
assert.equal(closes,1);assert.equal(focuses,1);assert.equal(prevented,1);

const bars=Array.from({length:15},(_,i)=>[(i+1)*60,99,101,98.1,99]);
bars[12]=[780,99,102,98.5,101];
bars[13]=[840,101,104.5,100,103];
const context={symbol:'EUR/USD',interval:'1',source:'CSV',broker:'Test',mode:'breakout',ruleVersion:scenarioRuleVersion,horizon:12,
  plan:{setup:true,mode:'breakout',direction:1,entry:100,stop:98,target:104}};
const accepted=makePaperDecision({...context,bar:bars[11]},{decision:'accept'},'accepted',1);
const skipped=makePaperDecision({...context,bar:bars[12]},{decision:'skip'},'skip',2);
assert(accepted&&skipped);
const paper=slice('function renderPaperReplay(data,', 'function recordPaperReplay');
const output=new Map(),pending=[];
const run = new Function('bars','output','pending','persisted','ctx','matchesPaperAnchor','paperOutcome','followScenario','decisions',`
 const view='bars',replayEnd=14,replayTimer=null,paperReplayComplete=null,paperCursorHigh=new WeakMap();
 const practiceChecks=[],practiceStart=()=>1,phrase=(_,tr)=>tr,timeLabel=String,localStorage={},analysis={setup:true};
 const paperLabels={target:['Target','Hedef'],active:['Active','Açık'],waiting:['Waiting','Bekleniyor']};
 const readPaperDecisions=()=>decisions, paperReplayContext=data=>({...ctx,bar:data.at(-1)});
 const byId=id=>output.get(id) || (output.set(id,{dataset:{},setAttribute(){},querySelectorAll(){return[]}}),output.get(id));
 const savedPaperOutcome=item=>persisted.get(item.id)??null;
 const saveJournalPaperOutcomes=updates=>pending.push(...updates);
 ${paper}
 return renderPaperReplay;
`);
const stored=new Map();
const replay=run(bars,output,pending,stored,context,matchesPaperAnchor,paperOutcome,followScenario,[skipped,accepted]);
replay(bars.slice(0,13));
assert.equal(pending.find(([d])=>d.id==='accepted')[1].status,'active');
assert(!pending.some(([d])=>d.id==='skip'));
pending.length=0;
replay(bars.slice(0,14),{storeOutcomes:false});
assert.equal(pending.length,0,'ADAM pause renders without journal outcome writes');
assert.match(output.get('paper-replay-status').textContent,/Pas geç.*Hedef/);
replay(bars.slice(0,14));
assert.equal(pending.find(([d])=>d.id==='accepted')[1].status,'target');
assert.match(output.get('paper-replay-status').textContent,/Pas geç.*Hedef/);
stored.set('accepted',pending[0][1]);
pending.length=0;
replay(bars.slice(0,14));
assert.equal(pending.length,0);
console.log('Site recovery: same-provider retry, no retry for 404/429/cancel, session archives, login capture, layered Escape and accept→skip replay all pass.');
