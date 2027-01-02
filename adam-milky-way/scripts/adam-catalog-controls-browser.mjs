import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {adamCatalogIndicatorAliases as catalog} from '../src/adam-layer-command.js';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const take=(from,to)=>{const i=source.indexOf(from),j=source.indexOf(to,i+1);assert(i>=0&&j>i);return source.slice(i,j);};
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><main><canvas width="300" height="260"></canvas><form><label>Mesaj <input></label><button>Sor</button></form><button id="apply" hidden>Katman değişikliğini uygula</button><p id="answer" role="status"></p><input id="lens" value="5" type="hidden"><div id="layers"></div></main>
<script type="module">
import {normalizeAdam} from '/src/adam-conversation.js';
import {reactionZones,paintReactionZones} from '/src/reaction-zones.js';
import {candlePriceLabels} from '/src/candle-data-view.js';
import {mountChartTabs} from '/src/chart-tabs-view.js';
import {liquidityZoneMarks,liquidityZones} from '/src/liquidity-zones.js';
import {readAdamLayerCommand,readLiquidityLayerCommand,readGreyZoneQuestion,readAdamLayerStatus,isAdamLayerStatusFollowup,readAdamLayerCheckSequence,readSmaChoice,unspecifiedSmaDirection,readLayerState,canApplyAdamLayer,adamCatalogIndicatorAliases} from '/src/adam-layer-command.js';
const byId=id=>document.getElementById(id),currentSymbol=()=>['BTC/USD'],phrase=(_,t)=>t,loadedInterval='5',view='bars',state='ready',replayEnd=null,bars=[[1,2,3,4,5]];
let spotlight=false,paired=false,masked=false,clicks=0,owner=0,refuseApply=false;
let chartOffset=0,analysis=null,chartRightSlots=0,greyHidden=false;
let marketRevision=1;const chartWindow=()=>30,chartType='candles';
const greyRows=[...Array(76).fill(91),95,96,100,96,95,94,96,100.1,96,95,93,91,90,91,93,94,95,94,94,94,94,94,94,102]
  .map((h,i)=>[(i+1)*300,h-1,h,h-3,h-1]);
let currentRows=greyRows;
const swingRows=[...Array.from({length:9},()=>[103,104,102,103]),[101,102,100,101],[102,104,101.5,103],[104,106,103,105],
  [105,106,104,105],[104,105,102,103],[103,103.2,100.1,102],[102,105,101.5,104]]
  .map((r,i)=>[(i+1)*300,...r]);
${take('const reactionLayers=new Set();','function runAdamClearChart(')}
function draw(shift=0){
  const canvas=document.querySelector('canvas'),context=canvas.getContext('2d');
  context.clearRect(0,0,300,260);
  const reactionAreas=reactionLayers.has(reactionKey())?reactionReading(currentRows,currentRows.length-chartOffset).zones:[];
  const position=i=>12+14*i,priceY=v=>220+shift-(v-100)*28,step=14,firstVisible=0,plotRight=295,bottom=255;
  ${take('    const reactionAxes={first:firstVisible,','    const alternatePriceView=priceViewGeometry(')}
  ${take('    if(reactionAreas.length)paintReactions(true);','    context.restore();')}
}
window.reactionPixels=(lower,shift)=>{draw(shift);const c=document.querySelector('canvas').getContext('2d');
  const pixel=(x,y)=>Array.from(c.getImageData(x,y,1,1).data);
  const mid=(lower?206:66)+shift,tip=(lower?217:55)+shift;
  return {before:pixel(42,mid),area:pixel(185,mid-2),outer:pixel(185,mid-13),
    arrow:pixel(208,tip+(lower?9:-9)),dot:pixel(208,tip),old:pixel(208,lower?217:55)};};

const revealed=()=>currentRows,visibleCandleEnd=()=>currentRows.length-chartOffset;
const timeLabel=t=>new Date(t*1000).toISOString()+' UTC',priceText=v=>v.toFixed(2);
const chartTabOwner=()=>loadedInterval+'|'+owner, pairWorkspace={isOpen:()=>paired};
const objectTreeScope=()=>source,objectTreeLayers={has:(key,id)=>(masked&&id==='fvg')||(greyHidden&&id==='liquidity')};
const enabled=new Set();
let source='Kraken',chartBroker='',chartQuestion=null;
const chartTabs=mountChartTabs({before:document.querySelector('form'),phrase,
 getScope:()=>({symbol:currentSymbol()[0],interval:loadedInterval,type:'candles'}),
 owner:chartTabOwner,allowed:()=>true,read:async()=>{throw Error('Same chart should not reload');},
 install:()=>false,openSearch:()=>{}});
