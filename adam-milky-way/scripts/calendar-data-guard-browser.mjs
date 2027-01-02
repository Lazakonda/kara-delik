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
let clock=Date.parse('2026-03-02T16:00:00Z');
const phrase=(en,other)=>tr?other:en,now=()=>clock;
const rows=[{id:'good',name:'Verified event',time:'2026-03-02T12:00:00+03:00',countryCode:'US',timeMode:'exact',actual:4e-7,forecast:-4e-7,previous:0,unit:'%'},
 {id:'bad',name:'Impossible date',time:'2026-02-30T12:00:00Z',countryCode:'US',timeMode:'exact',actual:9}];
let mode='normal',cancelled=0,release;
const oversized=()=>new Response(new ReadableStream({
 start(c){c.enqueue(new Uint8Array(512*1024+1));},cancel(){cancelled++;}
}));
const request=async()=>{
 if(mode==='pending')return new Promise(resolve=>release=()=>resolve(oversized()));
 if(mode==='oversized')return oversized();
 if(mode==='retry')return Response.json([{...rows[0],actual:0,forecast:null,previous:3.5,unit:'K'}]);
 if(mode==='small')return Response.json([{...rows[0],actual:1.2e-20,forecast:-9e-15,previous:null,unit:''}]);
 if(mode==='precision')return Response.json([
  {actual:1.4e-6,forecast:1.2e-6,previous:1.1e-6,unit:'%'},
  {actual:-1.2345671,forecast:-1.2345672,previous:3.14159265,unit:'%'},
  {actual:1.23451e-7,forecast:1.23452e-7,previous:1.23451e-7,unit:'K'},
  {actual:null,forecast:-1.23451e-12,previous:-1.23452e-12,unit:''},
  {actual:1,forecast:1+Number.EPSILON,previous:0,unit:''},
  {actual:3.14159265,forecast:3.14159265,previous:null,unit:''},
  {actual:9.99999e-7,forecast:1e-6,previous:1.000001e-6,unit:''}
 ].map((row,i)=>({...rows[0],...row,id:'precision'+i,name:'Precision '+i})));
 return Response.json(rows);
};
const mounted=mountEconomicCalendar(document,{phrase,now,load:(key,{signal})=>fetchCalendarDay(key,{request,signal,now})});
document.querySelector('main').append(mounted.element);mounted.open();
window.fixture={mode:(x,hour)=>{mode=x;clock=Date.UTC(2026,2,2,hour);},fail:()=>release(),cancelled:()=>cancelled};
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
 for(const width of [320,390,1440])for(const lang of ['tr','en']){
  const page=await browser.newPage({viewport:{width,height:720},isMobile:width<500,hasTouch:width<500});
  page.setDefaultTimeout(6000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/?lang='+lang);
  const events=page.locator('.mw-calendar-event'),status=page.locator('.mw-calendar-status'),refresh=page.getByRole('button',{name:lang==='tr'?'Yenile':'Refresh',exact:true});
  await page.getByText('Verified event',{exact:true}).waitFor();
  assert.equal(await events.count(),1);assert.equal(await page.getByText('Impossible date',{exact:true}).count(),0);
  assert.match(await events.innerText(),/12:00/);
  const tr=lang==='tr',values=()=>events.locator('dd').allTextContents();
  const checked=async hour=>{
   const s=await status.textContent();
   assert.match(s,tr?/Son kontrol: 2 Mar 2026 /:/Last checked: 2 Mar 2026, /);
   assert.deepEqual(s.match(/\d\d:\d\d/g),[hour+':00']);
   assert.match(s,tr?/İstanbul/:/Istanbul/);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  };
  const tiny=tr?['%0,0000004','-%0,0000004','%0']:['0.0000004%','-0.0000004%','0%'];
  assert.deepEqual(await values(),tiny);
  assert.match(await status.textContent(),tr?/^1 olay /:/^1 event /);
  await checked('19');
  await page.evaluate(()=>window.fixture.mode('pending',17));await refresh.click();
  assert(await refresh.isDisabled());
  await checked('19');
  await page.evaluate(()=>window.fixture.fail());
  await page.waitForFunction(()=>window.fixture.cancelled()===1);
  await status.filter({hasText:tr?'Yenileme başarısız':'Refresh failed'}).waitFor();
  assert.equal(await events.count(),1,'previous valid event remains visible but explicitly stale');
  assert.deepEqual(await values(),tiny);
  await checked('19');
  await page.evaluate(()=>window.fixture.mode('retry',18));await refresh.click();
  await status.filter({hasText:'21:00'}).waitFor();
  await checked('21');
  assert.deepEqual(await values(),['0 K','—',tr?'3,5 K':'3.5 K']);
  await page.evaluate(()=>window.fixture.mode('small',19));await refresh.click();
  await status.filter({hasText:'22:00'}).waitFor();
  await checked('22');
  assert.deepEqual(await values(),[tr?'1,2E-20':'1.2E-20','-9E-15','—']);
  await page.evaluate(()=>window.fixture.mode('precision',20));await refresh.click();
  await page.getByText('Precision 6',{exact:true}).waitFor();await checked('23');
  const expected=[
   ['0.0000014%','0.0000012%','0.0000011%'],
   ['-1.2345671%','-1.2345672%','3.141593%'],
   ['0.000000123451 K','0.000000123452 K','0.000000123451 K'],
   [tr?'Bekleniyor':'Awaiting','-1.23451E-12','-1.23452E-12'],
   ['1','1.0000000000000002','0'],
   ['3.141593','3.141593','—'],
   ['0.000000999999','0.000001','0.000001000001']
  ];
  assert.equal(await events.count(),expected.length);
  for(const [i,row] of expected.entries()){
   const cells=events.filter({hasText:'Precision '+i}).locator('dd');
   const localized=tr?row.map(s=>s.replace('.',',').replace(/^(-?)([0-9,]+)%$/,'$1%$2')):row;
   assert.deepEqual(await cells.allTextContents(),localized,lang+' '+width+' row '+i);
   assert(await cells.evaluateAll(nodes=>nodes.every(n=>n.scrollWidth<=n.clientWidth+1)));
  }
  await page.evaluate(()=>window.fixture.mode('oversized',20));
  await page.getByRole('button',{name:tr?'Sonraki gün':'Next day'}).click();
  await status.filter({hasText:tr?'Takvime ulaşılamadı':'Calendar unavailable'}).waitFor();
  assert.doesNotMatch(await status.textContent(),/kontrol|checked|\d\d:\d\d/);
  assert.equal(await events.count(),0);assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Calendar 320/390/1440 EN/TR: distinct readings, tiny values, true zero, null, units, impossible dates, last successful Istanbul check, pending/oversize/retry and day isolation.');
}finally{await browser.close();server.closeAllConnections?.();await new Promise(r=>server.close(r));}
