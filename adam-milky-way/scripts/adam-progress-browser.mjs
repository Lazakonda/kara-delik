import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1">
<link rel=stylesheet href=/src/observatory.css><link rel=stylesheet href=/src/mission-shell.css>
<div id=chart-panel><header><button id=anchor>Grafik</button></header><canvas id=chart tabindex=0></canvas></div>
<details class=market-question open><form id=question-form><label>Mesaj <input id=question-input></label><button>Sor</button></form><p id=question-answer role=status></p></details>
<script type=module>
import {mountChartReadingDock} from '/src/chart-reading-dock.js';
const get=id=>document.getElementById(id),answer=get('question-answer'),form=get('question-form');
let stops=0;
const dock=mountChartReadingDock({chart:get('chart-panel'),launcherAnchor:get('anchor'),form,answer,phrase:(en,tr)=>tr,getContext:()=>'EUR/USD · 15 dk',onStop:()=>{stops++;}});
dock.open({focus:false});
form.addEventListener('submit',event=>{event.preventDefault();const text=get('question-input').value;
 if(text==='hemen'){answer.textContent='Hızlı yanıt';dock.response('ready');return;}
 if(text==='belirsiz'){answer.textContent='Sembolü seç';dock.response('clarify');return;}
 dock.response('working','Seçilen grafik yükleniyor…');
});
window.fixture={event:(kind,text)=>{if(!['working','drawing'].includes(kind))answer.textContent=text||'';dock.response(kind,text);},
 check:(text)=>dock.recordVerified(text),stops:()=>stops,handoff:()=>dock.showChart({protectDraft:true})};
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async (req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.(?:js|css)$/.test(path))return res.writeHead(404).end();
 try{const bytes=await readFile('.'+path);res.setHeader('content-type',path.endsWith('.css')?'text/css':'text/javascript').end(bytes);}
 catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const [width,reducedMotion] of [[320,'reduce'],[390,'no-preference'],[1440,'no-preference']]){
  const page=await browser.newPage({viewport:{width,height:740},isMobile:width<500,hasTouch:width<500,reducedMotion});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(6000);
  await page.goto('http://127.0.0.1:'+server.address().port);await page.locator('body[data-ready=yes]').waitFor();
  const input=page.locator('#question-input'),progress=page.locator('.adam-progress');
  const event=(kind,text)=>page.evaluate(([k,t])=>window.fixture.event(k,t),[kind,text]);
  const ask=async text=>{await input.fill(text);await page.getByRole('button',{name:'Gönder',exact:true}).click();};
  await ask('hemen');
  assert.equal(await page.locator('#question-answer').textContent(),'Hızlı yanıt');
  assert.equal(await progress.isVisible(),false);
  await input.fill('/');
  await page.locator('[role=listbox]').waitFor();
  assert.equal(await page.getByText('Örümcekle çiz',{exact:true}).count(),0);
  await page.keyboard.press('Escape');
  await ask('EURUSD’ye geç');await progress.waitFor();
  assert.equal(await progress.getByText('Düşünüyorum…',{exact:true}).isVisible(),true);
  assert.equal(await progress.locator('.adam-progress-dots i').count(),3);
  const size=await progress.evaluate(el=>({width:el.getBoundingClientRect().width,parent:el.parentElement.clientWidth,
    height:el.getBoundingClientRect().height,radius:getComputedStyle(el).borderBottomLeftRadius}));
  assert(size.width<size.parent&&size.width<=352&&size.height<66&&size.radius==='4px',JSON.stringify(size));
  assert.match(await progress.innerText(),/Seçilen grafik yükleniyor/);
  assert.equal(await progress.locator('[role=status]').getAttribute('aria-live'),'polite');
  assert.equal(await progress.locator('.adam-task-checks').isVisible(),false);
  const animated=await progress.locator('.adam-progress-dots i').first().evaluate(el=>getComputedStyle(el).animationName);
  assert.equal(animated,reducedMotion==='reduce'?'none':'adam-dot-breathe');
  await page.evaluate(()=>window.fixture.check('Kapanmış mumlar doğrulandı.'));
  await event('ready','EUR/USD açıldı.');
  assert.equal(await progress.getAttribute('data-phase'),'success');
  assert.match(await progress.innerText(),/Tamamlandı/);
  assert.equal(await progress.locator('.adam-progress-dots').isVisible(),false);
  await progress.getByText('Yapılan kontroller').click();assert.match(await progress.innerText(),/Kapanmış mumlar doğrulandı/);
  await ask('yeniden grafik aç');await progress.waitFor();
  await event('timeout','Piyasa verisi zamanında gelmedi.');
  assert.equal(await progress.getAttribute('data-phase'),'timeout');
  assert.equal(await page.getByRole('button',{name:'Tekrar dene',exact:true}).isVisible(),true);
  await ask('belirsiz');assert.equal(await progress.getAttribute('data-phase'),'clarify');
  assert.match(await progress.innerText(),/Ek bilgi gerekiyor/);
  assert.equal(await page.getByRole('button',{name:'Tekrar dene',exact:true}).isVisible(),false);
  await ask('grafiğe çiz');await progress.waitFor();
  await input.fill('Sıradaki mesajım');
  assert.equal(await page.evaluate(()=>window.fixture.handoff()),false);
  assert.equal(await input.inputValue(),'Sıradaki mesajım');
  assert.equal(await input.isVisible(),true);
  await event('drawing','İşaretler grafiğe çiziliyor…');
  assert.match(await progress.innerText(),/İşaretler grafiğe çiziliyor/);
  await page.getByRole('button',{name:'Durdur',exact:true}).first().click();
  assert.equal(await page.evaluate(()=>window.fixture.stops()),1);
  await event('ready','Geç kalan sonuç');
  assert.equal(await progress.getAttribute('data-phase'),'cancelled');
  assert.match(await progress.innerText(),/İptal edildi/);
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log('ADAM dock: real composer, loading/drawing, verified receipt, timeout/retry, clarification, cancel, and reduced motion at 320/390/1440.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
