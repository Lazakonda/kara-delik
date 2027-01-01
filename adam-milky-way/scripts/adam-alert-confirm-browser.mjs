import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const production=await readFile('src/observatory.js','utf8');
const excerpt=(from,to)=>{
 const a=production.indexOf(from),b=production.indexOf(to,a+from.length);
 assert(a>=0&&b>a);
 return production.slice(a,b);
};
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<form id=chat><label>ADAM <input id=message></label><button>Sor</button></form><output id=reply></output><p id=detail></p><button id=confirm-removal hidden></button><div id=chart-panel><div id=panel></div></div>
<script type=module>
import {mountChartTabs} from '/src/chart-tabs-view.js';
import {mountPriceAlertPanel} from '/src/price-alert-panel.js';
import {createLiveMarketView} from '/src/live-market-view.js';
import {subscribeBiquoteQuotes} from '/src/biquote-live-quotes.js';
import {isAdamAlertConfirmation,isAdamAlertRemoval,confirmAdamAlert} from '/src/adam-alert-confirm.js';
import {readScopedAdamAlertDraft,evaluateAdamAlertDraft,formatAdamAlertDraft} from '/src/adam-alert-preview.js';
import {isAdamAlertStatus,formatAdamAlertStatus} from '/src/adam-alert-status.js';
const phrase=(_,tr)=>tr,timeLabel=String,formatClosedAlarmReference=()=>[];
const byId=id=>id==='lens'?lens:document.getElementById(id);
let paired=false,state='ready',view='bars',replayEnd=null,chartOffset=0,loadedInterval='5';
const lens={value:'5'};
const chartReadingDock={isOpen:()=>true,showChart(){},showResearchAction(callback,original,label){
 const button=byId('confirm-removal');button.hidden=!callback;button.textContent=label??'';button.onclick=callback;
}},pairWorkspace={isOpen:()=>paired};

const priceAlarmPanel=mountPriceAlertPanel(document.querySelector('#panel'),{phrase,format:alarmPriceText,tone:{
 mute(){},enable(){return true;},play(){return true;}
}});
let chartQuestion,clock=1800000001000,period='5',symbol='XAU/USD',key='gold',closedPrice=100;
Date.now=()=>clock;
const source='biquote';
const scope=()=>({symbol,source,interval:period});
const baseline=()=>({key,...scope(),price:closedPrice,kind:'closed',basis:'provider-close',accepted:true,verified:true,
 discontinuous:false,at:Math.floor(clock/(Number(period)*60000))*Number(period)*60000});
const refresh=(ready=true)=>priceAlarmPanel.update({key,...scope(),ready,baseline:baseline()},{language:'tr'});
const request=1,chartPanel=byId('chart-panel'),alarmPauseReason=()=>null;
const currentSymbol=()=>[symbol];let feedWarning=null;
${excerpt('function objectTreeCurrentKey(scope){','function objectTreeAdamKey(active){')}
${excerpt('function adamPriceAlarmScope(){','function runAdamAlertRemoval(original){')}
const tabs=mountChartTabs({before:byId('panel'),phrase,getScope:()=>({symbol,interval:period,type:'candles'}),
 allowed:()=>true,owner:()=>key,read:async()=>null,install:()=>false,openSearch:()=>{}});
