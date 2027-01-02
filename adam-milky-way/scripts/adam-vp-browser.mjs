import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const app=await readFile('src/observatory.js','utf8');
const start=app.indexOf('function volumeProfileKey(){'),end=app.indexOf('function runAdamClearChart(',start);
assert(start>=0&&end>start);
const paint=app.slice(app.indexOf('    if(!paired&&volumeProfiles.size){'),app.indexOf('    paintManualMarketDrawings(context,'));
assert(paint.includes('volumeProfilePainted=key;'));
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<form><label>ADAM <input id=q></label><button>Gönder</button></form><p id=answer role=status></p><canvas id=plot></canvas>
<script type=module>
import {candlePriceLabels} from '/src/candle-data-view.js?v=99990';
import {parseMarketCandles} from '/src/market.js';
import {readExtraChartBars,combineChartBars,chartPeriodBaseMinutes} from '/src/chart-periods.js?v=99978';
import {buildDerivedVolumeProfile,refreshDerivedVolume} from '/src/adam-volume-profile-derived.js?v=99978';
import {readAdamVolumeProfile,buildCandleVolumeProfile,refreshCandleVolumes} from '/src/adam-volume-profile.js?v=99904';
import {paintCandleVolumeProfile} from '/src/adam-volume-profile-paint.js?v=99931';
import {loadMinuteVolumeProfile as loadMinute,readMinuteVolumeSubview} from '/src/adam-volume-profile-minute.js?v=99986';
const loadMinuteVolumeProfile=(rows,pair)=>loadMinute(rows,pair,1700005000);
let vpEnglish=false,draws=0;
window.setVpEnglish=v=>{vpEnglish=v;};
const phrase=(en,tr)=>vpEnglish?en:tr,priceText=n=>Number(n).toFixed(2),timeLabel=String;
let draftProtected=false,chartQuestion=null;
const chartReadingDock={showChart:()=>!draftProtected};
const answer=document.querySelector('#answer');
const replyAdam=(text,details='')=>{chartQuestion={text};answer.textContent=text+' '+details;};
const canvas=document.querySelector('canvas'),context=canvas.getContext('2d');
const volumeProfiles=new Map();
let tab='one',source='Kraken',symbol='BTC/USD',view='bars',chartType='candles',loadedInterval='5',volumeDataEpoch=0,volumeProfilePainted=null,chartFrame,paired=false;
let bars,state='ready',replayEnd=null,chartOffset=0,chartRightSlots=0,span=60;
const byId=()=>null,pairWorkspace={isOpen:()=>paired},chartWindow=()=>span,adamPriceScaleScope=()=>tab;
const objectTreeScope=()=>view==='bars'?[source,symbol,loadedInterval].join('|'):null;
const currentSymbol=()=>[symbol,'XBTUSD'];
const adamFxActiveTab=()=>tab;

