import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const pageSource=`<!doctype html><html lang="tr" class="mission-shell"><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="/src/observatory.css"><link rel="stylesheet" href="/src/mission-shell.css"></head>
<body><header class=site-header><div class=top><span>Samanyolu</span><button id=language>TR</button></div></header>
<main class=mission-main><section id=terminal><div class=mission-dock><b class=mission-view-title>Çalışma alanı</b><nav class=top-nav><a href=#terminal aria-current=location>Grafik</a><a href=#lab>Atölye</a></nav></div>
<article id=chart-panel class="chart-panel panel" data-scope="XAU/USD · 60 dk"><header class=terminal-header><h2>XAU/USD</h2><div class=chart-actions-main><button id=workspace-symbol-launch>XAU/USD</button><button>1s</button><div class=chart-types id=chart-types><button aria-pressed=true>Mum</button><button aria-pressed=false>Çizgi</button></div><button id=watch class=trade-watch-launch>Takip</button><button id=anchor>Grafik araçları</button></div></header>
<div class=workspace-plot><nav class=workspace-rail><button id=trace>Örümcek</button><button id=open-pair-chart>Eş Grafik</button></nav><div id=stage class=chart-stage><canvas id=chart tabindex=0></canvas></div></div>
<details id=replay class=replay><summary>Geçmişi oynat</summary><label>Oynatma konumu <input id=cursor type=range value=47></label></details>
<div id=layer-home><div id=chart-presets><button>Yapı ön ayarı</button></div><div id=layers><button aria-pressed=false>Fibonacci</button><button aria-pressed=false>Likidite</button></div></div><div class=chart-meta><div id=chart-context><p>Kaynak, fiyat, zaman ve analiz ayrıntıları.</p><p>Geniş rapor görünümü grafiğin üstünde açılmamalı.</p></div><dl id=chart-ohlc class=chart-ohlc><dt>Açılış</dt><dd>3695</dd></dl><p id=image-upload-status></p><section id=fixture-provenance class=data-audit-card>Kaynak ayrıntısı</section></div><section id=watch-home><button id=pin-symbol>İzlemeye ekle</button><div id=watchlist></div></section>
<details class=market-question><summary>Yerel soru</summary><form id=question-form><label for=question-input>Grafiğe sor</label><input id=question-input placeholder="Mesajını yaz…"><button>Sor</button></form><p id=question-answer></p></details>
</article></section></main>
<dialog id=chart-drawer aria-labelledby=drawer-title><header class=drawer-header><h2 id=drawer-title tabindex=-1></h2><button id=drawer-close>Kapat</button></header><section id=drawer-body class=drawer-body><p role=status>Örnek test görünümü. Canlı fiyat kullanılmıyor.</p></section></dialog>
<script type=module>
import {mountChartReadingDock} from '/src/chart-reading-dock.js';
import {mountWorkbench} from '/src/workbench-shell.js';
import {mountPriceAlertPanel} from '/src/price-alert-panel.js';
import {mountChartIndicatorToolbar,mountChartPlotDetails} from '/src/chart-indicator-toolbar.js';
import {createMarketDrawingState,mountMarketDrawingTools,paintManualMarketDrawings} from '/src/manual-market-drawings.js';

const node=id=>document.getElementById(id),phrase=(_,tr)=>tr,drawer=node('chart-drawer'),chart=node('chart-panel');
const label={history:'Arşiv',journal:'Günlük',validation:'Atölye','analysis-panel':'Grafik araçları'};
const reader=mountChartReadingDock({chart,launcherAnchor:node('anchor'),form:node('question-form'),answer:node('question-answer'),phrase,getContext:()=>chart.dataset.scope});
const alert=mountPriceAlertPanel(node('chart-context'),{phrase,tone:{enable:async()=>true,mute(){},play:()=>true}});
alert.update({ready:true,symbol:'XAU/USD',interval:60,source:'biquote',key:'test-scope'}, {language:1});
window.alertNode=alert.element;
node('pin-symbol').onclick=()=>{
 const list=node('watchlist');
 if(list.firstChild){list.replaceChildren();return;}
 const item=document.createElement('button');item.textContent='XAU/USD';list.append(item);
};
const work=mountWorkbench({chart,drawer,
 alertElement:()=>alert.element,symbolList:node('watchlist'),symbolPin:node('pin-symbol'),reader:document.querySelector('.chart-reading-launch'),watch:node('watch'),replay:node('replay'),phrase,
 openDrawer:key=>{drawer.dataset.activePanel=key;node('drawer-title').textContent=label[key];if(!drawer.open){if(work.isDocked())drawer.show();else drawer.showModal();}node('drawer-title').focus();},
 closeDrawer:()=>drawer.close()});
if(matchMedia('(min-width:1280px)').matches)reader.open({focus:false});
let clicks=0;node('watch').onclick=()=>window.watchCount=++clicks;
node('drawer-close').onclick=()=>drawer.close();
node('question-form').onsubmit=e=>{e.preventDefault();node('question-answer').textContent='Yerel test yanıtı';};
const cv=node('chart'),ct=cv.getContext('2d');
const drawings=createMarketDrawingState();
drawings.setScope(chart.dataset.scope);
const toolbar=mountChartIndicatorToolbar({chart,header:chart.querySelector('.terminal-header'),layerButtons:node('layers'),presets:node('chart-presets'),types:node('chart-types'),compare:node('open-pair-chart'),replay:node('replay'),phrase});
const times=Array.from({length:40},(_,i)=>i*60+600);
const frame=()=>({left:16,right:cv.clientWidth-40,top:14,bottom:cv.clientHeight-23,min:3600,max:3700,times});
for(const btn of node('layers').querySelectorAll('button'))btn.onclick=()=>btn.setAttribute('aria-pressed',String(btn.getAttribute('aria-pressed')!=='true'));
node('chart-types').onclick=e=>{for(const btn of node('chart-types').querySelectorAll('button'))btn.setAttribute('aria-pressed',String(btn===e.target));};
const plotDetails=mountChartPlotDetails({plot:node('stage').parentElement,context:node('chart-context'),ohlc:node('chart-ohlc'),
 upload:node('image-upload-status'),provenance:node('fixture-provenance'),phrase});
const probe=document.createElement('div');probe.id='probe-post-stage';probe.textContent='A long optional diagnostic must span both plot columns.';node('stage').after(probe);
const drawingTools=mountMarketDrawingTools({canvas:cv,rail:chart.querySelector('.workspace-rail'),phrase,getFrame:frame,state:drawings,redraw:paint});
window.testDrawings=drawings;
window.otherDrawingScope=()=>{drawings.setScope('test|other');drawingTools.refresh();paint()};

function paint(){
 cv.width=cv.clientWidth;cv.height=cv.clientHeight;let prior=cv.height*.55;
 ct.fillStyle='#242529';for(let y=22;y<cv.height;y+=35)ct.fillRect(0,y,cv.width,1);for(let x=40;x<cv.width;x+=83)ct.fillRect(x,0,1,cv.height);
 const total=Math.floor((cv.width-54)/6);
 for(let i=0;i<total;i++){const p=i/Math.max(1,total-1),y=cv.height*(.57+.21*Math.sin(p*6-1)+.061*Math.sin(p*25)+.021*Math.cos(i*2.8)-p*.25);
  const x=i*6+18;ct.fillStyle=y<=prior?'#0ba994':'#f34d5d';ct.fillRect(x,y-6,1,14);ct.fillRect(x-1,Math.min(y,prior),3,Math.max(2,Math.abs(y-prior)));prior=y;}
 ct.font='10px sans-serif';ct.fillStyle='#aaaeb6';for(let y=20,i=0;y<cv.height;y+=70,i++)ct.fillText('3.'+(700-i*3),cv.width-37,y);
 const scope=frame();
 paintManualMarketDrawings(ct,{frame:scope,first:0,getBarIndex:t=>times.indexOf(t),
    position:i=>scope.left+(i+.5)*(scope.right-scope.left)/times.length,
    priceY:p=>scope.top+(scope.max-p)/(scope.max-scope.min)*(scope.bottom-scope.top)},drawings.get());
 drawingTools.paintCursor(ct);
}
new ResizeObserver(paint).observe(cv);paint();
document.body.dataset.ready='yes';
</script></body></html>`;
const srv=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://test').pathname;
 if(path==='/')return res.setHeader('content-type','text/html').end(pageSource);
 if(!/^\/src\/[a-z-]+\.(?:js|css)$/.test(path))return res.writeHead(404).end();
 return res.setHeader('content-type',path.endsWith('.css')?'text/css':'text/javascript').end(await readFile('.'+path));
});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
let browser;
try {
 browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
 for(const width of [320,390,820,1348,1440,1878,1920]){
  const pg=await browser.newPage({viewport:{width,height:width===1878?954:920},hasTouch:width<500});pg.setDefaultTimeout(4500);
  const errors=[];pg.on('pageerror',e=>errors.push(e.message));
  await pg.goto('http://127.0.0.1:'+srv.address().port);await pg.locator('body[data-ready=yes]').waitFor();
  const rail=pg.getByRole('navigation',{name:'Çalışma panelleri'}), reader=pg.getByRole('region',{name:'Yerel Grafik Okuma'});
  const chart=pg.locator('#chart-panel'), dlg=pg.getByRole('dialog'), scope=await chart.getAttribute('data-scope');
  assert.equal(await reader.isVisible(),width>=1280);
  if(width>=1280){const [c,r,t]=await Promise.all([chart.boundingBox(),reader.boundingBox(),rail.boundingBox()]);assert(c.x+c.width<=r.x+1&&r.x+r.width<=t.x+1);}
  const snap=async(name)=>{if(process.env.ADAM_WORKBENCH_PROOF&&(width===1348||width===1878||width===1920||width===390))await pg.screenshot({path:process.env.ADAM_WORKBENCH_PROOF+'/'+name+'-'+width+'.png'});};
  const quoteDetails=pg.locator('.workbench-plot-details');
  assert.equal(await quoteDetails.evaluate(e=>e.open),false);
  assert(await quoteDetails.locator('#chart-context').count());
  assert(await quoteDetails.locator('#fixture-provenance').count());
  assert(await pg.locator('#chart-ohlc').isVisible());
  const diag=await pg.locator('#probe-post-stage').boundingBox(),plot=await pg.locator('.workspace-plot').boundingBox();
  assert(diag.width>=plot.width-2,'dynamic card inserted after stage must not enter the thin tool column');
  if(width>=1440){const stage=await pg.locator('#stage').boundingBox();assert(stage.y<182,'chart must start near the top');}
  await snap('base');
  if(width<761){const nav=pg.getByRole('navigation',{name:'Grafik gezintisi'});await nav.getByRole('button',{name:'Asistan'}).click();assert(await reader.isVisible());await nav.getByRole('button',{name:'Grafik'}).click();assert(!await reader.isVisible());await nav.getByRole('button',{name:'Araçlar'}).click();assert(await dlg.isVisible());await pg.keyboard.press('Escape');}
  const history=rail.getByRole('button',{name:'Arşiv'}); await history.click();
  assert(await dlg.isVisible()); assert.equal(await dlg.evaluate(e=>e.matches(':modal')),width<1280);
  await snap('panel');
  await pg.keyboard.press('Escape');await dlg.waitFor({state:'hidden'});
  assert(await history.evaluate(e=>e===document.activeElement));
  await rail.getByRole('button',{name:'Takip'}).click();
  assert.equal(await pg.evaluate(()=>window.watchCount),1);
  const watchlist=rail.getByRole('button',{name:'İzleme Listesi',exact:true});
  await watchlist.click();
  const sideList=pg.getByRole('dialog',{name:'İzleme Listesi'});
  assert(await sideList.isVisible());
  assert.equal(await sideList.evaluate(e=>e.matches(':modal')),width<1280);
  assert(await sideList.getByRole('status').isVisible());
  await sideList.getByRole('button',{name:'İzlemeye ekle'}).click();
  assert(await sideList.getByRole('button',{name:'XAU/USD',exact:true}).isVisible());
  const filter=sideList.getByRole('searchbox');
  await filter.fill('not found');
  assert(!await sideList.getByRole('button',{name:'XAU/USD',exact:true}).isVisible());
  assert.equal(await sideList.getByRole('status').textContent(),'Eşleşen sembol yok');
  await filter.fill('xau');
  assert(await sideList.getByRole('button',{name:'XAU/USD',exact:true}).isVisible());
  await pg.keyboard.press('Escape');
  assert(await pg.locator('#watch-home #watchlist').getByRole('button',{name:'XAU/USD',exact:true}).isVisible());
  const alarms=rail.getByRole('button',{name:'Uyarılar',exact:true});
  await alarms.click();
  const sideAlarm=pg.getByRole('dialog',{name:'Uyarılar'});
  assert(await sideAlarm.isVisible());
  assert( await sideAlarm.locator('.price-alert').evaluate(n=>n===window.alertNode));
  assert.equal(await sideAlarm.locator('.price-alert output').textContent(),'');
  await sideAlarm.getByRole('textbox',{name:'Fiyat',exact:true}).fill('3670');
  await sideAlarm.getByRole('button',{name:'Alarmı kur',exact:true}).click();
  assert.match(await sideAlarm.locator('.price-alert output').textContent(),/Alarm kurulu: XAU\/USD/);
  await snap('alarm');
  await pg.keyboard.press('Escape');
  assert(await pg.locator('#chart-context .price-alert').evaluate(n=>n===window.alertNode));
  await alarms.click();
  assert.equal(await sideAlarm.getByRole('textbox',{name:'Fiyat',exact:true}).inputValue(),'3670');
  assert.match(await sideAlarm.locator('.price-alert output').textContent(),/Alarm kurulu/);
  await sideAlarm.getByRole('button',{name:'Alarmı sil'}).click();
  assert.equal(await sideAlarm.locator('.price-alert output').textContent(),'');
  await pg.keyboard.press('Escape');
  const replay=pg.getByRole('button',{name:'Tekrar',exact:true});
  await replay.click();
  assert.equal(await replay.getAttribute('aria-expanded'),'true');
  assert.equal(await pg.locator('#cursor').inputValue(),'47');
  await replay.click();
  assert.equal(await replay.getAttribute('aria-expanded'),'false');
  assert.equal(await chart.getAttribute('data-scope'),scope);
  assert.equal(await pg.locator('#question-form').count(),1);
  const indicators=pg.getByRole('button',{name:'İndikatörler',exact:true});
  await indicators.click();
  const browserPanel=pg.getByRole('dialog',{name:'İndikatörler'});
  const find=browserPanel.getByRole('searchbox');
  await find.fill('liKi');
  assert.equal(await browserPanel.locator('#layers button:visible').count(),1);
  await browserPanel.getByRole('button',{name:'Likidite',exact:true}).click();
  assert.equal(await browserPanel.getByRole('button',{name:'Likidite',exact:true}).getAttribute('aria-pressed'),'true');
  await snap('indicators');
  await pg.keyboard.press('Escape');
  await browserPanel.waitFor({state:'hidden'});
  await pg.locator('#layer-home #layers button').first().waitFor({state:'attached'});
  assert.equal(await pg.locator('#layer-home #layers button').count(),2);
  const types=pg.locator('.workbench-chart-strip #chart-types');
  await types.getByRole('button',{name:'Çizgi'}).click();
  assert.equal(await types.getByRole('button',{name:'Mum'}).getAttribute('aria-pressed'),'false');
  const canvas=pg.locator('#chart');
  await pg.getByRole('button',{name:'Yatay çizgi',exact:true}).click();
  await canvas.click({position:{x:100,y:122}});
  assert.equal(await pg.evaluate(()=>window.testDrawings.get().items.length),1);
  await pg.getByRole('button',{name:'Trend çizgisi',exact:true}).click();
  await pg.keyboard.press('ArrowLeft');await pg.keyboard.press('Enter');
  await pg.keyboard.press('ArrowRight');await pg.keyboard.press('ArrowRight');await pg.keyboard.press('ArrowUp');await pg.keyboard.press('Enter');
  assert.deepEqual(await pg.evaluate(()=>window.testDrawings.get().items.map(x=>x.kind)),['horizontal','trend']);
  await snap('drawing');
  const visible=pg.getByRole('button',{name:'Çizimleri göster veya gizle'});
  await visible.click();assert.equal(await visible.getAttribute('aria-pressed'),'true');
  await pg.getByRole('button',{name:'Son çizimi geri al'}).click();
  assert.equal(await pg.evaluate(()=>window.testDrawings.get().items.length),1);
  await pg.evaluate(()=>window.otherDrawingScope());
  assert.equal(await pg.evaluate(()=>window.testDrawings.get().items.length),0);
  assert(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);
  await pg.close();console.log(width+'px workbench, real panel routing shape, focus return, scope and replay');
 }
}finally{if(browser)await browser.close();await new Promise(r=>srv.close(r));}
