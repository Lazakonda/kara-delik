import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const fixture=`<!doctype html><meta name=viewport content="width=device-width,initial-scale=1">
<header></header><main></main><script type=module>
import {mountTradeWatch} from '/src/trade-watch.js';
import {freezeTradePlan} from '/src/trade-follow.js';
const at=1740000000;let clock=at+601;Date.now=()=>clock*1000;
const make=symbol=>freezeTradePlan(symbol,'5',{source:'Kraken',closedAt:at,mode:'breakout',direction:1,entry:100,stop:95,target:112},12);
const bars=[...Array.from({length:24},(_,i)=>[at+(i-24)*300,98,100,97,99]),[at,98,100.5,97,99],[at+300,99,103,98,102]];
const desk=mountTradeWatch(document,{phrase:en=>en,anchor:document.querySelector('header'),host:document.querySelector('main'),
 load:async symbol=>symbol==='XRP/USD'?{source:'Kraken',series:[]}:symbol==='BTC/USD'?{source:'Kraken',series:bars}:symbol==='ETH/USD'?{source:'biquote',series:bars}:new Promise(r=>window.release=r),
 formatPrice:String,formatTime:String});
if(location.search.includes('partial')){
 clock=at+2;desk.add(make('XRP/USD'));
 clock=at+3601;desk.add(freezeTradePlan('SOL/USD','5',{source:'Kraken',closedAt:at+3600,mode:'breakout',direction:1,entry:100,stop:95,target:112},12));
}else if(!location.search.includes('tabs'))for(const symbol of ['BTC/USD','ETH/USD','SOL/USD'])desk.add(make(symbol));
window.closeWatch=()=>desk.show(false);
window.addWatch=()=>desk.add(make('BTC/USD'));
window.watchReady=true;
desk.show(true);
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname;
 if(path==='/')return res.setHeader('content-type','text/html').end(fixture);
 if(!/^\/src\/[a-z0-9.-]+\.js$/.test(path))return res.writeHead(404).end();
 try{return res.setHeader('content-type','text/javascript').end(await readFile('.'+path));}catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:800}});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:'+server.address().port);
  const card=symbol=>page.locator('.trade-desk-results h3').getByText(symbol,{exact:false});
  await card('BTC/USD').waitFor({timeout:3000});
  await page.getByRole('combobox').selectOption('review');
  await card('ETH/USD').waitFor({timeout:3000});
  assert.equal(await card('SOL/USD').count(),0);
  await page.evaluate(()=>window.release({source:'biquote',series:[]}));
  await card('SOL/USD').waitFor({timeout:3000});
  assert.deepEqual(errors,[]);
  await page.close();
 }
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:800}});
  await page.goto('http://127.0.0.1:'+server.address().port+'/?partial');
  await page.getByRole('combobox').selectOption('finished');
  await page.locator('.trade-desk-results h3').getByText('XRP/USD',{exact:false}).waitFor({timeout:3000});
  await page.getByText('Checking saved scenarios…').waitFor({timeout:3000});
  await page.evaluate(()=>window.closeWatch());
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('adam-scenario-watch-v3')).items);
  assert.equal(saved.find(row=>row.plan.symbol==='XRP/USD').lastOutcome?.status,'ended-unknown');
  assert.equal(saved.find(row=>row.plan.symbol==='SOL/USD').lastOutcome,null);
  await page.close();
  console.log(width+' px: closing during a slow lane preserves the completed unknown outcome, without settling another row.');
 }
 const session=await browser.newContext({viewport:{width:390,height:800}});
 const tabA=await session.newPage(),tabB=await session.newPage();
 await Promise.all([tabA,tabB].map(tab=>tab.goto('http://127.0.0.1:'+server.address().port+'/?tabs')));
 await Promise.all([tabA,tabB].map(tab=>tab.waitForFunction(()=>window.watchReady)));
 await tabA.evaluate(()=>window.addWatch());
 await tabB.getByRole('button',{name:'Watch list (1)',exact:true}).waitFor({timeout:3000});
 await tabB.locator('.trade-desk-results h3').getByText('BTC/USD',{exact:false}).waitFor({timeout:3000});
 await tabB.getByRole('button',{name:'Remove from watch list: BTC/USD'}).click({timeout:3000});
 await tabA.getByRole('button',{name:'Watch list (0)',exact:true}).waitFor({timeout:3000});
 assert.equal(await tabA.locator('.trade-desk-results article').count(),0);
 await session.close();console.log('Watch mirrors saved additions and removals between two tabs without a reload.');
 console.log('Watch at 390 and 1440 px: confirmed and wrong-source lanes render before unrelated delayed lane.');
}finally{await browser?.close();server.close();}
