import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const html=`<!doctype html><html class="mission-shell"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<link rel=stylesheet href=/src/mission-shell.css>
<style>body{margin:0}#watchlist{width:min(100vw,300px);box-sizing:border-box}</style>
<div id=watchlist></div><script type=module>
import {renderWatchListCards} from '/src/watch-list-cards.js';
const tr=new URL(location.href).searchParams.get('lang')==='tr';
const phrase=(en,other)=>tr?other:en,locale=tr?'tr-TR':'en-US',host=document.querySelector('#watchlist');
const source={kind:'quote',status:'open',provider:'biquote',value:129.123,at:1800000000};
const data=[{symbol:'XAU/USD',alias:'Gold',evidence:{...source,change:.001}},{symbol:'EUR/USD',alias:'Euro',evidence:{...source,change:-.001}},
 {symbol:'GBP/USD',evidence:{...source,change:0}},{symbol:'USD/JPY',evidence:{...source,status:'unknown',change:null}}];
function draw(){renderWatchListCards(host,{rows:data,active:'USD/JPY',locale,phrase,makeButton:()=>document.createElement('button'),formatPrice:String,formatTime:String});}
draw();window.refresh=()=>{data[0].evidence={...source,change:.002};draw();};
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.writeHead(200,{'content-type':'text/html; charset=utf-8'}).end(html);
 if(!/^\/src\/[a-z0-9.-]+\.(?:js|css)$/.test(path))return res.writeHead(404).end();
 try{res.writeHead(200,{'content-type':path.endsWith('.css')?'text/css':'text/javascript'}).end(await readFile('.'+path));}catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH||undefined,args:['--no-sandbox']});
try{
 for(const [width,lang] of [[320,'tr'],[1440,'en']]){
  const page=await browser.newPage({viewport:{width,height:680},hasTouch:width<500,isMobile:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/?lang='+lang);await page.waitForFunction(()=>window.refresh);
  const bound=lang==='tr'?'%0,01':'0.01%',unknown=lang==='tr'?'Seans belirsiz':'Session unknown';
  const row=name=>page.locator('[data-watch-symbol="'+name+'"]');
  assert.equal(await row('XAU/USD').locator('[data-change=up]').innerText(),'+<'+bound);
  assert.equal(await row('EUR/USD').locator('[data-change=down]').innerText(),'−<'+bound);
  assert.equal(await row('GBP/USD').locator('[data-change=flat]').innerText(),lang==='tr'?'%0':'0%');
  assert.equal(await row('USD/JPY').locator('[data-change=missing]').innerText(),'—');
  assert.match(await row('USD/JPY').innerText(),new RegExp(unknown));
  assert.match(await row('USD/JPY').getAttribute('aria-label'),new RegExp(unknown));
  assert.match(await page.locator('.mw-watch-overview').innerText(),new RegExp(unknown));
  for(const name of ['XAU/USD','EUR/USD','GBP/USD','USD/JPY']){
   assert(await row(name).locator('.mw-watch-numbers').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  }
  await row('XAU/USD').focus();await page.evaluate(()=>window.refresh());
  assert(await row('XAU/USD').evaluate(el=>el===document.activeElement));
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Watch cards 320/1440 EN/TR: tiny signed bounds, genuine zero, missing and unknown session remain distinct without clipping.');
}finally{await browser.close();server.closeAllConnections?.();await new Promise(resolve=>server.close(resolve));}
