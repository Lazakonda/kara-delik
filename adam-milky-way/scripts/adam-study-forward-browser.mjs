import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const take=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i+1);assert(i>=0&&j>i,a);return source.slice(i,j);};
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<form><label>ADAM <input id=message></label><button>Sor</button></form>
<p id=answer role=status></p><canvas width=180 height=100></canvas>
<script type=module>
import {createGuidedPlayback,paintGuidedPlot,structureExamples} from '/src/adam-guided-plot.js';
import {describeFvgEvidence} from '/src/adam-fvg-evidence.js';
import {readAdamChartClarification} from '/src/chart-object-catalog.js';
import {readFive} from '/src/adam-five.js';
import {adamChartDrawingProof} from '/src/adam-chart-reference.js';
const phrase=(en,tr)=>tr,priceText=String;
const form=document.querySelector('form'),answer=document.querySelector('#answer'),canvas=document.querySelector('canvas').getContext('2d');
const chartTabOwner=()=>currentSymbol()[0],objectTreeCurrentKey=String;
const loadedInterval=5,view='bars',state='ready',request=1,marketRevision=0,chartBroker='';
const byId=()=>({value:'5'}),pairWorkspace={isOpen:()=>false},visibleCandleEnd=()=>revealed().length-chartOffset;
const currentSymbol=()=>['XAU/USD'],name='XAU/USD',cadence=300,
 visible=[[0,2,3,1,2],[300,4,5,3,4],[600,7,8,6,7]],mark=['fvg',6,'FVG',0,3];
let chartQuestion={study:'fvg'},source='biquote',replayEnd=null,chartOffset=0,manualPriceRange=null;
let frame=null,shown=0,layerMostRecent=false,chain=null,pointerAt=null;
const fillText=canvas.fillText.bind(canvas);
canvas.fillText=(text,x,y)=>{if(text==='ADAM')pointerAt=canvas.getTransform().transformPoint({x,y}).x;fillText(text,x,y);};
let evidence=true;
const pendingText=[];
const chartWindow=()=>30, guidedIdentity=()=>JSON.stringify(['XAU/USD','5',source,'bars',replayEnd,'ready',600]);
const chartReadingDock={isOpen:()=>true,showChart(){shown++;},response:(kind,label)=>pendingText.push(kind+' '+label)};
const scenarioSpider={stop(){}},present=(s)=>answer.textContent=s,activeAdamStudyMark=()=>mark,revealed=()=>evidence?visible:visible.slice(0,2);
const guided=createGuidedPlayback({paint:draw,allowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,
 schedule:fn=>(frame=fn,fn),cancel:()=>{frame=null;}});