const present=text=>{document.querySelector('#reply').textContent=text;};
function replyAdam(text,detail=''){
 chartQuestion={workspaceReply:text};
 present(text);byId('detail').textContent=detail;chartReadingDock.showResearchAction(null);
}
${excerpt('function runAdamAlertRemoval(original){','function focusAdamPriceAlertForm(){')}
const focusAdamPriceAlertForm=()=>{};
${excerpt('function transferAdamAlertPreview(q){','function openAdamMemorySettings(q){')}
function renderChartAnswer(){
${excerpt('  if(chartQuestion.alertConfirmation){','  if(chartQuestion.alertTransfer){')}
${excerpt('  if(chartQuestion.alertTransfer){','  if(chartQuestion.alertModeStatus){')}
${excerpt('  if(chartQuestion.alertPreview){','  if(chartQuestion.alarmDiagnosis){')}
${excerpt('  if(chartQuestion.alertStatus){','  if(chartQuestion.closedCandleReading){')}
}
document.querySelector('#chat').addEventListener('submit',e=>{
 e.preventDefault();const submitted=document.querySelector('#message').value;
 chartReadingDock.showResearchAction(null);
${excerpt("  if(chartReadingDock?.isOpen()&&isAdamAlertRemoval(submitted)){","  const candleChoice=")}
${excerpt("  if(chartReadingDock?.isOpen()&&isAdamAlertConfirmation(submitted)){","  const journalAccess=")}
 const input=submitted,instruments=[];
${excerpt("  const alertDraft=chartReadingDock?.isOpen()?readScopedAdamAlertDraft(input,instruments):null;","  if(chartReadingDock?.isOpen()&&isAdamAlarmDiagnosis(input))")}
${excerpt("  if(chartReadingDock?.isOpen()&&isAdamAlertStatus(input)){","  const candleDetail=chartReadingDock?.isOpen()")}
 chartQuestion=null;
});
const quote=(price)=>{clock++;priceAlarmPanel.feed({key,...scope(),kind:'quote',verified:true,basis:'mid',at:clock,price},'stream');};
const liveScopeKey=()=>key, liveViewScope=()=>true, loadBiquoteMarketStatus=undefined;
let localSocket,retryQuote;
class LocalQuoteSocket{
 constructor(){localSocket=this;}
 send(){}
 close(){}
 call(value){this.onmessage({data:JSON.stringify(value)+String.fromCharCode(30)});}
}
const quoteView=createLiveMarketView(async()=>null,()=>{},
${excerpt('{loadStatus:loadBiquoteMarketStatus,',',connect:(scope,onBar,onDisconnect,onQuote,onSample)=>{')},
 now:()=>clock,setTimer(fn,ms){if(ms===15000)retryQuote=fn;return 1;},cancelTimer(){},
 connect(scope,_bar,down,paint,raw){
  return subscribeBiquoteQuotes(scope,paint,down,{
   socket:LocalQuoteSocket,now:()=>clock,setTimer:()=>1,cancelTimer:()=>{},onSample:raw
  });
 }});
