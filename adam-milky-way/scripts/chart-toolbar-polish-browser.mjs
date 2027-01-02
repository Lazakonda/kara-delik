import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const lines=source.match(/^periodPicker=mountChartSelectPopover[^\n]+\ntypePicker=mountChartSelectPopover[^\n]+/m);
assert(lines,'Test uses the actual two mounted chart selectors');
const html=`<!doctype html><meta name=viewport content="width=device-width, initial-scale=1"><meta charset=utf-8>
<link rel=stylesheet href=/src/observatory.css><link rel=stylesheet href=/src/mission-shell.css>
<div id=terminal><div class=workbench-shell><div id=chart-panel><header class=terminal-header><div class=chart-actions-main><label class=workbench-timeframe><span class=mw-period>5 dk</span><select id=lens><option value=1 disabled>1 dk · CSV</option><option value=5 selected>5 dk</option><option value=15>15 dk</option></select></label></div><div class=workbench-chart-strip><div id=chart-types></div></div></header></div></div></div>
<script type=module>
import {mountChartSelectPopover} from '/src/chart-select-popover.js';
import {mountChartPresentations} from '/src/chart-presentation.js';
document.documentElement.classList.add("mw-focus");
const byId=id=>document.getElementById(id),phrase=(en,tr)=>tr;
let periodPicker,typePicker,typeChanges=0,periodChanges=0;
const localize=mountChartPresentations(byId('chart-types'),()=>typeChanges++);localize(phrase);for(const node of byId('chart-types').querySelectorAll('[data-tr]'))node.textContent=node.dataset.tr;
const timeLens=byId('lens');
timeLens.addEventListener('change',()=>periodChanges++);
${lines[0]}
window.fixture=()=>({periodChanges,typeChanges,value:timeLens.value});
</script>`;
const server=createServer(async(req,res)=>{
 const pathname=new URL(req.url,'http://local').pathname;
 if(pathname==='/')return res.setHeader('Content-Type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[\w.-]+\.(?:css|js)$/.test(pathname))return res.writeHead(404).end();
 try{res.setHeader('Content-Type',pathname.endsWith('.css')?'text/css':'text/javascript').end(await readFile('.'+pathname));}
 catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:740},isMobile:width<500,hasTouch:width<500});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));page.setDefaultTimeout(5500);
  await page.goto('http://127.0.0.1:'+server.address().port);
  const period=page.getByRole('button',{name:/Zaman dilimi:/}),type=page.getByRole('button',{name:/Grafik türü:/});
  const open=page.locator('.mw-chart-select-popup:popover-open');
  await period.waitFor();assert((await period.boundingBox()).width>30);assert.equal(await page.locator('#lens').isVisible(),false);
  await period.press('ArrowDown');await open.waitFor();
  const box=await open.boundingBox();assert(box.x>=0&&box.x+box.width<=width&&box.y>=0&&box.y+box.height<=740);
  await page.keyboard.press('Home');assert.equal(await open.getByRole('option',{name:'5 dk',exact:true}).evaluate(e=>e===document.activeElement),true);
  await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');await open.waitFor({state:'hidden'});
  assert.equal(await period.getAttribute('aria-label'),'Zaman dilimi: 15 dk');
  assert.deepEqual(await page.evaluate(()=>window.fixture()),{value:'15',periodChanges:1,typeChanges:0});
  assert.equal(await period.evaluate(e=>e===document.activeElement),true);
  await type[width<500?'tap':'click']();await open.waitFor();
  await open.getByRole('option',{name:'Çizgi',exact:true})[width<500?'tap':'click']();
  assert.match(await type.getAttribute('aria-label'),/Çizgi/);
  assert.equal((await page.evaluate(()=>window.fixture())).typeChanges,1);
  await type.press('ArrowDown');await page.keyboard.press('Escape');await open.waitFor({state:'hidden'});
  assert.equal(await type.evaluate(e=>e===document.activeElement),true);
  const before=await page.evaluate(()=>window.fixture());
  const activate=button=>button[width<500?'tap':'click']();
  const closed=async button=>{
   assert.equal(await open.count(),0,'tapping the active selector must close, not reopen, the popup');
   await page.waitForFunction(id=>document.querySelector('[aria-controls="'+id+'"]').getAttribute('aria-expanded')==='false',
    await button.getAttribute('aria-controls'));
  };
  for(const button of [period,type]){
   const caption=await button.getAttribute('aria-label');
   // HTMLElement.click() misses the browser's pointer light-dismiss sequence.
   await activate(button);await open.waitFor();
   assert.equal(await button.getAttribute('aria-expanded'),'true');
   await activate(button);await closed(button);
   await activate(button);await open.waitFor();
   if(width<500)await page.touchscreen.tap(width-12,710);else await page.mouse.click(width-12,710);
   await closed(button);
   await button.press('Enter');await open.waitFor();
   await page.keyboard.press('Escape');await closed(button);
   assert.equal(await button.evaluate(e=>document.activeElement===e),true);
   assert.equal(await button.getAttribute('aria-label'),caption);
  }
  await activate(period);await open.waitFor();await activate(type);
  assert.equal(await open.count(),1);
  assert.equal(await open.getAttribute('id'),await type.getAttribute('aria-controls'));
  await page.keyboard.press('Escape');await closed(type);
  assert.deepEqual(await page.evaluate(()=>window.fixture()),before,'dismissal must never change chart selection');
  // A three-item fixture fits almost anywhere. Use the complete timeframe list
  // and the real presentation list with the header at varied scroll positions.
  await page.evaluate(async()=>{
   const {mountChartPeriods}=await import('/src/chart-periods.js');
   mountChartPeriods(document.getElementById('lens'));
  });
  const position=(button,room)=>button.evaluate((b,remaining)=>{
   b.style.transform='none';
   b.style.transform='translateY('+(innerHeight-remaining-b.getBoundingClientRect().bottom)+'px)';
  },room);
  const visibleChoice=async()=>{
   const rect=await open.evaluate(panel=>{
    const row=document.activeElement;
    if(!panel.contains(row)||row.getAttribute('role')!=='option')return null;
    const box=panel.getBoundingClientRect(),item=row.getBoundingClientRect();
    return {inset:Math.min(box.top,innerHeight-box.bottom,box.left,innerWidth-box.right),
      visible:item.top>=box.top-.5&&item.bottom<=box.bottom+.5,label:row.textContent};
   });
   assert(rect&&rect.inset>=7.5&&rect.visible,'focused option and menu must fit: '+JSON.stringify(rect));
   return rect.label;
  };
  for(const button of [period,type]){
   for(const room of [110,160,220,285,400]){
    await position(button,room);await button.press('ArrowDown');await open.waitFor();
    await page.keyboard.press('End');await visibleChoice();
    const menu=await open.boundingBox(),anchor=await button.boundingBox();
    assert(menu.y+menu.height<=anchor.y-3.5||menu.y>=anchor.y+anchor.height+3.5,'preserve opener gap');
    await page.keyboard.press('Escape');await closed(button);
   }
   // Shrink while the last option has focus. Reposition without committing
   // the selection or requiring another arrow key to reveal the active row.
   await position(button,600);await button.press('ArrowDown');await open.waitFor();
   await page.keyboard.press('End');const endLabel=await visibleChoice();
   for(const height of [320,240,740]){
    await page.setViewportSize({width,height});
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    assert.equal(await visibleChoice(),endLabel);
   }
   await page.keyboard.press('Home');await visibleChoice();
   await page.keyboard.press('Escape');await closed(button);
   await button.evaluate(b=>b.style.removeProperty('transform'));
  }
  assert.deepEqual(await page.evaluate(()=>window.fixture()),before,'no native change on reposition or resize');
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Chart selectors: 30 placements and 18 resizes retain option visibility and native state.');
 console.log('Chart toolbar: repeat tap/click, outside dismissal, switching, keyboard, one native change and focus at 320/390/1440.');
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
