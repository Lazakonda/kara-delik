import assert from 'node:assert/strict';
import {withinRequestBudget} from '../src/request-budget.js';
import {requestBiquoteJson} from '../src/quote-integrity.js';
import {createLiveMarketView} from '../src/live-market-view.js';
import {createBiquoteScanStatus} from '../src/biquote-market-status.js';
import {createPersonalClient} from '../src/personal-workspace.js';
const originals=[AbortSignal.any,AbortSignal.timeout];
AbortSignal.any=AbortSignal.timeout=undefined;
try {
  const one=new AbortController(),two=new AbortController();
  const pending=withinRequestBudget([one.signal,two.signal],5000,()=>new Promise(()=>{}));
  two.abort();
  await assert.rejects(pending,{name:'AbortError'});
  await assert.rejects(withinRequestBudget([two.signal],30,()=>assert.fail('pre-aborted')), {name:'AbortError'});
  await assert.rejects(withinRequestBudget([],12,()=>new Promise(()=>{})),{name:'TimeoutError'});
  assert.equal(await withinRequestBudget([],30,()=>42),42);

  const hosts=[];
  const request=async(url,{signal})=>{
    hosts.push(new URL(url).hostname);
    assert(!signal.aborted);
    if(hosts.length===1)throw new TypeError('Failed to fetch');
    return {ok:true,json:async()=>({ok:1})};
  };
  assert.deepEqual(await requestBiquoteJson('/api/latest?symbols=COPPERUSDT',one.signal,request),{ok:1});
  assert.deepEqual(hosts,['biquote.io','api.biquote.io']);
  let hits=0;
  await assert.rejects(requestBiquoteJson('/api/latest?symbols=COPPERUSDT',one.signal,async()=>{
    hits++;return {ok:false,status:429};
  }),/HTTP 429/);
  assert.equal(hits,1);

  const now=Date.now();
  const status=createBiquoteScanStatus(['EUR/USD'],name=>[name,null,null,'EURUSD'],one.signal,{
    now:()=>now,
    request:async()=>({EURUSD:{symbol:'EURUSD',marketState:'closed',bid:1,ask:1.1,mid:1.05,lastQuoteAt:new Date(now-3000).toISOString()}}),
  });
  assert.equal((await status('EUR/USD')).kind,'closed');

  const changed=[];
  const view=createLiveMarketView(async()=>[1,1,1,1,1],state=>changed.push(state.kind),{setTimer:()=>1,cancelTimer:()=>{}});
  view.set({key:'BTC/USD'});
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(changed,['loading','ready']);
  view.set(null);

  const client=createPersonalClient('https://example.invalid','x'.repeat(32),async(_url,{signal})=>{
    assert(!signal.aborted);
    return {ok:true,status:204};
  });
  assert.equal(await client.watch(),null);
} finally {
  [AbortSignal.any,AbortSignal.timeout]=originals;
}
console.log('Request deadlines: partial browser AbortSignal support, market/status/sync, bounded cancellation, same-source fallback and 429 preservation.');
