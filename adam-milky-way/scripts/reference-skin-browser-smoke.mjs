import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const current=await readFile('src/observatory.css','utf8');
const baseline=process.env.ADAM_SKIN_BASELINE?await readFile(process.env.ADAM_SKIN_BASELINE,'utf8'):null;
const {marketCandleStyle}=await import('../src/chart-inspection.js');
assert.deepEqual(marketCandleStyle('hollow',true,10,11),{color:'#0ba994',hollow:false});
assert.deepEqual(marketCandleStyle('hollow',true,10,9),{color:'#f34d5d',hollow:false});
assert.deepEqual(marketCandleStyle('hollow',false,10,11),{color:'#0ba994',hollow:true});
const template=`<!doctype html><html class="mission-shell" lang=tr><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<link rel=stylesheet href=/src/observatory.css><link rel=stylesheet href=/src/mission-shell.css>
<header class=site-header><div class=top><span>Samanyolu</span><button id=language>TR</button></div></header>
<main class=mission-main><div id=terminal class=terminal><div class=mission-dock><b class=mission-view-title>Grafik</b>
<nav class=top-nav><a href=#terminal aria-current=location>Grafik</a><a href=#lab>Atölye</a></nav><button class=trade-desk-launch>Senaryolar</button></div>
<section class="chart-reading-layout reader-open">
<section class=chart-reading-dock aria-label="Yerel Grafik Okuma"><header><h2>Yerel Grafik Okuma</h2><button id=close>Kapat</button></header>
<p class=chart-reading-context>XAU/USD · 60 dk · Örnek</p><p class=chart-reading-note>NVIDIA bağlı değil.</p>
<form id=question-form><label for=question-input>Grafiğe sor</label><input id=question-input><button>Sor</button></form><p id=question-answer></p></section>
<article class="chart-panel panel" id=chart-panel data-context="XAU/USD|60|example">
<header class=terminal-header><h2>XAU/USD</h2><div class=chart-actions-main><label>Sembol ara <input id=market-search type=search></label>
<button id=open-pair-chart>Eş Grafik</button><button id=open-chart-drawer>Grafik araçları</button><button>Grafik Okuma</button></div></header>
<div id=stage class=chart-stage style="height:clamp(250px,56vh,580px);position:relative"><canvas id=chart style="width:100%;height:100%"></canvas></div>
<div class=chart-meta><div class=chart-context><strong>Örnek grafik</strong><span>60 dk · Görsel test</span></div></div></article>
</section></div></main>
<dialog id=chart-drawer aria-labelledby=drawer-title><header class=drawer-header><h2 id=drawer-title>Grafik araçları</h2><button id=close-tools>Kapat</button></header>
<nav id=drawer-nav class=drawer-nav><button aria-pressed=true>Grafik</button></nav><div class=drawer-body><p>Mevcut araçlar</p></div>
</dialog>
<script>
const byId=id=>document.getElementById(id),d=byId('chart-drawer');
byId('open-chart-drawer').onclick=()=>d.showModal();byId('close-tools').onclick=()=>d.close();
byId('close').onclick=()=>{document.querySelector('.chart-reading-dock').hidden=true;document.querySelector('.chart-reading-layout').classList.remove('reader-open')};
byId('question-form').onsubmit=e=>{e.preventDefault();byId('question-answer').textContent='Örnek yanıt';};
const c=byId('chart'),ct=c.getContext('2d'),g=()=>{c.width=c.clientWidth;c.height=c.clientHeight;const w=c.width,h=c.height;
ct.fillStyle='#24262a';for(let y=30;y<h;y+=42)ct.fillRect(0,y,w,1);for(let x=40;x<w;x+=95)ct.fillRect(x,0,1,h);
const n=86,s=w/n;
for(let i=1;i<n;i++){const last=Math.sin((i-1)/7)*h*.16+(i-1)*.2+Math.cos((i-1)/3)*h*.07,cur=Math.sin(i/7)*h*.16+i*.2+Math.cos(i/3)*h*.07;
let y=h*.57-cur, yy=h*.57-last;ct.fillStyle=cur>=last?'#0ba994':'#f34d5d';ct.fillRect(i*s,y-8,1,16);ct.fillRect(i*s-s*.28,Math.min(y,yy),Math.max(2,s*.56),Math.max(2,Math.abs(y-yy)));}};
g();addEventListener('resize',g);document.body.dataset.ready='yes';
</script></html>`;
const server=createServer(async(req,res)=>{
 const p=new URL(req.url,'http://local').pathname;
 if(p==='/')return res.setHeader('content-type','text/html').end(template);
 if(!/^\/src\/[a-z-]+\.css$/.test(p))return res.writeHead(404).end();
 return res.setHeader('content-type','text/css').end(p==='/src/observatory.css'?(baseline??current):await readFile('.'+p));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const width of [320,390,820,1440,1920]){
  const page=await browser.newPage({viewport:{width,height:920},hasTouch:width<500});
  page.setDefaultTimeout(4500); const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);await page.locator('body[data-ready=yes]').waitFor();
  const chart=page.locator('#chart-panel'),read=page.getByRole('region',{name:'Yerel Grafik Okuma'});
  const [left,right]=await Promise.all([chart.boundingBox(),read.boundingBox()]);
  if(width>=1100){
   assert.ok(left.x+left.width<=right.x+1,JSON.stringify({width,left,right,grid:await page.locator('.chart-reading-layout').evaluate(e=>[getComputedStyle(e).gridTemplateColumns,getComputedStyle(e).display]),chart:await chart.evaluate(e=>[getComputedStyle(e).gridColumn,getComputedStyle(e).width]),read:await read.evaluate(e=>getComputedStyle(e).gridColumn)}));
   assert.ok(right.width>=320&&right.width<=480,'desktop right width');
  }else assert.ok(right.y+right.height<=left.y+1,'unobserved narrow modes preserve the current stacked reader');
  assert.equal(await page.locator('#stage').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(21, 23, 25)');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.equal(await chart.getAttribute('data-context'),'XAU/USD|60|example');
  if(process.env.ADAM_SKIN_CAPTURE&&(width===1440||width===390))await page.screenshot({path:process.env.ADAM_SKIN_CAPTURE+'/'+width+'.png'});
  const tools=page.getByRole('button',{name:'Grafik araçları',exact:true});await tools.focus();await page.keyboard.press('Enter');
  assert.ok(await page.getByRole('dialog').isVisible());
  assert.equal(await page.locator('#drawer-nav button').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(213, 216, 223)');
  await page.keyboard.press('Escape');assert.ok(await tools.evaluate(e=>e===document.activeElement));
  await page.getByLabel('Grafiğe sor').fill('Yapı');
  await page.getByRole('button',{name:'Sor',exact:true}).click();
  assert.equal(await page.locator('#question-answer').textContent(),'Örnek yanıt');
  await page.getByRole('button',{name:'Kapat',exact:true}).click();
  assert.equal(await read.isVisible(),false);
  assert.equal(await chart.getAttribute('data-context'),'XAU/USD|60|example');
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(width+'px: neutral screen, reference placement, no horizontal overflow, existing actions.');
 }
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
