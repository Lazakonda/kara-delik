import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const app=await readFile('src/observatory.js','utf8');
function exact(start,end){
 const a=app.indexOf(start),b=app.indexOf(end,a+1);
 assert(a>=0&&b>a,start);
 return app.slice(a,b);
}
const prefBridge=app.slice(app.indexOf('const appearancePrefs='),app.indexOf('applyAppearanceClasses();')+'applyAppearanceClasses();'.length);
const logic=exact('function readChartAppearance(){','workbench=mountWorkbench({');
const grid=exact('    if(chartAppearance.verticalGrid)for','    if (showSpiderRange) {').replace('currentSymbol()[0]',"'BTC/USD'");
const latest=exact('    const last = visibleBars.at(-1);\n    const linePrice=', '    let displayedCandle=last,displayedIndex=');
const html=`<!doctype html><html lang=tr class="mission-shell mw-focus"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<link rel=stylesheet href=/src/observatory.css><link rel=stylesheet href=/src/mission-shell.css>
<header class=site-header><div class=top>Samanyolu</div><details id=mission-workspace hidden><summary>Çalışma alanı</summary><div class=mission-workspace-content></div></details></header>
<section id=terminal><div class=chart-reading-layout><article id=chart-panel><header class=terminal-header><div class=workbench-chart-strip></div></header>
<div id=stage style="position:relative;overflow:hidden"><canvas id=chart width=440 height=350 tabindex=0></canvas></div>
<div id=indicator-host hidden><div id=fixture-presets></div><div id=fixture-layers><button data-layer=fvg>FVG</button></div></div>
<dl id=chart-ohlc><div><dt>Açılış</dt><dd id=candle-open>110</dd></div><div><dt>Değişim</dt><dd id=candle-change>10</dd></div></dl>
<p class=chart-sma-legend>Test SMA</p><div id=chart-types></div></article></div></section>
<dialog id=chart-drawer></dialog><button id=reader class=chart-reading-launch aria-expanded=false>ADAM</button>
<script type=module>
import {mountWorkbench,mountChartWorkspace} from '/src/workbench-shell.js';
import {mountChartIndicatorToolbar} from '/src/chart-indicator-toolbar.js';
import {mountChartAppearancePanel} from '/src/chart-appearance-panel.js';
import {createAppearancePrefs,axisCandleLabel} from '/src/chart-appearance-prefs.js';
import {chartPresentations,mountChartPresentations} from '/src/chart-presentation.js';
const byId=id=>document.getElementById(id),chartPanel=byId('chart-panel'),phrase=(en,tr)=>location.search==='?en'?en:tr,priceText=String;
const chart=byId('chart');
const indicatorToolbar=mountChartIndicatorToolbar({chart:chartPanel,header:chartPanel.querySelector('.terminal-header'),layerButtons:byId('fixture-layers'),presets:byId('fixture-presets'),phrase,primaryLaunch:false});
const bars=[[Date.UTC(2026,11,18,12)/1000,110,126,109,120],[Date.UTC(2026,11,18,12,5)/1000,120,129,116,121]];
const source='Kraken',revealed=()=>bars,loadedInterval='5',language=1;
const lens=document.createElement('input');lens.type='hidden';lens.id='lens';lens.value='5';document.body.append(lens);
const paired=false,feedWarning=false,openBar=bars.at(-1),liveScopeKey=()=>'BTC|Kraken|5';
${exact('function createCloseClock(', 'const closeClock=createCloseClock(')}
const closeClock=createCloseClock(byId('stage'),()=>({at:openBar[0],minutes:5,owner:liveScopeKey()}),()=>openBar[0]*1000+1000);
let chartType='candles',view='bars',manualPriceRange={min:90,max:132},workbench,record={},band=[];
${prefBridge}
${logic}
function draw(){
 const canvas=byId('chart'),width=canvas.width,height=canvas.height,right=width-70,bottom=height-50;
 const context=canvas.getContext('2d'),position=i=>20+i*290,priceY=v=>245-(v-100)*5,visibleBars=bars;
 const visibleTimeTicks=[0,1],scale={min:100,max:140},tickCount=4,scaledSpan=40,axisFont=chartAppearance.axisLabelSize+'px ui-monospace, monospace',tick=null;
 const priceTickStep=(span,count)=>span/count;
 const priceStep=priceTickStep(scale.max-scale.min,tickCount),axisPrice=priceText;
 context.clearRect(0,0,width,height);
 const old=context.fillText,labels=[];
 context.fillText=(text,...rest)=>{labels.push(String(text));old.call(context,text,...rest)};
 ${grid}
 let clockLayout=null;
 ${latest}
 closeClock(clockLayout);
 context.fillText=old;
 const pix=(x,y)=>[...context.getImageData(x,y,1,1).data];
 record={labels,levelLabels,vertical:pix(20,125),horizontal:pix(100,245),lastLine:pix(19,140),lastLabel:pix(right+35,148),range:manualPriceRange,chartType};
}
window.levelProbe=()=>{
 // Match the chart's CSS coordinates to the badge, including on narrow screens.
 chart.width=chart.clientWidth;chart.height=chart.clientHeight;
 return [[117.6],[124.4],[117.6,124.4],[]].map(levels=>{
  band=levels;draw();
  if(levels.some(v=>!record.labels.includes(String(v))))throw Error('Level label was not drawn');
  const badge=byId('stage').querySelector('.candle-close-clock');
  if(badge.hidden)return 'hidden';
  const canvas=chart.getBoundingClientRect(),rect=badge.getBoundingClientRect();
  if(rect.left<canvas.left||rect.right>canvas.right||badge.textContent!=='04:59')throw Error('Invalid clock');
  const top=rect.top-canvas.top,end=rect.bottom-canvas.top;
  if(record.levelLabels.some(({y})=>top<=y+8&&end>=y-8))throw Error('Clock covers a level');
  return top<140?'above':'below';
 });
};
mountChartPresentations(byId('chart-types'),type=>{chartType=type;draw()});
workbench=mountWorkbench({chart:chartPanel,drawer:byId('chart-drawer'),reader:byId('reader'),phrase,openDrawer(){},closeDrawer(){},
 contextualTools:true,chartSettings:()=>mountChartAppearancePanel(document,{phrase,read:readChartAppearance,change:changeChartAppearance}),
 calendar:()=>{const element=document.createElement('p');element.textContent='Gerçek takvim rotası';return {element,open(){},close(){},refresh(){}}}});
mountChartWorkspace({chart:chartPanel,phrase,adamOwnsPanels:true,contextualTools:true,openDrawingTools(){window.openedDrawing=true;},getStatus:()=>({mode:'live',caption:'Kraken'})});
draw();window.fixture={record:()=>record,prices:()=>bars,view:v=>{view=v;workbench.refresh()}};
</script></html>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.(?:css|js)$/.test(path))return res.writeHead(404).end();
 try{res.setHeader('content-type',path.endsWith('.css')?'text/css':'text/javascript').end(await readFile('.'+path));}catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:740},isMobile:width<500,hasTouch:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(6500);
  for(const locale of ['en','tr']){
   await page.goto('http://127.0.0.1:'+server.address().port+'/?'+locale);
   await page.waitForFunction(()=>window.fixture);
   const menus=['mw-contextual-chart'];
   if(width<500)menus.push('mw-contextual-panels');
   for(const id of menus){
    const popup=page.locator('#'+id),trigger=page.locator('button[aria-controls="'+id+'"]');
    const buttons=popup.locator('button:visible:enabled');
    const focused=el=>el===document.activeElement;
    const openMenu=async()=>{
     await trigger.focus();
     await page.keyboard.press('Enter');
     await page.waitForFunction(key=>document.getElementById(key).contains(document.activeElement),id);
     assert.equal(await trigger.getAttribute('aria-expanded'),'true');
     assert(await buttons.first().evaluate(focused));
    };
    const dismissed=async key=>{
     await page.keyboard.press(key);
     assert(!await popup.isVisible(),id+' stayed open after '+key);
     assert(await trigger.evaluate(focused),id+' lost focus after '+key);
     await page.waitForFunction(key=>document.querySelector('[aria-controls="'+key+'"]').getAttribute('aria-expanded')==='false',id);
    };
    await openMenu();
    // Neither a composing input nor a browser shortcut should dismiss the menu.
    for(const props of [{key:'Tab',ctrlKey:true},{key:'Tab',altKey:true},{key:'Tab',metaKey:true},{key:'Escape',isComposing:true}]){
     assert(await buttons.first().evaluate((el,props)=>el.dispatchEvent(new KeyboardEvent('keydown',{...props,bubbles:true,cancelable:true})),props));
     assert(await popup.isVisible());
    }
    if(await buttons.count()>1){
     await page.keyboard.press('Tab');assert(await buttons.nth(1).evaluate(focused));
     await page.keyboard.press('Shift+Tab');assert(await buttons.first().evaluate(focused));
    }
    await dismissed('Shift+Tab');
    await openMenu();await buttons.last().focus();await dismissed('Tab');
    await page.keyboard.press('Tab');
    assert(!await trigger.evaluate(focused),'focus must not be trapped on the opener');
    assert(!await popup.isVisible());
    await openMenu();await dismissed('Escape');
    console.log(width+'px '+locale+' '+id+': accessible exits, internal navigation, shortcuts and no focus trap.');
   }
   // A number change fires on blur, between pointer down and click.
   // Only one tap should be necessary to change the neighbouring grid setting.
   const gesture=width<500?'tap':'click';
   await page.locator('button[aria-controls="mw-contextual-chart"]')[gesture]();
   await page.locator('#mw-contextual-chart').getByRole('button',{name:locale==='tr'?'Grafik ayarları':'Chart settings',exact:true})[gesture]();
   // Only unmodified tab navigation may replace the mounted fields. Leave
   // shortcut handlers and an in-progress composition in charge of their keys.
   const symbolTab=page.locator('#mw-appearance-tab-symbol');
   await symbolTab[gesture]();await symbolTab.focus();
   const unexpected=await symbolTab.evaluate(first=>{
    const panel=document.getElementById(first.getAttribute('aria-controls'));
    const field=panel.querySelector('[data-preference]');
    if(!field)throw Error('Missing symbol settings');
    const modifiers=[{ctrlKey:true},{altKey:true},{metaKey:true},{shiftKey:true},
     {isComposing:true},{keyCode:229},{prevented:true}];
    const failures=[];
    for(const key of ['ArrowRight','ArrowLeft','End','Home'])for(const props of modifiers){
     const e=new KeyboardEvent('keydown',{bubbles:true,cancelable:true,key,...props});
     if(props.prevented)e.preventDefault();
     first.dispatchEvent(e);
     if(e.defaultPrevented!==!!props.prevented||document.activeElement!==first||
        first.getAttribute('aria-selected')!=='true'||panel.getAttribute('aria-labelledby')!==first.id||
        !panel.contains(field))failures.push([key,Object.keys(props)[0]]);
    }
    return failures;
   });
   assert.deepEqual(unexpected,[],width+' '+locale+' intercepted shortcut or replaced the active panel');
   for(const [key,name] of [['ArrowLeft','advanced'],['ArrowRight','symbol'],['ArrowRight','status'],
      ['ArrowLeft','symbol'],['End','advanced'],['Home','symbol']]){
    await page.keyboard.press(key);
    const id='mw-appearance-tab-'+name;
    assert.equal(await page.evaluate(()=>document.activeElement.id),id);
    assert.equal(await page.locator('.mw-chart-appearance-tabs [aria-selected=true]').getAttribute('id'),id);
    assert.equal(await page.locator('#mw-chart-appearance-tabpanel').getAttribute('aria-labelledby'),id);
   }
   console.log(width+'px '+locale+': 28 protected settings keys and six ordinary tab moves passed.');
   await page.getByRole('tab',{name:locale==='tr'?'Tuval':'Canvas',exact:true})[gesture]();
   const size=page.locator('[data-preference=axisLabelSize]'),grid=page.locator('[data-preference=horizontalGrid]');
   for(const [typed,accepted] of [['15','15'],['9','9'],['12','12'],['0','9'],['17','15'],['','15']]){
    const was=await grid.isChecked();
    await size.fill(typed);await grid[gesture]();
    assert.equal(await grid.isChecked(),!was,width+' '+locale+' grid missed after '+typed);
    assert.equal(await size.inputValue(),accepted);
    assert.equal(await page.evaluate(()=>Boolean(fixture.record().horizontal[3])),!was);
   }
   await size.fill('13');await page.keyboard.press('Shift+Tab');
   assert.equal(await page.evaluate(()=>document.activeElement.dataset.preference),'axisBackground');
   await size.fill('12');await size.press('Enter');
   assert(await size.evaluate(el=>el===document.activeElement));
   assert.equal(await size.inputValue(),'12');
   console.log(width+'px '+locale+': first grid tap after axis edits and keyboard focus passed.');
   await page.keyboard.press('Escape');
   await page.locator('[data-preference=axisLabelSize]').waitFor({state:'hidden'});
   assert.deepEqual(await page.evaluate(()=>window.levelProbe()),['above','below','hidden','below']);
  }
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.waitForFunction(()=>window.fixture);
  const read=()=>page.evaluate(()=>fixture.record()),prices=await page.evaluate(()=>fixture.prices());
  assert.equal(await page.locator('.workbench-chart-strip .workbench-indicator-launch').count(),0);
  if(width<500){
   assert.equal(await page.getByRole('button',{name:'Araçlar',exact:true}).isVisible(),false);
   const drawing=page.getByRole('button',{name:'Çizimler',exact:true});
   await drawing.tap();assert.equal(await page.evaluate(()=>window.openedDrawing),true);
   await page.getByRole('button',{name:'Paneller',exact:true}).tap();
   const list=page.getByRole('region',{name:'Paneller',exact:true});
   assert((await list.boundingBox()).height<400,'Panels should be a small popover, not a page');
   assert.equal(await list.getByText('Grafik görünümü',{exact:true}).count(),0);
   assert.equal(await list.getByText('Çizim araçları',{exact:true}).count(),0);
   await page.keyboard.press('Escape');await list.waitFor({state:'hidden'});
  }
  const open=async()=>{
   await page.getByRole('button',{name:'Grafik kontrolleri',exact:true})[width<500?'tap':'click']();
   await page.getByRole('region',{name:'Grafik ayarları ve kontrolleri',exact:true}).getByRole('button',{name:'Grafik ayarları',exact:true})[width<500?'tap':'click']();
  };
  await open();
  const dialog=page.getByRole('dialog',{name:'Grafik ayarları'}),tab=name=>dialog.getByRole('tab',{name,exact:true}),row=id=>dialog.locator('[data-preference='+id+']');
  const pick=async name=>{await tab(name)[width<500?'tap':'click']();};
  assert.equal(await dialog.getByRole('tab').count(),6);
  await tab('Sembol').focus();await page.keyboard.press('ArrowRight');
  assert.equal(await tab('Durum satırı').getAttribute('aria-selected'),'true');
  await row('ohlc').uncheck();
  assert.equal(await page.locator('#candle-open').isVisible(),false);
  assert.equal(await page.locator('#candle-change').isVisible(),true);
  await row('candleChange').uncheck();assert.equal(await page.locator('#candle-change').isVisible(),false);
  await row('smaLegend').uncheck();assert.equal(await page.locator('.chart-sma-legend').isVisible(),false);
  await pick('Sembol');await row('type').selectOption('heikin');
  assert.equal((await read()).chartType,'heikin');
  await row('zone').selectOption('Europe/Istanbul');assert((await read()).labels.some(l=>l.includes('15:05')));
  const clockBadge=page.locator('.candle-close-clock');
  assert.equal(await clockBadge.textContent(),'04:59');assert(await clockBadge.isVisible());
  const before=await read();assert(before.vertical[3]&&before.horizontal[3]&&before.lastLabel[3]);
  await pick('Tuval');await row('verticalGrid').uncheck();assert.equal((await read()).vertical[3],0);
  await row('horizontalGrid').uncheck();assert.equal((await read()).horizontal[3],0);
  await row('verticalGrid').check();
  await row('gridColor').evaluate(el=>{el.value='#887755';el.dispatchEvent(new Event('change',{bubbles:true}))});
  assert.deepEqual((await read()).vertical,[136,119,85,255]);
  await pick('Ölçekler ve çizgiler');await row('priceLine').uncheck();
  assert.equal((await read()).lastLine[3],0);assert((await read()).lastLabel[3]);
  await row('priceLabel').uncheck();assert(await clockBadge.isHidden());assert.equal((await read()).lastLabel[3],0);
  await row('resetScale').click();assert.equal((await read()).range,null);
  await pick('Gelişmiş');assert.match(await dialog.innerText(),/2 yüklü mum · Kraken/);
  await page.reload();await page.waitForFunction(()=>window.fixture);
  assert((await read()).labels.some(l=>l.includes('15:05')));assert.equal((await read()).lastLabel[3],0);
  await open();await pick('Gelişmiş');await row('resetAppearance').click();
  assert((await read()).labels.some(l=>l.includes('12:05')));assert((await read()).lastLabel[3]);
  assert.deepEqual(await page.evaluate(()=>fixture.prices()),prices);
  {
   await pick('Durum satırı');await row('indicatorCatalog').click();
   const indicators=page.getByRole('dialog',{name:'İndikatörler'});
   await indicators.getByRole('button',{name:'FVG',exact:true}).waitFor();
   await indicators.getByRole('button',{name:'Kapat',exact:true}).click();
   await indicators.waitFor({state:'hidden'});await open();
  }
  await pick('Olaylar');await row('calendar').click();
  assert.match(await page.getByRole('dialog',{name:'Ekonomik takvim'}).innerText(),/Gerçek takvim rotası/);
  if(width<500){
   await page.getByRole('dialog',{name:'Ekonomik takvim'}).getByRole('button',{name:'Kapat',exact:true}).tap();
   await page.getByRole('button',{name:'Paneller',exact:true}).tap();
   await page.getByRole('region',{name:'Paneller',exact:true}).getByRole('button',{name:'Takvim',exact:true}).tap();
   await page.getByRole('dialog',{name:'Ekonomik takvim'}).waitFor();
  }
  assert.deepEqual(errors,[]);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.close();
 }
 console.log('Chart appearance: six tabs, real grid/label Canvas drawing, UTC/Istanbul, immutable prices, persistence/reset and calendar at 320/390/1440.');
}finally{await browser.close();server.closeAllConnections?.();await new Promise(resolve=>server.close(resolve));}
