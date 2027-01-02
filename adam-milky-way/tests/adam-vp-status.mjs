import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {parseMarketCandles} from '../src/market.js';
import {chartPeriodBaseMinutes} from '../src/chart-periods.js?v=99978';
import {buildDerivedVolumeProfile} from '../src/adam-volume-profile-derived.js?v=99978';
import {buildCandleVolumeProfile,readAdamVolumeProfile} from '../src/adam-volume-profile.js?v=99904';
import {isAdamEditQuestion,isAdamQuotedMessage} from '../src/adam-chat-phrases.js';
const src=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const a=src.indexOf('function volumeProfileKey(){'),b=src.indexOf('// Session-local chart overlay',a);
assert(a>0&&b>a);
const code=src.slice(a,b);
const bars=parseMarketCandles({error:[],result:{XXBTZUSD:Array.from({length:17},(_,i)=>
  [300*(i+1),'100','102','99','101','100','3',2])}},'5',true,5100).series;
assert.equal(bars.length,16);
const resolutionQuestions=['VP hangi veriden hesaplandı?', 'VP kaç dakikalık?', 'VP çözünürlüğü ne?',
 'VP resolution?', 'What resolution is VP using?', 'Hacim profili hangi mumlardan hesaplanıyor?',
 'VP hangi zaman dilimini kullanıyor?', 'What data does the volume profile use?', 'Volume profile resolution'];
const phrases=[...resolutionQuestions,'VP neden yok?', 'VP açık mı?', 'VP niye çizilmedi?', 'Hacim profili neden görünmüyor?',
  'Bu grafikte VP aktif mi?', 'Hacim profilini neden göremiyorum?', 'VP’yi niye çizmedin?', 'VP kapalı mı?',
  'ADAM, VP nerede?', 'Neden VP yok?', 'Is VP on?', 'Why is volume profile missing?',
  'Where is the volume profile?', 'Why isn’t VP showing?', 'Is the volume profile visible?', 'VP status'];