${app.slice(start,end)}
// Drive the actual layer animator deterministically; only sample below
// the header so a static VP badge cannot count as histogram movement.
let pendingFrame=null,allowMotion=true;
const marketRevision=1,adamLayerOwner=()=>tab,spotlight=false,motionAllowed=()=>allowMotion;
const performance={now:()=>10000};
const requestAnimationFrame=fn=>{pendingFrame=fn;return 1;};
const cancelAnimationFrame=()=>{pendingFrame=null;};
window.vpMotion=enabled=>{
 if(enabled===null)delete chartReadingDock.animateLayers;
 else {allowMotion=enabled;chartReadingDock.animateLayers=animateAdamLayers;}
};
window.vpSamples=()=>[0,160,320,480,640].map(ms=>{
 if(!pendingFrame)throw Error('Missing volume frame at '+ms);
 const fn=pendingFrame;pendingFrame=null;fn(10000+ms);
 const pixels=context.getImageData(0,32,canvas.width,canvas.height-32).data;
 let count=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i])count++;
 return count;
});
window.vpIdle=()=>!pendingFrame;
function draw(){
 draws++;canvas.width=innerWidth-20;canvas.height=300;
 const right=canvas.width-50,bottom=270,priceY=p=>(window.panY||0)+220-(p-100)*45;
 const {first,last}=volumeProfileWindow();
 chartFrame={first,closedCount:last-first,scaleScope:tab};volumeProfilePainted=null;
 ${paint}
}
const fixture=(kind)=>{
 const rows=Array.from({length:17},(_,i)=>[1700000100+i*300,'101','104','100','102',i%2?'101.8':'102.2',i===16?'99999':'2',3]);
 if(kind==='gap')rows.splice(4,1);
 if(kind==='missing')rows[3][6]='';
 if(kind==='none')for(const row of rows)row[6]='0';
 return parseMarketCandles({result:{XXBTZUSD:rows}},'5',true).series;
};
window.change=(s)=>{tab=s;draw();};
window.feed=(s,kind)=>{source=s;bars=fixture(kind);draw();};
window.narrowProfile=()=>{
 const rows=Array.from({length:17},(_,i)=>[1700000100+i*300,'102.03','102.1','102','102.06','102.051','1',1]);
 source='Kraken';loadedInterval='5';bars=parseMarketCandles({result:{XXBTZUSD:rows}},'5',true).series;
 draw();
};
window.feedExtra=(minutes)=>{
 const step=Number(minutes)*60,end=Math.floor(Date.now()/1000/step)*step;
 const rows=Array.from({length:17},(_,i)=>[end-(16-i)*step,'101','104','100','102','101.42',i===16?'99999':'2',3]);
 source='Kraken';loadedInterval=minutes;
 bars=readExtraChartBars({error:[],result:{XXBTZUSD:rows}},{symbol:'XBTUSD',kraken:'XBTUSD',minutes}).series;
 draw();
};
window.feedDerived=(minutes,kind,refresh=false)=>{
 const base=chartPeriodBaseMinutes(minutes),step=base*60,span=Number(minutes)*60,len=16*span/step;
 const end=Math.floor(Date.now()/1000/span)*span;
 const raw=Array.from({length:len+1},(_,i)=>[end-(len-i)*step,'101','104','100','102',i%2?'101':'103',
   i===len?'99999':kind==='none'?'0':kind==='missing'&&i===5?'':'2',3]);
 const baseBars=parseMarketCandles({result:{XXBTZUSD:raw}},String(base),true).series;
 const next=combineChartBars(baseBars,base,Number(minutes),{keepKrakenVolume:true});
 source='Kraken';loadedInterval=minutes;
 if(refresh){if(refreshVolumeMetadata(next))volumeDataEpoch++;}else bars=next;
 draw();
};
window.resetVp=()=>{volumeProfiles.delete(volumeProfileKey());draw();};
window.clearPrePaintFrame=()=>{chartFrame=null;chartType='line';};
window.setReadiness=(mode)=>{state=['loading','error','archive-only'].includes(mode)?mode:'ready';replayEnd=mode==='replay'?8:null;paired=mode==='paired';draftProtected=mode==='draft';};
window.hasVp=()=>Boolean(volumeProfilePainted);
window.vpSnapshot=()=>({draws,painted:window.hasVp(),frame:chartFrame,key:volumeProfileKey(),
   entries:[...volumeProfiles],bitmap:canvas.toDataURL()});
