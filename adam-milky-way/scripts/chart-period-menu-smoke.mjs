import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://local').pathname;
  if(path==='/')return res.writeHead(200,{'content-type':'text/html'}).end(`<!doctype html><html class="mw-focus"><meta name="viewport" content="width=device-width">
  <link rel="stylesheet" href="/src/mission-shell.css"><section id="terminal"><section id="chart-panel"><div class="chart-actions-main"><label class="workbench-timeframe"><span>Mum aralığı</span><select id="lens"><option value="5">5 dk</option></select><span class="mw-period">5m</span></label></div></section></section>
  <script type="module">import {mountChartPeriods} from '/src/chart-periods.js';mountChartPeriods(document.querySelector('#lens')); for(const o of document.querySelectorAll('option'))o.textContent=o.dataset.tr; document.querySelector('#lens').addEventListener('change',e=>window.selected=e.target.value);window.ready=true;</script>`);
  if(!/^\/src\/[a-z-]+\.(?:css|js)$/.test(path))return res.writeHead(404).end();
  try{res.writeHead(200,{'content-type':path.endsWith('.css')?'text/css':'text/javascript'}).end(await readFile('.'+path));}catch{res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
try{
 for(const width of [390,1920]){
  const page=await browser.newPage({viewport:{width,height:760}});
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.waitForFunction(()=>window.ready);
  const select=page.getByRole('combobox',{name:'Timeframe'});
  assert.equal(await select.evaluate(el=>getComputedStyle(el).opacity),'1');
  assert.deepEqual(await select.locator('option').allTextContents(),['1 dk · CSV','5 dk','15 dk','30 dk','1 sa','2 sa','4 sa','8 sa','12 sa','1 gün']);
  const ink=await select.locator('option').first().evaluate(el=>[getComputedStyle(el).fontSize,getComputedStyle(el).color,getComputedStyle(el).backgroundColor]);
  assert.deepEqual(ink,['13px','rgb(243, 244, 246)','rgb(29, 30, 33)']);
  for(const value of ['15','30','120','480','720','1440','5']){
    await select.selectOption(value);
    assert.equal(await select.inputValue(),value);
    assert.equal(await page.evaluate(()=>window.selected),value);
  }
  const evidence=await page.evaluate(async()=>{
    const {fetchExtraChartBars}=await import('/src/chart-periods.js');
    const {fetchBars,fetchOpenMarketCandle}=await import('/src/market.js');
    const nativeFetch=window.fetch, ticker=['BTC/USD','XBTUSD'];
    const now=Math.floor(Date.now()/900000)*900;
    let cancelled=false,requestInterval=null;
    try{
      window.fetch=async url=>{
        requestInterval=new URL(url).searchParams.get('interval');
        return Response.json({error:[],result:{XXBTZUSD:[[now-900,'100','102','99','101'],[now,'101','102','99','101']],last:now}});
      };
      const data=await fetchExtraChartBars(ticker,'15');
      const forming=await fetchOpenMarketCandle(ticker,'15');
      window.fetch=async()=>new Response(new ReadableStream({
        start(controller){controller.enqueue(new Uint8Array(512*1024+1));},
        cancel(){cancelled=true;},
      }));
      let refused=false;
      try{await fetchExtraChartBars(ticker,'30');}catch(e){refused=e.message==='Market response too large';}
      const extraCancelled=cancelled;
      const outcomes=[];
      for(const run of [()=>fetchBars(ticker,'5'),()=>fetchOpenMarketCandle(ticker,'15')]){
        cancelled=false;
        window.fetch=async()=>new Response(new ReadableStream({
          start(controller){controller.enqueue(new Uint8Array(512*1024+1));},cancel(){cancelled=true;}
        }));
        let rejected=false;
        try{await run();}catch(e){rejected=e.message==='Market response too large';}
        outcomes.push(rejected&&cancelled);
      }
      return {requestInterval,source:data.source,history:data.series.length,forming:forming?.[0]===now,refused,cancelled:extraCancelled,outcomes};
    }finally{window.fetch=nativeFetch;}
  });
  assert.deepEqual(evidence,{requestInterval:'15',source:'Kraken',history:1,forming:true,refused:true,cancelled:true,outcomes:[true,true]});
  console.log('Kraken 15m keeps forming and confirmed candles separate and stop the bounded stream at '+width+'px.');
  console.log(width+'px: visible menu, readable options, and timeframe changes passed.');
  await page.close();
 }
}finally{await browser.close();server.close();}
