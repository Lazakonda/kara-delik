import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const html=`<!doctype html><html lang=tr class="mission-shell mw-focus"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<link rel=stylesheet href=/src/observatory.css><link rel=stylesheet href=/src/mission-shell.css>
<section id=terminal><div class=chart-reading-layout><article id=chart-panel><div id=stage><canvas id=chart tabindex=0></canvas></div></article></div></section>
<dialog id=chart-drawer></dialog><button id=reader aria-expanded=false>ADAM</button>
<script type=module>
import {mountWorkbench} from '/src/workbench-shell.js';
import {mountEconomicCalendar} from '/src/economic-calendar-view.js';
import {fetchCalendarDay} from '/src/calendar-data-client.js';
const byId=id=>document.getElementById(id),phrase=(en,tr)=>tr;
const now=()=>Date.parse('2026-12-18T12:00:00Z');
const rows=[
 {id:'rate',name:'Faiz kararı',countryCode:'TR',time:'2026-12-18T10:00:00Z',timeMode:'exact',importance:'high',actual:0,forecast:0,previous:1,unit:'%'},
 {id:'survey',name:'Güven endeksi',countryCode:'US',time:'2026-12-18T15:00:00Z',timeMode:'tentative',importance:'medium',actual:8,forecast:null,previous:3,unit:''}
];
const calls=[], pending=[];
const transport=(url,opts)=>{
 const u=new URL(url),from=u.searchParams.get('from');
 calls.push({path:u.pathname,from,signal:opts.signal});
 if(from==='2026-12-18T21:00:00.000Z')return new Promise(resolve=>pending.push(()=>resolve({ok:true,json:async()=>[{...rows[0],id:'late',name:'Geç sonuç',time:'2026-12-19T10:00:00Z'}]})));
 return Promise.resolve({ok:true,json:async()=>rows});
};
let mounted=0;
const work=mountWorkbench({chart:byId('chart-panel'),drawer:byId('chart-drawer'),reader:byId('reader'),phrase,openDrawer:()=>{},closeDrawer:()=>{},
 calendar:()=>{mounted++;return mountEconomicCalendar(document,{phrase,now,load:(key,{signal})=>fetchCalendarDay(key,{request:transport,signal,now})});}});
window.fixture={calls:()=>calls.map(({from,path,signal})=>({from,path,aborted:signal.aborted})),mounted:()=>mounted,late:()=>pending.shift()?.(),refresh:()=>work.refresh()};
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
  await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>window.fixture);
  assert.equal(await page.evaluate(()=>window.fixture.mounted()),0);
  assert.deepEqual(await page.evaluate(()=>window.fixture.calls()),[]);
  if(width<500)await page.getByRole('button',{name:'Araçlar',exact:true}).tap();
  await page.getByRole('button',{name:'Takvim',exact:true})[width<500?'tap':'click']();
  const dialog=page.getByRole('dialog',{name:'Ekonomik takvim'}),events=dialog.locator('.mw-calendar-event');
  await dialog.getByText('Faiz kararı',{exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>window.fixture.mounted()),1);
  const values=events.filter({hasText:'Faiz kararı'});
  assert.match(await values.innerText(),/13:00/);
  assert.deepEqual(await values.locator('dd').allTextContents(),['%0','%0','%1']);
  assert.match(await events.filter({hasText:'Güven endeksi'}).innerText(),/Saat belirsiz/);
  assert.deepEqual(await events.filter({hasText:'Güven endeksi'}).locator('dd').allTextContents(),['—','—','3']);
  await dialog.getByLabel('Önem düzeyi').selectOption('high');assert.equal(await events.count(),1);
  await dialog.getByLabel('Önem düzeyi').selectOption('all');assert.equal(await events.count(),2);
  await dialog.getByRole('button',{name:'Sonraki gün'}).click();
  await dialog.getByRole('button',{name:'Önceki gün'}).click();
  await dialog.getByText('Faiz kararı',{exact:true}).waitFor();
  await page.evaluate(()=>window.fixture.late());
  assert.equal(await dialog.getByText('Geç sonuç').count(),0);
  assert.equal((await page.evaluate(()=>window.fixture.calls()))[1].aborted,true);
  await dialog.getByRole('button',{name:'Sonraki gün'}).click();
  await dialog.getByRole('button',{name:'Kapat',exact:true}).click();await dialog.waitFor({state:'hidden'});
  assert.equal((await page.evaluate(()=>window.fixture.calls())).at(-1).aborted,true);
  await page.evaluate(()=>window.fixture.late());assert.equal(await dialog.isVisible(),false);
  assert.deepEqual(errors,[]);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.close();
 }
 console.log('Actual right calendar panel: mobile/desktop, lazy Biquote route, Istanbul, unknown time, null vs zero, filter, cancel/late response and chart layout 320/390/1440.');
}finally{await browser.close();server.closeAllConnections?.();await new Promise(resolve=>server.close(resolve));}
