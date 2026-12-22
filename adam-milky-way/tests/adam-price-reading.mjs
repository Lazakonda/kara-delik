import assert from 'node:assert/strict';
import {createScenarioScan,measureShortVisibleReading,measureVisibleHistoricalReading,measureGappedVisibleReading} from '../src/adam-scenario-study.js';
import {readScenarioRequest} from '../src/adam-scenario-request.js';
import {scenarioFrame,studyAnswer,paintScenario} from '../src/adam-scenario-view.js';

const start=1800000000,step=300;
const series=(n,tail=[])=>Array.from({length:n},(_,i)=>[start+step*i,...(tail[i-n+tail.length]??[100,105,95,100])]);
const read=(a,now=a.at(-1)[0]+step)=>{
  const run=createScenarioScan(a,{cadence:step,now});
  return run?.advance(720).result;
};
const scan=(...tail)=>read(series(60,tail));
const action=(...tail)=>scan(...tail).reading;
const up=[100,108,99,107],test=[107,109,105,108],lost=[106,107,99,101],hold=[107,108,106,107];
const mirror=a=>[200-a[0],200-a[2],200-a[1],200-a[3]];
for(const [bar,label] of [[up,'break-up'],[mirror(up),'break-down'],[[100,106,98,104],'wick-up'],
 [[100,104,94,96],'wick-down'],[[100,106,94,99],'both'],[[106,107,96,99],'back'],[[100,105,98,105],'edge'],
 [[107,110,106,108],'gap-up'],[[91,93,88,89],'gap-down'],[[100,105,96,100],'inside']]){
  const r=action(bar);assert.equal(r.event,label);
  assert.equal(r.band.high,105);assert.equal(r.band.low,95);
}
for(const [fn,d] of [[x=>x,1],[mirror,-1]]){
 const get=(...a)=>action(...a.map(fn)).recent;
 assert.equal(get(up).phase,'waiting');
 assert.equal(get(up).tested,null);
 assert.equal(get(up,hold).phase,'waiting');
 assert.equal(get(up,test).level,100+5*d);
 assert.equal(get(up,test).direction,d);
 assert.equal(get(up,test).phase,'held');
 assert.equal(get(up,test).at,start+59*step);
 assert.equal(get(up,test).tested,start+60*step);
 assert.equal(get(up,test,lost).phase,'lost');
 const backInside=[101,103,98,100];
 const afterLoss=get(up,test,lost,backInside,backInside);
 assert.equal(afterLoss.phase,'lost');
 assert.equal(afterLoss.ended,start+58*step);
 assert.equal(afterLoss.tested,start+57*step);
 assert.equal(get(up,lost,backInside,mirror(up)).direction,-d);
 assert.equal(get(up,lost,backInside,mirror(up)).phase,'waiting');
 assert.equal(get(up,lost,...Array(5).fill(backInside)),null);
 assert.equal(get(up,[106,108,104,105]).phase,'edge');
 assert.equal(get(up,[103,108,102,106]).phase,'reclaimed');
 assert.equal(get(up,hold,hold,hold,hold,hold,hold),null);
}
const candle=action([99,105,95,102]).candle;
assert(Math.abs(candle.body-.3)<1e-10);
assert.equal(candle.position,.7);assert.equal(candle.upper,.3);assert.equal(candle.lower,.4);
const flat=read(series(100).map(([ts])=>[ts,100,100,100,100]));
assert.equal(flat.reading.event,'flat');assert.equal(flat.reading.candle.body,null);assert.equal(flat.reading.moveAtr,null);
assert.equal(flat.reading.travel,null);
const a=series(360).map(([ts],i)=>[ts,100+i,102+i,99+i,101+i]);
const rising=read(a);
assert.equal(rising.reading.bias,'up');
assert.deepEqual(rising.reading.frames.map(f=>f.minutes),[15,60]);
assert.deepEqual(read([...a,[start+360*step,460,700,300,302]]).reading.frames,rising.reading.frames);
assert.equal(read([...a,[start+360*step,460,700,300,302]]).reading.bias,'mixed');
assert.equal(read([...a.slice(0,300),...a.slice(-24)]).reading.frames.length,0);
assert.equal(read([...a.slice(0,300),...a.slice(-23)]),undefined);
assert.equal(read(a,a.at(-1)[0]+step-1),undefined);
assert.equal(read(a,a.at(-1)[0]+step*2+121),undefined);
assert.equal(read([...a.slice(0,-1),[a.at(-1)[0],9,8,7,9]]),undefined);
assert.equal(read(a.slice(-23)),undefined);
const parse=s=>readScenarioRequest(s,w=>({xauusd:'XAU/USD',btc:'BTC/USD',altin:'XAU/USD'})[w],true);
for(const [q,lens] of [['XAUUSD 5 dk kırılım mı fitil mi?','break'],['Geri test tuttu mu?','break'],
 ['Üst zaman dilimi ne diyor?','trend'],['zaman dilimleri uyuşuyor mu','trend'],['Son mumu yorumla','candle'],
 ['Alıcılar mı satıcılar mı baskın?','candle'],['hangi seviyeleri izlemeliyim','levels'],['What levels matter?','levels'],['kritik seviyeler nerede','levels']]){
 const intent=parse(q);
 assert.equal(intent?.focus,'read',q);assert.equal(intent.plot,false);assert.equal(intent.lens,lens);
}
assert.equal(parse('XAUUSD 5 dk kırılım mı fitil mi?').symbol,'XAU/USD');
assert.equal(parse('ADAM grafiği adım adım oku').tour,true);
assert.equal(parse('Grafiği nasıl okuduğunu göster').tour,true);
assert.equal(parse('BTC 15 dk grafigi okurmusun').interval,'15');
assert.equal(parse('xauusd 5 dk grafiği derinlemesine oku').focus,'read');
for(const q of ['Grafiği adım adım oku ve emir aç','geri test tuttu mu alarm kur','son mumu yorumlama',
 'trend güçlü mü ve çiz','grafiği adım adım okuma','grafiği oku ve pozisyon aç','XAUUSD BTC son mumu yorumla',
 'kırılım mı fitil mi? işlem önerme ve al','kırılım mı fitil mi ve alarm kur','XAUUSD 5 dk 15 dk kırılım var mı']){
 assert.notEqual(parse(q)?.kind,'scan',q);
}
for(const t of [(en,tr)=>tr,en=>en]){
 const opt={t,price:v=>v.toFixed(3),time:String,gate:{note:'TP 999'},symbol:'XAU/USD',source:'fixture',interval:5,focus:'read'};
 for(const s of [rising,flat,scan(up,test),scan(up,lost),scan([100,106,94,99])]){
  for(const lens of [null,'break','levels','trend','candle']){
   const reply=studyAnswer(s,{kind:'read',levels:null},{...opt,lens});
   assert.doesNotMatch(reply.text+' '+reply.details,/NaN|Infinity|undefined|TP |SL |Entry test|Giriş koşulu/);
   assert(reply.details.includes('fixture'));
   if(lens===null)assert((reply.text.match(/FX · /g)??[]).length<=1);
  }
 }
}
const tour=scenarioFrame(2650,true,rising,true);
assert.equal(tour.phase,'range');assert.equal(scenarioFrame(0,false,rising,true).phase,'done');
assert.equal(scenarioFrame(5000,true,rising,true).phase,'done');
assert.equal(scenarioFrame(3650,true,scan(up,test),true).retest,true);
assert.equal(parse('FX ile grafiği oku').lens,'zones');
assert.equal(parse('Geri testi göster').tour,true);
assert.equal(parse('Geri testi göster').lens,'break');
assert.equal(parse('Mumların şeklini yorumla').lens,'candle');
const labels=[],ctx=new Proxy({fillText:v=>labels.push(v),measureText:s=>({width:s.length*6})},{get:(o,k)=>o[k]??(()=>{})});
const view={scan:rising,selection:{kind:'read',levels:null},frame:tour,tour:true};
const opts={box:[2,2,300,300],bars:a.slice(-40),x:i=>3+i*7,y:p=>150+(450-p)*3,price:String,t:(_,tr)=>tr};
assert.equal(paintScenario(ctx,view,opts),true);
assert(labels.some(l=>l.includes('Önceki 20 mum')));
const retraced=scan(up,test);
assert(paintScenario(ctx,{...view,scan:retraced,frame:scenarioFrame(4650,true,retraced,true)},
  {...opts,bars:series(60,[up,test]).slice(-40),y:p=>150+(100-p)*3}));
