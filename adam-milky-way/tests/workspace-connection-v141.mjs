import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const js=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const start=js.indexOf('function updateConnectionDisplay()');
const end=js.indexOf('const startupHash=',start);
assert(start>=0&&end>start);
const events=new Map(), calls=[];
const env={marketConnectionEpoch:0,view:'bars',state:'ready',source:'Kraken',bars:[[1]],feedIssue:null,refreshConnectionRequest:new AbortController(),comparisonController:null,customPair:null,refreshDue:999,feedWarning:false,retry:false,
  window:{addEventListener:(key,fn)=>events.set(key,fn)},
  syncPriceAlarm:()=>calls.push('alarm'),
  updateNavigation:()=>calls.push('navigation'),
  renderFavoriteWatch:()=>calls.push('watchlist'),updateSnapshotVisibility:()=>calls.push('quotes'),
  renderPairView:opts=>{assert.equal(opts.refreshPeer,false);calls.push('pair');},
  refreshFrozenTradePanel:()=>calls.push('levels','answer'),
  renderScenarioComparison:()=>calls.push('comparison'),
  draw:()=>calls.push('paint'),canRetryMarket:()=>env.retry,
  followCandles:()=>{assert.equal(env.refreshDue,0);calls.push('refresh');},
};
vm.runInContext(js.slice(start,end),vm.createContext(env));
events.get('offline')();
assert.deepEqual(calls.splice(0),['alarm','navigation','watchlist','quotes','pair','levels','answer','comparison','paint']);
assert.equal(env.refreshDue,999);
assert.equal(env.feedWarning,true);
assert.equal(env.refreshConnectionRequest.signal.aborted,true);
assert.equal(env.feedIssue,'browser');
events.get('online')();
assert.equal(calls.pop(),'refresh','reconnect requires verification even after a previously healthy feed');
assert.equal(env.feedWarning,true,'a network event by itself is not feed recovery');
calls.length=0;env.feedWarning=false;env.refreshDue=999;
events.get('online')();
assert.deepEqual(calls.splice(0),['alarm','navigation','watchlist','quotes','pair','levels','answer','comparison','paint']);
assert.equal(env.refreshDue,999,'healthy feeds retain their existing poll schedule');
env.feedWarning=true;
events.get('online')();
assert.deepEqual(calls.splice(0),['alarm','navigation','watchlist','quotes','pair','levels','answer','comparison','paint','refresh']);
env.feedWarning=false;env.retry=true;env.refreshDue=999;
events.get('online')();
assert.equal(calls.pop(),'refresh','failed initial loads can recover on reconnect');
calls.length=0;env.view='image';env.retry=false;
events.get('offline')();
assert.deepEqual(calls,['alarm','navigation'],'local image view is not recomputed on disconnect');
env.view='bars';env.source='CSV';env.feedWarning=false;calls.length=0;
events.get('offline')();events.get('online')();
assert.equal(env.feedWarning,false);
assert(!calls.includes('refresh'),'reconnect must leave imported candles local');
const activePeer=new AbortController(),custom=new AbortController();
env.comparisonController=activePeer;env.comparisonState='loading';env.comparisonLastStarted=999;
env.customPair={controller:custom,state:'loading',startedAt:999,series:[[1]]};
events.get('offline')();
assert.equal(activePeer.signal.aborted,true);
assert.equal(env.comparisonController,null);
assert.equal(env.comparisonState,'error');
assert.equal(env.comparisonLastStarted,0);
assert.equal(custom.signal.aborted,true);
assert.equal(env.customPair.state,'error');
assert.deepEqual(env.customPair.series,[[1]]);
console.log('Connection changes update chart and scenario in the same turn; only unhealthy live feeds retry immediately.');
