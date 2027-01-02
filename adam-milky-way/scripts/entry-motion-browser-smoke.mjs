import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const fixture=`<!doctype html><input id=outside><form id=access-form><input type=password id=access-password>
<button type=submit id=access-submit></button><button type=button id=access-reveal></button></form>
<button id=access-language></button><p id=access-status></p><canvas id=access-galaxy></canvas>
<script type=module src="/src/access.js"></script>`;
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://local').pathname;
  if(path==='/')return res.setHeader('content-type','text/html').end(fixture);
  const publicFiles={
    '/public/':['index.html','text/html'],
    '/public/preview.html':['preview.html','text/html'],
    '/public/src/access.css':['src/access.css','text/css'],
    '/public/media/adam-tab.svg':['media/adam-tab.svg','image/svg+xml']
  };
  if(Object.hasOwn(publicFiles,path)){
    const [file,type]=publicFiles[path];
    return res.setHeader('content-type',type+'; charset=utf-8').end(await readFile(file));
  }
  if(path==='/src/galaxy-scene.js')return res.setHeader('content-type','text/javascript').end(
    'export function mountGalaxyScene(){return {pause(){document.body.dataset.motion="paused";},resume(){document.body.dataset.motion="running";},destroy(){}};}');
  if(!/^\/src\/(access|release|motion-preference)\.js$/.test(path))return res.writeHead(404).end();
  try{return res.setHeader('content-type','text/javascript').end(await readFile('.'+path));}catch{return res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
  for(const width of [320,390,1440]){
    const context=await browser.newContext({viewport:{width,height:760}});
    const first=await context.newPage(),second=await context.newPage();
    const url='http://127.0.0.1:'+server.address().port;
    await Promise.all([first,second].map(tab=>tab.goto(url)));
    await first.locator('body[data-motion=running]').waitFor();
    await second.evaluate(()=>localStorage.setItem('adam-scene-motion-paused','1'));
    await first.locator('body[data-motion=paused]').waitFor();
    await first.locator('#access-password').focus();
    await second.evaluate(()=>localStorage.removeItem('adam-scene-motion-paused'));
    assert.equal(await first.locator('body').getAttribute('data-motion'),'paused');
    await first.locator('#outside').focus();
    await first.locator('body[data-motion=running]').waitFor();
    await second.evaluate(()=>localStorage.setItem('adam-scene-motion-paused','1'));
    await first.locator('body[data-motion=paused]').waitFor();
    await second.evaluate(()=>localStorage.clear());
    await first.locator('body[data-motion=running]').waitFor();
    await context.close();console.log(width+' px: two-tab motion preference sync; focused password stays still.');
    const visitor=await browser.newContext({javaScriptEnabled:false,hasTouch:width<=390,viewport:{width,height:760}});
    await visitor.route('https://www.product-tower.com/**',route=>route.abort());
    const page=await visitor.newPage();
    const gate=url+'/public/';
    await page.goto(gate);
    assert(await page.locator('#access-password').isVisible());
    const preview=page.getByRole('link',{name:'See an example analysis'});
    assert((await preview.boundingBox()).height>=44);
    if(width<=390){
      assert((await page.locator('#access-language').boundingBox()).height>=44);
      await page.setViewportSize({width:844,height:390});
      assert((await preview.boundingBox()).height>=44);
      assert((await page.locator('#access-language').boundingBox()).height>=44);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.setViewportSize({width,height:760});
    }
    await preview.click();
    assert.equal(page.url(),gate+'preview.html');
    assert(await page.getByRole('heading',{name:'See what ADAM marks on a chart.'}).isVisible());
    assert(await page.getByText('Illustrative data · Not live market data',{exact:true}).isVisible());
    assert(await page.getByRole('img',{name:'Illustrative candlesticks and Volume Profile'}).isVisible());
    assert.equal(await page.locator('form, script, #access-password').count(),0);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    const fontSizes=await page.locator('svg text').evaluateAll(nodes=>nodes.map(node=>
      Number.parseFloat(getComputedStyle(node).fontSize)*node.getScreenCTM().a));
    assert(fontSizes.length>0&&fontSizes.every(size=>size>=12),width+'px: preview labels must render at 12 px or larger');
    assert(await page.getByText('Look at similar past setups',{exact:true}).isVisible());
    assert(await page.getByText('Draw liquidity zones',{exact:true}).isVisible());
    const checkReaction=async tr=>{
      const example=page.getByRole('region',{name:tr?'Mavi ok ne zaman çıkar?':'When does the blue arrow appear?'});
      assert.equal(await example.locator('figure:visible').count(),2);
      assert.equal(await example.locator('figcaption .'+(tr?'en':'tr')+'-only:visible').count(),0);
      const [before,after]=await example.locator('.tape').evaluateAll(charts=>charts.map(chart=>{
        const rect=sel=>chart.querySelector(sel)?.getBoundingClientRect();
        const box=chart.getBoundingClientRect(),band=rect('.zone'),wick=rect('.retest'),tip=rect('.tip');
        const offset=el=>el.left+el.width/2;
        const formed=rect('[style^="--bar:12;"]');
        return {
          band:[band.x-box.x,band.y-box.y,band.width,band.height].map(Math.round),
          aligned:Math.abs(offset(formed)-band.x)<1,
          tip:!!tip,wick:!!wick,
          marked:!!tip&&!!wick&&Math.abs(offset(tip)-offset(wick))<1&&
            Math.abs(tip.y+tip.height/2-wick.bottom)<1&&wick.bottom>band.y&&
            wick.bottom<band.bottom&&tip.y+28<=box.bottom
        };
      }));
      assert.deepEqual(before.band,after.band);
      assert(before.aligned&&after.aligned&&!before.tip&&!before.wick&&after.marked);
    };
    const checkLayers=async tr=>{
      const group=page.getByRole('group',{name:tr?'Örnek grafikte göster':'Show on the example chart'});
      const [both,band,volume]=[tr?'İkisi':'Both',tr?'Direnç':'Resistance',tr?'Hacim':'Volume']
        .map(name=>group.getByRole('radio',{name,exact:true}));
      const bars=page.locator('svg g[stroke] rect'), geometry=await bars.evaluateAll(nodes=>nodes.map(el=>el.outerHTML));
      assert.equal(geometry.length,13);
      const ink=page.locator('svg g.vp-ink'),area=page.locator('svg g.band-ink');
      const select=async option=>{if(width<=390)await option.tap();else await option.click();};
      const verify=async(selected,hasBand,hasVolume)=>{
        assert(await selected.isChecked());
        assert.equal(await area.isVisible(),hasBand);
        assert.equal(await ink.isVisible(),hasVolume);
        assert.equal(await page.locator('.note dl').isVisible(),hasVolume);
        assert.equal(await page.locator('#chart-description > span:visible').count(),1);
        assert.equal(await page.locator('#reading').innerText(),!hasBand?
          tr?'Hacim 102,10 civarında yoğunlaştı':'Most volume near 102.10':
          tr?'Kırılım teyit edilmedi':'Breakout not confirmed');
        assert.deepEqual(await bars.evaluateAll(nodes=>nodes.map(el=>el.outerHTML)),geometry);
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        assert.equal(page.url(),gate+'preview.html'+(tr?'#turkce':''));
      };
      for(const option of [both,band,volume])assert((await option.boundingBox()).height>=44);
      await verify(both,true,true);
      await page.emulateMedia({reducedMotion:'no-preference'});
      await select(band);await verify(band,true,false);
      assert.equal(await area.evaluate(el=>getComputedStyle(el).animationName),'reveal');
      await page.emulateMedia({reducedMotion:'reduce'});
      await select(volume);await verify(volume,false,true);
      assert.equal(await ink.evaluate(el=>getComputedStyle(el).animationName),'none');
      await volume.focus();await page.keyboard.press('ArrowLeft');await verify(band,true,false);
      await page.keyboard.press('ArrowLeft');await verify(both,true,true);
      console.log(width+' px '+(tr?'TR':'EN')+': password-free reading switches layers, preserves candles and honors reduced motion.');
    };
    const checkHelp=async tr=>{
      await checkLayers(tr);
      await checkReaction(tr);
      const help=page.locator('.guide section:visible details');
      const summary=help.locator('summary');
      const commands=help.locator('code:visible');
      assert.equal(await help.count(),1);
      assert.equal(await commands.count(),0);
      assert((await summary.boundingBox()).height>=44);
      const list=help.locator('dl');
      const expectOpen=async()=>{
        await list.waitFor({state:'visible'});
        assert(await help.evaluate(node=>node.open));
        assert.deepEqual(await commands.allTextContents(),tr?
          ['Gri alanları ve okları çiz','Griye değdi, neden ok yok?','VP neden yok?']:
          ['Show grey areas and arrows','Why is there no grey arrow?','Why is volume profile missing?']);
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        assert.equal(await page.locator('.guide details:visible code:visible').count(),3);
        assert.equal(page.url(),gate+'preview.html'+(tr?'#turkce':''));
      };
      const expectClosed=async()=>{
        assert.equal(await help.evaluate(node=>node.open),false,'help must actually be closed');
        await list.waitFor({state:'hidden'});
        assert.equal(await list.evaluate(node=>node.getClientRects().length),0,'closed help must have no layout boxes');
        assert.equal(await commands.count(),0);
      };
      // Test both paths independently. Touch must not rely on keyboard
      // focus, and keyboard activation must reach the visible summary.
      if(width<=390){
        await summary.tap();
        await expectOpen();
        await summary.tap();
        await expectClosed();
      }
      await summary.focus();
      assert(await summary.evaluate(node=>document.activeElement===node));
      await page.keyboard.press('Enter');
      await expectOpen();
      assert(await summary.evaluate(node=>document.activeElement===node));
      await page.keyboard.press('Space');
      await expectClosed();
    };
    await checkHelp(false);
    const checkTurkish=async()=>{
      assert.equal(page.url(),gate+'preview.html#turkce');
      assert(await page.getByRole('heading',{name:'Parolasız örnek analiz'}).isVisible());
      assert(await page.getByText('Temsili veriler · Canlı fiyat değil',{exact:true}).isVisible());
      assert(await page.getByRole('img',{name:'Örnek mum grafiği ve hacim profili',exact:true}).isVisible());
      assert(await page.getByRole('heading',{name:'Kırılım teyit edilmedi'}).isVisible());
      assert(await page.getByText('EQH/EQL çiz',{exact:true}).isVisible());
      assert(await page.getByText('102,10',{exact:true}).isVisible());
      assert(!await page.getByText('Draw liquidity zones',{exact:true}).isVisible());
      assert.equal(await page.locator('form, script, #access-password').count(),0);
      const layout=await page.evaluate(()=>{
        const chart=document.querySelector('svg').getBoundingClientRect();
        const labels=Array.from(document.querySelectorAll('svg text'));
        const [left,right]=labels.slice(-2).map(el=>el.getBoundingClientRect());
        return {inView:chart.top>=0&&chart.top<innerHeight&&chart.bottom>0,
          fits:document.documentElement.scrollWidth<=innerWidth&&left.right<right.left,
          readable:labels.every(node=>parseFloat(getComputedStyle(node).fontSize)*node.getScreenCTM().a>=12)};
      });
      assert.deepEqual(layout,{inView:true,fits:true,readable:true},width+'px: Turkish chart must open in view with readable labels');
    };
    await page.getByRole('link',{name:'Türkçe açıklama'}).click();
    await checkTurkish();
    await checkHelp(true);
    await page.getByRole('link',{name:'English',exact:true}).click();
    assert.equal(page.url(),gate+'preview.html');
    assert(await page.getByRole('heading',{name:'Breakout not confirmed'}).isVisible());
    await page.getByRole('link',{name:'Back to sign-in'}).click();
    assert.equal(page.url(),gate);
    assert(await page.locator('#access-password').isVisible());
    // Also verify the fragment used directly by the Turkish sign-in view.
    await page.goto(gate+'preview.html#turkce');
    await checkTurkish();
    await page.getByRole('link',{name:'Girişe dön'}).click();
    assert.equal(page.url(),gate);
    assert(await page.locator('#access-password').isVisible());
    await visitor.close();console.log(width+' px: password-free sample, accessible chart, Turkish note and return to sign-in.');
  }
}finally{await browser.close();server.close();}