for(const tr of [true,false]){
 const block=()=>assert.fail('A status read must not redraw, open a chart, fetch or edit the cache');
 let tab='one',answer=null;
 const store=new Map();
 const ctx={readAdamVolumeProfile,buildCandleVolumeProfile,buildDerivedVolumeProfile,chartPeriodBaseMinutes,
   bars,view:'bars',state:'ready',source:'Kraken',loadedInterval:'5',chartOffset:0,chartRightSlots:0,
   chartWindow:()=>16,currentSymbol:()=>['BTC/USD','XBTUSD'],objectTreeScope:()=>ctx.source+'/BTC/USD/5',
   pairWorkspace:{isOpen:()=>false},byId:()=>null,replayEnd:null,volumeDataEpoch:7,
   Date:{now:()=>5100000},adamFxActiveTab:()=>tab,adamPriceScaleScope:()=>tab,
   chartFrame:{first:0,closedCount:16,scaleScope:tab},volumeProfilePainted:null,
   volumeProfiles:{get:key=>store.get(key),has:key=>store.has(key),delete:block,set:block},
   phrase:(en,local)=>tr?local:en,chartReadingDock:{showChart:block},draw:block,loadMinuteVolumeProfile:block,
   replyAdam:(s,d='')=>{answer=s+d;}};
 runInNewContext(code,ctx);
 const parse=ctx.readAdamChartVolumeProfile;
 for(const q of phrases){
   assert.equal(parse(q),'status',q);
   assert(!isAdamEditQuestion(q)&&!isAdamQuotedMessage(q),q);
 }
 for(const q of ['“VP neden yok?”','VP çiz?','VP açık mı göster','VP açık mı? ve sil',
   'VP açık mı?\nFX çiz','VP durumu ve al','BTC VP neden yok?', 'Why is VP missing? Sell',
   'VP gösterme', 'VP açma', 'VP gizle?', 'Grafiği sil ve VP açık mı?', 'VP görünmüyor, çiz',
   'VP neden kapalıysa aç','Is VP on? Hide it.','VP / neden yok?', 'VP kaç dakikalık? Sil', 'VP çözünürlüğünü değiştir',
   '“VP resolution?”', 'BTC VP kaç dakikalık?', 'VP hangi veriden hesaplandı?\nFX çiz',
   'VP hesaplama', 'What resolution is VP using? Hide it', 'VP resolution 30m'])assert.equal(parse(q),null,q);
 for(const q of ['Draw VP','show VP','Please draw the VP'])assert.equal(parse(q),'show');
 for(const q of ['VP animasyonlu çiz','VP’yi animasyonlu olarak çiz','Hacim profilini animasyonla çiz',
   'VP çizer misin?', 'VP’yi grafiğe çizer misin?', 'Hacim profilini animasyonlu çizer misin?',
   'Draw VP with animation','Animate the volume profile','ADAM, bu grafikte VP’yi animasyonlu göster!',
   'VP animasyonlu olarak grafiğe ekle','VP tekrar animasyonlu çiz','Hacim profilini çizsene',
   'Grafiğe VP çizebilir misin?', 'VP animasyonlu tekrar çiz','Can you animate VP?']){
   assert.equal(parse(q),'show',q);
   assert(!isAdamEditQuestion(q)&&!isAdamQuotedMessage(q),q);
 }
 for(const q of ['VP animasyonlu çiz?','VP animasyonlu çizme','“VP animasyonlu çiz”','VP çizer misin? Sil',
   'BTC VP animasyonlu çiz','VP animasyonlu çiz ve sat','VP animasyonlu çiz\nFX çiz','VP çizsen ne olur?',
   'VP açma animasyonlu çiz','VP neden animasyonlu çizilmiyor?', 'VP animasyonlu kapat',
   'Draw VP with animation?', 'Do not animate VP','Animate VP and RSI','Animate BTC volume profile',
   'Can you animate VP and sell?', 'Hide VP with animation', 'VP animasyonlu çiz; gönder'])assert.equal(parse(q),null,q);
 for(const q of ['Hide VP','remove the VP'])assert.equal(parse(q),'hide');
 for(const q of ['“Draw VP”','Draw VP?','Hide VP?','Draw VP and sell','do not show VP','Draw BTC VP'])assert.equal(parse(q),null);
 await ctx.runAdamVolumeProfile(null);assert.equal(answer,null);
 assert.equal(parse('VP çiz'),'show');
 assert.equal(parse('VP gizle'),'hide');
 const ask=async(pattern,q=phrases[0])=>{
   answer=null;
   await ctx.runAdamVolumeProfile(parse(q));
   assert.match(answer,pattern,q);
   assert.doesNotMatch(answer,/VAH|VAL|POC|undefined|NaN|Profil çizmedim|No profile drawn/);
 };
 const off=tr?/VP kapalı/:/VP is off/,on=tr?/VP görünür.*16 kapanmış mum/:/VP is visible.*16 closed candles/;
 const unverified=tr?/çizimi doğrulayamadım/:/could not verify it/;
 for(const q of phrases)await ask(off,q);
 const profile=ctx.currentVolumeProfile();
 assert.equal(profile.kind,'ready');
 const key=ctx.volumeProfileKey();
 const record=Object.freeze({data:bars,epoch:7,first:0,last:16,profile:Object.freeze(profile),minute:Object.freeze({epoch:-1})});
 store.set(key,record);ctx.volumeProfilePainted=key;
 for(const q of phrases)await ask(on,q);
 for(const q of resolutionQuestions)await ask(tr?/16 × 5 dk .*grafik mumları.*yaklaşık/s:/16 × 5 min .*chart candles.*approximate/s,q);
 const withSamples=(resolution,sampleCount)=>store.set(key,Object.freeze({...record,
   profile:Object.freeze({...profile,resolution,sampleCount})}));
 for(const [res,n] of [[1,79],[0,80],[5,16],[1,NaN],[3,80],[1,undefined],[undefined,80]]){
   withSamples(res,n);await ask(unverified,resolutionQuestions[0]);
 }
 store.set(key,record);
 tab='two';await ask(off,resolutionQuestions[0]);tab='one';
 ctx.chartFrame.scaleScope='two';await ask(unverified);ctx.chartFrame.scaleScope='one';
 ctx.volumeProfilePainted=null;await ask(unverified);ctx.volumeProfilePainted=key;
 ctx.volumeDataEpoch++;await ask(unverified);await ask(unverified,resolutionQuestions[1]);ctx.volumeDataEpoch--;
 ctx.bars=bars.slice();await ask(unverified);ctx.bars=bars;
 ctx.chartOffset=1;await ask(unverified);ctx.chartOffset=0;
 ctx.chartWindow=()=>10;await ask(/10.*12/);ctx.chartWindow=()=>16;
 const old=bars[0][2];bars[0][2]=80;
 try{await ask(tr?/doğrulanamadı/:/invalid candle/);}finally{bars[0][2]=old;}
 ctx.source='biquote';await ask(/biquote.*Kraken/);
 ctx.state='loading';await ask(tr?/henüz hazır değil/:/does not have ready/);
 assert(!answer.includes('biquote'));
 ctx.state='ready';ctx.source='Kraken';ctx.replayEnd=10;await ask(tr?/tekrarından/:/replay/);
 ctx.replayEnd=null;ctx.pairWorkspace.isOpen=()=>true;await ask(tr?/Karşılaştırma/:/comparison/);
 ctx.pairWorkspace.isOpen=()=>false;await ask(on);
 assert.equal(store.size,1);assert.equal(store.get(key),record);
}
console.log('VP status in TR/EN: painted, stale, off, invalid, unavailable, chart scope, no fetch, redraw or cache change passed.');
