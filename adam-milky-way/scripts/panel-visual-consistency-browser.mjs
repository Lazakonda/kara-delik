import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const html=`<!doctype html><html class="mission-shell mw-focus" lang="tr"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel=stylesheet href=/src/mission-shell.css><link rel=stylesheet href=/src/observatory.css>
<style>body{margin:0}main{max-inline-size:380px;margin-inline:auto}.workbench-shell{display:block!important}[data-drawer-panel]{display:block} #chart-drawer{position:relative;width:100%;margin:0;max-width:none} .drawer-body {max-block-size:500px} .workbench-utility{display:block!important;padding:8px}</style>
<main id="terminal"><div class="workbench-shell">
<dialog id="chart-drawer" open><header class="drawer-header"><h2>Geçmiş test</h2><button>Grafiğe dön</button></header><div class="drawer-body">
<section data-drawer-panel="validation">
<header class="experience-panel-intro" data-panel="validation"><small>02 / ATÖLYE</small><h3 class="experience-panel-title">Aynı mumlarda kuralları karşılaştır</h3><p>Senaryoyu ve masrafı seç, sonra karşılaştırılabilir sonuçları oku.</p></header>
<details id="validation" class="validation panel" open>
<summary>Geçmiş test</summary><p class="validation-note">Aynı sembol ve zaman diliminde geçmiş örnekleri incele</p>
<dl id="validation-counts" class="validation-counts"><div><dt>Hedef</dt><dd>1</dd></div><div><dt>Geçersiz</dt><dd>0</dd></div><div><dt>Sonuçlanmadı</dt><dd>3</dd></div><div><dt>Tetiklenmedi</dt><dd>5</dd></div><div><dt>Belirsiz</dt><dd>0</dd></div></dl>
<details class="focus-disclosure"><summary>Maliyet ve test ayarları</summary><fieldset class="review-assumptions"><legend>Simülasyon varsayımları</legend><div class="review-assumption-fields"><label>Simülasyon maliyetleri<input type="number"></label><label>Sonuç penceresi<select><option>12</option></select></label></div></fieldset></details>
<p id="review-net">Tahmini net ortalama</p><div class="benchmark"><p>Geçmiş dönem karşılaştırması</p><button>Geçmiş testi çalıştır</button></div></details>
</section><section data-drawer-panel="journal">
<header class="experience-panel-intro" data-panel="journal"><small>04 / GÜNLÜK</small><h3 class="experience-panel-title">Kararı bağlamıyla gör</h3><p>Notlar ve deneme kararları ayrı kalır.</p></header>
<div id="journal" class="panel"><label><input type="checkbox"> Yalnızca seçili sembol</label>
<details class="journal-backup-tools"><summary>Kayıtları yedekle veya taşı</summary><button>JSON yedeğini indir</button></details><details class="journal-filter-disclosure"><summary>Filtreler</summary>Günlük filtreleri</details></div>
</section></div></dialog>
<aside class="workbench-utility"><div class="chart-level-note" data-entry-state="supported">Teyit bekleniyor</div>
<details class="structure-context"><summary>Grafik yapısı</summary><p>Düşüş trendi</p></details>
<details class="spider-indicators"><summary>Örümcek · Gösterge kontrolü</summary><p class="spider-indicator-note">Veri kaynağı</p></details>
<section class="trade-follow"><strong>Uyarlamalı senaryo · BTC/USD</strong><p>Grafik ayrıntısı</p><button>Sabitlemeyi kaldır</button></section>
<details class="panel trade-follow-adaptive"><summary>Uyarlamalı gölge testi</summary></details>
</aside></div></main></html>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf8').end(html);
 if(!/^\/src\/(?:mission-shell|observatory)\.css$/.test(path))return res.writeHead(404).end();
 res.setHeader('content-type','text/css').end(await readFile('.'+path));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH||undefined,args:['--no-sandbox']});
try {
 for(const width of [320,390,1440]){
   const page=await browser.newPage({viewport:{width,height:880},hasTouch:width<500,isMobile:width<500});
   await page.goto('http://127.0.0.1:'+server.address().port);
   const bg=async sel=>page.locator(sel).evaluate(node=>getComputedStyle(node).backgroundColor);
   const noOverflow=async sel=>assert(await page.locator(sel).evaluate(node=>node.scrollWidth<=node.clientWidth+1),sel+' overflow at '+width);
   const base=await bg('.trade-follow'),bar=await bg('.chart-level-note');
   for(const sel of ['#validation','#journal','.structure-context','.spider-indicators','.trade-follow-adaptive'])assert.equal(await bg(sel),base,sel);
   for(const sel of ['.validation-counts > div:first-child','.focus-disclosure','.review-assumptions','.journal-backup-tools','.journal-filter-disclosure'])assert.equal(await bg(sel),bar,sel);
   assert.notEqual(base,bar);
   assert.equal(await bg('.drawer-header button'),await bg('.trade-follow button'));
   for(const sel of ['.drawer-body','#validation','.validation-counts','#journal','.workbench-utility'])await noOverflow(sel);
   const rows=await page.locator('#validation-counts > div').evaluateAll(entries=>new Set(entries.map(el=>el.offsetTop)).size);
   assert(rows>1,'narrow panel must wrap all five stats');
   await page.getByText('Maliyet ve test ayarları',{exact:true}).click();
   assert(await page.getByText('Simülasyon varsayımları').isVisible());
   await noOverflow('.drawer-body');
   await page.getByText('Kayıtları yedekle veya taşı',{exact:true}).click();
   assert(await page.getByRole('button',{name:'JSON yedeğini indir'}).isVisible());
   assert.equal(await page.locator('.experience-panel-intro small').first().isVisible(),false);
   if(process.env.ADAM_PANEL_PREVIEW)await page.screenshot({path:process.env.ADAM_PANEL_PREVIEW+'-'+width+'.png',fullPage:true});
   await page.close();
 }
 console.log('Neutral panel chrome matches; validation counts wrap and journal/details stay reachable at 320/390/1440.');
} finally{await browser.close();await new Promise(r=>server.close(r));}