window.duplicateTab=()=>chartTabs.add(currentSymbol()[0],{focus:false});
const layerNames=Object.fromEntries(Object.keys(adamCatalogIndicatorAliases).map(id=>[id,[id,id]]));
layerNames.liquidity=['Liquidity (EQH/EQL)','Likidite (EQH/EQL)'];
function present(text){byId('answer').textContent=[chartQuestion?.actionReceipt,text].filter(Boolean).join('\\n');}
const motionAllowed=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
window.revealState=id=>layerFraction(id);window.replayGrey=()=>ask("gri çiz");
const chartReadingDock={isOpen:()=>true,animateLayers:animateAdamLayers,showResearchAction(fn){
 const b=byId('apply');b.hidden=!fn;b.onclick=fn;
}};
function suggestLayerUndo(){}
function replyAdam(text){chartQuestion=null;present(text);}
for(const id of Object.keys(layerNames)){
 const b=document.createElement('button');b.dataset.layer=id;b.textContent=id;b.setAttribute('aria-pressed','false');
 b.onclick=()=>{clicks++;if(refuseApply)return;const on=!enabled.has(id);if(on)enabled.add(id);else enabled.delete(id);b.setAttribute('aria-pressed',String(on));};
 byId('layers').append(b);
}
${take('function adamLayerScope()', 'function currentAdamIndicatorReading(')}
function renderChartAnswer(){
 ${take('  if(chartQuestion.smaChoice){','  if(chartQuestion.layerInventory){')}
}
function ask(input){
 chartReadingDock.showResearchAction(null);
 const submitted=input,rawMessage=input;
 ${take('  const liquidityRequest=chartReadingDock?.isOpen()?readLiquidityLayerCommand(rawMessage):null;', '  if(chartReadingDock?.isOpen()&&isAdamAmbiguousClearChart(rawMessage)){')}
 ${take('  const checkedLayerEdit=chartReadingDock?.isOpen()?readAdamLayerCheckSequence(submitted):null;', '  if(chartReadingDock?.isOpen()&&isAdamCustomSetupQuestion(submitted)){')}
 ${take("  if(chartReadingDock?.isOpen()&&isAdamLayerStatusFollowup(submitted)){","  if(chartReadingDock?.isOpen()&&isAdamCandleStateQuestion(submitted)){")}
 ${take('  const smaDirection=chartReadingDock?.isOpen()?unspecifiedSmaDirection(input):null;','  if(chartReadingDock?.isOpen()&&isAdamLayerInventory(input)){')}
 chartQuestion=null;present('Komut yok');
}
document.querySelector('form').addEventListener('submit',e=>{e.preventDefault();ask(document.querySelector('input').value);});
window.shiftSource=()=>{source='biquote';};
window.fixture={submitDraw(input){
 // Sample inside the submit task, before a loaded runner advances the frame.
 document.querySelector('input').value=input;
 document.querySelector('form').requestSubmit();
 return [reactionLayers.has(reactionKey()),enabled.has('liquidity'),
   layerFraction('reaction'),layerFraction('liquidity'),byId('apply').hidden];
},configure(options){
 if('marks' in options)analysis={marks:options.marks};
 if('sample' in options){
   currentRows=greyRows.map(b=>b.slice());
   if(options.sample==='short')currentRows.length=9;
   if(options.sample==='flat')currentRows.at(-1).fill(93,1);
   if(options.sample==='gap')currentRows.at(-1)[0]+=300;
   if(options.sample==='bad')currentRows.at(-1)[3]=200;
 }
 if('swing' in options)currentRows=swingRows.map(r=>options.swing==='lower'?r:[r[0],206-r[1],206-r[3],206-r[2],206-r[4]]);
 if(options.touch){
   const row={shallow:[103,103.2,100.8,102],weak:[100.1,104,100,103],close:[102,103,100,100.1]}[options.touch];
   currentRows[14]=[4500,...row];
 }
 marketRevision++;
 if(options.native)analysis={marks:liquidityZoneMarks(currentRows,300)};
 if('offset' in options)chartOffset=options.offset;
 if('greyHidden' in options)greyHidden=options.greyHidden;
 if('spotlight' in options)spotlight=options.spotlight;
 if('paired' in options)paired=options.paired;
 if('masked' in options)masked=options.masked;
 if('owner' in options)owner=options.owner;
 if('broker' in options)chartBroker=options.broker;
 if('lens' in options)byId('lens').value=options.lens;
 if('refuse' in options)refuseApply=options.refuse;
 if('forget' in options&&options.forget)chartQuestion=null;
 if('toggleFvg' in options&&options.toggleFvg)document.querySelector('[data-layer=fvg]').click();
 const b=document.querySelector('[data-layer=fvg]');
 if('aria' in options)b.setAttribute('aria-pressed',options.aria);
},clicks:()=>clicks,redraw:renderChartAnswer,
 viewport:offset=>{
  chartOffset=offset;
  ${take("  if((chartQuestion?.greyHelp==='visibility'||chartQuestion?.greyHelp==='detail')","  if(chartQuestion?.studyRequest&&chartQuestion.studyFresh")}
 }};
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!['/src/adam-conversation.js','/src/chart-data-window.js','/src/reaction-zones.js','/src/candle-data-view.js','/src/adam-layer-command.js','/src/chart-tabs-view.js','/src/chart-tabs-state.js','/src/chart-tab-transition.js','/src/liquidity-zones.js'].includes(path))return res.writeHead(404).end();
 return res.setHeader('content-type','text/javascript').end(await readFile('.'+path));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:760},hasTouch:width<500,isMobile:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor({timeout:5000});
  const input=page.getByLabel('Mesaj'),apply=page.locator('#apply'),answer=page.locator('#answer');
  const ask=async text=>{
    await input.fill(text);await input.press('Enter');
    assert.deepEqual(errors,[],'Unexpected page error after '+text+': '+errors.join('; '));
  };
  for(const [id,labels] of Object.entries(catalog)){
   const layer=page.locator('[data-layer="'+id+'"]');
   for(const [verb,a,b,word] of [['aç','false','true','açıldı'],['kapat','true','false','kapatıldı']]){
    const count=await page.evaluate(()=>window.fixture.clicks());
    await ask(labels[0]+' açık mı?');
    assert.match(await answer.textContent(),a==='false'?/kapalı\.$/:/açık.*sinyal/);
    assert.equal(await layer.getAttribute('aria-pressed'),a);
    assert.equal(await apply.isHidden(),true);
    assert.equal(await page.evaluate(()=>window.fixture.clicks()),count);
    await ask(labels[0]+' '+verb);
    assert.equal(await layer.getAttribute('aria-pressed'),a);
    await apply.click();
    assert.equal(await layer.getAttribute('aria-pressed'),b);
    assert.match(await answer.textContent(),new RegExp(word));
   }
  }
  const eq=page.locator('[data-layer=liquidity]'),unrelated=page.locator('[data-layer=fvg]');
  await ask('FVG aç');await apply.click();
  for(const [on,off] of [['EQH/EQL çiz','Likidite bölgelerini gizle'],['Eşit dip ve tepeleri göster','Hide liquidity zones'],['Draw liquidity zones','EQH/EQL kapat']]){
   await ask(on);assert.match(await answer.textContent(),/Likidite \(EQH\/EQL\)/);
   assert(await apply.isHidden());assert.equal(await eq.getAttribute('aria-pressed'),'true');
   const before=await page.evaluate(()=>window.fixture.clicks());
   await ask('EQH/EQL açık mı?');assert.match(await answer.textContent(),/açık.*sinyal/);
   assert.equal(await apply.isHidden(),true);
   await ask(on);assert.match(await answer.textContent(),/zaten açık/);assert.equal(await apply.isHidden(),true);
   assert.equal(await page.evaluate(()=>window.fixture.clicks()),before);
   for(const invalid of ['“EQH/EQL çiz”','EQH/EQL çizme','Sadece EQL göster','EQH/EQL çiz?','“gri”','gri?', 'gri çizme','Gri yap','gri aç ve FVG kapat']){
    await ask(invalid);assert.equal(await apply.isHidden(),true);
    assert.equal(await page.evaluate(()=>window.fixture.clicks()),before);
   }
   await ask(off);await apply.click();assert.equal(await eq.getAttribute('aria-pressed'),'false');
   assert.equal(await unrelated.getAttribute('aria-pressed'),'true');
  }
  const configuration=q=>page.evaluate(q=>window.fixture.configure(q),q);
  const submitDraw=q=>page.evaluate(q=>window.fixture.submitDraw(q),q);
  await configuration({swing:'lower',offset:0});
  const initialClicks=await page.evaluate(()=>window.fixture.clicks());
  for(const q of ['Gri çiz?', 'Griyi tekrar çiz?', 'Griyi çizer misin ve sat', 'Gri çizmesene',
    'Gri animasyonlu çiz?', 'Griyi animasyonlu çizme', 'Gri animasyonlu aç', 'Animasyonlu çiz',
    '“Griyi animasyonlu olarak çiz”','Gri ve likidite animasyonlu çiz','Gri animasyonla çiz ve sat',
    'Gri animasyonla çiz\nFX çiz','EQH/EQL animasyonlu çiz?', 'Likiditeyi animasyonlu olarak gizle',
    'EQH animasyonlu çiz', 'Gri/animasyonlu çiz', 'Griyi neden animasyonlu çizmedin?',
    'Gri ve FX çizer misin?', 'Gri alanları kapatıp likidite çizsene','“Griyi çizer misin?”',
    'Griyi neden tekrar çiz', 'Griye değdi mi?', 'Gri bölgeyi çizme', 'Sadece EQH ekler misin?',
    'Gri/çizsene','EQH/EQL ve SMA20 ekler misin?','Yeniden çiz','Griyi nasıl çizerim?']){
    assert.deepEqual(await submitDraw(q),[false,false,1,1,true],q);
  }
  for(const q of ['gri','gri aç','likidite aç'])
    assert.deepEqual(await submitDraw(q),[false,false,1,1,false],q);
  for(const q of ['Gri animasyonlu çiz','Griyi animasyonlu çiz','Griyi animasyonlu olarak çiz',
    'Gri bölgeyi animasyonla çizer misin?', 'Gri alanı tekrar animasyonlu çiz',
    'ADAM griyi animasyonlu grafiğe çiz','Griyi grafikte animasyonlu olarak çiz',
    'Gri bölgeyi çizer misin?','Gri alanları oklarıyla çizer misin?','Griyi gösterir misin?',
    'Gri çizsene','Griyi tekrar çiz','Griyi bir daha çiz','ADAM gri alanı yeniden çizebilir misin?',
    'Lütfen gri bölgeleri ekler misin.','Snipe göstersene','GRİYİ ÇİZERMİSİN?'.normalize('NFD')]){
    assert.deepEqual(await submitDraw(q),[true,false,0,1,true],q);
  }
  assert.equal(await page.evaluate(()=>window.fixture.clicks()),initialClicks);
  await configuration({greyHidden:true});
  assert.deepEqual(await submitDraw('Likiditeyi animasyonlu çiz'),[true,false,1,1,true]);
  assert.match(await answer.textContent(),/nesne ağacında gizli/);
  assert.deepEqual(await submitDraw('Likidite bölgelerini grafikte çizer misin?'),[true,false,1,1,true]);
  assert.match(await answer.textContent(),/nesne ağacında gizli/);
  await configuration({greyHidden:false});
  for(const q of ['EQH/EQL animasyonlu çiz','Likiditeyi animasyonlu çiz','Likiditeyi animasyonlu yeniden göster',
    'Likidite bölgelerini grafikte çizer misin?','EQH/EQL eklesene','Likidite bölgelerini tekrar çiz',
    'Likiditeyi çiz','Likiditeyi gösterir misin?'])
    assert.deepEqual(await submitDraw(q),[true,true,1,0,true],q);
  assert.equal(await page.evaluate(()=>window.fixture.clicks()),initialClicks+1);
  assert.equal(await unrelated.getAttribute('aria-pressed'),'true');
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.deepEqual(await submitDraw('Griyi animasyonlu olarak çiz'),[true,true,1,1,true]);
  assert.deepEqual(await submitDraw('Griyi yeniden göster'),[true,true,1,1,true]);
  await ask('gri kapat');await apply.click();await ask('EQH/EQL kapat');await apply.click();
  await configuration({sample:'short',offset:0});
  assert.deepEqual(await submitDraw('Griyi animasyonlu çiz'),[true,false,1,1,true]);
  assert.match(await answer.textContent(),/mum/);
  assert.deepEqual(await submitDraw('Gri alanı çizer misin?'),[true,false,1,1,true]);
  assert.match(await answer.textContent(),/mum/);
  await ask('gri kapat');await apply.click();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await configuration({sample:'normal',offset:0,marks:[],forget:true});
  assert.deepEqual(errors,[]);
  const help=/“gri”.*Katman değişikliğini uygula.*gri detay.*gri neden yok/s;
  const beforeHelp=await page.evaluate(()=>window.fixture.clicks());
  const hint=async q=>{
    await ask(q);assert.match(await answer.textContent(),help,q);
    assert.equal(await apply.isHidden(),true);
    assert.equal(await eq.getAttribute('aria-pressed'),'false');
    assert.equal(await page.evaluate(()=>window.fixture.clicks()),beforeHelp);
  };
  // The dots have their own explanation. Neither an implicit follow-up
  // nor a legend question may apply the proposed preview or edit a layer.
  const marker=/Kırmızı nokta üst fitilin.*mavi nokta alt fitilin.*sığmayabilir/s;
  for(const q of ['Gri alandaki kırmızı nokta ne demek?', 'Gri alanda mavi nokta nedir?',
    'Gri bölgede nokta var ama ok yok neden?', 'Kırmızı nokta ne anlama geliyor?',
    'What does the red dot in the grey zone mean?', 'Why is there a blue dot but no arrow?']){
    await ask('Gri nasıl çiziliyor?');
    await ask(q);assert.match(await answer.textContent(),marker,q);
    assert(await apply.isHidden());
    assert.equal(await page.evaluate(()=>window.fixture.clicks()),beforeHelp);
  }
  await ask('gri');assert(await apply.isVisible());
  await ask('Mavi nokta ne?');assert.match(await answer.textContent(),marker);
  assert(await apply.isHidden());
  await ask('Gri açık mı?');assert.match(await answer.textContent(),/kapalı/);
  await configuration({broker:'other'});await ask('Mavi nokta ne?');
  assert.doesNotMatch(await answer.textContent(),marker);
  await configuration({broker:''});await ask('EQH/EQL detay');await ask('Kırmızı nokta ne?');
  assert.doesNotMatch(await answer.textContent(),marker);
  assert.equal(await eq.getAttribute('aria-pressed'),'false');
  assert.equal(await unrelated.getAttribute('aria-pressed'),'true');
  assert.equal(await page.evaluate(()=>window.fixture.clicks()),beforeHelp);
  await ask('griyi nasıl çiziyor şuam');
  assert.match(await answer.textContent(),/iki kapanmış mum.*orta çizgi/);
  await hint('ne yazmam lazjm çizmesi için');
  await hint('kısayolu yokmu bunu yazmanın');
  await ask('gri');assert.equal(await apply.isVisible(),true);
  await hint('kısayolu ne?');
  await ask('FVG açık mı?');await ask('kısayolu ne?');
  assert.doesNotMatch(await answer.textContent(),help);
  for(const q of ['gri kısayolu ne?','Gri nasıl çizilir?', 'How do I draw grey zones?'])
    await hint(q);
  await configuration({broker:'different'});await ask('ne yazmam lazım çizmesi için?');
  assert.doesNotMatch(await answer.textContent(),help);
  await configuration({broker:''});
  await ask('gri açık mı?');await hint('kısayolu var mı?');
  // Replacing the subject must override a previous reaction turn, even
  // when Turkish capital I is typed with a separate combining dot.
  for(const text of ['LİKİDİTE neden yok?', 'LİKİDİTE detayları'.normalize('NFD'), 'Liquidity zone details']){
    await ask('Gri alan var mı?');assert.match(await answer.textContent(),/Gri alanlar kapalı/);
    await ask(text);assert.match(await answer.textContent(),/Likidite katmanı kapalı/);
    await ask('Ok geldi mi?');assert.equal(await answer.textContent(),'Komut yok');
    assert(await apply.isHidden());
    assert.equal(await page.evaluate(()=>window.fixture.clicks()),beforeHelp);
  }
  assert.equal(await unrelated.getAttribute('aria-pressed'),'true');
  await ask('gri neden yok');assert.match(await answer.textContent(),/kapalı.*Gri/);
  assert.equal(await apply.isHidden(),true);
  await ask('gri detay');assert.match(await answer.textContent(),/kapalı.*Gri/);
  assert.equal(await apply.isHidden(),true);
  await ask('griyi nasıl çiziyor şuam');assert.match(await answer.textContent(),/iki kapanmış mum.*orta çizgi/);
  await ask('EQH/EQL kısayolu ne?');assert.match(await answer.textContent(),/EQH\/EQL çiz/);
  assert.equal(await apply.isHidden(),true);
  for(const q of ['gri alanları ve okları çiz','gri alanları oklarla göster','gri dönüş alanlarını çiz',
     'show grey areas and arrows','Draw gray zones','Snipe çiz']){
    await ask(q);assert(await apply.isHidden(),q);await ask('Gri açık mı?');
    assert.match(await answer.textContent(),/alanları: açık/,q);
    await ask('gri kapat');await apply.click();
  }
  for(const q of ['gri','videodaki gri alanlar ve oklar']){
    await ask(q);
    assert.match(await answer.textContent(),/Gri dönüş alanları/);
    assert(await apply.isVisible());
    await ask('Gri alan test edildi mi?');
    assert.match(await answer.textContent(),/kapalı/);
    assert(await apply.isHidden());
  }
  for(const q of ['gri alanları ve okları çizme','gri alanları ve okları çiz?','“gri alanları ve okları çiz”',
    'gri alanları ve okları çiz ve FX aç','draw gray areas with arrows and sell']){
    await ask(q);assert(await apply.isHidden());
  }
  await configuration({swing:'lower',offset:2});
  await ask('Gri alanları ve okları çiz');assert(await apply.isHidden());
  const replay=await page.evaluate(async()=>{
    window.replayGrey();
    const capture=()=>{const ctx=document.querySelector('canvas').getContext('2d');
      return [window.revealState('reaction'),ctx.getImageData(184,204,1,1).data[3],ctx.getImageData(275,204,1,1).data[3]];};
    const samples=[capture()];
    while(window.revealState('reaction')<1&&samples.length<160){
      await new Promise(resolve=>requestAnimationFrame(resolve));samples.push(capture());
    }
    return samples;
  });
  assert.equal(replay[0][0],0);assert.equal(replay.at(-1)[0],1);
  assert(replay.some(([f,a,b])=>f>0&&f<1&&a>0&&b===0),'grey band grows left to right');
  assert(replay.at(-1)[2]>0);
  await page.emulateMedia({reducedMotion:'reduce'});
  await ask('Gri çiz');assert.equal(await page.evaluate(()=>window.revealState('reaction')),1);
  await page.emulateMedia({reducedMotion:'no-preference'});
  for(const q of ['Griye değdi neden ok yok?', 'gri neden ok vermedi?', 'gri alan test edildi mi?',
    'snipe neden ok yok?', 'why is there no grey arrow?', 'gri ok neden çıkmadı?', 'Ok niye yok?',
    'Griye temas var mı?', 'Ok çıktı mı?', 'Fiyat gri alana girdi mi?', 'Did an arrow appear?']){
    await ask(q);
    assert.match(await answer.textContent(),/Henüz test edilmedi/);
    assert(await apply.isHidden());
    assert.equal(await eq.getAttribute('aria-pressed'),'false');
    assert.equal(await unrelated.getAttribute('aria-pressed'),'true');
  }
  await page.evaluate(()=>window.fixture.viewport(1));
  assert.match(await answer.textContent(),/↑ Dönüş kapanışı/);
  await ask('Ok geldi mi?');assert.match(await answer.textContent(),/↑ Dönüş kapanışı/);
  assert(await apply.isHidden());
  await page.evaluate(()=>window.fixture.viewport(2));
  assert.doesNotMatch(await answer.textContent(),/Dönüş kapanışı/);
  await configuration({broker:'other'});
  await ask('Ok geldi mi?');assert.equal(await answer.textContent(),'Komut yok');
  await configuration({broker:''});
  await ask('Gri detay');await configuration({broker:'other'});
  await ask('Ok niye yok?');assert.equal(await answer.textContent(),'Komut yok');
  await configuration({broker:''});
  await ask('EQH/EQL detay');await ask('Ok niye yok?');assert.equal(await answer.textContent(),'Komut yok');
  for(const [sample,pattern] of [['shallow',/orta çizgiye ulaşmadı/],['weak',/fitil.*%20/],['close',/üstüne dönerek kapanmadı/]]){
    await configuration({swing:'lower',touch:sample,offset:1});
    await ask('Griye dokundu, neden ok çıkmadı?');
    assert.match(await answer.textContent(),pattern);
    assert.match(await answer.textContent(),/kalan kapanış: 2/);
    assert(await apply.isHidden());
    await page.evaluate(()=>window.fixture.viewport(0));
    assert.match(await answer.textContent(),/kalan kapanış: 1/);
    assert.doesNotMatch(await answer.textContent(),/Dönüş kapanışı/);
  }
  await ask('Gri kapat');await apply.click();
  await configuration({sample:'normal',offset:0});
  await ask('gri');await apply.click();
  assert.equal(await eq.getAttribute('aria-pressed'),'false');
  await ask('gri açık mı?');assert.match(await answer.textContent(),/Gri dönüş alanları: açık/);
  await ask('Kısayolu yok mu?');assert.match(await answer.textContent(),help);
  for(const swing of ['lower','upper']){
    const lower=swing==='lower';
    const pixels=(shift=0)=>page.evaluate(([low,dy])=>window.reactionPixels(low,dy),[lower,shift]);
    const colored=rgba=>rgba[3]>215&&(lower?rgba[2]-rgba[0]:rgba[0]-rgba[2])>80;
    await configuration({swing,offset:2});
    await ask('gri detay');
    assert.match(await answer.textContent(),/Henüz test edilmedi/);
    assert.doesNotMatch(await answer.textContent(),/EQH|EQL|↑|↓/);
    const before=await pixels();
    assert.equal(before.before[3],0);
    assert(before.area[3]>before.outer[3]&&before.outer[3]>0,'grey feathers inside the established zone');
    assert(!colored(before.dot)&&!colored(before.arrow),'no confirmation before the close');
    await page.evaluate(()=>window.fixture.viewport(1));
    assert.match(await answer.textContent(),swing==='lower'?/↑ Dönüş kapanışı/:/↓ Dönüş kapanışı/);
    const frame=await pixels();
    assert(colored(frame.dot)&&colored(frame.arrow),swing+' marker and arrow');
    const edge=await pixels(lower?26:-29);
    assert(colored(edge.dot)&&!colored(edge.old),'tip follows vertical scale without a ghost');
    assert(!colored(edge.arrow),'no clipped arrow');
    const outside=await pixels(lower?42:-45);
    assert(!colored(outside.dot)&&!colored(outside.old),'no pinned offscreen mark');
    await page.evaluate(()=>window.fixture.viewport(2));
    assert.doesNotMatch(await answer.textContent(),/↑|↓/);
    await page.evaluate(()=>window.fixture.viewport(0));
    for(const q of ['gri detay','gri bölgeleri oku','gri kaç mum önce oluştu?','gri kaç kez test edildi?','hangi gri bölge yeni?','grey zone details']){
      await ask(q);assert.match(await answer.textContent(),/Orta .*Dönüş kapanışı:.*Oluşum:.*Test: 1/s);
      assert.equal(await apply.isHidden(),true);
    }
  }
  await configuration({sample:'short',offset:0});await ask('gri neden yok?');
  assert.match(await answer.textContent(),/9\/12/);
  await ask('EQH/EQL çiz');assert(await apply.isHidden());
  await ask('gri kapat');await apply.click();
  assert.equal(await eq.getAttribute('aria-pressed'),'true');
  await ask('gri açık mı?');assert.match(await answer.textContent(),/Gri dönüş alanları: kapalı/);
  for(const [on,off] of [['gri çiz','griyi gizle'],['gri bölgeleri göster','Hide gray zones'],['snipe','snipe kapat']]){
    await ask(on);if(on==='snipe')await apply.click();else assert(await apply.isHidden());await ask('gri açık mı?');assert.match(await answer.textContent(),/alanları: açık/);
    await ask(off);await apply.click();assert.equal(await eq.getAttribute('aria-pressed'),'true');
    assert.equal(await unrelated.getAttribute('aria-pressed'),'true');
  }
  await ask('EQH/EQL açık mı?');
  const unchanged=await page.evaluate(()=>window.fixture.clicks());
  await ask('Kısayolu yok mu?');assert.match(await answer.textContent(),/EQH\/EQL çiz/);
  assert.equal(await apply.isHidden(),true);assert.equal(await eq.getAttribute('aria-pressed'),'true');
  for(const [sample,reason] of [['short',/en az 12 mum.*sayısı: 9/],
    ['flat',/Fiyatı hiç değişmeyen.*UTC.*sayısı: 0/s],['gap',/zaman boşluğu.*sayısı: 1 .*UTC/s],
    ['bad',/fiyatları tutarsız.*sayısı: 0/s]]){
    await configuration({sample,native:true,offset:0});
    for(const q of ['EQH/EQL neden yok?','EQH/EQL detay']){
      await ask(q);
      assert.match(await answer.textContent(),reason);
      assert.equal(await apply.isHidden(),true);
      assert.equal(await page.evaluate(()=>window.fixture.clicks()),unchanged);
    }
    if(sample==='short')continue;
    await page.evaluate(()=>window.fixture.viewport(1));
    assert.match(await answer.textContent(),/Teyitten beri: 13 mum/);
    assert.doesNotMatch(await answer.textContent(),/zaman boşluğu|tutarsız|hiç değişmeyen|Kırıldı/);
    await page.evaluate(()=>window.fixture.viewport(0));
    assert.match(await answer.textContent(),reason);
  }
  await configuration({sample:'normal',native:true,offset:0});
  for(const [cfg,re] of [
    [{marks:[['liquidity',100,'Price range high',0]]},/teyitli EQH\/EQL bandı yok/],
    [{marks:[['liquidity',100,'EQH',21,99,69]]},/aralığının dışında/],
    [{marks:[['liquidity',100,'EQH',21,99,70],['liquidity',90,'EQL',80,89]]},/bantlar: 2/],
    [{offset:3},/bantlar: 1.*Sağ kenardan/],[{offset:15},/teyitli EQH/],[{offset:0,greyHidden:true},/nesne ağacında/],
    [{greyHidden:false,spotlight:'fvg'},/odakta/],[{spotlight:false,paired:true},/tek bir mum/]
  ]){
    await configuration(cfg);await ask('EQH/EQL neden görünmüyor?');assert.match(await answer.textContent(),re);
    assert.equal(await apply.isHidden(),true);
    assert.equal(await page.evaluate(()=>window.fixture.clicks()),unchanged);
  }
  await configuration({paired:false});await ask('EQH/EQL neden yok');
  for(const [offset,re] of [[1,/bantlar: 1.*Sağ kenardan/],[16,/teyitli EQH/],[0,/bantlar: 2/]]){
    await page.evaluate(v=>window.fixture.viewport(v),offset);
    assert.match(await answer.textContent(),re);
    assert.equal(await page.evaluate(()=>window.fixture.clicks()),unchanged);
  }
  await configuration({native:true});
  for(const q of ['EQH/EQL detay','EQH/EQL oku','EQH/EQL kaç mum önce oluştu?','EQH/EQL kaç kez test edildi?','likidite detay']){
    await ask(q);
    const result=await answer.textContent();
    assert.match(result,/EQH 99.85 – 100.25 · Kırıldı/);
    assert.match(result,/Teyit: 1970-01-01T07:15:00.000Z UTC/);
    assert.match(result,/Ömrü: 14 mum · Tekrar test: 0/);
    assert.match(result,/Bitiş: 1970-01-01T08:25:00.000Z UTC/);
    assert.equal(await apply.isHidden(),true);
    assert.equal(await page.evaluate(()=>window.fixture.clicks()),unchanged);
  }
  for(const [offset,re] of [[1,/Teyitten beri: 13 mum/],[14,/Teyitten beri: 0 mum/],[15,/teyitli EQH/],[0,/Kırıldı/]]){
    await page.evaluate(v=>window.fixture.viewport(v),offset);
    const detail=await answer.textContent();
    assert.match(detail,re);
    if(offset)assert.doesNotMatch(detail,/Kırıldı|Bitiş|08:25/);
    assert.equal(await page.evaluate(()=>window.fixture.clicks()),unchanged);
  }
  await configuration({greyHidden:true});await page.evaluate(()=>window.fixture.viewport(0));
  assert.match(await answer.textContent(),/nesne ağacında/);
  await configuration({greyHidden:false});await page.evaluate(()=>window.fixture.viewport(0));
  assert.match(await answer.textContent(),/Kırıldı/);
  await page.evaluate(()=>window.duplicateTab());
  await page.evaluate(()=>window.fixture.redraw());assert.match(await answer.textContent(),/Grafik değişti/);
  await ask('kısayolu yokmu bunu yazmanın');assert.doesNotMatch(await answer.textContent(),help);
  assert.equal(await apply.isHidden(),true);
  await ask('EQH/EQL kapat');await apply.click();
  for(const q of ['“SMA20 indikatörünü çiz”','SMA20 indikatörünü çizme','SMA20 çiz ve emir ver','SMA20 indikatörünü çiz?']){
    await ask(q);assert(await apply.isHidden());assert.equal(await page.locator('[data-layer=sma20]').getAttribute('aria-pressed'),'false');
  }
  for(const cfg of [{paired:true},{spotlight:'ob'},{lens:'15'}]){
    await configuration(cfg);await ask('Gri çiz');assert(await apply.isHidden());
    assert.deepEqual(await submitDraw('Griyi tekrar çizer misin?'),[false,false,1,1,true]);
    await configuration({paired:false,spotlight:false,lens:'5'});await ask('Gri açık mı?');
    assert.match(await answer.textContent(),/kapalı/);
  }
  await ask('SMA20 indikatörünü çiz');assert(await apply.isHidden());
  assert.equal(await page.locator('[data-layer=sma20]').getAttribute('aria-pressed'),'true');
  assert((await page.evaluate(()=>window.revealState('sma20')))<1);
  await configuration({broker:'other'});assert.equal(await page.evaluate(()=>window.revealState('sma20')),1);
  await configuration({broker:''});await ask('SMA20 kapat');await apply.click();
  const priorClicks=await page.evaluate(()=>window.fixture.clicks());
  for(const command of ['gri','EQH/EQL aç','FVG kapat','FVG kapat, sonra FVG kapalı mı?']){
   await ask(command);assert.equal(await apply.isVisible(),true);
   const tab=await page.evaluate(()=>window.duplicateTab());
   assert.equal(tab.kind,'ready');
   await apply.click();
   assert.match(await answer.textContent(),/Değişiklik uygulanmadı/);
   assert.equal(await apply.isHidden(),true);
   assert.equal(await page.evaluate(()=>window.fixture.clicks()),priorClicks);
  }
  await ask('EQH/EQL açık mı?');await page.evaluate(()=>window.duplicateTab());await ask('Hâlâ açık mı?');
  assert.match(await answer.textContent(),/Grafik değişti/);
  await ask('SMA aç');await page.evaluate(()=>window.duplicateTab());await ask('20');
  assert.match(await answer.textContent(),/Değişiklik uygulanmadı/);
  for(const [bad,good] of [[{paired:true},{paired:false}],[{lens:'15'},{lens:'5'}],[{broker:'other'},{broker:''}]]){
   await ask('Likidite bölgelerini aç');await configuration(bad);await apply.click();
   assert.match(await answer.textContent(),/Değişiklik uygulanmadı/);
   assert.equal(await page.evaluate(()=>window.fixture.clicks()),priorClicks);
   await configuration(good);
  }
  assert.equal(await eq.getAttribute('aria-pressed'),'false');
  assert.equal(await unrelated.getAttribute('aria-pressed'),'true');
  await ask('FVG açık mı?');
  await configuration({masked:true});await page.evaluate(()=>window.fixture.redraw());
  assert.match(await answer.textContent(),/durumu değişti/);
  for(const [config,pattern] of [[{masked:true},/nesne ağacında gizli/],
    [{masked:false,spotlight:'ob'},/odakta olduğu için görünmüyor/],
    [{spotlight:false,aria:'false'},/durumunu doğrulayamadım/],
    [{aria:'true',paired:true},/durumunu doğrulayamadım/]]){
   await configuration(config);await ask('FVG açık mı?');assert.match(await answer.textContent(),pattern);
   assert.equal(await apply.isHidden(),true);
  }
  await configuration({paired:false});
  await ask('FVG açık mı ve kapat');assert.equal(await answer.textContent(),'Komut yok');
  assert.equal(await page.locator('[data-layer=fvg]').getAttribute('aria-pressed'),'true');
  const layer=page.locator('[data-layer=fvg]');
  const off='FVG kapat, sonra FVG kapalı mı?',on='FVG aç, sonra FVG açık mı?';
  let count=await page.evaluate(()=>window.fixture.clicks());
  await ask(off);assert.match(await answer.textContent(),/Onaydan sonra.*tekrar kontrol/);
  assert.equal(await layer.getAttribute('aria-pressed'),'true');
  assert.equal(await page.evaluate(()=>window.fixture.clicks()),count);
  await apply.click();assert.equal(await layer.getAttribute('aria-pressed'),'false');
  assert.match(await answer.textContent(),/fvg kapatıldı\.\s+fvg: kapalı\./i);
  assert.equal(await apply.isHidden(),true);
  count++;await ask(off);
  assert.match(await answer.textContent(),/zaten kapalı.*kapalı/s);assert.equal(await apply.isHidden(),true);
  assert.equal(await page.evaluate(()=>window.fixture.clicks()),count);
  await ask(on);await configuration({owner:1});await apply.click();
  assert.match(await answer.textContent(),/Değişiklik uygulanmadı/);
  assert.equal(await page.evaluate(()=>window.fixture.clicks()),count);
  await ask(on);await configuration({refuse:true});await apply.click();
  assert.match(await answer.textContent(),/durumu doğrulanamadı/);
  assert.doesNotMatch(await answer.textContent(),/açıldı/);
  await configuration({refuse:false,masked:true});await ask(on);await apply.click();
  assert.match(await answer.textContent(),/açıldı.*nesne ağacında gizli/s);
  await ask('FVG kapat, sonra Fibonacci kapalı mı?');
  assert.equal(await apply.isHidden(),true);
  assert.equal(await layer.getAttribute('aria-pressed'),'true');
  await ask('FVG açık mı?');await configuration({masked:false,toggleFvg:true});
  count=await page.evaluate(()=>window.fixture.clicks());
  await ask('Peki şimdi açık mı?');
  assert.match(await answer.textContent(),/fvg: kapalı/i);
  assert.equal(await page.evaluate(()=>window.fixture.clicks()),count);
  assert.equal(await apply.isHidden(),true);
  await configuration({owner:2});
  await ask('Hâlâ açık mı?');assert.match(await answer.textContent(),/Grafik değişti.*hangi gösterge/);
  await ask('Peki kapalı mı?');assert.match(await answer.textContent(),/Neyin durumunu kontrol edeyim/);
  await ask('FVG açık mı?');await configuration({forget:true});
  await ask('Açık mı?');assert.match(await answer.textContent(),/Neyin durumunu kontrol edeyim/);
  assert.equal(await page.evaluate(()=>window.fixture.clicks()),count);
  await ask('OTE aç');await page.evaluate(()=>window.shiftSource());await apply.click();
  assert.equal(await page.locator('[data-layer="ote"]').getAttribute('aria-pressed'),'false');
  assert.match(await answer.textContent(),/Değişiklik uygulanmadı/);
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log('All 19 catalog indicators: real ADAM route, guarded confirmation, roundtrip controls and read-only status at 320/390/1440; focus, mask, ambiguous scope and disagreement are distinguished; edit-then-check waits for approval and verifies the same chart.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
