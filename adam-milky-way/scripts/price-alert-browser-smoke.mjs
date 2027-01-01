import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const production=await readFile(new URL('../src/observatory.js',import.meta.url),'utf8');
const start=production.indexOf('function alarmPriceText('),end=production.indexOf('function currentAdamAlertStatus()',start);
assert(start>0&&end>start&&production.includes("mountPriceAlertPanel(byId('chart-context'),{phrase,format:alarmPriceText,"));
const html=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="/src/observatory.css"><link rel="stylesheet" href="/src/mission-shell.css"><main id="terminal"><section id="chart-context"></section></main>
<script type=module>
import {mountPriceAlertPanel} from '/src/price-alert-panel.js';
import {createLiveMarketView} from '/src/live-market-view.js';
let language=location.search==='?en'?0:1;
const phrase=(en,tr)=>language?tr:en;
${production.slice(start,end)}
let clock=1800000000000;Date.now=()=>clock;
let ctx={key:'gold',source:'biquote',symbol:'XAU/USD',interval:'5',ready:true};
let enabled=false,tones=0;
const p=mountPriceAlertPanel(document.getElementById('chart-context'),{phrase,format:alarmPriceText,
  tone:{mute(){enabled=false;},enable(){enabled=true;return true;},play(){if(enabled)tones++;return enabled;}}});
window.refresh=(ready=true,different=false)=>{ctx={...ctx,ready,key:different?'other':'gold',symbol:different?'EUR/USD':'XAU/USD'};
 p.update(ctx,{language});p.boundaries({roof:101,floor:95});};
