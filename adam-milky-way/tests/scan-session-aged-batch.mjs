import assert from 'node:assert/strict';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const root=process.argv[2]??fileURLToPath(new URL('..',import.meta.url));
const {createBiquoteScanStatus,marketStatusMaxAgeMs}=await import(pathToFileURL(resolve(root,'src/biquote-market-status.js')));
const {scanTradeDesk}=await import(pathToFileURL(resolve(root,'src/trade-desk.js')));
const epoch=Date.UTC(2026,11,12,18,20);
const scope=['TST01','TST02','TST03','TST04','TST05','TST06'],instrument=s=>[s];
const quote=(symbol,state,clock)=>({symbol,marketState:state,bid:10,ask:12,mid:11,lastQuoteAt:new Date(clock-(state==='closed'?3600000:0)).toISOString()});
const codes=path=>new URLSearchParams(path.split('?')[1]).getAll('symbols');
{
 let clock=epoch;const calls=[],marketReads=[];
 const options={pace:0,allMarkets:true,now:()=>clock/1000,sourceFor:()=> 'biquote',
  sessionLookup:(names,signal)=>createBiquoteScanStatus(names,instrument,signal,{
   now:()=>clock,
   request:async path=>{
    const members=codes(path);calls.push(members);
    return Object.fromEntries(members.map(code=>{
     const open=['TST01','TST02'].includes(code)||calls.length===2&&code==='TST04';
     return [code,quote(code,open?'open':'closed',clock)];
    }));
   }
  })};
 const result=await scanTradeDesk('fast',scope,async name=>{
  marketReads.push(name);
  if(name==='TST01')clock+=marketStatusMaxAgeMs;
  const end=Math.floor(clock/300000)*300;
  return {series:Array.from({length:28},(_,i)=>[end-(28-i)*300,10,11,9,10]),source:'biquote'};
 },undefined,options);
 assert.deepEqual(calls,[scope,scope.slice(2)],'an aged group checks only unvisited symbols once more');
 assert.deepEqual(marketReads,['TST01','TST02','TST04'],'a still-closed market never downloads candles');
 assert.equal(result.find(row=>row.symbol==='TST03').kind,'closed');
 assert.equal(result.find(row=>row.symbol==='TST03').sessionCheckedAt,epoch+marketStatusMaxAgeMs);
}
{
 let clock=epoch;const calls=[];
 const session=createBiquoteScanStatus(scope,instrument,undefined,{now:()=>clock,request:async p=>{
  const members=codes(p);calls.push(members);
  return Object.fromEntries(members.map(code=>[code,quote(code,'closed',clock)]));
 }});
 await session('TST01');
 clock+=marketStatusMaxAgeMs;assert.equal(await session('TST01'),null);
 const pair=await Promise.all([session('TST03'),session('TST04')]);
 assert(pair.every(item=>item?.kind==='closed'&&item.checkedAt===clock));
 assert.equal((await session("TST03")).checkedAt,clock,"fresh recheck also serves repeat readers without more requests");
 assert.equal(await session("TST01"),null,"an already checked member is not queried again");
 clock+=marketStatusMaxAgeMs;assert.equal(await session('TST06'),null);
 assert.equal(calls.length,2,'the group never loops');
}
{
 let clock=epoch,calls=0;
 const session=createBiquoteScanStatus(scope,instrument,undefined,{now:()=>clock,request:async p=>{
  if(++calls===2)throw new Error('HTTP 429');
  return Object.fromEntries(codes(p).map(code=>[code,quote(code,'closed',clock)]));
 }});
 await session('TST01');clock+=marketStatusMaxAgeMs;
 await assert.rejects(session('TST03'),/HTTP 429/);
 assert.equal(calls,2);
}
{
 let clock=epoch,calls=0;
 const controller=new AbortController();
 const session=createBiquoteScanStatus(scope,instrument,controller.signal,{now:()=>clock,request:async p=>{
  if(++calls===2)controller.abort();
  return Object.fromEntries(codes(p).map(code=>[code,quote(code,'closed',clock)]));
 }});
 await session('TST01');clock+=marketStatusMaxAgeMs;
 await assert.rejects(session('TST03'),{name:'AbortError'});
 assert.equal(calls,2);
}
console.log('Slow scan: expired session batches refresh only unread symbols once; closed markets make no candle requests, reopened markets do, and limits are respected.');