window.moveToPrice=v=>{window.panY=v;draw();};
window.zoom=(n)=>{span=n;draw();};
window.bumpVolumeEpoch=()=>{volumeDataEpoch++;draw();};
window.vpReading=()=>{const p=volumeProfiles.get(volumeProfileKey())?.profile;return {kind:p?.kind,res:p?.resolution,count:p?.sampleCount};};
bars=fixture();draw();
document.querySelector('form').onsubmit=e=>{
 e.preventDefault();
 const volumeCommand=readAdamChartVolumeProfile(document.querySelector('input').value);
 if(volumeCommand){window.lastVpTask=runAdamVolumeProfile(volumeCommand);return;}
 replyAdam('Komut uygulanmadı.');
};
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.js$/.test(path))return res.writeHead(404).end();
 try{res.setHeader('content-type','text/javascript').end(await readFile('.'+path));}catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:720},isMobile:width<500,hasTouch:width<500});
  page.setDefaultTimeout(3500);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  let calls=0,mode='fine',paused=null;
  await page.route('https://api.kraken.com/0/public/OHLC?*',async route=>{
    calls++;
    if(mode==='delay')await new Promise(r=>setTimeout(r,330));
    if(paused){paused.started();await paused.release;}
    if(mode==='bad')return route.fulfill({json:{error:['test']}});
    assert.match(route.request().url(),/pair=XBTUSD&interval=1/);
    const bars=Array.from({length:80},(_,i)=>[1700000100+i*60,i%5?'102':'101','104','100','102',i%2?'101.0':'103.0','0.4',1]);
    if(mode==='vwap-mismatch')bars[0][5]='100.0';
    if(mode==='empty-flat'||mode==='empty-range'){
      bars[2].splice(5,3,'0.0','0',0);
      bars[4][6]='0.8';
      if(mode==='empty-flat')bars[2].fill('102',1,5);
    }
    bars.push([1700004900,'101','104','100','102','102','0.4',9]);
    if(mode==='off-grid')bars.at(-1)[0]++;
    if(mode==='future')bars.at(-1)[0]+=120;
    await route.fulfill({json:{error:[],result:{XXBTZUSD:bars,last:'1700004900'}},headers:{'access-control-allow-origin':'*'}});
  });
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor();
  const ask=async(query,pattern,visible)=>{
   await page.locator('#answer').evaluate(el=>el.textContent='');
   await page.getByLabel('ADAM').fill(query);
   await page.getByRole('button',{name:'Gönder'}).click();
   await page.locator('#answer').filter({hasText:pattern}).waitFor();
   assert.match(await page.locator('#answer').textContent(),pattern);
   assert.equal(await page.evaluate(()=>window.hasVp()),visible);
  };
  const status=async(query,pattern)=>{
    const before=calls,read=()=>page.evaluate(()=>window.vpSnapshot()),previous=await read();
    await ask(query,pattern,previous.painted);
    assert.doesNotMatch(await page.locator('#answer').textContent(),/POC|VAH|VAL|Profil çizmedim|No profile drawn/);
    assert.deepEqual(await read(),previous,'status must not edit the profile, repaint, or change scope');
    assert.equal(calls,before,'status is local only');
  };
  const resolutionQuestions=['VP hangi veriden hesaplandı?','VP kaç dakikalık?','VP çözünürlüğü ne?',
    'VP resolution?','What resolution is VP using?'];
  const statusForms=[...resolutionQuestions,'VP açık mı?', 'VP neden yok?', 'VP niye çizilmedi?', 'Hacim profili neden görünmüyor?',
    'Is VP on?', 'Why is volume profile missing?'];
  for(const q of statusForms)await status(q,/VP kapalı/);
  await page.evaluate(()=>window.setVpEnglish(true));
  await status('Is VP on?',/VP is off/);
  await page.evaluate(()=>window.setVpEnglish(false));
  await page.evaluate(()=>window.clearPrePaintFrame());
  await ask('VP çiz',/Hacim Profili çizildi · 16 kapanmış mum.*POC.*VAH.*VAL/s,true);
  assert.match(await page.locator('#answer').textContent(),/80 doğrulanmış 1 dakikalık/);
  assert.equal(calls,1);
  const bitmap=()=>page.evaluate(()=>window.vpSnapshot().bitmap);
  const finalVP=await bitmap();
  await page.evaluate(()=>window.vpMotion(true));
  for(const form of ['VP animasyonlu çiz','VP’yi animasyonlu olarak çiz','Hacim profilini animasyonla çiz',
    'VP çizer misin?', 'VP’yi grafiğe çizer misin?', 'Hacim profilini animasyonlu çizer misin?',
    'Draw VP with animation','Animate the volume profile']){
    await ask(form,/80 doğrulanmış 1 dakikalık/,true);
    const samples=await page.evaluate(()=>window.vpSamples());
    assert.equal(samples[0],0);
    assert(samples.slice(1).every((value,i)=>value>samples[i]),form+': '+samples);
    assert.equal(await bitmap(),finalVP,'last frame must equal the unanimated VP');
    assert(await page.evaluate(()=>window.vpIdle()));
  }
  await page.evaluate(()=>window.vpMotion(false));
  await ask('VP animasyonlu çiz',/80 doğrulanmış 1 dakikalık/,true);
  assert(await page.evaluate(()=>window.vpIdle()),'reduced motion has no queued frame');
  assert.equal(await bitmap(),finalVP);
  await page.evaluate(()=>window.vpMotion(null));
  assert.equal(calls,1,'replaying the cached VP should not refetch');
  console.log(width+'px: eight VP animation requests, quarter frames, final pixels, cache and reduced motion passed.');
  for(const q of statusForms)await status(q,/VP görünür.*16 kapanmış mum/);
  await page.evaluate(()=>window.setVpEnglish(true));
  await status('Is VP visible?',/VP is visible.*16 closed candles/);
  for(const q of resolutionQuestions)await status(q,/80 × 1 min .*component candles.*approximate.*VWAP/s);
  await page.evaluate(()=>window.setVpEnglish(false));
  await page.evaluate(()=>window.zoom(13));
  assert.deepEqual(await page.evaluate(()=>window.vpReading()),{kind:'ready',res:1,count:65});
  for(const q of resolutionQuestions)await status(q,/65 × 1 dk .*alt mumlar.*yaklaşık.*VWAP/s);
  await page.evaluate(()=>window.zoom(10));
  assert.equal(await page.evaluate(()=>window.hasVp()),false);
  for(const q of statusForms)await status(q,/10 kapanmış mum.*12 gerekiyor/);
  await ask('VP çiz',/Görünen 10 kapanmış mum var; profil için en az 12 gerekiyor.*Grafiği biraz uzaklaştır.*Profil çizmedim/s,false);
  assert.equal(calls,1);
  await page.evaluate(()=>window.zoom(60));
  assert.deepEqual(await page.evaluate(()=>window.vpReading()),{kind:'ready',res:1,count:80});
  await ask('VP çiz',/80 doğrulanmış 1 dakikalık/,true);
  assert.equal(calls,1);
  await page.evaluate(()=>window.bumpVolumeEpoch());
  assert.equal(await page.evaluate(()=>window.vpReading().res),undefined);
  for(const q of resolutionQuestions)await status(q,/16 × 5 dk .*grafik mumları.*yaklaşık.*VWAP/s);
  mode='bad';
  await ask('VP çiz',/Grafik mumlarından yaklaşık/,true);
  await page.evaluate(()=>window.resetVp());
  mode='vwap-mismatch';
  await ask('VP çiz',/Grafik mumlarından yaklaşık/,true);
  assert.equal(await page.evaluate(()=>window.vpReading().res),undefined);
  for(const input of ['empty-range','off-grid','future','empty-flat']){
    await page.evaluate(()=>window.resetVp());
    mode=input;
    const fine=input==='empty-flat',before=calls;
    await ask('VP çiz',fine?/80 doğrulanmış 1 dakikalık/:/Grafik mumlarından yaklaşık/,true);
    assert.equal(calls,before+1);
    assert.equal(await page.evaluate(()=>window.vpReading().res),fine?1:undefined);
    if(!fine)assert.doesNotMatch(await page.locator('#answer').textContent(),/doğrulanmış 1 dakikalık/);
  }
  mode='fine';
  await page.evaluate(()=>window.change('two'));
  await status('VP neden yok?',/VP kapalı/);
  assert.equal(await page.evaluate(()=>window.hasVp()),false);
  await page.evaluate(()=>window.change('one'));
  await ask('VP gizle',/hacim profilini bu grafikten kaldırdım/i,false);
  await ask('VP çizme',/uygulanmadı/,false);
  for(const [source,kind,pattern] of [['biquote','valid',/kaynağı biquote/],['Kraken','missing',/hacim veya VWAP/],['Kraken','gap',/zaman boşluğu/],['Kraken','none',/pozitif hacim/]]){
    await page.evaluate(([s,k])=>window.feed(s,k),[source,kind]);
    if(source==='biquote')for(const q of statusForms)await status(q,/biquote.*Kraken/);
    else await status('VP neden yok?',pattern);
    await ask('VP çiz',pattern,false);
    await ask('VP animasyonlu çiz',pattern,false);
  }
  // A newly selected market retains the old provider label until fetch resolves.
  await page.evaluate(()=>{window.feed('biquote','valid');window.setReadiness('loading');});
  await ask('VP çiz',/henüz hazır değil/,false);
  assert.doesNotMatch(await page.locator('#answer').textContent(),/kaynağı biquote/);
  await page.evaluate(()=>window.setReadiness('error'));
  await ask('VP çiz',/mum verisi yüklenemedi/i,false);
  await page.evaluate(()=>window.setReadiness('archive-only'));
  await ask('VP çiz',/zaman diliminde canlı mum/i,false);
  await page.evaluate(()=>{window.setReadiness('ready');window.feed('biquote','valid');});
  await ask('VP çiz',/kaynağı biquote/,false);
  await page.evaluate(()=>window.feed('Kraken','valid'));
  for(const [mode,pattern] of [['loading',/henüz hazır değil/],['replay',/mum tekrarından çık/],['paired',/Karşılaştırma grafiğini kapat/],['draft',/mesaj taslağı/]]){
    await page.evaluate(m=>window.setReadiness(m),mode);await ask('VP çiz',pattern,false);
  }
  for(const [mode,pattern] of [['loading',/henüz hazır değil/],['replay',/mum tekrarından çık/],['paired',/Karşılaştırma grafiğini kapat/]]){
    await page.evaluate(m=>window.setReadiness(m),mode);
    await status('VP neden görünmüyor?',pattern);
  }
  await page.evaluate(()=>window.setReadiness('ready'));
  await ask('Hacim profilini göster',/Yaklaşık Hacim Profili/,true);
  for(const form of ['Draw VP','Show the VP','ADAM, VP çiz','VP’yi çiz','VPyi göster','Hacim profilini grafiğe çiz','Hacim profilini grafikte göster','Grafiğe VP çiz','Bana bu grafikte hacim profilini göster','Bu grafiğe VP’yi ekle','VP’yi grafiğe ekle','Hacim profilini grafiğe yansıt','VP ekle','Bu grafikte VP’yi göster']){
    await page.evaluate(()=>window.resetVp());
    await ask(form,/Yaklaşık Hacim Profili çizildi/,true);
  }
  await ask('Bu grafikten VP’yi kaldır',/kaldırdım/i,false);
  mode='delay';
  await page.getByLabel('ADAM').fill('VP çiz');
  await page.getByRole('button',{name:'Gönder'}).click();
  await ask('ADAM, grafikte VP’yi gizle',/kaldırdım/i,false);
  await new Promise(r=>setTimeout(r,490));
  assert.equal(await page.evaluate(()=>window.hasVp()),false);
  assert.match(await page.locator('#answer').textContent(),/kaldırdım/i);
  for(const delayed of ['fine','bad']){
    mode=delayed;
    const before=calls;
    const started=Promise.withResolvers(),gate=Promise.withResolvers();
    paused={started:started.resolve,release:gate.promise};
    await page.getByLabel('ADAM').fill('VP çiz');
    await page.getByRole('button',{name:'Gönder'}).click();
    await started.promise;
    assert.equal(calls,before+1);
    assert.equal(await page.evaluate(()=>window.hasVp()),true);
    const painted=await page.locator('canvas').evaluate(el=>el.toDataURL());
    await ask('Yeni sohbet komutu',/Komut uygulanmadı/,true);
    gate.resolve();paused=null;
    await page.evaluate(()=>window.lastVpTask);
    assert.match(await page.locator('#answer').textContent(),/Komut uygulanmadı/);
    assert.equal(await page.locator('canvas').evaluate(el=>el.toDataURL()),painted);
    assert.equal(await page.evaluate(()=>window.vpReading().res),undefined);
    await page.evaluate(()=>window.resetVp());
  }
  mode='fine';
  // A read-only status reply is a newer turn. A late minute response must
  // not replace it or silently change the profile after the question.
  {
    const started=Promise.withResolvers(),gate=Promise.withResolvers();
    paused={started:started.resolve,release:gate.promise};
    await page.getByLabel('ADAM').fill('VP çiz');
    await page.getByRole('button',{name:'Gönder'}).click();
    await started.promise;
    await page.evaluate(()=>{window.pendingDraw=window.lastVpTask;});
    const before=await page.evaluate(()=>window.vpSnapshot());
    await status('VP açık mı?',/VP görünür/);
    gate.resolve();paused=null;
    await page.evaluate(()=>window.pendingDraw);
    assert.match(await page.locator('#answer').textContent(),/VP görünür/);
    assert.deepEqual(await page.evaluate(()=>window.vpSnapshot()),before);
    await page.evaluate(()=>window.resetVp());
  }
  for(const change of ['zoom','epoch']){
    await page.locator('#answer').evaluate(el=>el.textContent='');
    const started=Promise.withResolvers(),gate=Promise.withResolvers();
    paused={started:started.resolve,release:gate.promise};
    await page.getByLabel('ADAM').fill('VP çiz');
    await page.getByRole('button',{name:'Gönder'}).click();
    await started.promise;
    if(change==='zoom')await page.evaluate(()=>window.zoom(13));
    else await page.evaluate(()=>window.bumpVolumeEpoch());
    const painted=await page.locator('canvas').evaluate(el=>el.toDataURL());
    gate.resolve();paused=null;
    await page.evaluate(()=>window.lastVpTask);
    assert.match(await page.locator('#answer').textContent(),/1 dakikalık sonucu uygulamadım/);
    assert.doesNotMatch(await page.locator('#answer').textContent(),/POC|VAH|VAL/);
    assert.equal(await page.locator('canvas').evaluate(el=>el.toDataURL()),painted);
    assert.deepEqual(await page.evaluate(()=>window.vpReading()),{kind:'ready',res:undefined,count:undefined});
    await page.evaluate(()=>{window.resetVp();window.zoom(60);});
  }
  mode='fine';
  // Vertical panning can hide every bin without moving the candle window.
  // Hold the minute request so even its failure must respect the last paint.
  for(const en of [false,true])for(const result of ['fine','bad'])for(const restore of [false,true]){
    mode=result;
    await page.evaluate(en=>{
      window.setVpEnglish(en);window.resetVp();window.moveToPrice(0);
      document.querySelector('#answer').textContent='';
    },en);
    const started=Promise.withResolvers(),gate=Promise.withResolvers();
    paused={started:started.resolve,release:gate.promise};
    await page.getByLabel('ADAM').fill(en?'Draw VP':'VP çiz');
    await page.getByRole('button',{name:'Gönder'}).click();
    await started.promise;
    assert(await page.evaluate(()=>window.hasVp()));
    await page.evaluate(()=>window.moveToPrice(600));
    assert.equal(await page.evaluate(()=>window.hasVp()),false);
    if(restore)await page.evaluate(()=>window.moveToPrice(0));
    const before=await page.evaluate(()=>window.vpSnapshot());
    gate.resolve();paused=null;
    await page.evaluate(()=>window.lastVpTask);
    const text=await page.locator('#answer').textContent();
    assert.equal(await page.evaluate(()=>window.hasVp()),restore);
    if(restore){
      assert.match(text,/POC.*VAH.*VAL/);
      assert.equal(await page.evaluate(()=>window.vpReading().res),result==='fine'?1:undefined);
    }else{
      assert.match(text,en?/price scale/:/fiyat ölçeği/);
      assert.doesNotMatch(text,/POC|VAH|VAL|çizildi|drawn|[0-9]/i);
      assert.deepEqual(await page.evaluate(()=>window.vpSnapshot()),before,'no hidden update or forced pan');
      await page.evaluate(()=>window.moveToPrice(0));
      assert(await page.evaluate(()=>window.hasVp()),'returning to the price range reveals the retained profile');
    }
  }
  await page.evaluate(()=>{window.resetVp();window.setVpEnglish(false);});
  mode='fine';
  console.log(width+'px VP: offscreen and restored range, delayed minute data and fallback in TR/EN.');
  for(const form of ['“VP çiz”','VP çiz?','VP’yi çizme','BTC VP’yi çiz','FX çiz ve VPyi göster','ADAM, VP çiz ve FX çiz','VP çiz; işlemi aç','Bu grafiğe VP ekleme','VP’yi grafiğe ekle?','BTC grafiğine VP ekle','Grafiğe VP ve FX ekle','“VP’yi grafiğe yansıt”'])
    await ask(form,/uygulanmadı/,false);
  await page.evaluate(()=>window.resetVp());
  assert.equal(await page.evaluate(()=>window.hasVp()),false);
  const minuteCalls=calls;
  for(const minutes of ['15','30','1440']){
    await page.evaluate(m=>window.feedExtra(m),minutes);
    await ask('VP çiz',/Hacim Profili çizildi · 16 kapanmış mum.*POC.*VAH.*VAL/s,true);
    assert.match(await page.locator('#answer').textContent(),/Grafik mumlarından yaklaşık/);
    await status('VP kaç dakikalık?',new RegExp('16 × '+minutes+' dk .*grafik mumları'));
    await ask('VP gizle',/kaldırdım/i,false);
  }
  for(const [minutes,base,len] of [['120',1,32],['480',4,32],['720',4,48]]){
    await page.evaluate(m=>window.feedDerived(m),minutes);
    await ask('VP çiz',/Hacim Profili çizildi · 16 kapanmış mum.*POC.*VAH.*VAL/s,true);
    assert.match(await page.locator('#answer').textContent(),new RegExp(len+' doğrulanmış '+base+' saatlik alt mum'));
    await status('VP açık mı?',/VP görünür/);
    await status('VP hangi veriden hesaplandı?',new RegExp(len+' × '+(base*60)+' dk .*alt mumlar'));
    await page.evaluate(m=>window.feedDerived(m,'missing',true),minutes);
    await status('VP niye çizilmedi?',/doğrulanmış hacim veya VWAP yok/);
    await ask('VP çiz',/doğrulanmış hacim veya VWAP yok/,false);
    await page.evaluate(m=>window.feedDerived(m,'none',true),minutes);
    await ask('VP çiz',/pozitif hacim/,false);
    await ask('VP gizle',/kaldırdım/i,false);
  }
  assert.equal(calls,minuteCalls,'extra intervals do not fetch 1-minute data');
  mode='bad';
  await page.evaluate(()=>window.narrowProfile());
  await ask('VP çiz',/POC 102,05208 · VAH 102,05417 · VAL 102,05\b/,true);
  assert.match(await page.locator('#answer').textContent(),/Grafik mumlarından yaklaşık/);
  await ask('VP gizle',/kaldırdım/i,false);
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('ADAM VP Chromium 320/390/1440: submit, real canvas, closed Kraken rows, invalid volume/gap, tab isolation, show/hide, and delayed replies cannot overwrite newer chat.');
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