assert(labels.some(l=>l.includes('Geri test tuttu')));
assert.equal(paintScenario(ctx,view,{...opts,bars:a.slice(-42,-2)}),false);
console.log('ADAM chart reading: frozen edges, retests, conflicting and partial frames, input integrity, read-only TR/EN, scope and tour passed.');


const shortTiming={cadence:step,now:start+24*step};
const shortRows=series(3,[[100,105,95,103],[103,109,94,98],[99,104,96,99]]);
const shortBefore=structuredClone(shortRows);
assert.deepEqual(measureShortVisibleReading(shortRows,shortTiming),{inputBars:3,firstClose:start+step,at:start+3*step,
 first:103,last:99,high:109,low:94,highAt:start+step,lowAt:start+step,counts:{up:1,down:1,flat:1}});
assert.deepEqual(shortRows,shortBefore);
const ties=series(3,[[100,105,95,103],[103,108,95,98],[99,108,96,99]]);
const tieProof=measureShortVisibleReading(ties,shortTiming);
assert.equal(tieProof.highAt,start+2*step);assert.equal(tieProof.lowAt,start+step);
const one=measureShortVisibleReading(shortRows.slice(0,1),shortTiming);
assert.equal(one.firstClose,one.at);assert.equal(one.first,one.last);
for(const bad of [[],series(24),[shortRows[0],shortRows[2]], [shortRows[0],shortRows[0]],
 [shortRows[0],[start+step,99,97,95,101]], [[start,100,105,0,100]],Array(3)]){
 assert.equal(measureShortVisibleReading(bad,shortTiming),null);
}
assert.equal(measureShortVisibleReading(shortRows,{...shortTiming,now:start+3*step-1}),null);
assert.equal(measureShortVisibleReading(shortRows,{...shortTiming,cadence:0}),null);
assert.equal(measureVisibleHistoricalReading(shortRows,shortTiming),null);
assert.equal(measureVisibleHistoricalReading(series(24),shortTiming).inputBars,24);
console.log('Short viewport uses verified contiguous OHLC facts only.');


