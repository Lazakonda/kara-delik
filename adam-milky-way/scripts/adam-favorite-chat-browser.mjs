import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {readAdamCatalogFilter} from '../src/adam-layer-command.js';
assert.deepEqual(readAdamCatalogFilter('Gösterge kataloğunda SMA 20 ara'),{kind:'search',query:'sma 20'});
assert.deepEqual(readAdamCatalogFilter('Filter the indicator catalog to levels and tools'),{kind:'category',category:'tools'});
for(const input of ['SMA20 aç','Gösterge kataloğunda SMA arama','Filtrele ve sonuçları aç','Gösterge kataloğunu bilinmeyen kategorisine filtrele','Gösterge kataloğunda <sma> ara'])
 assert.equal(readAdamCatalogFilter(input),null,input);
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const take=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i+1);assert(i>=0&&j>i);return source.slice(i,j);};
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<form><label>Mesaj <input id="question-input"></label></form><p role=status id=answer></p>
<style>@media(max-width:760px){.reader-open #chart{display:none}}</style>
<div class="workbench-shell reader-open"><section id=chart><header></header><div id=layers></div><div id=presets></div></section></div>
<script type=module>
import {readAdamIndicatorFavorite,readAdamCatalogFilter,adamCatalogIndicatorAliases} from '/src/adam-layer-command.js';
import {mountChartIndicatorToolbar} from '/src/chart-indicator-toolbar.js';
const byId=id=>document.getElementById(id),chart=byId('chart'),layers=byId('layers'),phrase=(_,t)=>t;
const catalog=adamCatalogIndicatorAliases;
const layerNames=Object.fromEntries(Object.entries(catalog).map(([id,[name]])=>[id,[name,name]]));
for(const [id,[name]] of Object.entries(catalog)){
 const button=document.createElement('button');button.textContent=name;button.dataset.layer=id;
 button.setAttribute('aria-pressed','false');button.onclick=()=>button.setAttribute('aria-pressed','true');layers.append(button);
}
const indicatorToolbar=mountChartIndicatorToolbar({chart,header:chart.querySelector('header'),layerButtons:layers,presets:byId('presets'),phrase});
const chartReadingDock={isOpen:()=>true},pairWorkspace={isOpen:()=>false};
let view='bars',replayEnd=null;
let chartQuestion;
function renderChartAnswer(){byId('answer').textContent=chartQuestion.workspaceReply;}
${take('function runAdamCatalogFilter(action){','function changeIndicators(action){')}
function ask(submitted){
 ${take('  const catalogFilter=chartReadingDock?.isOpen()?', '  const drawingTool=chartReadingDock?.isOpen()?')}
 byId('answer').textContent='Başka komut';
}
document.querySelector('form').onsubmit=e=>{e.preventDefault();ask(byId('question-input').value);};
window.setReplay=value=>{replayEnd=value;};
window.openFavorites=()=>indicatorToolbar.openFavorites(byId('question-input'));
window.disableStorage=()=>{Storage.prototype.setItem=()=>{throw new Error('Disabled');};};
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const p=new URL(req.url,'http://fixture').pathname;
 if(p==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/(?:adam-layer-command|chart-indicator-toolbar|adam-indicator-favorites|adam-indicator-favorite-panel)\.js$/.test(p))return res.writeHead(404).end();
 return res.setHeader('content-type','text/javascript').end(await readFile('.'+p));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:760},hasTouch:width<500,isMobile:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  const ready=()=>page.locator('body[data-ready=yes]').waitFor({timeout:5000});
  await ready();
  const input=page.getByLabel('Mesaj'),answer=page.locator('#answer');
  const ask=async(text,expected)=>{await input.fill(text);await input.press('Enter');assert.match(await answer.textContent(),expected);};
  const stored=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('adam-indicator-favorites-v1')??'[]'));
  await ask('favori göstergeleri listele',/Henüz favori/);
  await ask('SMA 20’yi favorilerime ekle',/favorilere eklendi/);
  await ask('SMA20 favorilere ekle',/zaten/);
  await ask('FVG’yi favoriye ekle',/eklendi/);
  await ask('FVG favoriye ekleme',/Başka komut/);
  await ask('BTC favoriye ekle',/Başka komut/);
  await ask('favorileri aç',/Başka komut/);
  assert.deepEqual(await stored(),['sma20','fvg']);
  assert.equal(await page.locator('[data-layer=fvg]').getAttribute('aria-pressed'),'false');
  await page.reload();await ready();
  await ask('favori göstergeleri göster',/sma20.*fvg/);
  await page.evaluate(()=>window.openFavorites());
  await page.getByRole('button',{name:'Favoriden çıkar: fvg'}).click();
  await page.keyboard.press('Escape');
  await ask('FVG favorilerden çıkar',/favorilerde değil/);
  await ask('SMA20 favorilerimden çıkar',/çıkarıldı/);
  assert.deepEqual(await stored(),[]);
  await page.evaluate(()=>window.disableStorage());
  await ask('OTE bölgesini favoriye ekle',/yalnız bu sekmede/);
  await ask('favori göstergeleri göster',/ote bolgesi/);
  assert.deepEqual(await stored(),[]);
  const modal=page.getByRole('dialog',{name:'İndikatörler'});
  const resultIds=()=>modal.locator('button[data-layer]:visible').evaluateAll(bs=>bs.map(b=>b.dataset.layer).sort());
  await ask('Gösterge filtrelerini temizle',/filtreleri temiz/);assert.equal(await modal.isVisible(),false);
  await ask('Gösterge kataloğunda SMA ara',/2 gösterge eşleşti/);
  assert.deepEqual(await resultIds(),['sma20','sma50']);
  assert.equal(await modal.getByRole('searchbox').inputValue(),'sma');
  await modal.getByRole('button',{name:'Filtreleri temizle'}).click();
  assert.equal(await resultIds().then(ids=>ids.length),19);
  await modal.getByRole('button',{name:'Kapat'}).click();await modal.waitFor({state:'hidden'});
  await ask('Gösterge kataloğunu yapı kategorisine filtrele',/9 gösterge eşleşti/);
  assert.equal(await modal.getByRole('combobox').inputValue(),'structure');
  assert.deepEqual(await resultIds(),['breaks','fvg','gapLife','liquidity','mss','ob','ote','structure','sweep']);
  await modal.getByRole('button',{name:'Kapat'}).click();await modal.waitFor({state:'hidden'});
  await ask('Gösterge kataloğunda bilinmeyen ara',/Eşleşen gösterge yok/);
  assert.deepEqual(await resultIds(),[]);
  assert.match(await modal.innerText(),/Eşleşen indikatör yok/);
  await modal.getByRole('button',{name:'Kapat'}).click();await modal.waitFor({state:'hidden'});
  await page.evaluate(()=>window.setReplay(25));
  await ask('Gösterge kataloğunda FVG ara',/tekli grafiğe dön/);assert.equal(await modal.isVisible(),false);
  assert.equal(await page.locator('[data-layer][aria-pressed=true]').count(),0);
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log('Indicator favorites: ADAM and native panel share state, reload persists, storage denial is reported, no chart layers are changed. Native indicator filtering: search, categories, reset, no-match and replay guard at 390/1440.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
