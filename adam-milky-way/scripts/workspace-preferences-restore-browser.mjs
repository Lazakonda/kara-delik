import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {makeWorkspaceBackup} from '../src/workspace-backup.js';
import {makeJournalBackup} from '../src/journal-backup.js';

const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const app=await readFile('src/observatory.js','utf8');
function code(start,end){
  const a=app.indexOf(start),b=app.indexOf(end,a+start.length);
  assert(a>=0&&b>a,start);
  return app.slice(a,b);
}
const html=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<details id="drawer" open><summary>Journal</summary><div id="controls"></div></details>
<button id="pin-symbol">Toggle gold favorite</button><button id="language">Toggle language</button>
<output id="status"></output><output id="favorites"></output><output id="current-language"></output>
<script type="module">
import {makeWorkspaceBackup, parseWorkspaceBackup, maxWorkspaceBackupBytes, planWorkspacePreferencesRestore} from '/src/workspace-backup.js';
import {beginJournalRestore, readRestoreBackupFile, readRestorePreview, chooseRestoreScope, returnRestoreFocus, createBackupImportGate} from '/src/restore-scope.js';
import {restoreArchiveEntries, previewArchiveRestore} from '/src/archive-store.js';
import {mergeJournalBackup, mergePaperBackup} from '/src/journal-backup.js';
const tr=new URLSearchParams(location.search).get('lang')==='tr';
const byId=id=>document.getElementById(id),phrase=(en,t)=>tr?t:en;
const watchKey='adam-milky-way-watchlist-v1',chartDisplayKey='adam-chart-display-v1',reviewSettingsKey='adam-review-settings-v1';
let language=tr?1:0,chartHeight=null,wideChart=false;
let watchlist=JSON.parse(localStorage.getItem(watchKey)??'["XAU/USD","EUR/USD","BTC/USD"]');
const renderSymbols=()=>byId('favorites').textContent=watchlist.join(', ');
const refreshLabels=()=>{renderSymbols();byId('current-language').textContent=language?'tr':'en';},renderChartDisplay=()=>{},applyReviewPreferences=()=>{};
const defaultWorkspaceFavorites=['XAU/USD','EUR/USD','BTC/USD'],updateWorkspaceShortcuts={};
const currentSymbol=()=>['XAU/USD'],knownWorkspaceSymbol=name=>['XAU/USD','EUR/USD','BTC/USD','ETH/USD'].includes(name);
const drawer=byId('drawer'),activeDrawer='journal',archives=new Map(),journal=[],journalPaperOutcomes={},backedUpPaperDecisions=[];
const readPaperDecisions=()=>[],ensureCurrentJournal=()=>{},allJournalOutcomes=()=>({}),journalControls=null;
const setJournalBackupStatus=message=>{byId('status').textContent=message?phrase(...message):'';};
const renderJournal=()=>{},tradeDesk={};
${code('function prepareJournalRestore(', 'function installJournalControls(')}
${code("byId('pin-symbol').addEventListener('click',", "byId('lock-terminal').addEventListener('click',")}
const controls=installWorkspaceBackup(byId('controls'),createBackupImportGate());
controls.workspaceImport.id='restore-workspace';controls.workspaceImport.textContent='Import';
renderSymbols();document.body.dataset.ready='yes';
</script>`;
const resumeCode=app.slice(app.indexOf('function rememberWorkspace('),app.indexOf('let marketFilter'));
assert(resumeCode.includes('function restoreWorkspace()'));
const resumeFixture=`<!doctype html><meta name=viewport content="width=device-width,initial-scale=1">
<h1 id="terminal">Chart</h1><select id="lens"></select><input id="broker-archive-name" value="Prior local broker">
<button id="save">Remember selected chart</button><output id="selected"></output>
<script type="module">
import {mountChartPeriods} from '/src/chart-periods.js';
import {loadWorkspace,saveWorkspace,mountWorkspaceShortcuts} from '/src/workspace-shortcuts.js';
const byId=id=>document.getElementById(id),tr=new URLSearchParams(location.search).get('lang')==='tr';
const phrase=(en,t)=>tr?t:en,knownWorkspaceSymbol=name=>name==='XAU/USD';
const instrumentsByName=new Map([['XAU/USD',{group:2,symbol:3}]]),reduced={matches:true};
let lastWorkspace=loadWorkspace(localStorage,knownWorkspaceSymbol),groupIndex=0,symbolIndex=0;
const selectInstrument=instrument=>byId('selected').textContent=instrument.group+'|'+instrument.symbol+'|'+byId('lens').value+'|'+byId('broker-archive-name').value;
mountChartPeriods(byId('lens'));
const updateWorkspaceShortcuts=mountWorkspaceShortcuts(byId('terminal'),{restore:restoreWorkspace,favorites:()=>{},release:'fixture'});
${resumeCode}
updateWorkspaceShortcuts(phrase,lastWorkspace);
byId('save').onclick=()=>rememberWorkspace('XAU/USD',byId('lens').value,'');
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://fixture').pathname;
  if(path==='/resume')return res.setHeader('Content-Type','text/html; charset=utf-8').end(resumeFixture);
  if(path==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
  if(!/^\/src\/[a-z0-9.-]+\.js$/.test(path))return res.writeHead(404).end();
  try{return res.setHeader('content-type','text/javascript').end(await readFile('.'+path));}
  catch{return res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
  for(const width of [320,390,1440]){
    for(const tr of [true,false]){
      const context=await browser.newContext({viewport:{width,height:740},hasTouch:width<500,isMobile:width<500});
      const errors=[];
      const open=async()=>{const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
        await p.goto('http://127.0.0.1:'+server.address().port+'/?lang='+(tr?'tr':'en'));
        await p.locator('body[data-ready=yes]').waitFor({timeout:6000});return p;};
      const peer=await open();
      const pin=peer.getByRole('button',{name:'Toggle gold favorite'});
      await pin.click();await pin.click(); // Persist the normal default list through ordinary controls.
      const page=await open();
      const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('adam-milky-way-watchlist-v1')));
      const file={name:'workspace.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(
        makeWorkspaceBackup(makeJournalBackup([],{}),[],undefined,{favorites:['XAU/USD','ETH/USD']})))};
      const dialog=page.getByRole('dialog'),picker=page.locator('input[type=file]'),status=page.locator('#status');
      const preview=async()=>{await picker.setInputFiles(file);await dialog.waitFor({timeout:6000});};
      const restore=async()=>{
        const trigger=page.getByRole('button',{name:'Import',exact:true});
        assert(await trigger.isDisabled(),'native import remains locked during preview');
        await dialog.getByRole('button',{name:tr?'Seçilenleri yükle':'Restore selected'}).click();
        // The previous status can stay visible while this IndexedDB step is pending.
        await page.waitForFunction(()=>!document.getElementById('restore-workspace').disabled,null,{timeout:6000});
        await status.filter({hasText:tr?/günlük kaydı/:/journal entries/}).waitFor({timeout:6000});
      };
      assert.deepEqual(await saved(),['EUR/USD','BTC/USD','XAU/USD']);
      const malformed=Buffer.concat([file.buffer.subarray(0,-1),Buffer.from(',"fixture":"'),Buffer.from([255]),Buffer.from('"}')]);
      await picker.setInputFiles({...file,buffer:malformed});
      await status.filter({hasText:/UTF-8/}).waitFor({timeout:6000});
      assert(!await dialog.isVisible(),'invalid UTF-8 must never reach the restore preview');
      assert.deepEqual(await saved(),['EUR/USD','BTC/USD','XAU/USD'],'damaged file changes no favorites');
      assert(!await page.getByRole('button',{name:'Import',exact:true}).isDisabled());

      // Cancel the ordinary native read once, then exercise the same picker again.
      await page.evaluate(()=>{
        const native=FileReader.prototype.readAsArrayBuffer;
        FileReader.prototype.readAsArrayBuffer=function(...args){
          FileReader.prototype.readAsArrayBuffer=native;
          this.addEventListener('abort',()=>document.body.dataset.fileReadAborted='yes',{once:true});
          native.apply(this,args);
          document.getElementById('drawer').dispatchEvent(new Event('journal-preview-leave'));
        };
      });
      await picker.setInputFiles(file);
      await page.locator('body[data-file-read-aborted=yes]').waitFor({timeout:6000});
      assert(!await dialog.isVisible());
      assert(!await page.getByRole('button',{name:'Import',exact:true}).isDisabled());
      await preview();
      await pin.click(); // A newer explicit removal must survive the older restore.
      assert.deepEqual(await saved(),['EUR/USD','BTC/USD']);
      await restore();
      assert.deepEqual(await saved(),['EUR/USD','BTC/USD'],'older preview must not re-add the removed favorite');
      assert.equal(await page.locator('#favorites').textContent(),'EUR/USD, BTC/USD');
      assert.match(await status.textContent(),tr?/Favoriler önizlemeden sonra değişti/:/Favorites changed after preview/);
      await preview();
      await peer.getByRole('button',{name:'Toggle language'}).click();
      await restore(); // A different, unselected preference cannot invalidate a refreshed favorites preview.
      assert.deepEqual(await saved(),['EUR/USD','BTC/USD','XAU/USD','ETH/USD']);
      assert.doesNotMatch(await status.textContent(),tr?/Favoriler önizlemeden sonra değişti/:/Favorites changed after preview/);
      assert.equal(await page.evaluate(()=>localStorage.getItem('adam-language')),tr?'en':'tr');
      // A failed native language toggle leaves a current-session preference.
      // Import can still apply a different setting without overwriting it.
      await page.evaluate(()=>{
        localStorage.removeItem('adam-language');
        const original=Storage.prototype.setItem;
        Storage.prototype.setItem=function(key,value){
          if(key==='adam-language'){Storage.prototype.setItem=original;throw new DOMException('fixture blocked','QuotaExceededError');}
          return original.call(this,key,value);
        };
      });
      await page.getByRole('button',{name:'Toggle language'}).click();
      assert.equal(await page.locator('#current-language').textContent(),tr?'en':'tr');
      await picker.setInputFiles({...file,buffer:Buffer.from(JSON.stringify(
        makeWorkspaceBackup(makeJournalBackup([],{}),[],undefined,{language:tr?'tr':'en',chartDisplay:{height:430,wide:true}})))});
      await dialog.waitFor({timeout:6000});
      await restore();
      assert.equal(await page.locator('#current-language').textContent(),tr?'en':'tr');
      assert.equal(await page.evaluate(()=>localStorage.getItem('adam-language')),null);
      assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('adam-chart-display-v1'))),{height:430,wide:true});
      assert.match(await status.textContent(),tr?/Kaydedilmemiş yerel tercihler korundu/:/Unsaved local preferences kept/);
      await page.goto('http://127.0.0.1:'+server.address().port+'/resume?lang='+(tr?'tr':'en'));
      await page.locator('body[data-ready=yes]').waitFor();
      for(const [interval,label] of [['480',tr?'8 sa':'8 h'],['1440',tr?'1 gün':'1 day']]){
        await page.locator('#lens').selectOption(interval);
        await page.locator('#save').click();
        await page.reload();await page.locator('body[data-ready=yes]').waitFor();
        await page.getByRole('button',{name:(tr?'Devam et: ':'Resume ')+'XAU/USD · '+label,exact:true}).click();
        assert.equal(await page.locator('#selected').textContent(),'2|3|'+interval+'|');
      }
      assert.deepEqual(errors,[]);
      await context.close();
    }
    console.log('Native backup read aborts when its preview panel is left, then retries at '+width+'px.');
    console.log('8h and daily workspace resume after reload in both languages at '+width+'px.');
    console.log('Workspace restore cannot resurrect a favorite removed in another tab after preview at '+width+'px.');
  }
}finally{await browser.close();server.close();}