function resetGuided(){guided.stop();}
function draw(){
 pointerAt=null;canvas.clearRect(0,0,180,100);
 const active=guided.get();if(!active||active.identity!==guidedIdentity())return;
 active.visible=paintGuidedPlot(canvas,{frame:active.frame,items:[{x:12,end:160,y:40,base:60,title:'FVG'}],
  box:[0,0,180,100],phrase,animate:true});
}
${take('function currentAdamChartDrawingProof(','function runAdamReferencedStudyDrawing(')}
${take('function startGuided(','function runAdamWorkspace(')}
function renderChartAnswer(){
 if(chartQuestion.guidedPending)return;
 const visible=revealed(),fvg=true,gapProof=describeFvgEvidence(mark,visible,cadence);
 ${take("    if(chartQuestion.verifiedStudyOnly&&(fvg?!gapProof:!verifiedBreak)){","    const level=priceText(mark[1]);")}
 present(chartQuestion.study?'FVG':'Kapsam değişti');
}
form.addEventListener('submit',e=>{
 e.preventDefault();const input=document.querySelector('#message').value;
 const parsed=readFive(input);
 if(parsed?.steps){chain=parsed.steps;present('ADAM 5 planı');return;}
 ${take('    const clarification=readAdamChartClarification(input);','    if(clarification===\'obp\'')}
 present('Önce incelenecek bir yapı seç.');
});
window.fixture={
 tick(time){const f=frame;frame=null;f?.(time);},
 pixels(){return [30,150].map(x=>canvas.getImageData(x,55,1,1).data[3]>0);},
 pointer(){return pointerAt;},
 state(){return {pendingText,shown,chain,frames:Boolean(frame)};},
 reset(){guided.stop();draw();chartQuestion={study:'fvg'};},
 replay(){replayEnd=1;},
 noEvidence(){replayEnd=null;evidence=false;},
 verifyOnly(){chartQuestion.verifiedStudyOnly=true;},
 canvas
};
document.body.dataset.ready='yes';
</script>`;

// Real command interpreter and snapshot rendering with deterministic closed bars.
// Keep the fixture independent of the previous guided-drawing scene.
const css=await readFile('src/observatory.css','utf8');
const studyStyle=css.slice(css.indexOf(':root.mw-focus #terminal #chart-reading-dock .adam-five-plot[hidden]'),css.indexOf('@keyframes adam-five-in'));
assert(studyStyle.includes('.adam-five-tabs'));
const technicalHtml=`<!doctype html><html class=mw-focus><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<style>body{background:#161719;color:#eef1f5}${studyStyle}</style>
<body id=terminal><main class=workbench-shell><section id=chart-reading-dock>
<form><label>ADAM <input id=message></label><button>Sor</button></form>
<p id=question-answer role=status></p>
</section></main>
<script type=module>
import {readFive} from '/src/adam-five.js';
import {adamChatPhrase} from '/src/adam-chat-phrases.js';
import {readIndicatorDialogue} from '/src/adam-indicator-dialogue.js';
import {readWorkspaceAction} from '/src/adam-local.js';
import {normalizeAdam} from '/src/adam-conversation.js';
import {interpretDialogue,correctChartText} from '/src/adam-dialogue.js';
import {technicalReport,closedTail} from '/src/adam-technical.js';
import {attachCandleVolume,refreshCandleVolumes} from '/src/adam-volume-profile.js?v=99904';
import {mountStudyView} from '/src/adam-study-view.js';
const phrase=(en,tr)=>tr,priceText=String,timeLabel=String;
const byId=id=>id==='lens'?{value:'5'}:document.getElementById(id);
const studyView=mountStudyView({doc:document,phrase});
byId('chart-reading-dock').append(studyView.panel);
const chartReadingDock={showStudies:studyView.show,isOpen:()=>true},currentSymbol=()=>['BTC/USD'];
const layerSnapshot=()=>({key:'BTC'}),guided={get:()=>null},guidedIdentity=()=>"test",layerMostRecent=false;
const readAdamPeriodSwitch=()=>null,readAdamMarketSwitch=()=>null;
const loadedInterval='5',view='bars',state='ready',marketRevision=1,chartBroker='',feedWarning='';
const source='Kraken',replayEnd=null,chartOffset=0,pairWorkspace={isOpen:()=>false};
let chartQuestion=null,tab=1,volumeDataEpoch=0;
const volumeProfiles=new Map(),refreshVolumeMetadata=next=>refreshCandleVolumes(bars,next);
function draw(){
  ${take('  // A draw may switch native tabs','\n}\n\nfunction trace(')}
}
const chartTabOwner=()=>'BTC/USD',chartTabs={list:()=>[{id:tab,active:true}]};
const bars=Array.from({length:120},(_,i)=>[(i+1)*300,50,100,10,55+40*Math.sin(i*.3)]);
const visibleCandleEnd=()=>bars.length;
${take('function adamLayerOwner(){','function activeAdamLayerControl(')}
${take('function adamStudyScope(){','function runAdamReadOnlyStudy(')}
${take('function adamAverageKey(){','function drawAdamAverage(')}
${take('function adamChainProof(){','function adamDataTimingScope(')}
${take('function runAdamDialogue(','// The study owns one transient canvas layer.')}
${take('function renderChartAnswer(', '  if(chartQuestion.removeDrawing){')}}
document.querySelector('form').onsubmit=e=>{
 e.preventDefault();
 const input=adamChatPhrase(byId('message').value);
 if(readIndicatorDialogue(input,true)||readWorkspaceAction(correctChartText(input)))throw Error('preempted: '+input);
 const dialogue=readAdamDialogue(input);
 if(dialogue.issue==='preserve'&&!dialogue.steps&&!dialogue.action){
   runAdamDialogue(dialogue);return;
 }
 if(dialogue.steps?.length!==1||dialogue.target||dialogue.steps[0]?.kind!=='technical')throw Error('wrong route: '+input);
 runAdamDialogue(dialogue);
};
function replyAdam(text){chartQuestion={workspaceReply:text};renderChartAnswer();}
window.otherTab=()=>{tab++;renderChartAnswer();};
window.enableDmi=()=>{
 bars.forEach((b,i)=>b.splice(1,4,100+i,102+i,99+i,101+i));
 renderChartAnswer();
};
window.correctDmi=()=>{bars.at(-1)[2]+=.25;renderChartAnswer();};
window.rsiSample=(delta,k=null)=>{
  const series=Array.from({length:120},(_,i)=>{
    const p=k===null?300+i*delta:i===0?100:i===1?100+k:2*k;
    return [172800+i*300,p,p+1,p-1,p];
  });
  bars.splice(0,bars.length,...series);draw();
};
window.averageSample=(price,move=0)=>{
  const series=Array.from({length:120},(_,i)=>{
    const px=i===119?price*(1+move):price;
    return [172800+i*300,px,px*1.01,px*.99,px];
  });
  bars.splice(0,bars.length,...series);draw();
};
window.bbSample=n=>{
  const prices=[...Array.from({length:40},(_,i)=>100+i%3),...Array(24).fill(.1),...[.11,.12].slice(0,n)];
  bars.splice(0,bars.length,...prices.map((p,i)=>[172800+i*300,p,p*1.01,p*.99,p]));
  draw();
};
window.vwapSample=()=>{
  bars.splice(0,bars.length,...[100,102,104,106].map((p,i)=>{
    const b=[86400+i*300,p,120,90,p];attachCandleVolume(b,p,1);return b;
  }));draw();
};
window.vwapRevision=()=>{
  const corrected=bars[0].slice();attachCandleVolume(corrected,104,1);
  const result={series:[corrected]};
  ${take('      if(refreshVolumeMetadata(result.series)){','      repaintClosedFeedState(wasWarning,previousIssue);')}
};
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/technical')return res.setHeader('content-type','text/html; charset=utf8').end(technicalHtml);
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.js$/.test(path))return res.writeHead(404).end();
 try{return res.setHeader('content-type','text/javascript').end(await readFile('.'+path));}
 catch{return res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const [width,reducedMotion] of [[320,'reduce'],[390,'no-preference'],[1440,'no-preference']]){
  const page=await browser.newPage({viewport:{width,height:700},hasTouch:width<500,isMobile:width<500,reducedMotion});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor();
  const ask=async input=>{await page.getByLabel('ADAM').fill(input);await page.getByRole('button',{name:'Sor'}).click();};
  await ask('grafikte çiz');
  assert.deepEqual(await page.evaluate(()=>window.fixture.pixels()),[false,false]);
  await page.evaluate(()=>window.fixture.tick(0));
  if(reducedMotion==='reduce'){assert.deepEqual(await page.evaluate(()=>window.fixture.pixels()),[true,true]);assert.equal(await page.evaluate(()=>window.fixture.pointer()),null);}else{
   assert.deepEqual(await page.evaluate(()=>window.fixture.pixels()),[false,false]);
   await page.evaluate(()=>window.fixture.tick(580));
   const a=await page.evaluate(()=>window.fixture.pointer());assert(Number.isFinite(a));
   await page.evaluate(()=>window.fixture.tick(800));
   const b=await page.evaluate(()=>window.fixture.pointer());assert(Number.isFinite(b)&&b>a);
   assert.deepEqual(await page.evaluate(()=>window.fixture.pixels()),[true,false]);
   await page.evaluate(()=>window.fixture.tick(1400));
   assert.equal(await page.evaluate(()=>window.fixture.pointer()),null);
   assert.deepEqual(await page.evaluate(()=>window.fixture.pixels()),[true,true]);
  }
  const recorded=await page.evaluate(()=>window.fixture.state());assert.match(recorded.pendingText[0],/drawing XAU\/USD · FVG/);
  assert.equal(recorded.shown,1);assert.equal(recorded.frames,false);
  await ask('Bollinger 20 kur ve işlem önerisi ver ve grafikte çiz');
  assert.deepEqual((await page.evaluate(()=>window.fixture.state())).chain.at(-1),{kind:'levels',plot:true});
  await page.evaluate(()=>{window.fixture.reset();window.fixture.replay();});
  await ask('grafikte çiz');
  assert.match(await page.locator('#answer').textContent(),/teyitli bir işaret bulunamadı/);
  assert.equal((await page.evaluate(()=>window.fixture.state())).shown,1);
  await page.evaluate(()=>{window.fixture.reset();window.fixture.noEvidence();});
  await ask('grafikte çiz');
  assert.match(await page.locator('#answer').textContent(),/teyitli bir işaret bulunamadı/);
  assert.equal((await page.evaluate(()=>window.fixture.state())).shown,1);
  await page.evaluate(()=>{window.fixture.reset();window.fixture.verifyOnly();});
  await ask('grafikte çiz');
  assert.match(await page.locator('#answer').textContent(),/İşareti teyit edemedim/);
  assert.equal((await page.evaluate(()=>window.fixture.state())).frames,false);
  await page.goto('http://127.0.0.1:'+server.address().port+'/technical');
  await page.locator('body[data-ready=yes]').waitFor();
  const panel=page.locator('.adam-five-plot'),slider=page.getByRole('slider');
  const curves=panel.locator('polyline[points]');
  await ask('Stokastik çiz');
  assert.match(await page.locator('#question-answer').textContent(),/Stoch 14.*\n%K [0-9.]+ +· +%D [0-9.]+/);
  assert.equal(await curves.count(),2);
  assert.deepEqual(await panel.locator('svg text').allTextContents(),['20','80']);
  assert.deepEqual(await curves.evaluateAll(lines=>lines.map(line=>line.points.length)),[60,60]);
  assert.equal(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  assert.match(await slider.getAttribute('aria-valuetext'),/%K .+%D .+10:05 UTC/);
  await slider.press('ArrowLeft');
  assert.match(await slider.getAttribute('aria-valuetext'),/%K .+%D .+10:00 UTC/);
  await ask('RSI ve Stokastik oku');
  assert.equal(await curves.count(),1);
  assert.deepEqual(await panel.locator('svg text').allTextContents(),['30','70']);
  assert.match(await slider.getAttribute('aria-label'),/0–100 ölçeği.*30 ve 70/);
  assert.equal(await panel.locator('circle[visibility=visible]').count(),0);
  await panel.getByRole('button',{name:/Stoch 14/}).click();
  assert.equal(await curves.count(),2);
  assert.deepEqual(await panel.locator('svg text').allTextContents(),['20','80']);
  assert.doesNotMatch(await slider.getAttribute('aria-label'),/0–100/);
  await panel.getByRole('button',{name:'RSI 14'}).click();
  assert.equal(await curves.count(),1);
  assert.deepEqual(await panel.locator('svg text').allTextContents(),['30','70']);
  await page.evaluate(()=>window.otherTab());
  assert.equal(await panel.isHidden(),true);assert.match(await page.locator('#question-answer').textContent(),/Grafik değişti/);
  await ask('Show stochastic 9');
  assert.match(await slider.getAttribute('aria-label'),/Stoch 9 /);
  await ask('Teknik özet ver');
  assert.equal(await panel.getByRole('button').count(),5);assert.equal(await curves.count(),1);
  // A changing close with unchanged highs/lows cannot provide a DX seed.
  const answerText=()=>page.locator('#question-answer').textContent();
  await ask('ADX kaç?');
  assert.match(await answerText(),/yeterli yönlü hareket yok/);
  assert.equal(await panel.isHidden(),true);
  await page.evaluate(()=>window.enableDmi());
  await ask('Trend gücü ne?');
  assert.match(await answerText(),/ADX 14: 100\.00\s+\+DI 33\.33.*-DI 0\.00/);
  assert.equal(await curves.count(),3);
  assert.deepEqual(await curves.evaluateAll(lines=>lines.map(line=>line.points.length)),[60,60,60]);
  assert.deepEqual(await panel.locator('svg text').allTextContents(),['0','50','100']);
  assert.equal(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  assert.match(await slider.getAttribute('aria-valuetext'),/ADX 100\.00.*\+DI 33\.33.*-DI 0\.00.*10:05 UTC/);
  await slider.press('ArrowLeft');
  assert.match(await slider.getAttribute('aria-valuetext'),/10:00 UTC/);
  await ask('DMI 7 ve Stokastik oku');
  assert.match(await slider.getAttribute('aria-label'),/ADX \/ DMI 7/);
  await panel.getByRole('button',{name:/Stoch 14/}).click();
  assert.equal(await curves.count(),2);
  assert.deepEqual(await panel.locator('svg text').allTextContents(),['20','80']);
  assert.doesNotMatch(await slider.getAttribute('aria-valuetext'),/ADX|DI/);
  await panel.getByRole('button',{name:/ADX/}).click();
  assert.equal(await curves.count(),3);
  await page.evaluate(()=>window.correctDmi());
  assert.equal(await panel.isHidden(),true);assert.match(await answerText(),/Grafik değişti/);
  await ask('ADX/DMI çiz');
  assert.equal(await curves.count(),3);assert.match(await answerText(),/ADX 14:/);
  await page.evaluate(()=>window.otherTab());
  assert.equal(await panel.isHidden(),true);
  await ask('Show ADX 11');
  assert.match(await slider.getAttribute('aria-label'),/ADX \/ DMI 11/);
  await ask('Teknik özet ver');
  assert.equal(await panel.getByRole('button').count(),5);
  assert.equal(await curves.count(),1);
  assert.doesNotMatch(await slider.getAttribute('aria-valuetext'),/ADX|DI/);
  await ask('VWAP çiz');
  assert.match(await answerText(),/00:00 UTC/);
  assert.equal(await panel.isHidden(),true);
  await page.evaluate(()=>window.vwapSample());
  await ask('Seans VWAP göster');
  assert.match(await answerText(),/VWAP · UTC  103/);
  assert.equal(await curves.count(),1);
  assert.equal(await curves.first().evaluate(line=>line.points.length),4);
  assert.match(await slider.getAttribute('aria-valuetext'),/103.*00:20 UTC/);
  assert.equal(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  await slider.press('ArrowLeft');
  assert.match(await slider.getAttribute('aria-valuetext'),/102.*00:15 UTC/);
  await page.evaluate(()=>window.vwapRevision());
  assert.match(await answerText(),/Grafik değişti/);assert.equal(await panel.isHidden(),true);
  await ask('VWAP kaç?');assert.match(await answerText(),/VWAP · UTC  104/);
  await page.evaluate(()=>window.otherTab());assert.equal(await panel.isHidden(),true);
  await ask('Show VWAP');assert.match(await slider.getAttribute('aria-valuetext'),/104.*00:20 UTC/);
  await page.evaluate(()=>window.bbSample(0));
  assert.equal(await panel.isHidden(),true);
  await ask('Bollinger 20 oku');
  assert.match(await answerText(),/Bantlar çakışıyor.*%B tanımsız/);
  assert.equal(await panel.isHidden(),true);
  await ask('RSI ve Bollinger 20 oku');
  assert.match(await answerText(),/RSI 14/);assert.match(await answerText(),/%B tanımsız/);
  assert.equal(await panel.getByRole('button').count(),1);
  assert.match(await slider.getAttribute('aria-label'),/RSI 14/);
  await page.evaluate(()=>window.bbSample(1));await ask('Bollinger 20 oku');
  assert.match(await answerText(),/%B × 100:/);
  assert.equal(await panel.isHidden(),true);
  await page.evaluate(()=>window.bbSample(2));await ask('Bollinger 20 oku');
  assert.equal(await panel.isVisible(),true);
  assert.equal(await curves.count(),1);
  assert.equal(await curves.first().evaluate(line=>line.points.length),2);
  assert.equal(await slider.getAttribute('max'),'1');
  assert.match(await slider.getAttribute('aria-valuetext'),/%B × 100.*05:30 UTC/);
  await slider.press('ArrowLeft');
  assert.match(await slider.getAttribute('aria-valuetext'),/%B × 100.*05:25 UTC/);
  assert.equal(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  await page.evaluate(()=>window.bbSample(0));
  assert.match(await answerText(),/Grafik değişti/);assert.equal(await panel.isHidden(),true);
  await ask('BB 20 oku');assert.match(await answerText(),/%B tanımsız/);
  assert.equal(await panel.isHidden(),true);
  for(const price of [.1,140.55,3350.01]){
    await page.evaluate(p=>window.averageSample(p),price);
    await ask('Teknik özet ver');
    const flat=await answerText();
    assert.match(flat,/EMA 20 \/ 50  yatay/);assert.doesNotMatch(flat,/↑|↓/);
    assert.match(flat,/MACD  0 · çizgi sinyale eşit/);
    assert.equal(await panel.getByRole('button').count(),4);
    assert.match(await slider.getAttribute('aria-valuetext'),/EMA Δ  0 · .*10:00 UTC/);
    await panel.getByRole('button',{name:'MACD'}).click();
    await slider.press('ArrowLeft');
    assert.match(await slider.getAttribute('aria-valuetext'),/MACD Δ  0 · .*09:55 UTC/);
    assert.equal(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  }
  for(const [move,arrow] of [[1e-10,'↑'],[-1e-10,'↓']]){
    await page.evaluate(m=>window.averageSample(3350.01,m),move);
    assert.equal(await panel.isHidden(),true);
    await ask('Teknik özet ver');
    assert((await answerText()).includes(arrow));
    assert.equal(await panel.isVisible(),true);
  }
  await page.evaluate(()=>window.otherTab());
  assert.match(await answerText(),/Grafik değişti/);
  assert.equal(await panel.isHidden(),true);
  await page.evaluate(()=>window.averageSample(120,.02));
  for(const q of ['Bollinger 20 değerini göster','BB 20 değeri kaç?','Bollinger bantlarının değeri ne?',
    'BB üst bant kaç?','Bollinger alt bandı kaç?','Read Bollinger Bands 20','tekrar hesapla']){
    await ask(q);
    assert.match(await answerText(),/Alt: .+Orta: .+Üst: .+/);
    assert.match(await answerText(),/Mum kapanışı: 208800/);
    assert.equal(await panel.isHidden(),true); // One valid %B after a flat interval.
  }
  for(const q of ['MACD değerini göster','MACD değerlerini söyle','MACD sinyal çizgisi kaç?',
    'MACD histogramı kaç?','Read MACD','Show MACD','What is the MACD value?','tekrar hesapla']){
    await ask(q);
    assert.match(await answerText(),/Çizgi: .+Sinyal: .+/);
    assert.match(await answerText(),/Histogram: .+/);
    assert.match(await answerText(),/Mum kapanışı: 208800/);
    assert.equal(await panel.isVisible(),true);
    assert.match(await slider.getAttribute('aria-valuetext'),/MACD Δ.*10:00 UTC/);
  }
  await page.evaluate(()=>window.otherTab());
  assert.match(await answerText(),/Grafik değişti/);assert.equal(await panel.isHidden(),true);
  for(const q of ['“Bollinger 20 çiz”',"'Bollinger çiz'",'“BB 20 kapat”','Bollinger 20 çiz?','BB 20 kapat?']){
    await ask(q);
    assert.match(await answerText(),/Grafiği değiştirmedim/);
    assert.equal(await panel.isHidden(),true);
  }
  for(const [k,label] of [[30.004,'30,004'],[69.96,'69,96'],[69.99999,'<70']]){
    await page.evaluate(v=>window.rsiSample(0,v),k);
    await ask('RSI 14 oku');
    assert((await answerText()).includes('RSI 14  '+label+' · orta bölge'));
    assert.equal(await slider.getAttribute('aria-valuetext'),'RSI 14  '+label+' · 1970-01-03 10:00 UTC');
    await slider.press('ArrowLeft');
    assert.equal(await slider.getAttribute('aria-valuetext'),'RSI 14  '+label+' · 1970-01-03 09:55 UTC');
    assert.equal(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  }
  for(const [delta,value,y] of [[-1,0,68],[0,50,37],[1,100,6]]){
    await page.evaluate(d=>window.rsiSample(d),delta);
    await ask('RSI 14 oku');
    assert.equal(await panel.isVisible(),true);
    assert.deepEqual(await panel.locator('svg text').allTextContents(),['30','70']);
    assert.equal(await curves.count(),1);
    assert.deepEqual(await curves.first().evaluate(line=>Array.from(line.points,p=>p.y)),Array(60).fill(y));
    assert.equal(await slider.getAttribute('aria-valuetext'),'RSI 14  '+value+',00 · 1970-01-03 10:00 UTC');
    await slider.press('ArrowLeft');
    assert.match(await slider.getAttribute('aria-valuetext'),/1970-01-03 09:55 UTC/);
    const cursor=await panel.locator('svg').evaluate(svg=>{
      const dot=svg.querySelector('circle'),p=svg.querySelector('polyline').points.getItem(58);
      return [dot.cy.baseVal.value,Math.abs(dot.cx.baseVal.value-p.x)<.01];
    });
    assert.deepEqual(cursor,[y,true]);
    assert.equal(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
    await ask('Teknik özet ver');
    assert.equal(await panel.locator('svg text').count(),0);
    await panel.getByRole('button',{name:'RSI 14'}).click();
    assert.deepEqual(await panel.locator('svg text').allTextContents(),['30','70']);
    await panel.getByRole('button',{name:'MACD'}).click();
    assert.equal(await panel.locator('svg text').count(),0);
    assert.equal(await curves.count(),1);
  }
  // Comparing indicators must not silently jump to another candle.
  await page.evaluate(()=>window.averageSample(120,.02));
  await ask('Teknik özet ver');
  const stamp=panel.locator('output + span');
  const selectStudy=name=>panel.getByRole('button',{name,exact:true}).click();
  const checkClose=async time=>{
    assert.equal(await stamp.textContent(),time);
    assert((await slider.getAttribute('aria-valuetext')).endsWith(' · '+time));
    assert.equal(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  };
  await slider.press('Home');
  for(const name of ['MACD','RSI 14','ATR 14','EMA','EMA']){
    await selectStudy(name);
    await checkClose('1970-01-03 05:05 UTC');
    assert.equal(await slider.inputValue(),'0');
  }
  await slider.press('ArrowRight');await selectStudy('MACD');
  await checkClose('1970-01-03 05:10 UTC');
  await ask('RSI 14 oku');await checkClose('1970-01-03 10:00 UTC');
  await page.evaluate(()=>window.bbSample(2));
  await ask('RSI ve Bollinger 20 oku');
  await slider.press('Home');
  const original=await stamp.textContent();
  await selectStudy('BB 20');
  await checkClose('Seçilen kapanış yok. Son değer: 1970-01-03 05:30 UTC');
  await selectStudy('RSI 14');await checkClose(original);
  await slider.press('End');await slider.press('ArrowLeft');await selectStudy('BB 20');
  await checkClose('1970-01-03 05:25 UTC');
  await page.evaluate(()=>window.otherTab());assert.equal(await panel.isHidden(),true);
  await ask('RSI ve Bollinger 20 oku');await checkClose('1970-01-03 05:30 UTC');
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Forward drawing: real legacy/ADAM 5 submit routing, guided callbacks, and progressive canvas pixels at 320/390/1440.');
}finally{await browser.close();await new Promise(r=>server.close(r));}

// The release smoke runs the full FX/ICT and scoped clearing suite via
// adam-workspace-actions-browser.mjs. Do not run the exact same suite twice.
