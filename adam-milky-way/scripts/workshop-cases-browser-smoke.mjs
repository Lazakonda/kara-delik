import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const pageHTML=`<!doctype html><html lang=tr class=mission-shell><meta name=viewport content="width=device-width,initial-scale=1">
<link rel=stylesheet href=/src/observatory.css><main id=result></main><script type=module>
import {mountResearchCases} from '/src/research-cases.js';
const candles=Array.from({length:28},(_,i)=>[1700000000+i*300,100+i,102+i,99+i,101+i]);
const item=(i,outcome)=>({anchor:candles[i][0],start:candles[i+1][0],finish:candles[i+2][0],outcome,netR:outcome==='target'?2:null});
mountResearchCases(document.querySelector('#result'),{candles,report:{settings:{cadence:300},periods:{later:{cases:[item(15,'target'),item(19,'untriggered')]}}},
 phrase:(_en,tr)=>tr,timeLabel:String,format:String});
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://test').pathname;
 if(path==='/')return res.setHeader('Content-Type','text/html').end(pageHTML);
 if(!/^\/src\/[a-z0-9.-]+\.(js|css)$/.test(path))return res.writeHead(404).end();
 try{return res.setHeader('Content-Type',path.endsWith('.css')?'text/css':'text/javascript').end(await readFile('.'+path));}
 catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const [width,height] of [[320,330],[390,760],[1440,900]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:width<500,hasTouch:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  const root=page.locator('.research-cases');
  await root.locator('summary').click();
  const click=async name=>{const el=root.getByRole('button',{name,exact:true});await el.focus();await el.press('Enter');};
  const step=root.getByRole('button',{name:'Bir mum göster',exact:true});
  const outcome=root.locator('.research-case-outcome');
  await root.getByText('Sonuç gizli.',{exact:true}).waitFor();
  assert.equal(await root.locator('svg rect').count(),12);
  await click('Bir mum göster');
  assert.equal(await root.locator('svg rect').count(),13);
  await click('Bir mum göster');
  assert.equal(await root.locator('svg rect').count(),14);
  assert.match(await outcome.textContent(),/Hedefe ulaştı/);
  assert(await outcome.evaluate(e=>document.activeElement===e));
  await click('Sonraki mumları yeniden gizle');
  assert(await step.evaluate(e=>document.activeElement===e));
  assert.equal(await root.locator('svg rect').count(),12);
  await click('Sonraki örnek');
  assert(await root.getByRole('button',{name:'Önceki örnek'}).evaluate(e=>document.activeElement===e));
  await root.getByRole('combobox').selectOption('untriggered');
  await root.getByText(/Filtre sonuç türüne ipucu/).waitFor();
  await click('Sonucu göster');
  assert.match(await outcome.textContent(),/Tetiklenmedi/);
  assert.equal(await root.getByRole('group').count(),2);
  assert(await root.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  for(const button of await root.getByRole('button').all())assert((await button.boundingBox()).height>=44);
  assert.deepEqual(errors,[]);
  console.log(width+' px: case groups, candle reveal/rewind, honest filter and focus at disabled controls.');
  await page.close();
 }
}finally{await browser.close();await new Promise(r=>server.close(r));}
