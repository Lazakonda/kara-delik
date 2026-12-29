import {chartPeriodBaseMinutes} from '../src/chart-periods.js?v=99935';
import {buildDerivedVolumeProfile} from '../src/adam-volume-profile-derived.js?v=99935';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {parseMarketCandles,validBar} from '../src/market.js';
import {readAdamVolumeProfile,buildCandleVolumeProfile,candleVolume,refreshCandleVolumes} from '../src/adam-volume-profile.js?v=99904';
import {paintCandleVolumeProfile} from '../src/adam-volume-profile-paint.js?v=99931';
const rows=Array.from({length:13},(_,i)=>[300*(i+1),'101','104','100','102',i<8?'101.2':'103.2','1',3]);
const read=(list=rows)=>parseMarketCandles({error:[],result:{XXBTZUSD:list}},'5',true,4800).series;
const data=read();
assert.equal(data.length,12);
assert(data.every(x=>x.length===5&&validBar(x)));
assert.equal(candleVolume(data[0]).volume,1);
const opts={cadence:300,now:4800,binCount:4};
const profile=buildCandleVolumeProfile(data,opts);
assert.deepEqual([profile.kind,profile.pocPrice,profile.total,profile.count,profile.val,profile.vah],['ready',101.5,12,12,101,104]);
assert.deepEqual(profile.bins,[0,8,0,4]);
assert.equal(buildCandleVolumeProfile(data.map(bar=>[...bar]),opts).kind,'missing-volume');
assert.equal(buildCandleVolumeProfile(read(rows.map((row,i)=>i===2?[...row.slice(0,5),'99','1',3]:row)),opts).kind,'missing-volume');
assert.equal(buildCandleVolumeProfile(read([...rows.slice(0,3),...rows.slice(4),[4200,...rows.at(-1).slice(1)]]),opts).kind,'gap');
assert.equal(buildCandleVolumeProfile(read(rows.map(row=>[...row.slice(0,6),'0',0])),opts).kind,'empty-volume');
const dup=read([rows[0],[...rows[0].slice(0,6),'3',3],...rows.slice(1)]);
assert.equal(candleVolume(dup[0]),undefined);
const revised=read(rows.map((row,i)=>i===2?[...row.slice(0,6),'9',3]:row));
assert(refreshCandleVolumes(data,revised));
assert.equal(candleVolume(data[2]).volume,9);
assert(!refreshCandleVolumes(data,revised));
assert.equal(readAdamVolumeProfile('ADAM, VP çiz'),null);
for(const s of ['VP çiz','Grafikte hacim profilini göster','Volume profile çiz','Show the volume profile'])assert.equal(readAdamVolumeProfile(s),'show');
for(const s of ['VP gizle','Hacim profilini kapat'])assert.equal(readAdamVolumeProfile(s),'hide');
for(const s of ['“VP çiz”','VP çiz?','VP çizme','BTC VP çiz','VP çiz ve FX çiz'])assert.equal(readAdamVolumeProfile(s),null);
let rects=0,labels=[],lines=0;
const ctx={...Object.fromEntries(['save','restore','beginPath','rect','clip','setLineDash','moveTo','lineTo'].map(name=>[name,()=>{}])),fillRect:()=>rects++,stroke:()=>lines++,fillText:(text,x,y)=>labels.push({text,y})};
assert(paintCandleVolumeProfile(ctx,profile,{left:10,right:330,top:14,bottom:280,priceY:y=>270-(y-100)*45}));
assert.equal(rects,2);assert.deepEqual(labels.map(x=>x.text),['POC','VAH','VAL']);
for(const width of [390,1440])for(const scale of [2,8]){
  labels=[];lines=0;
  assert(paintCandleVolumeProfile(ctx,profile,{left:10,right:width-50,top:14,bottom:280,priceY:y=>220-(y-100)*scale}));
  assert.equal(lines,3,'compressed view must still draw all price lines');
  assert.equal(labels[0].text,'POC','POC label takes precedence');
  const baselines=labels.map(x=>x.y).sort((a,b)=>a-b);
  assert(baselines.every((y,i)=>!i||y-baselines[i-1]>=12),'no overlapping labels');
  assert.deepEqual(labels.map(x=>x.text),scale===2?['POC']:['POC','VAH']);
}
assert(!paintCandleVolumeProfile(ctx,profile,{left:10,right:330,top:14,bottom:280,priceY:()=>500}));
const app=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
assert(app.includes("if(volumeCommand){runAdamVolumeProfile(volumeCommand);return;}"));
assert(app.includes("!paired&&volumeProfiles.size"));
assert(app.includes("chartReadingDock?.isOpen()?readAdamChartVolumeProfile(rawMessage):null"));
const parse=vm.runInNewContext(app.slice(app.indexOf('function readAdamChartVolumeProfile('),
  app.indexOf('// Resolve the selected candle window'))+'readAdamChartVolumeProfile',{readAdamVolumeProfile});
