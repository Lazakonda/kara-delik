import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {checkPicker,pickerFixture} from './symbol-picker-fixture.mjs';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const code=await readFile('src/observatory.js','utf8');
const take=(a,b)=>{const i=code.indexOf(a),j=code.indexOf(b,i+1);assert(i>=0&&j>i);return code.slice(i,j);};
const html=`<!doctype html><html class=mw-focus lang=tr><meta name=viewport content="width=device-width, initial-scale=1"><meta charset=utf-8>
<link rel=stylesheet href=/src/observatory.css><link rel=stylesheet href=/src/mission-shell.css>
<section id=terminal><div class=workbench-shell><div id=chart-panel><header class=terminal-header>
<button id=workspace-symbol-launch>Sembol ara</button><select id=lens><option value=5>5 dk</option><option value=15>15 dk</option><option disabled value=1>1 dk</option></select><div id=chart-types><select><option value=candles>Mum</option><option value=line>Çizgi</option></select></div>
</header><canvas id=chart tabindex=0></canvas></div></div></section>
<form id=adam-tab-test><label>ADAM <input id=prompt></label><button>Sor</button><output></output></form>
<dialog id=workspace-symbol-search><input id=market-search><div class=workspace-symbol-categories></div><div id=market-results><button data-market=0>BTC/USD</button><button data-market=1>ETH/USD</button><button data-market=2>XAU/USD</button><button data-market=3>WTI</button></div><button id=symbol-close>Kapat</button></dialog>
<script type=module>
import {mountChartTabs} from '/src/chart-tabs-view.js';
import {readAdamChartTab} from '/src/adam-chart-tabs.js';
import {readAdamExplicitChartPeriod} from '/src/adam-explicit-chart-period.js';
import {readAdamSymbolSwitch} from '/src/adam-symbol-intent.js';
import {normalizeAdam} from '/src/adam-conversation.js';
const byId=id=>document.getElementById(id),phrase=(en,tr)=>tr,chartPanel=byId('chart-panel');
const symbolLaunch=byId('workspace-symbol-launch'),symbolDialog=byId('workspace-symbol-search'),symbolSearch=byId('market-search'),
symbolClose=byId('symbol-close'),symbolPills=[];
const symbolCategories=symbolDialog.querySelector('.workspace-symbol-categories');
const markets=[{symbols:[['BTC/USD','XBTUSD'],['ETH/USD','ETHUSD'],['XAU/USD',''],['WTI','']]}],instrumentsByName=new Map(markets[0].symbols.map(([name],symbol)=>[name,{name,group:0,symbol}]));
let groupIndex=0,symbolIndex=0,view='bars',state='ready',replayEnd=null,uploadState='',chartTabs=null,chartType='candles',
 chartTabSearch=null,marketConnectionEpoch=0,feedIssue='',refreshDue=0,refreshConnectionRequest=null,
 comparisonController=null,comparisonState='',comparisonLastStarted=0,customPair=null,feedWarning=false,bars=[[300,1,3,1,2]],source='Kraken',request=1,chartUpload=0,
 loadedInterval='5',pairWorkspace=null,resumeRead=null,chartOffset=0,chartQuestion=null;
const readAdamMarketSwitch=text=>readAdamSymbolSwitch(text,target=>{
 const instrument=[...instrumentsByName.values()].find(row=>normalizeAdam(row.name)===normalizeAdam(target));
 return {instrument,choices:instrument?[instrument]:[]};
});
const readAdamPeriodSwitch=text=>readAdamExplicitChartPeriod(text,{resolveSymbol:readAdamMarketSwitch,liveIntervals:['5','15']});
const renderChartAnswer=()=>{byId('adam-tab-test').querySelector('output').textContent=chartQuestion.chartTabAction.text;};
const currentSymbol=()=>markets[groupIndex].symbols[symbolIndex];
const withinRequestBudget=([signal],ms,action)=>action(signal),isChartMarketPeriod=x=>['5','15'].includes(String(x));
const seen=[],applied=[];
let online=true;Object.defineProperty(navigator,'onLine',{get:()=>online});
const updateConnectionDisplay=()=>chartTabs.refresh(),canRetryMarket=()=>false;
const followCandles=async()=>{feedWarning=false;feedIssue='';updateConnectionDisplay();};
let delayed=false,failed=false,foreign=false;
const fetchBars=(symbol,interval,signal)=>{
 const name=symbol[0],run={name,interval,signal};seen.push(run);
 const result={series:[[300,1,3,1,2]],source:foreign?'bad':symbol[1]?'Kraken':'biquote'};
 if(failed)return Promise.reject(new Error('Fixture provider failed'));
 if(delayed)return new Promise((resolve,reject)=>{
  resumeRead=fail=>fail?reject(new Error('Delayed provider failure')):resolve(result);
 });
 return Promise.resolve(result);
};
function loadMarket({verifiedTabBars}={}){
 request++;chartUpload++;loadedInterval=byId('lens').value;state='ready';
 if(verifiedTabBars){bars=verifiedTabBars.series;source=verifiedTabBars.source;applied.push(currentSymbol()[0]);}
 chartTabs?.refresh();
}
const refreshLabels=()=>chartTabs?.refresh(),renderMarketSearch=()=>{};
const onChartCsvTabChange=()=>{};
function selectInstrument(row){groupIndex=row.group;symbolIndex=row.symbol;loadMarket();}
${take('function openMarketSearchMatch(instrument) {','function renderMarketSearch() {')}
${take('function openWorkspaceSymbolSearch(add=null){','document.addEventListener(\'fullscreenchange\',()=>{\n  const root=document.fullscreenElement===chartPanel?chartPanel:document.body;')}
${take('async function runAdamChartTab(command){','function currentChartTabScope(){')}
${take('function currentChartTabScope(){',"byId('image-next-step').addEventListener('click', (event) => {")}
${take("window.addEventListener('offline',()=>{", 'const startupHash=location.hash;')}
for(const button of symbolDialog.querySelectorAll('[data-market]'))
 button.addEventListener('click',()=>openMarketSearchMatch([...instrumentsByName.values()][Number(button.dataset.market)]));
byId('lens').addEventListener('change',()=>loadMarket());
byId('chart-types').addEventListener('change',event=>{chartType=event.target.value;chartTabs.refresh();});
byId('adam-tab-test').addEventListener('submit',e=>{
 e.preventDefault();
 const intent=readAdamChartTab(byId('prompt').value,normalizeAdam);
 if(intent)void runAdamChartTab(intent);
});
window.fixture={
 refresh:()=>chartTabs.refresh(),
 get:()=>({scope:currentChartTabScope(),seen:seen.map(({name,interval})=>[name,interval]),applied,source}),
 set:(mode)=>{delayed=mode==='delay';failed=mode==='failure';foreign=mode==='foreign';},
 release:fail=>resumeRead?.(fail),
 connection:value=>{online=value;window.dispatchEvent(new Event(value?'online':'offline'));},
 manual:(symbol)=>selectInstrument(instrumentsByName.get(symbol)),
 blocked:(reason)=>{view=reason==='image'?'image':'bars';replayEnd=reason==='replay'?10:null;source=reason==='CSV'?'CSV':reason?'Kraken':source;chartTabs.refresh();}
};
</script></html>`;
const picker=await pickerFixture(take);
const service=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://test').pathname;
 if(path==='/picker')return res.setHeader('content-type','text/html; charset=utf-8').end(picker);
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[\w.-]+\.(?:css|js)$/.test(path))return res.writeHead(404).end();
 try{res.setHeader('content-type',path.endsWith('.css')?'text/css':'text/javascript').end(await readFile('.'+path));}catch{res.writeHead(404).end();}
});
await new Promise(resolve=>service.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:750},hasTouch:width<500,isMobile:width<500});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));page.setDefaultTimeout(4500);
  await page.goto('http://127.0.0.1:'+service.address().port);await page.waitForFunction(()=>window.fixture);
  const tabs=page.getByRole('tab'),plus=page.getByRole('button',{name:'Yeni grafik sekmesi'}),active=page.getByRole('tab',{selected:true}),
        status=page.locator('.mw-chart-tab-status'),dialog=page.locator('#workspace-symbol-search');
  const assertActive=async re=>assert.match(await active.innerText(),re), set=mode=>page.evaluate(mode=>window.fixture.set(mode),mode);
  const get=()=>page.evaluate(()=>window.fixture.get());
  const pick=async name=>{await plus[width<500?'tap':'click']();await dialog.getByRole('button',{name,exact:true}).click();};
  assert.equal(await tabs.count(),1);await assertActive(/BTC\/USD · 5 dk/);
  // A late reply must not take the caret back from someone already typing.
  const draft=page.locator('#prompt');
  const editDuring=async(action,target,fail=false)=>{
   await set('delay');await action();
   await status.filter({hasText:'Yükleniyor: '+target}).waitFor();
   const prior=(await get()).scope.symbol;
   await draft.fill('analiz');
   await draft.evaluate(el=>el.setSelectionRange(4,4));
   await page.evaluate(failed=>window.fixture.release(failed),fail);
   if(fail)await status.filter({hasText:'Grafik değişmedi'}).waitFor();
   await active.filter({hasText:fail?prior:target}).waitFor();
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   assert.deepEqual(await draft.evaluate(el=>[document.activeElement===el,el.value,el.selectionStart,el.selectionEnd]),
    [true,'analiz',4,4],width+'px typing during '+target+(fail?' failure':' load'));
   await page.keyboard.type('X');
   assert.equal(await draft.inputValue(),'analXiz');
  };
  const activate=button=>button[width<500?'tap':'click']();
  const closeSecond=()=>activate(page.locator('.mw-chart-tab-close').nth(1));
  await editDuring(()=>pick('ETH/USD'),'ETH/USD',true);
  assert.equal(await tabs.count(),1);
  await editDuring(()=>pick('ETH/USD'),'ETH/USD');
  await editDuring(()=>activate(tabs.nth(0)),'BTC/USD',true);
  await editDuring(()=>activate(tabs.nth(0)),'BTC/USD');
  await editDuring(()=>activate(tabs.nth(1)),'ETH/USD');
  await editDuring(closeSecond,'BTC/USD',true);
  assert.equal(await tabs.count(),2);
  await editDuring(closeSecond,'BTC/USD');
  assert.equal(await tabs.count(),1);
  await pick('ETH/USD');
  await status.filter({hasText:'Yükleniyor: ETH/USD'}).waitFor();
  await page.evaluate(()=>window.fixture.release());
  await active.filter({hasText:'ETH/USD'}).waitFor();
  assert(await active.evaluate(node=>node===document.activeElement));
  console.log(width+'px: delayed add, select and close preserve newer typing on success and failure; native focus retained.');
  await page.reload();await page.waitForFunction(()=>window.fixture);
  const reserved=await page.locator('#chart-panel').evaluate(n=>parseFloat(n.style.getPropertyValue('--mw-tabs-height')));assert(reserved>30);
  await plus.click();await dialog.getByRole('button',{name:'Kapat'}).click();await dialog.waitFor({state:'hidden'});
  assert.equal(await tabs.count(),1);
  await set('failure');await pick('ETH/USD');await page.getByText('Mum bulunamadı. Grafik değişmedi.').waitFor();
  assert.equal(await tabs.count(),1);await assertActive(/BTC/);assert.equal((await get()).applied.length,0);
  await set('foreign');await pick('ETH/USD');await page.getByText('Mum bulunamadı. Grafik değişmedi.').waitFor();assert.equal((await get()).applied.length,0);
  await set('delay');await pick('ETH/USD');await page.getByText('Yükleniyor: ETH/USD').waitFor();await assertActive(/BTC/);
  await page.evaluate(()=>window.fixture.connection(false));assert(await plus.isDisabled());
  // The current chart recovered first; the still-pending target response predates the disconnect.
  await page.evaluate(()=>window.fixture.connection(true));assert(!(await plus.isDisabled()));
  await page.evaluate(()=>window.fixture.release());
  await status.filter({hasText:/Grafik değişmedi|Grafik bağlamı değişti/}).waitFor({timeout:1500}).catch(async()=>{
   assert.equal((await get()).scope.symbol,'BTC/USD','Pre-disconnect target candles must not replace the recovered chart');
   throw new Error('Expected a declined tab change after reconnection');
  });
  await assertActive(/BTC/);assert.equal(await tabs.count(),1);assert.equal((await get()).applied.length,0);
  await set('normal');await pick('ETH/USD');await active.filter({hasText:'ETH/USD'}).waitFor();
  console.log('Native tab preloads reject a response from before a disconnect at '+width);
  assert.equal(await tabs.count(),2);assert.equal((await get()).scope.symbol,'ETH/USD');
  // Browser/OS shortcuts, IME events and keys handled earlier are not tab commands.
  const keyOnTab=async(key,options)=>active.evaluate((tab,[key,{handled,...init}])=>{
   const event=new KeyboardEvent('keydown',{key,...init,cancelable:true,bubbles:true});
   if(handled)event.preventDefault();
   tab.dispatchEvent(event);
   return event.defaultPrevented;
  },[key,options]);
  const shortcutCases=[['ArrowLeft',{altKey:true}],['Home',{ctrlKey:true}],['ArrowRight',{metaKey:true}],
   ['ArrowLeft',{shiftKey:true}],['Home',{isComposing:true}],['ArrowRight',{keyCode:229}],['ArrowRight',{handled:true}]];
  const stripState=()=>active.evaluate(tab=>[tab.dataset.chartTab,tab===document.activeElement,
   tab.closest('.mw-chart-tabs').getAttribute('aria-busy'),window.fixture.get()]);
  await active.focus();
  const steady=await stripState();
  assert.deepEqual(steady.slice(1,3),[true,'false']);
  for(const [key,opts] of shortcutCases){
   assert.equal(await keyOnTab(key,opts),!!opts.handled,key+JSON.stringify(opts));
   assert.deepEqual(await stripState(),steady);
  }
  await set('delay');await active.press('Home');
  await status.filter({hasText:'Yükleniyor: BTC/USD'}).waitFor();
  const pending=await stripState();
  assert.deepEqual(pending.slice(0,3),[steady[0],true,'true']);
  for(const [,opts] of shortcutCases){
   assert.equal(await keyOnTab('Escape',opts),!!opts.handled);
   assert.deepEqual(await stripState(),pending);
  }
  await active.press('Escape');
  await page.evaluate(()=>window.fixture.release(false));
  assert.deepEqual(await stripState(),[steady[0],true,'false',pending[3]]);
  assert.equal(await status.innerText(),'');
  console.log(width+'px: modified, composing and consumed keys preserve tab, focus and pending read; plain Escape cancels.');
  await page.locator('#lens').selectOption('15');await page.locator('#chart-types select').selectOption('line');
  await assertActive(/ETH\/USD · 15 dk/);
  await set('normal');await active.press('Home');await active.filter({hasText:'BTC/USD'}).waitFor();
  assert.deepEqual((await get()).scope,{symbol:'BTC/USD',interval:'5',type:'candles'});
  await active.press('End');await active.filter({hasText:'ETH/USD'}).waitFor();
  assert.deepEqual((await get()).scope,{symbol:'ETH/USD',interval:'15',type:'line'});
  assert.deepEqual((await get()).seen.slice(-2),[['BTC/USD','5'],['ETH/USD','15']]);
  await set('delay');await pick('XAU/USD');await status.filter({hasText:'Yükleniyor'}).waitFor();
  await page.evaluate(()=>{window.fixture.manual('WTI');window.fixture.release();});
  await status.filter({hasText:'Grafik bağlamı değişti.'}).waitFor();
  assert.equal(await tabs.count(),2);await assertActive(/WTI/);
  for(const reason of ['CSV','replay','image']){
   await page.evaluate(reason=>window.fixture.blocked(reason),reason);assert.equal(await plus.isDisabled(),true);
  }
  await page.evaluate(()=>window.fixture.blocked(''));
  await set('failure');
  await page.getByRole('button',{name:/Sekmeyi kapat: WTI/}).click();
  await status.filter({hasText:'Grafik değişmedi'}).waitFor();assert.equal(await tabs.count(),2);
  await set('normal');await page.getByRole('button',{name:/Sekmeyi kapat: WTI/}).click();
  await active.filter({hasText:'BTC/USD'}).waitFor();assert.equal(await tabs.count(),1);
  const reads=(await get()).seen.length;
  await page.getByRole('button',{name:'Sembol ara',exact:true}).click();await dialog.getByRole('button',{name:'ETH/USD',exact:true}).click();
  await active.filter({hasText:'ETH/USD'}).waitFor();
  assert.equal(await tabs.count(),1);assert.equal((await get()).seen.length,reads);
  assert.equal(await page.locator('#chart').evaluate(node=>node===document.activeElement),true);
  const ask=async(v,reply)=>{
   await page.getByLabel('ADAM',{exact:true}).fill(v);await page.getByRole('button',{name:'Sor'}).click();
   await page.locator('#adam-tab-test output').filter({hasText:reply}).waitFor();
  };
  await ask('grafik sekmelerini listele','1. ETH/USD');
  await ask('1. sekmeyi kapat','Son sekme kapatılamaz');
  await ask('yeni sekmede XAU/USD 1 dk aç','Tam sembol');
  await set('failure');await ask('yeni sekmede XAU/USD 15 dk aç','doğrulanamadı');
  assert.equal(await tabs.count(),1);
  await set('normal');await ask('yeni sekmede XAU/USD 15 dk aç','XAU/USD · 15 dk yeni sekmede açıldı');
  assert.equal(await tabs.count(),2);await assertActive(/XAU/);
  await ask('1. sekmeye geç','ETH/USD · 5 dk sekmesine geçildi');
  await ask('2. sekmeyi kapat','XAU/USD · 15 dk sekmesi kapandı');
  assert.equal(await tabs.count(),1);await assertActive(/ETH/);
  const bar=await page.locator('.mw-chart-tabs').boundingBox();
  assert(bar.x>=0&&bar.x+bar.width<=width);assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Chart tabs: actual search and scope adapter, cancel, wrong-source, fetch error, isolation, stale request, protected archive/replay, keyboard and touch at 320/390/1440.');
 // Scroll the tab strip only, never the document or ADAM's composer.
 for(const width of [320,390,820,1440]){
  const page=await browser.newPage({viewport:{width,height:750},hasTouch:width<500,isMobile:width<500});
  page.setDefaultTimeout(6500);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+service.address().port);await page.waitForFunction(()=>window.fixture);
  const active=page.getByRole('tab',{selected:true}),plus=page.locator('.mw-chart-tab-add');
  const visible=async index=>{
   await page.waitForFunction(i=>document.querySelector('[role=tab][aria-selected=true]')?.dataset.chartTab==='chart-'+i,index);
   const [start,end,space]=await active.evaluate(tab=>{
    const frame=tab.parentElement,strip=frame.parentElement,b=frame.getBoundingClientRect(),s=strip.getBoundingClientRect();
    return [b.left-s.left,b.right-s.left,strip.clientWidth];
   });
   assert(start>=-1&&end<=space+1,'Tab and close button outside strip: '+[width,index,start,end,space]);
  };
  const symbols=['ETH/USD','XAU/USD','BTC/USD','ETH/USD','XAU/USD','BTC/USD','ETH/USD'];
  for(const [i,name] of symbols.entries()){
   await plus[width<500?'tap':'click']();
   await page.locator('#workspace-symbol-search').getByRole('button',{name,exact:true}).click();
   await visible(i+2);
  }
  assert(await plus.isDisabled());
  for(const [key,id] of [['Home',1],['End',8],['ArrowRight',1],['ArrowLeft',8]]){
   await page.keyboard.press(key);await visible(id);
   assert(await active.evaluate(tab=>tab===document.activeElement));
  }
  // Browsing other tabs must survive background price refreshes.
  const strip=page.locator('.mw-chart-tabs-list');
  assert.equal(await strip.evaluate(node=>{node.scrollLeft=0;window.fixture.refresh();return node.scrollLeft;}),0);
  const send=async(text,id)=>{
   const original=await page.evaluate(text=>{
    const input=document.querySelector('#prompt');
    input.focus({preventScroll:true});input.value=text;
    const y=scrollY;input.form.requestSubmit();return y;
   },text);
   await visible(id);
   assert.deepEqual(await page.evaluate(()=>[document.activeElement.id,scrollY]),['prompt',original]);
  };
  await send('7. sekmeye geç',7);
  await send('1. sekmeye geç',1); // Same symbol and interval, distinct tab.
  await send('8. sekmeye geç',8);
  await send('1. sekmeyi kapat',8);
  assert.equal(await page.getByRole('tab').count(),7);
  await send('7. sekmeyi kapat',2); // After removing tab 1, the eighth tab is now seventh.
  await send('yeni sekmede ETH/USD 5 dk aç',9);
  if(width===1440){
   await page.setViewportSize({width:320,height:750});
   await page.waitForFunction(()=>document.querySelector('.mw-chart-tabs-list').scrollLeft>0);
   await visible(9);
   assert.equal(await page.evaluate(()=>document.activeElement.id),'prompt');
  }
  assert.deepEqual(errors,[]);await page.close();
  console.log(width+'px: active chart and close button visible, manual scrolling and chat focus preserved.');
 }
 await checkPicker(browser,'http://127.0.0.1:'+service.address().port);
}finally{await browser.close();await new Promise(resolve=>service.close(resolve));}

// Check the same catalog through the ADAM command path.
await import("./adam-symbol-switch-browser.mjs");