const token={};
window.fxTick=price=>p.feed({...ctx,kind:'quote',verified:true,basis:'mid',price,at:++clock},token);
window.tick=(price,delay=100)=>{
 clock+=delay;p.feed({...ctx,key:'gold',symbol:'XAU/USD',kind:'quote',verified:true,basis:'mid',price,at:clock},token);
};
window.moved=()=>p.boundaries({roof:105,floor:96});
window.setBand=(roof,floor)=>p.boundaries({roof,floor});
window.translate=()=>{language=1-language;window.refresh();};
window.prepareClose=()=>{clock=Math.ceil(clock/300000)*300000+5000;
 const prev=clock-5000,fields={...ctx,kind:'closed',basis:'provider-close',verified:true,accepted:true};
 p.update({...ctx,baseline:{...fields,price:100,at:prev}},{language});
 window.publishClose=()=>{clock=prev+300000+1200;p.feed({...fields,at:prev+300000,price:102});};
};
let reconnectView,quoteCallbacks,oldAt,reconnectJob;
window.quoteFlow=()=>{
 const onQuoteSample=(sample,_,token)=>p.feed({...ctx,kind:'quote',verified:true,basis:'mid',price:sample.price,at:sample.timestamp},token);
 reconnectView=createLiveMarketView(async()=>null,()=>{},{
  now:()=>clock,connect:(_scope,_bar,down,_paint,raw)=>{quoteCallbacks={down,raw};return ()=>{};},
  onQuoteSample,setTimer:(fn,ms)=>{if(ms===15000)reconnectJob=fn;return 1;},cancelTimer:()=>{}
 });
 reconnectView.set({key:ctx.key,symbol:[ctx.symbol,'','','XAUUSD'],interval:ctx.interval});
 oldAt=++clock;quoteCallbacks.raw({price:100,timestamp:oldAt});
};
window.reconnectReplay=()=>{
 quoteCallbacks.down();clock=oldAt+15000;reconnectJob();
 quoteCallbacks.raw({price:100,timestamp:oldAt});
 quoteCallbacks.raw({price:100.25,timestamp:oldAt});
 quoteCallbacks.raw({price:102,timestamp:++clock});
};
window.freshCrossing=()=>{
 quoteCallbacks.raw({price:100,timestamp:++clock});
 quoteCallbacks.raw({price:102,timestamp:++clock});
 reconnectView.set(null);
};
window.count=()=>tones;window.refresh();document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const pathname=new URL(req.url,'http://test').pathname;
 if(pathname==='/'){res.writeHead(200,{'Content-Type':'text/html'}).end(html);return;}
 if(!/^\/src\/[\w-]+\.(js|css)$/.test(pathname)){res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':pathname.endsWith('.css')?'text/css':'text/javascript'})
  .end(await readFile(new URL('..'+pathname,import.meta.url)));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({isMobile:width<500,hasTouch:width<500,viewport:{width,height:700}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor({timeout:8000});
  const alarm=page.locator('.price-alert');
  assert(!await alarm.locator('form').isVisible());
  await alarm.locator('summary').click();
  const dash=alarm.locator('.mw-alarm-dashboard');
  const log=n=>dash.getByRole('button',{name:'Kayıt '+n,exact:true});
  const active=n=>dash.getByRole('button',{name:'Aktif '+n,exact:true});
  const fired=n=>dash.getByRole('button',{name:'Tetiklenen '+n,exact:true});
  const waiting=n=>dash.getByRole('button',{name:'Bekleyen '+n,exact:true});
  const rows=dash.locator('.mw-alarm-row');
  await log(0).click();assert.equal(await rows.count(),0);
  await dash.getByRole('button',{name:'Yeni alarm',exact:true})[width<500?'tap':'click']();
  assert.equal(await alarm.getByLabel('Fiyat',{exact:true}).evaluate(e=>e===document.activeElement),true);
  assert.equal(await active(0).getAttribute('aria-pressed'),'true');
  assert.equal(await alarm.locator('output').textContent(),'','opening an alarm form must not arm it');
  await alarm.getByRole('button',{name:/Çatıyı seç/}).click();
  assert.equal(await alarm.getByLabel('Fiyat',{exact:true}).inputValue(),'101');
  await alarm.getByLabel('Koşul').selectOption('touch');
  await page.evaluate(()=>window.tick(100)); // verified same-stream reference before the manual arm
  await alarm.getByRole('button',{name:'Alarmı kur',exact:true}).click();
  assert.match(await alarm.locator('output').textContent(),/Alarm kurulu:.*101/);
  await active(1).click();assert.match(await rows.first().innerText(),/XAU\/USD.*101/);
  await page.evaluate(()=>{window.moved();window.tick(101);window.tick(103);});
  assert.equal(await page.evaluate(()=>window.count()),1);
  assert.match(await alarm.locator('output').textContent(),/Alarm çaldı:.*101/);
  await fired(1).click();assert.match(await rows.first().innerText(),/biquote · Temas · Yukarı/);
  await log(1).click();assert.equal(await rows.count(),1);
  assert.match(await rows.first().innerText(),/180000000|2027-/);
  await alarm.getByLabel('Ses çalsın').uncheck();
  await alarm.getByRole('button',{name:'Yeniden kur'}).click();
  await page.evaluate(()=>{window.tick(100);window.refresh(false);window.tick(101);});
  assert.match(await alarm.locator('output').textContent(),/Alarm bekliyor/);
  await waiting(1).click();assert.match(await rows.first().innerText(),/Doğrulanmış grafik verisi/);
  assert.equal(await dash.getByRole('button',{name:'Yeni alarm',exact:true}).isDisabled(),true);
  await page.evaluate(()=>{window.refresh();window.tick(102);});
  assert.match(await alarm.locator('output').textContent(),/Alarm kurulu/);
  await page.evaluate(()=>{window.tick(100);window.tick(101);});
  assert.equal(await page.evaluate(()=>window.count()),1);
  assert.match(await alarm.locator('output').textContent(),/yalnız görsel/);
  await alarm.getByRole('button',{name:'Alarmı sil'}).click();
  assert.equal(await alarm.locator('output').textContent(),'');
  await log(2).click();assert.equal(await rows.count(),2);
  await page.evaluate(()=>window.prepareClose());
  await alarm.getByLabel('Koşul').selectOption('close');
  await alarm.getByRole('button',{name:'Alarmı kur',exact:true}).click();
  await page.evaluate(()=>window.tick(102));
  assert.match(await alarm.locator('output').textContent(),/Alarm kurulu/);
  await page.evaluate(()=>window.publishClose());
  assert.match(await alarm.locator('output').textContent(),/Alarm çaldı/);
  await log(3).click();assert.equal(await rows.count(),3);
  assert.match(await rows.first().innerText(),/Mum kapanışı/);
  await alarm.getByRole('button',{name:'Alarmı sil'}).click();
  await alarm.getByLabel('Fiyat',{exact:true}).fill('101');
  await alarm.getByLabel('Koşul').selectOption('touch');
  await alarm.getByRole('button',{name:'Alarmı kur',exact:true}).click();
  await page.evaluate(()=>{window.quoteFlow();window.reconnectReplay();});
  assert.match(await alarm.locator('output').textContent(),/Alarm kurulu/);
  assert.equal(await log(3).count(),1,'a replay across streams must not write a false alarm record');
  await page.evaluate(()=>window.freshCrossing());
  assert.match(await alarm.locator('output').textContent(),/Alarm çaldı/);
  assert.equal(await log(4).count(),1,'a fresh crossing still writes one alarm record');
  console.log('Browser price alarm ignores a replayed same-chart quote after reconnect and accepts a fresh crossing at '+width+'px.');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);
  console.log(width+' px: fixed boundary, one-shot, active/paused/fired tabs, real tab log, visual-only and delete.');
  await page.close();
 }
 // Trigger logic must use the original value, and both the threshold and
 // observed price must remain distinguishable in the panel and its history.
 for(const width of [320,390,1440])for(const lang of ['tr','en']){
  const page=await browser.newPage({isMobile:width<500,hasTouch:width<500,viewport:{width,height:760}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(8000);
  await page.goto('http://127.0.0.1:'+server.address().port+'/?'+lang);
  await page.locator('body[data-ready=yes]').waitFor();
  const panel=page.locator('.price-alert'),out=panel.locator('output');
  const label=raw=>lang==='tr'?raw.replace('.',','):raw;
  const field=panel.locator('input[type=text]'),row=panel.locator('.mw-alarm-row').first();
  await panel.locator('summary').click();
  await panel.locator('select').first().selectOption('touch');
  await field.fill(label('101.0001'));
  await page.evaluate(()=>window.tick(100));
  await panel.locator('button[type=submit]').click();
  await page.evaluate(()=>window.tick(101));
  assert.equal(await page.evaluate(()=>window.count()),0,'the rounded display price is not a crossing');
  assert((await out.textContent()).endsWith(' · '+label('101.0001')),await out.textContent());
  assert((await row.locator('strong').innerText()).endsWith(' · '+label('101.0001')));
  await page.evaluate(()=>window.refresh(false));
  assert((await out.textContent()).includes(label('101.0001')));
  await page.evaluate(()=>{window.refresh();window.tick(101);window.tick(101.0002);});
  assert.equal(await page.evaluate(()=>window.count()),1);
  assert((await out.textContent()).includes(label('101.0001')));
  const check=async()=>{
   assert((await row.locator('strong').innerText()).endsWith(' · '+label('101.0001')));
   assert((await row.locator('small').last().innerText()).endsWith(' · '+label('101.0002')));
  };
  await check();
  await panel.getByRole('button',{name:lang==='tr'?'Kayıt 1':'Log 1',exact:true}).click();
  await panel.getByRole('button',{name:lang==='tr'?'Alarmı sil':'Delete alarm',exact:true}).click();
  await check();
  await field.fill(label('0.00000001'));
  await panel.locator('button[type=submit]').click();
  assert((await out.textContent()).endsWith(' · '+label('0.00000001')));
  await check();
  assert.equal(await page.evaluate(()=>window.count()),1);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);await page.close();
  console.log(width+'px '+lang+': exact manual threshold, pause, crossing, retained log and tiny level.');
 }
 // Presets must round-trip through the same strict decimal input as a manual level.
 // Redrawing or firing an existing alarm must not imply a bad replacement was accepted.
 for(const width of [320,390,1440])for(const lang of ['tr','en']){
  const tr=lang==='tr',page=await browser.newPage({isMobile:width<500,hasTouch:width<500,viewport:{width,height:760}});
  page.setDefaultTimeout(8000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/?'+lang);
  await page.locator('body[data-ready=yes]').waitFor();
  const panel=page.locator('.price-alert'),out=panel.locator('output'),field=panel.locator('input[type=text]');
  const submit=panel.locator('button[type=submit]'),error=panel.locator('form [role=alert]');
  const roof=panel.getByRole('button',{name:/Use roof|Çatıyı seç/}),floor=panel.getByRole('button',{name:/Use floor|Zemini seç/});
  await panel.locator('summary').click();
  await panel.locator('select').first().selectOption('touch');
  const pick=async(button,price)=>{
   await button.click();
   const raw=await field.inputValue();
   assert.match(raw,/^[0-9]+(?:[.,][0-9]+)?$/);
   assert.equal(Number(raw.replace(',','.')),price);
   assert.ok(raw.length<=32);assert.equal(await error.isVisible(),false);
   assert.notEqual(await field.getAttribute('aria-invalid'),'true');
  };
  await page.evaluate(()=>window.setBand(2e-8,1e-8));
  await pick(roof,2e-8);
  assert.equal(await out.textContent(),'','choosing a preset cannot arm it');
  await submit.click();assert.ok((await out.textContent()).endsWith(tr?'0,00000002':'0.00000002'));
  await pick(floor,1e-8);await submit.click();
  assert.ok((await out.textContent()).endsWith(tr?'0,00000001':'0.00000001'));
  await page.evaluate(()=>window.setBand(1e21,1.2345678912345678e-8));
  await pick(floor,1.2345678912345678e-8);await pick(roof,1e21);
  await page.evaluate(()=>{window.refresh();window.tick(100);});
  await pick(roof,101);await submit.click();
  const old=await out.textContent();assert.ok(old.endsWith('101'));
  await page.evaluate(()=>window.setBand(2e-31,1e-31));
  await roof.click();assert.equal(await field.inputValue(),'101');
  assert.ok((await error.innerText()).includes('32'));assert.equal(await out.textContent(),old);
  assert.equal(await submit.isDisabled(),true);
  await page.evaluate(()=>window.moved());assert.equal(await submit.isDisabled(),true);
  await panel.locator('form').evaluate(form=>form.requestSubmit());
  assert.equal(await error.isVisible(),true);assert.equal(await out.textContent(),old);
  await page.evaluate(()=>window.setBand(1e-30,1e-31));
  await pick(roof,1e-30);assert.equal((await field.inputValue()).length,32);
  await page.evaluate(()=>window.moved());
  for(const bad of ['1e-8','0','1.2.3']){
   await field.fill(bad);
   assert.equal(await submit.isEnabled(),true);assert.equal(await error.isVisible(),false);
   await submit.click();await page.evaluate(()=>{window.moved();window.refresh();});
   assert.equal(await field.getAttribute('aria-invalid'),'true');
   assert.equal(await field.getAttribute('aria-errormessage'),await error.getAttribute('id'));
   assert.equal(await error.isVisible(),true);
   assert.match(await error.innerText(),tr?/pozitif bir fiyat/:/positive price/);
   assert.equal(await out.textContent(),old);
  }
  await page.evaluate(()=>window.translate());
  assert.match(await error.innerText(),tr?/positive price/:/pozitif bir fiyat/);
  await page.evaluate(()=>{window.translate();window.tick(102);});
  assert.equal(await page.evaluate(()=>window.count()),1);
  assert.match(await out.textContent(),tr?/Alarm çaldı.*101/:/Alarm fired.*101/);
  assert.equal(await error.isVisible(),true);await pick(floor,95);
  await submit.click();assert.ok((await out.textContent()).endsWith('95'));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);await page.close();
  console.log(width+'px '+lang+': boundary decimals, bounded copy, redraw-safe field errors and retained alarm.');
 }
 // A tab can show a paused level or a historical crossing from another
 // instrument. Use two FX prices which would both round to 1.083 on gold.
 for(const width of [320,390,1440])for(const lang of ['tr','en']){
  const page=await browser.newPage({isMobile:width<500,hasTouch:width<500,viewport:{width,height:760}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(8000);
  await page.goto('http://127.0.0.1:'+server.address().port+'/?'+lang);
  await page.locator('body[data-ready=yes]').waitFor();
  const tr=lang==='tr',level=tr?'1,08346':'1.08346',crossing=tr?'1,08349':'1.08349';
  const panel=page.locator('.price-alert'),out=panel.locator('output');
  const dash=panel.locator('.mw-alarm-dashboard'),row=dash.locator('.mw-alarm-row');
  const tab=name=>dash.getByRole('button',{name,exact:true});
  const checkRow=async(fired=false)=>{
   assert.equal(await row.count(),1);
   const title=await row.locator('strong').innerText();
   assert(title.startsWith('EUR/USD')&&title.endsWith(' · '+level),title);
   if(fired){
    const evidence=await row.locator('small').last().innerText();
    assert(evidence.endsWith(' · '+crossing),evidence);
   }
  };
  await panel.locator('summary').click();
  await page.evaluate(()=>window.refresh(true,true));
  await panel.getByLabel(tr?'Fiyat':'Price',{exact:true}).fill(level);
  await panel.getByLabel(tr?'Koşul':'Condition').selectOption('touch');
  await page.evaluate(()=>window.fxTick(1.08340));
  await panel.getByRole('button',{name:tr?'Alarmı kur':'Set alarm',exact:true}).click();
  await checkRow();
  await page.evaluate(()=>{window.refresh();window.tick(102);});
  assert.equal(await tab(tr?'Bekleyen 1':'Paused 1').getAttribute('aria-pressed'),'true');
  assert((await out.innerText()).includes(level),'paused threshold must retain EUR/USD precision');
  await checkRow();
  assert.equal(await page.evaluate(()=>window.count()),0);
  await page.evaluate(()=>{window.refresh(true,true);window.fxTick(1.08340);window.fxTick(1.08349);});
  assert.equal(await page.evaluate(()=>window.count()),1);
  await checkRow(true);
  await page.evaluate(()=>window.refresh());
  assert((await out.innerText()).includes(level),'fired threshold must retain EUR/USD precision');
  await tab(tr?'Kayıt 1':'Log 1').click();
  await checkRow(true);
  await panel.getByRole('button',{name:tr?'Alarmı sil':'Delete alarm',exact:true}).click();
  assert.equal(await out.textContent(),'');
  await checkRow(true);
  assert.equal(await page.evaluate(()=>window.count()),1);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);
  console.log(width+'px '+lang+': EUR/USD threshold and crossing retain separate digits in paused, fired and deleted alarm history on XAU/USD.');
  await page.close();
 }
}finally{await browser.close();await new Promise(r=>server.close(r));}