for(const term of ['ADAM, VP çiz','VP’yi çiz','VPyi göster','Hacim profilini grafiğe çiz','Hacim profilini grafikte göster'])
  assert.equal(parse(term),'show',term);
assert.equal(parse("ADAM, VP'yi gizle"),'hide');
for(const term of ['VP ekle','Hacim profilini ekle','Bu grafikte VP’yi göster'])
  assert.equal(parse(term),'show',term);
for(const term of ['Grafikte VP’yi gizle','Bu grafikten VP’yi kaldır','Hacim profilini bu grafikten kaldır'])
  assert.equal(parse(term),'hide',term);
for(const term of ['VP ekle?','VP ekleme','“VP ekle”','BTC grafiğine VP ekle','Bu grafikten VP’yi kaldır ve FX çiz','Diğer grafikten VP’yi kaldır'])
  assert.equal(parse(term),null,term);
for(const term of ['“VP çiz”','VP çiz?','VP’yi çizme','BTC VP’yi çiz','FX çiz ve VPyi göster','ADAM, VP çiz ve FX çiz','VP çiz; işlemi aç','VP çiz\nFX çiz'])
  assert.equal(parse(term),null,term);
// Execute the same window, calculation and response path that the chart uses.
const vpStart=app.indexOf('function volumeProfileKey(){');
const vpEnd=app.indexOf('function runAdamClearChart(',vpStart);
assert(vpStart>=0&&vpEnd>vpStart);
const replies=[];
let span=10;
const runVP=vm.runInNewContext(app.slice(vpStart,vpEnd)+'runAdamVolumeProfile',{
  view:'bars',state:'ready',source:'Kraken',bars:data,loadedInterval:'5',
  chartOffset:0,chartRightSlots:0,chartWindow:()=>span,byId:()=>null,
  objectTreeScope:()=>'BTC/USD/5',adamFxActiveTab:()=>'test',replayEnd:null,
  pairWorkspace:{isOpen:()=>false},volumeProfiles:new Map(),buildCandleVolumeProfile,chartPeriodBaseMinutes,buildDerivedVolumeProfile,
  phrase:(_,tr)=>tr,replyAdam:message=>replies.push(message),
  draw:()=>assert.fail('Short VP window must not draw'),
  loadMinuteVolumeProfile:()=>assert.fail('Short VP window must not fetch')
});
await runVP('show');
assert.match(replies[0],/Görünen 10 kapanmış mum var; profil için en az 12 gerekiyor.*Grafiği biraz uzaklaştır.*Profil çizmedim/s);

span=12;
const oldOpen=data[2][1];
data[2][1]=200; // keep its volume metadata but invalidate the candle geometry
try{
  await runVP('show');
  assert.match(replies[1],/mum verisi veya grafik ayarları doğrulanamadı.*Profil çizmedim/s);
  assert.doesNotMatch(replies[1],/en az 12/);
}finally{data[2][1]=oldOpen;}
console.log('ADAM VP: verified Kraken volume, range bins, no speculation, scope hooks and clipped canvas.');
