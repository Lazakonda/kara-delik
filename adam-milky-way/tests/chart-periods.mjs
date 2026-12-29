import assert from 'node:assert/strict';
import {combineChartBars,fetchExtraChartBars,isExtraChartPeriod,mountChartPeriods,readExtraChartBars} from '../src/chart-periods.js';
import {buildCandleVolumeProfile,candleVolume} from '../src/adam-volume-profile.js?v=99904';
const select={value:'5',ownerDocument:{createElement:()=>({dataset:{}})},replaceChildren(...options){this.options=options;}};
mountChartPeriods(select);
assert.equal(select.value,'5');
assert.deepEqual(select.options.map(x=>x.value),['1','5','15','30','60','120','240','480','720','1440']);
assert.deepEqual(select.options.map(x=>x.dataset.tr),['1 dk · CSV','5 dk','15 dk','30 dk','1 sa','2 sa','4 sa','8 sa','12 sa','1 gün']);
assert(!isExtraChartPeriod('1')&&!isExtraChartPeriod('60')&&isExtraChartPeriod('15'));
const stamp=1800000000, row=(openTime,more={})=>({openTime,open:1,high:3,low:1,close:2,...more});
const feed={symbol:'EURUSD',interval:'15m',bars:[row(stamp-2700),row(stamp-1800,{isOpen:true}),row(stamp-900),row(stamp-850),row(stamp)]};
const scope={symbol:'EURUSD',minutes:'15',now:stamp+200};
assert.deepEqual(readExtraChartBars(feed,scope).series.map(x=>x[0]),[stamp-2700,stamp-900]);
assert(readExtraChartBars(feed,scope).series.every(bar=>candleVolume(bar)===undefined));
assert.throws(()=>readExtraChartBars({...feed,interval:'5m'},scope),/identity/);
assert.throws(()=>readExtraChartBars({...feed,bars:[...feed.bars,row(stamp-900,{close:3})]},scope),/Conflicting/);
const data={error:[],result:{XXBTZUSD:[[stamp-1800,1,3,1,2],[stamp-900,1,3,1,2]]}};
assert.deepEqual(readExtraChartBars(data,{...scope,kraken:'XBTUSD'}).series.map(x=>x[0]),[stamp-1800]);
assert.throws(()=>readExtraChartBars(data,{...scope,kraken:'ETHUSD'}),/identity/);
const hour=3600, utc=1800000000;
const hourly=[[utc,2,5,1,3],[utc+hour,3,7,2,6],[utc+2*hour,6,8,5,7]];
assert.deepEqual(combineChartBars(hourly,60,120),[[utc,2,7,1,6]]);
assert.deepEqual(combineChartBars([hourly[0],hourly[2]],60,120),[]);
console.log('Chart-only periods: readable labels, closed candles, gaps, conflicts and matching provider identity.');

const fixtureBudget=512*1024;
const instrument=['BTC/USD','XBTUSD'];
const originalFetch=globalThis.fetch;
const utcNow=Math.floor(Date.now()/1000);
function completeReply(minutes){
  const span=Number(minutes)*60, tail=Math.floor(utcNow/span)*span;
  const rows=Array.from({length:721},(_,i)=>[tail-(720-i)*span,
    '100.123456789012345678','106.123456789012345678','98.123456789012345678','104.123456789012345678',
    '103.123456789012345678','1234567.123456789012345678',1234567]);
  return {error:[],result:{XXBTZUSD:rows,last:rows.at(-1)[0]}};
}
try{
  const data=completeReply('15'), bytes=new TextEncoder().encode(JSON.stringify(data)).byteLength;
  assert(bytes>90_000&&bytes<fixtureBudget/3,'full history should fit with substantial headroom');
  globalThis.fetch=async()=>new Response(JSON.stringify(data),{headers:{'Content-Length':String(fixtureBudget+1)}});
  await assert.rejects(fetchExtraChartBars(instrument,'15'),/Market response too large/);
  for(const minutes of ['15','30','1440']){
    const reply=completeReply(minutes),controller=new AbortController();
    globalThis.fetch=async(url,{signal})=>{
      assert.equal(signal,controller.signal);
      assert.equal(new URL(url).origin,'https://api.kraken.com');
      assert.equal(new URL(url).searchParams.get('interval'),minutes);
      return Response.json(reply);
    };
    const closed=await fetchExtraChartBars(instrument,minutes,controller.signal);
    assert.equal(closed.source,'Kraken');
    assert.equal(closed.series.length,720);
    assert.equal(closed.series.at(-1)[0],reply.result.last-Number(minutes)*60);
    assert(closed.series.every(bar=>bar.length===5&&candleVolume(bar)?.volume>0),'closed Kraken volume must reach VP');
    assert.equal(buildCandleVolumeProfile(closed.series.slice(-60),{cadence:Number(minutes)*60,now:utcNow}).kind,'ready');
    const rows=reply.result.XXBTZUSD;
    const samePriceConflict=[...rows.at(-2)];samePriceConflict[6]='2';
    const ambiguous=readExtraChartBars({error:[],result:{XXBTZUSD:[...rows.slice(0,-1),samePriceConflict,rows.at(-1)]}},
      {symbol:'XBTUSD',kraken:'XBTUSD',minutes,now:utcNow});
    assert.equal(candleVolume(ambiguous.series.at(-1)),undefined,'conflicting volume invalidates the bar metadata');
  }
  let cancelled=false;
  const stream=new ReadableStream({
    start(controller){controller.enqueue(new Uint8Array(fixtureBudget+1));},
    cancel(){cancelled=true;},
  });
  globalThis.fetch=async()=>new Response(stream,{headers:{'Content-Length':'500'}});
  await assert.rejects(fetchExtraChartBars(instrument,'30'),/Market response too large/);
  assert(cancelled);
  globalThis.fetch=async()=>new Response(null,{status:429});
  await assert.rejects(fetchExtraChartBars(instrument,'1440'),/HTTP 429/);
}finally{globalThis.fetch=originalFetch;}
console.log('Kraken custom periods accept full closed history and cancel oversized response streams without changing HTTP 429.');
