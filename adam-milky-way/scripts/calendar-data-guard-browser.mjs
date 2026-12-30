import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="/src/observatory.css"><link rel="stylesheet" href="/src/mission-shell.css">
<main></main><script type="module">
import {mountEconomicCalendar} from '/src/economic-calendar-view.js';
import {fetchCalendarDay} from '/src/calendar-data-client.js';
const tr=new URL(location.href).searchParams.get('lang')==='tr';
const phrase=(en,other)=>tr?other:en,now=()=>Date.parse('2026-03-02T16:00:00Z');
const rows=[{id:'good',name:'Verified event',time:'2026-03-02T12:00:00+03:00',countryCode:'US',timeMode:'exact',actual:0,forecast:1,unit:'%'},
 {id:'bad',name:'Impossible date',time:'2026-02-30T12:00:00Z',countryCode:'US',timeMode:'exact',actual:9}];
let mode='normal',cancelled=0;
const request=async()=>mode==='normal'?Response.json(rows):new Response(new ReadableStream({
 start(c){c.enqueue(new Uint8Array(512*1024+1));},cancel(){cancelled++;}
}));
const mounted=mountEconomicCalendar(document,{phrase,now,load:(key,{signal})=>fetchCalendarDay(key,{request,signal,now})});
document.querySelector('main').append(mounted.element);mounted.open();
window.fixture={mode:x=>mode=x,cancelled:()=>cancelled};
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname;
 if(path==='/')return res.writeHead(200,{'content-type':'text/html; charset=utf-8'}).end(html);
 if(!/^\/src\/[a-z0-9.-]+\.(?:js|css)$/i.test(path))return res.writeHead(404).end();
 try{res.writeHead(200,{'content-type':path.endsWith('.js')?'text/javascript':'text/css'}).end(await readFile('.'+path));}
 catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH||undefined,args:['--no-sandbox']});
try{
 for(const [width,lang] of [[390,'tr'],[1440,'en']]){
  const page=await browser.newPage({viewport:{width,height:720},isMobile:width<500,hasTouch:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/?lang='+lang);
  const events=page.locator('.mw-calendar-event'),status=page.locator('.mw-calendar-status'),refresh=page.getByRole('button',{name:lang==='tr'?'Yenile':'Refresh',exact:true});
  await page.getByText('Verified event',{exact:true}).waitFor();
  assert.equal(await events.count(),1);assert.equal(await page.getByText('Impossible date',{exact:true}).count(),0);
  assert.match(await events.innerText(),/12:00/);
  await page.evaluate(()=>window.fixture.mode('oversized'));await refresh.click();
  await page.waitForFunction(()=>window.fixture.cancelled()===1);
  await status.filter({hasText:lang==='tr'?'Yenileme olmadı':'Refresh failed'}).waitFor();
  assert.equal(await events.count(),1,'previous valid event remains visible but explicitly stale');
  await page.evaluate(()=>window.fixture.mode('normal'));await refresh.click();
  await status.filter({hasText:lang==='tr'?'1 olay':'1 events'}).waitFor();
  assert.equal(await events.count(),1);assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Calendar 390/1440 EN/TR: invalid civil dates hidden, oversized response cancelled, old result labelled and valid retry restored.');
}finally{await browser.close();server.closeAllConnections?.();await new Promise(r=>server.close(r));}
