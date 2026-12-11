#!/usr/bin/env node
// Research-only comparison of stateless chart selectors. No broker calls.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
export const step=300;
const mature=12;

export function assess(plan,levels,next,now,costBps,trigger=plan.entry,cadence=step){
  const result=(kind,r=null)=>({kind,r});
  if(!next.length||next[0][0]!==now)return result('gap');
  const dir=plan.direction, open=next[0][1], fee=Math.abs(open)*costBps/10000;
  const risk=dir*(open-levels.stop)+fee,reward=dir*(levels.target-open)-fee;
  if(!Number.isFinite(trigger)||dir*(open-trigger)<=0||dir*(open-levels.stop)<=0||reward<risk||risk<=0)return result('entry-rejected');
  const end=plan.closedAt+plan.horizon*cadence;
  let lastClose=open;
  for(let i=0;now+i*cadence<end;i++){
    const b=next[i];
    if(b?.[0]!==now+i*cadence)return result('gap');
    const [,o,h,l,c]=b;
    lastClose=c;
    const tp=dir===1?h>=levels.target:l<=levels.target;
    const sl=dir===1?l<=levels.stop:h>=levels.stop;
    if(tp&&sl||dir*(o-levels.stop)<0||dir*(levels.target-o)<0)return result('ambiguous');
    if(tp)return result('target',reward/risk);
    if(sl)return result('stop',-1);
  }
  // For this research comparison only, mark unresolved replay at the final
  // scheduled close, net of the same assumed round-trip cost. No real fill.
  return result('timeout',(dir*(lastClose-open)-fee)/risk);
}

function parse(file){
  const raw=readFileSync(file,'utf8').trim().split(/\r?\n/);
  return raw.map((line,i)=>{
    const [us,o,h,l,c]=line.split(',').slice(0,5).map(Number),t=us/1e6;
    assert([t,o,h,l,c].every(Number.isFinite)&&Number.isSafeInteger(t)&&t%step===0&&o>0&&l>0&&l<=Math.min(o,c)&&h>=Math.max(o,c),file+':'+i);
    return [t,o,h,l,c];
  }).map((b,i,series)=>{assert(!i||b[0]-series[i-1][0]===step,'noncontiguous archive');return b;});
}

async function load(dir){
  const src=(file)=>import(pathToFileURL(resolve(dir,'src',file)));
  return {search:(await src('adaptive-live-search.js')).inspectAdaptiveLiveSearch,
    read:(await src('adaptive-observer.js')).adaptiveObservation,
    pinned:(await src('trade-follow.js')).pinnedTradeView};
}

const stat=()=>({windows:0,pending:0,costImpossible:0,managedExcluded:0,eligible:0,entryRejected:0,targets:0,stops:0,
  gaps:0,ambiguous:0,timeout:0,netResolvedR:0,netMarkedR:0,marked:0,lateFresh:0,lock:0});
const statsKey={target:'targets',stop:'stops',gap:'gaps',ambiguous:'ambiguous',timeout:'timeout','entry-rejected':'entryRejected'};

function run(series,scope,versions,cost){
  const cadence=Number(scope.interval)*60;
  const warmup=cadence===step?288:96;
  const result=versions.map(stat);const selections={both:0,onlyOld:0,onlyNew:0,different:0};
  for(let i=warmup;i<series.length-mature;i++){
    const history=series.slice(Math.max(0,i-320),i), now=history.at(-1)[0]+cadence;
    const opts={now,cost,horizon:mature,mode:'breakout',explicit:false};
    const computed=versions.map(({search,pinned,read},j)=>{
      const s=result[j];s.windows++;
      const selected=search(history,scope,opts),plan=selected.plan;
      if(selected.kind==='cost-impossible')s.costImpossible++;
      if(!plan)return null;
      const obs=read(plan,scope,history,{now,cost,baseline:pinned(plan,scope,history,{now})});
      if(['waiting','retested'].includes(obs?.trial))s.pending++;
      if(obs?.trial==='managed'&&obs.levels)s.managedExcluded++;
      if(obs?.trial!=='active'||!obs.levels)return null;
      if(now-plan.closedAt>=4*cadence&&obs.confirmationTime===now-cadence)s.lateFresh++;
      return {plan,levels:obs.levels,trigger:obs.trigger};
    });
    if(computed[0]&&computed[1]){
      selections.both++;
      if(JSON.stringify(computed[0])!==JSON.stringify(computed[1]))selections.different++;
    }else if(computed[0])selections.onlyOld++;
    else if(computed[1])selections.onlyNew++;
    for(const [j,pick] of computed.entries()){
      if(!pick)continue;
      const s=result[j];
      if(now<s.lock)continue;
      s.eligible++;
      // Read later candles only after both decisions are fixed, starting at the
      // next open. Never allow overlapping scoring windows within a policy.
      const seen=assess(pick.plan,pick.levels,series.slice(i,i+mature),now,cost,pick.trigger,cadence);
      s[statsKey[seen.kind]]++;
      if(seen.r!==null){
        s.netMarkedR+=seen.r;s.marked++;
        if(seen.kind!=='timeout')s.netResolvedR+=seen.r;
      }
      if(seen.kind!=='entry-rejected')s.lock=pick.plan.closedAt+pick.plan.horizon*cadence;
    }
  }
  return {byVersion:result.map(({lock,...s})=>s), selections};
}

function hourly(five){
  return Array.from({length:Math.floor(five.length/12)},(_,i)=>{
    const chunk=five.slice(i*12,(i+1)*12), first=chunk[0];
    assert(first[0]%3600===0);
    return [first[0],first[1],Math.max(...chunk.map(b=>b[2])),Math.min(...chunk.map(b=>b[3])),chunk.at(-1)[4]];
  });
}

async function main(){
  const [before,after,...files]=process.argv.slice(2);
  if(!before||!after||!files.length)throw Error('usage: node spider-selection-replay.mjs <v1.3.8 app dir> <v1.3.9 app dir> <BTCUSDT.csv> <ETHUSDT.csv>');
  const versions=await Promise.all([load(before),load(after)]);
  for(const file of files){
    const coin=file.match(/(?:^|\/)(BTC|ETH)USDT\.csv$/)?.[1];
    assert(coin,'Expected BTCUSDT.csv or ETHUSDT.csv');
    // Kraken/USD tags are an internal input adapter for the public-series
    // code path only; reports identify Binance Spot USDT, never Kraken/Exness.
    const scope={symbol:coin+'/USD',interval:'5',source:'Kraken',view:'bars',state:'ready'};
    const series=parse(file);
    console.log(JSON.stringify({source:'Binance Spot',symbol:coin+'USDT',bars:series.length,
      first:new Date(series[0][0]*1000).toISOString(),last:new Date(series.at(-1)[0]*1000).toISOString()}));
    const grid=process.env.ADAM_REPLAY_HOURLY_ONLY==='1'?[['60',hourly(series)]]:[['5',series],['60',hourly(series)]];
    const costs=process.env.ADAM_REPLAY_COST==='10'?[10]:[0,10,20];
    for(const [interval,bars] of grid)for(const cost of costs)console.log(JSON.stringify({symbol:coin+'USDT',interval,
      costBps:cost,...run(bars,{...scope,interval},versions,cost)}));
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)await main();