const gapped=Array.from({length:5},(_,i)=>[start+i*step*3,100,105+i,95-i,99+i]);
const proof=measureGappedVisibleReading(gapped,shortTiming);
assert.deepEqual(proof,{inputBars:5,firstClose:start+step,at:start+13*step,first:99,last:103,
 high:109,low:91,highAt:start+12*step,lowAt:start+12*step,counts:{up:3,down:1,flat:1},gapCount:4,
 recentGaps:[{from:start+4*step,to:start+6*step},{from:start+7*step,to:start+9*step},{from:start+10*step,to:start+12*step}]});
assert.equal(measureShortVisibleReading(gapped,shortTiming),null);
assert.equal(measureVisibleHistoricalReading(series(25).filter((_,i)=>i!==12),{cadence:step,now:start+25*step}),null);
for(const bad of [shortRows, [gapped[0],gapped[1],gapped[1]], [gapped[2],gapped[0]],
 [gapped[0],gapped[1],[gapped[1][0]+step/2,100,105,95,101]],
 [gapped[0],gapped[1],[gapped[2][0],100,98,95,101]],
 [gapped[0],gapped[1],null],Array(5)]){
 assert.equal(measureGappedVisibleReading(bad,shortTiming),null);
}
assert.equal(measureGappedVisibleReading(gapped,{...shortTiming,now:proof.at-1}),null);
assert.equal(measureGappedVisibleReading(gapped,{...shortTiming,cadence:0}),null);
console.log('Gapped viewport separates verified candles from unclassified time gaps.');
