import assert from 'node:assert/strict';
import {readFive} from '../src/adam-five.js';
import {technicalReport} from '../src/adam-technical.js';
import {attachCandleVolume,clearCandleVolume,refreshCandleVolumes} from '../src/adam-volume-profile.js?v=99904';
import {sessionVwap,refreshDerivedVolume} from '../src/adam-volume-profile-derived.js?v=99978';
import {combineChartBars,readExtraChartBars} from '../src/chart-periods.js?v=99978';
import {parseMarketCandles} from '../src/market.js?v=99958';
const req=readFive('VWAP çiz').steps[0];
assert.deepEqual(req,{kind:'technical',keys:['vwap'],periods:{}});
for(const q of ['vwap','VWAP kaç?','Günlük VWAP hesapla','Seans VWAP göster','Grafikte VWAP çizer misin?',
 'Hacim ağırlıklı ortalama fiyat','Show VWAP','Draw session VWAP','what is the volume weighted average price?'])
 assert.deepEqual(readFive(q).steps,[req],q);
for(const q of ['vp çiz','VWAP çizme','“VWAP çiz”','VWAP 20','weekly VWAP','VWAP ve FVG aç','EMA 10 aç sonra VWAP çiz',
 'VWAP çiz sonra BTC al','show VWAP if possible','RSI ve VWAP','Anchored VWAP','VWAP? al','vwap -99','VWAP çiz\nFVG aç'])
 assert(!readFive(q)?.steps&&!readFive(q)?.action,q);
assert.equal(readFive('teknik özet').steps[0].keys.length,5);
assert.deepEqual(readFive('tekrar hesapla',{previous:req}).steps,[req]);
const day=Date.UTC(2026,11,20)/1000;
const cfg={now:day+86400,cadence:300,source:'Kraken',phrase:en=>en,timeLabel:String,priceText:String,scope:'BTC/USD'};
function bar(t,price,vol){
 const b=vol===0?[t,price,price,price,price]:[t,price,price+18,price-4,price+3];
 attachCandleVolume(b,price,vol);return b;
}
const data=[bar(day-300,50,9999),bar(day,50,0),bar(day+300,100,1),bar(day+600,120,3),bar(day+900,123,0)];
const report=(d,opts={})=>technicalReport(d,req,{...cfg,...opts});
const raw=(d,opts={})=>sessionVwap(d,{...cfg,...opts});
const ok=report(data);
assert(ok.verified);assert.match(ok.text,/VWAP · UTC  115 · 2026-12-20/);
assert.deepEqual(ok.studies[0].points,[100,115,115]);
assert.equal(ok.studies[0].until,day+1200);
assert.equal(raw(data).weight,4);
assert.equal(raw(data.slice(0,2)).kind,'empty');
assert.equal(report(data.slice(0,3)).studies.length,0);
assert.match(report(data,{source:'biquote'}).text,/Kraken/);
for(const source of ['CSV','biquote',undefined,'kraken'])assert.equal(raw(data,{source}).kind,'source');
for(const cadence of [86400,0,60,601,NaN])assert.equal(raw(data,{cadence}).kind,'period');
assert(!report(data,{now:day+299}).verified);
assert.equal(raw(data,{now:day+1199}).kind,'gap');
assert.deepEqual(report(data,{now:day+1199}).studies[0].points,[100,115]);
for(const sample of [data.slice(2),[...data.slice(0,2),...data.slice(3)],data.map(b=>[...b]),[...data,bar(day+1250,110,1)]])
 assert(!report(sample).verified);
const change=bar(day+600,120,1);
assert(refreshCandleVolumes(data,[change]));
assert.equal(raw(data).points.at(-1),110);
clearCandleVolume(data[2]);assert.equal(raw(data).kind,'missing');
const complete=Array.from({length:288},(_,i)=>bar(day+i*300,100+i,1));
const first=bar(day+86400,900,1);
const midnight=report([...complete,first],{now:day+86450});
assert(midnight.verified);
assert.equal(midnight.studies[0].until,day+86400);
assert.equal(midnight.studies[0].points.length,60);
assert.equal(midnight.studies[0].points.at(-1),243.5);
assert.equal(midnight.studies[0].points[0],214);
assert.match(report([...complete,first],{now:day+86700}).text,/900 · 2026-12-21/);
const malformed=bar(day,50,1);malformed[3]=51;assert.equal(raw([malformed]).kind,'missing');
for(const [input,output] of [[60,120],[240,480],[240,720]]){
 const parts=Array.from({length:1440/input},(_,i)=>bar(day+i*input*60,100+i,i+1));
 const combine=rows=>combineChartBars(rows,input,output,{keepKrakenVolume:true});
 const composed=combine(parts),options={cadence:output*60};
 const check=raw(composed,options);
 assert.equal(check.kind,'ready');assert.equal(check.base,input*60);
 assert.equal(check.points.length,1440/output);
 assert.equal(check.points.at(-1),raw(parts,{cadence:input*60}).points.at(-1));
 const revised=parts.slice();revised[0]=bar(day,100,1000);
 assert(refreshDerivedVolume(composed,combine(revised)));
 assert.notEqual(raw(composed,options).points.at(-1),check.points.at(-1));
 clearCandleVolume(revised[0]);assert.equal(raw(composed,options).kind,'missing');
 assert.equal(raw(combineChartBars(parts,input,output),options).kind,'missing');
}
for(const minutes of [5,15,30,60,240]){
 const dt=minutes*60;
 const payload={error:[],result:{XXBTZUSD:[[day,'99','120','91','105','101','3',15],
   [day+dt,'100','120','93','101','111','1',11],[day+2*dt,'100','200','98','144','160','500',39]]}};
 const rows=[15,30].includes(minutes)?readExtraChartBars(payload,{symbol:'BTC/USD',kraken:'XBTUSD',minutes,now:cfg.now}).series:
   parseMarketCandles(payload,String(minutes),true,cfg.now).series;
 assert.deepEqual(raw(rows,{cadence:dt}).points,[101,103.5]);
}
console.log('UTC VWAP: source metadata, session boundary, zero volume, corrections, 5 direct and 3 derived periods passed.');
