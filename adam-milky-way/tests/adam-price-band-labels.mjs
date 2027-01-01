import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {chartPeriodBaseMinutes} from '../src/chart-periods.js';
import {formatMarketPrice} from '../src/quote-integrity.js';
import {candlePriceLabels} from '../src/candle-data-view.js';
import {liquidityZones,liquidityZoneMarks} from '../src/liquidity-zones.js';
import {attachCandleVolume,buildCandleVolumeProfile,readAdamVolumeProfile} from '../src/adam-volume-profile.js?v=99904';

const source=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
function part(a,b){
  const i=source.indexOf(a),j=source.indexOf(b,i+1);
  assert(i>=0&&j>i);return source.slice(i,j);
}
const code=part('function volumeProfileKey(){','// Session-local chart overlay')+
  part('function greyZoneDetails(','function activeAdamLayerControl(');
let total=0;
for(const tr of [true,false]){
  const locale=tr?'tr-TR':'en-US';
  const priceText=v=>formatMarketPrice(v,'SOL/USD',v,locale);
  const parse=v=>Number(tr?v.replace(',','.'):v);
  const ctx={chartPeriodBaseMinutes,liquidityZones,candlePriceLabels,readAdamVolumeProfile,buildCandleVolumeProfile,
    view:'bars',state:'ready',source:'Kraken',chartOffset:0,chartRightSlots:0,chartWindow:()=>36,
    byId:()=>null,pairWorkspace:{isOpen:()=>false},objectTreeScope:()=>'SOL/USD/'+ctx.loadedInterval,
    adamFxActiveTab:()=>'test',replayEnd:null,chartReadingDock:{showChart:()=>true},chartQuestion:null,
    volumeDataEpoch:0,volumeProfilePainted:null,volumeProfiles:new Map(),timeLabel:String,
    phrase:(en,t)=>tr?t:en,Date:{now:()=>1800000000000},currentSymbol:()=>['SOL/USD','SOLUSD'],
    priceText,loadMinuteVolumeProfile:async()=>null,replyAdam:(t,d)=>{ctx.answer=t;ctx.detail=d;},
    adamPriceScaleScope:()=>'test',
    draw:()=>{
      ctx.p=ctx.currentVolumeProfile();
      ctx.chartFrame={first:0,closedCount:ctx.p.count,scaleScope:'test'};
      ctx.volumeProfilePainted=ctx.volumeProfileKey();
    }};
  runInNewContext(code,ctx);
  for(const tf of [5,15,30,60,240,1440])for(let j=1;j<10;j++){
    ctx.loadedInterval=String(tf);
    ctx.bars=Array.from({length:12},(_,i)=>[(i+1)*60*tf,144.03,144.1,144,144.06]);
    for(const bar of ctx.bars)attachCandleVolume(bar,144+j/100,1);
    const baseline=ctx.currentVolumeProfile();
    await ctx.runAdamVolumeProfile(ctx.readAdamChartVolumeProfile(tr?'vp çiz':'Draw VP'));
    assert.deepEqual(ctx.p,baseline);
    assert.match(ctx.answer,tr?/Yaklaşık Hacim Profili/:/Approximate Volume Profile/);
    assert.match(ctx.detail,/70/);
    const [poc,hi,lo]=ctx.answer.match(/POC (\S+) · VAH (\S+) · VAL (\S+)/).slice(1).map(parse);
    const levels=[ctx.p.pocPrice,ctx.p.vah,ctx.p.val];
    assert.equal(new Set(levels.map(priceText)).size,1,'fixture would lose all distinctions at default precision');
    assert(lo<poc&&poc<hi);
    [poc,hi,lo].forEach((price,i)=>assert(Math.abs(price-levels[i])<=0.0000051));
    total++;
  }
  for(const [center,scale] of [[144,.001],[.0000005,1e-8],[100,1]]){
    const rows=[...Array(76).fill(91),95,96,100,96,95,94,96,100.1,96,95,93,91,90,91,93,94,95,94,94,94,94,94,94,102]
      .map((h,i)=>[(i+1)*300,...[h-1,h,h-3,h-1].map(v=>center+(v-100)*scale)]);
    const marks=liquidityZoneMarks(rows,300);
    const msg=ctx.greyZoneDetails(rows,rows.length,5,marks);
    const [a,b]=msg.match(/EQH (\S+) – (\S+)/).slice(1);
    assert(parse(a)>0&&parse(a)<center&&center<parse(b));
    if(scale===1)assert.deepEqual([a,b],[priceText(99.85),priceText(100.25)]);
    if(center===144)assert.deepEqual([parse(a),parse(b)],[143.99985,144.00025]);
    assert.equal(ctx.greyZoneDetails(rows,rows.length-1,5,marks),null);
  }
}
console.log(total+' narrow VP responses in TR/EN retained price order and unchanged bins; sub-micro and default EQH boundaries passed.');