const openQuoteSocket=()=>{localSocket.onopen();localSocket.call({});};
const sendQuote=mid=>localSocket.call({type:1,target:'ReceiveTick',arguments:[
 {symbol:'XAUUSD',bid:mid-.01,ask:mid+.01,mid,timestamp:new Date(++clock).toISOString()}
]});
window.fixture={quote,
 startQuoteLane(price){quoteView.set({key,symbol:[symbol,'','','XAUUSD'],interval:period});openQuoteSocket();sendQuote(price);},
 dropQuoteLane(){localSocket.onclose();},
 rejoinQuoteLane(price){clock+=15000;retryQuote();openQuoteSocket();sendQuote(price);},
 stopQuoteLane(){quoteView.set(null);},
 addIdentical(){return tabs.add(symbol,{focus:false});},
 nextClose(price){closedPrice=price;clock=Math.floor(clock/300000)*300000+301000;refresh();priceAlarmPanel.feed(baseline());},
 pair(value){paired=value;},
 nativeArm(price){const el=document.querySelector('.price-alert');el.open=true;
   el.querySelector('input[type=text]').value=String(price);el.querySelector('select').value='close';
   el.querySelector('form').requestSubmit();},
 status(){return priceAlarmPanel.readStatus(scope(),true);},
 advance(ms){clock+=ms;},
 remove(){document.querySelector('.price-alert button[type=submit]').parentElement.querySelector('button[type=button]').click();},
 close(price){closedPrice=price;clock+=300000;refresh();priceAlarmPanel.feed(baseline());},
 switchMarket(){key='other';symbol='EUR/USD';refresh();},
 switchBack(){key='other';symbol='EUR/USD';refresh();key='gold';symbol='XAU/USD';refresh();},
 offline(){refresh(false);},
 restore(){refresh();},
 forceReady(){document.querySelector('.price-alert').open=true;}
};
refresh();document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.js$/.test(path))return res.writeHead(404).end();
 try{return res.setHeader('content-type','text/javascript').end(await readFile('.'+path));}
 catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:700},hasTouch:width<500,isMobile:width<500});
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e)});
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor({timeout:5000});
  const ask=async text=>{await page.getByLabel('ADAM').fill(text);await page.getByRole('button',{name:'Sor'}).click();};
  const action=(name,arg)=>page.evaluate(([name,arg])=>window.fixture[name](arg),[name,arg]);
  const alarm=page.locator('.price-alert output'),reply=page.locator('#reply');
  const draft='101 üstü kapanışta alarm kur',touch='101 üstü temasta alarm kur',confirm='Bu alarmı onayla';
  await ask('101,00010002 üstü kapanışta alarm kur');
  assert((await reply.textContent()).includes('101,00010002'));
  await ask(confirm);
  assert.equal((await action('status')).level,101.00010002);
  assert((await reply.textContent()).includes('101,00010002'),await reply.textContent());
  assert((await alarm.textContent()).includes('101,00010002'));
  await ask('Alarm durumu');
  assert((await reply.textContent()).includes('101,00010002'));
  await ask('Bu alarmı kaldır');
  assert((await page.locator('#detail').textContent()).includes('101,00010002'));
  await page.getByRole('button',{name:'Alarmı kaldırmayı onayla',exact:true}).click();
  assert.equal((await action('status')).kind,'none');
  await action('forceReady');await page.getByLabel('Fiyat',{exact:true}).fill('');
  console.log('ADAM keeps the precise alarm level from preview through removal at '+width+'px.');
  await ask(confirm);assert.match(await reply.textContent(),/Onaylanabilir bir taslak yok/);
  await ask(draft);assert.match(await reply.textContent(),/Alarm kurulmadı.*90 saniye/s);
  await ask('evet');assert.equal(await alarm.textContent(),'');
  await ask(confirm);assert.match(await reply.textContent(),/taslak yok/);
  for(const question of ['Bu alarmı onayla?', 'Bu alarmı kur？！', 'Confirm this alarm?']){
    await ask(draft);assert.match(await reply.textContent(),/90 saniye/);
    await ask(question);assert.equal((await action('status')).kind,'none',question);
  }
  console.log('ADAM price alarm questions cannot arm a preview at '+width+'px.');
  await ask(draft);
  await page.getByRole('button',{name:'Ayarları forma aktar',exact:true}).click();
  const priceField=page.getByLabel('Fiyat',{exact:true});
  const armNew=page.getByRole('button',{name:'Alarmı kur',exact:true});
  await priceField.fill('105');
  await action('switchMarket');
  assert.equal(await priceField.inputValue(),'105');
  await page.evaluate(()=>document.querySelector('.price-alert form').requestSubmit());
  assert.equal((await action('status')).kind,'none','A copied then edited draft cannot arm on a new market.');
  assert.equal(await armNew.isEnabled(),false);
  await priceField.fill('106');await armNew.click();
  assert.match(await alarm.textContent(),/Alarm kurulu.*EUR\/USD.*106/);
  await action('remove');await priceField.fill('');await action('switchBack');
  console.log('ADAM edited alarm form cannot arm on a different market at '+width+'px.');
  const sibling=await action('addIdentical');
  assert.equal(sibling.kind,'ready');
  assert.equal(await page.getByRole('tab',{name:'XAU/USD · 5 dk',exact:true}).count(),2);
  const switchIdentical=async()=>{
   const active=page.locator('[data-chart-tab][aria-selected=true]');
   const id=await active.getAttribute('data-chart-tab');
   await page.locator('[data-chart-tab][aria-selected=false]').click();
   assert.notEqual(await active.getAttribute('data-chart-tab'),id);
  };
  await ask(draft);assert.match(await reply.textContent(),/90 saniye/);
  await switchIdentical();await ask(confirm);
  assert.equal((await action('status')).kind,'none','Alarm preview cannot arm after switching to an identical chart tab');
  await ask(draft);await action('advance',91000);await ask(confirm);assert.match(await reply.textContent(),/Alarm kurulmadı/);
  await ask(draft);await action('switchBack');await ask(confirm);assert.equal(await alarm.textContent(),'');
  await ask(draft);await action('offline');await action('restore');await ask(confirm);assert.equal(await alarm.textContent(),'');
  await ask(draft);await action('forceReady');await page.getByLabel('Fiyat',{exact:true}).fill('105');
  await page.getByLabel('Fiyat',{exact:true}).fill('');await ask(confirm);assert.equal(await alarm.textContent(),'');
  await action('advance',207000);await ask(draft);await action('advance',2000);await page.evaluate(()=>window.fixture.restore());await ask(confirm);assert.match(await reply.textContent(),/Fiyat referansı değişti/);
  await ask(draft);await ask(confirm);assert.match(await reply.textContent(),/XAU\/USD · 5 dk.*Alarm kurulu.*101/s);
  assert.match(await alarm.textContent(),/Alarm kurulu.*101/);
  await ask('102 üstü kapanışta alarm kur');assert.match(await reply.textContent(),/zaten var/);
  await ask(confirm);assert.match(await alarm.textContent(),/Alarm kurulu.*101/);
  await action('close',102);assert.match(await alarm.textContent(),/Alarm çaldı.*101/);
  await page.getByRole('button',{name:'Alarmı sil',exact:true}).click();
  await page.getByLabel('Fiyat',{exact:true}).fill('');
  await action('quote',100);await ask(touch);assert.match(await reply.textContent(),/90 saniye/);
  await action('quote',102);await action('quote',100);await ask(confirm);assert.equal(await alarm.textContent(),'');
  await ask(touch);await action('quote',100.5);await ask(confirm);assert.match(await alarm.textContent(),/Alarm kurulu.*101/);
  await action('quote',101);assert.match(await alarm.textContent(),/Alarm çaldı.*101/);
  const clearForQuote=async()=>{
    await action('remove');await page.getByLabel('Fiyat',{exact:true}).fill('');
    await page.getByLabel('Koşul').selectOption('close');
  };
  await clearForQuote();await action('startQuoteLane',100);await ask(touch);
  assert.match(await reply.textContent(),/90 saniye/);
  await action('dropQuoteLane');await ask(confirm);
  assert.equal((await action('status')).kind,'none','a socket drop must invalidate the touch ticket immediately');
  await action('rejoinQuoteLane',100);await ask(touch);assert.match(await reply.textContent(),/90 saniye/);
  await action('dropQuoteLane');await action('rejoinQuoteLane',100.5);await ask(confirm);
  assert.equal((await action('status')).kind,'none','a fresh quote cannot revive the preceding stream ticket');
  await ask(touch);await ask(confirm);
  assert.match(await alarm.textContent(),/Alarm kurulu.*101/);
  await action('dropQuoteLane');
  assert.equal((await action('status')).kind,'armed','a socket drop must not erase an already set alarm');
  await clearForQuote();await action('rejoinQuoteLane',100);
  await ask('120 üstü kapanışta alarm kur');assert.match(await reply.textContent(),/90 saniye/);
  await action('dropQuoteLane');await ask(confirm);
  assert.equal((await action('status')).level,120,'quote disconnect is not a stale closed-candle ticket');
  await action('stopQuoteLane');await clearForQuote();
  console.log('ADAM touch alarm requires a new preview after a quote stream ends at '+width+'px.');
  const remove='Bu alarmı kaldır',approve=page.getByRole('button',{name:'Alarmı kaldırmayı onayla',exact:true});
  const status=()=>action('status');
  await ask(remove);assert.match(await reply.textContent(),/etkin bir fiyat alarmı yok/);assert.equal(await approve.isVisible(),false);
  await action('nativeArm',120);await ask(remove);
  assert.match(await page.locator('#detail').textContent(),/XAU\/USD.*5 dk.*biquote.*120.*mum kapanışı/);
  assert.equal((await status()).level,120);
  await ask('evet');assert.equal((await status()).kind,'armed');assert.equal(await approve.isVisible(),false);
  await ask('alarmı silme');assert.equal((await status()).kind,'armed');assert.equal(await approve.isVisible(),false);
  await ask(remove);await action('advance',91000);await approve.click();
  assert.match(await reply.textContent(),/Hiçbir alarm kaldırılmadı/);assert.equal((await status()).level,120);
  await ask(remove);await action('switchBack');await approve.click();
  assert.match(await reply.textContent(),/Hiçbir alarm kaldırılmadı/);assert.equal((await status()).level,120);
  await ask(remove);await action('nextClose',125);await action('nativeArm',130);await approve.click();
  assert.match(await reply.textContent(),/Hiçbir alarm kaldırılmadı/);assert.equal((await status()).level,130);
  await ask(remove);await action('pair',true);await approve.click();
  assert.match(await reply.textContent(),/Hiçbir alarm kaldırılmadı/);assert.equal((await status()).level,130);
  await action('pair',false);await ask(remove);await action('nextClose',131);await approve.click();
  assert.match(await reply.textContent(),/Hiçbir alarm kaldırılmadı/);assert.equal((await status()).kind,'fired');
  await action('nativeArm',140);
  await ask(remove);await switchIdentical();await approve.click();
  assert.match(await reply.textContent(),/Hiçbir alarm kaldırılmadı/);
  assert.equal((await status()).level,140,'A stale removal cannot delete an alarm from an identical chart tab');
  await ask(remove);await approve.click();
  console.log('ADAM pending alarm actions do not cross identical chart tabs at '+width+'px.');
  assert.match(await reply.textContent(),/Fiyat alarmı kaldırıldı.*kayıtları korundu/);
  assert.equal((await status()).kind,'none');
  assert.equal(await page.getByLabel('Fiyat',{exact:true}).inputValue(),'140');
  const records=page.locator('.price-alert').getByRole('button',{name:/Kayıt/});
  await records.click();
  assert.match(await page.locator('.price-alert').innerText(),/130/);
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('ADAM alarm confirmation: exact preview, stale/modified/wrong scope/expired refusal, close and touch in Chromium 320/390/1440; scoped removal preserves fired history and form values.');
}finally{await browser.close();server.close();}
