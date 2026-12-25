import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {parseWorkspaceBackup} from '../src/workspace-backup.js';

const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const app=await readFile('src/observatory.js','utf8');
function code(start,end){
  const a=app.indexOf(start),b=app.indexOf(end,a+start.length);
  assert(a>=0&&b>a,start);
  return app.slice(a,b);
}
const html=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<details id="drawer" open><summary>Journal</summary><div id="controls"></div></details>
<select id="symbol" aria-label="Active symbol"><option>XAU/USD</option><option>ETH/USD</option><option>EUR/USD</option></select><button id="pin-symbol">Toggle gold favorite</button><button id="language">Toggle language</button><button id="chart-wide">Toggle wide chart</button><button id="height-down">Shorter</button><button id="height-up">Taller</button><button id="height-reset">Reset display</button><div id="chart-panel"></div>
<output id="favorite-status"></output><output id="status"></output><output id="favorites"></output>
<script type="module">
import {collectBackupArchives, makeWorkspaceBackup, parseWorkspaceBackup, maxWorkspaceBackupBytes, planWorkspacePreferencesRestore} from '/src/workspace-backup.js';
import {beginJournalRestore, readRestoreBackupFile, readRestorePreview, chooseRestoreScope, returnRestoreFocus, createBackupImportGate} from '/src/restore-scope.js';
import {restoreArchiveEntries, previewArchiveRestore, listArchiveEntries} from '/src/archive-store.js';
import {readReviewSettings,normalizeReviewSettings} from '/src/review-settings.js';
import {makeJournalBackup, mergeJournalBackup, mergePaperBackup} from '/src/journal-backup.js';
const tr=new URLSearchParams(location.search).get('lang')==='tr';
const byId=id=>document.getElementById(id),phrase=(en,t)=>tr?t:en;
const watchKey='adam-milky-way-watchlist-v1',chartDisplayKey='adam-chart-display-v1',reviewSettingsKey='adam-review-settings-v1';
const minChartHeight=280,maxChartHeight=1400;
let language=tr?1:0,chartHeight=null,wideChart=false;
let watchlist=JSON.parse(localStorage.getItem(watchKey)??'["XAU/USD","EUR/USD","BTC/USD"]');
const renderSymbols=()=>byId('favorites').textContent=watchlist.join(', ');
const chartPanel=byId('chart-panel'),stage={get offsetHeight(){return chartHeight??400;}};
const refreshLabels=renderSymbols,renderChartDisplay=()=>byId('chart-wide').setAttribute('aria-pressed',String(wideChart)),applyReviewPreferences=()=>{};
const updateWorkspaceShortcuts={setStatus:text=>byId('favorite-status').textContent=text};
const defaultWorkspaceFavorites=['XAU/USD','EUR/USD','BTC/USD'];
const currentSymbol=()=>[byId('symbol').value],knownWorkspaceSymbol=name=>['XAU/USD','EUR/USD','BTC/USD','ETH/USD'].includes(name);
const drawer=byId('drawer'),activeDrawer='journal',archives=new Map(),journal=[],journalPaperOutcomes={},backedUpPaperDecisions=[];
const readPaperDecisions=()=>[],ensureCurrentJournal=()=>{},allJournalOutcomes=()=>({}),journalControls=null;
let journalBackupStatus=null;
const setJournalBackupStatus=message=>{journalBackupStatus=message;byId('status').textContent=message?phrase(...message):'';};
const renderJournal=()=>{},tradeDesk={watchBackupSnapshot:()=>[]};
${code('function persistChartDisplay(field, previousWide) {','const compactChartViewport =')}
${code('function setChartHeight(height, persist = true) {','function closeChartFocus() {')}
${code("byId('chart-wide').addEventListener('click',","const compactChartExit=")}
${code('function prepareJournalRestore(', 'function installJournalControls(')}
${code("byId('pin-symbol').addEventListener('click',", "byId('lock-terminal').addEventListener('click',")}
const controls=installWorkspaceBackup(byId('controls'),createBackupImportGate());
controls.workspaceExport.id='export-workspace';controls.workspaceExport.textContent='Export';
renderSymbols();document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://fixture').pathname;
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
      const open=async()=>{const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error')console.log(e.text());});
        await p.goto('http://127.0.0.1:'+server.address().port+'/?lang='+(tr?'tr':'en'));
        await p.locator('body[data-ready=yes]').waitFor({timeout:6000});return p;};
      const peer=await open();
      const page=await open();
      const trigger=page.getByRole('button',{name:'Export',exact:true});
      const status=page.locator('#status');
      const download=async()=>{
        await page.locator('#export-workspace:not(:disabled)').waitFor({timeout:6000});
        const [saved]=await Promise.all([page.waitForEvent('download',{timeout:6000}),trigger.click()]);
        assert.equal(saved.suggestedFilename(),'adam-milky-way-workspace.json');
        const prefs=parseWorkspaceBackup(await readFile(await saved.path(),'utf8')).preferences;
        await page.locator('#export-workspace:not(:disabled)').waitFor({timeout:6000});
        return prefs;
      };
      const initial=await download();
      assert.deepEqual(initial.favorites,['XAU/USD','EUR/USD','BTC/USD']);
      assert.equal(initial.language,tr?'tr':'en');
      assert.deepEqual(initial.chartDisplay,{height:null,wide:false});
      await peer.getByRole('button',{name:'Toggle gold favorite'}).click();
      await peer.getByRole('button',{name:'Toggle language'}).click();
      await peer.getByRole('button',{name:'Toggle wide chart'}).click();
      const newer=await download();
      assert.deepEqual(newer.favorites,['EUR/USD','BTC/USD'],'backup must use the favorites saved by the other tab');
      assert.equal(newer.language,tr?'en':'tr');
      assert.deepEqual(newer.chartDisplay,{height:null,wide:true});
      assert.equal(await page.locator('#favorites').textContent(),'XAU/USD, EUR/USD, BTC/USD','export is read-only');
      const pin=tab=>tab.getByRole('button',{name:'Toggle gold favorite'});
      const selectSymbol=(tab,value)=>tab.getByRole('combobox',{name:'Active symbol'}).selectOption(value);
      await selectSymbol(page,'ETH/USD');
      await pin(page).click();
      assert.deepEqual((await download()).favorites,['EUR/USD','BTC/USD','ETH/USD'],
        'a stale tab adding ETH must not resurrect XAU removed in the other tab');
      await selectSymbol(peer,'EUR/USD');
      await pin(peer).click();
      assert.deepEqual((await download()).favorites,['BTC/USD','ETH/USD'],
        'removing EUR from the peer must not drop ETH added in the other tab');
      await selectSymbol(page,'EUR/USD');
      await pin(page).click();
      assert.match(await page.locator('#favorite-status').textContent(),tr?/başka sekmede/:/another tab/);
      assert.deepEqual((await download()).favorites,['BTC/USD','ETH/USD'],
        'the first stale same-symbol click must not flip the new membership');
      await pin(page).click();
      assert.deepEqual((await download()).favorites,['BTC/USD','ETH/USD','EUR/USD']);
      await selectSymbol(page,'XAU/USD');
      const display=()=>peer.evaluate(()=>JSON.parse(localStorage.getItem('adam-chart-display-v1')));
      const wide=tab=>tab.getByRole('button',{name:'Toggle wide chart'});
      const taller=tab=>tab.getByRole('button',{name:'Taller'});
      const reset=tab=>tab.getByRole('button',{name:'Reset display'});
      await reset(peer).click();
      await taller(peer).click();
      await wide(page).click();
      assert.deepEqual(await display(),{height:500,wide:true},
        'wide toggle in an old tab must preserve the height saved by another tab');
      await taller(peer).click();
      assert.deepEqual(await display(),{height:600,wide:true},
        'height changes must preserve a newer saved wide preference');
      await wide(peer).click();
      assert.match(await peer.locator('#favorite-status').textContent(),tr?/başka sekmede/:/another tab/);
      assert.equal(await wide(peer).getAttribute('aria-pressed'),'true');
      assert.deepEqual(await display(),{height:600,wide:true});
      await wide(peer).click();
      assert.deepEqual(await display(),{height:600,wide:false});
      await reset(page).click();
      assert.deepEqual(await display(),{height:null,wide:false},'explicit reset may reset both');
      const attempted=[];
      page.on('download',d=>attempted.push(d.suggestedFilename()));
      await page.evaluate(()=>{
        const write=Storage.prototype.setItem;
        window.restoreFixtureWrites=()=>{Storage.prototype.setItem=write;};
        Storage.prototype.setItem=function(key,value){
          if(key==='adam-milky-way-watchlist-v1')throw new DOMException('fixture blocked','QuotaExceededError');
          return write.call(this,key,value);
        };
      });
      await page.getByRole('button',{name:'Toggle gold favorite'}).click();
      await trigger.click();
      await status.filter({hasText:tr?/kaydedilmemiş ayar/:/unsaved settings/}).waitFor({timeout:6000});
      assert.match(await page.locator('#favorite-status').textContent(),tr?/kaydedilemedi/:/not saved/);
      assert.deepEqual(attempted,[],'a local failed save must not silently become a backup of different data');
      await page.evaluate(()=>window.restoreFixtureWrites());
      await page.getByRole('button',{name:'Toggle gold favorite'}).click();
      assert.deepEqual((await download()).favorites,['BTC/USD','ETH/USD','EUR/USD','XAU/USD']);
      await page.evaluate(()=>{
        const write=Storage.prototype.setItem;
        Storage.prototype.setItem=function(key,value){
          if(key==='adam-chart-display-v1'){
            Storage.prototype.setItem=write;
            throw new DOMException('fixture blocked','QuotaExceededError');
          }
          return write.call(this,key,value);
        };
      });
      await taller(page).click();
      assert.match(await page.locator('#favorite-status').textContent(),tr?/kaydedilemedi/:/not saved/);
      await wide(page).click();
      assert.deepEqual(await peer.evaluate(()=>JSON.parse(localStorage.getItem('adam-chart-display-v1'))),{height:null,wide:true},
        'a successful wide change must not commit an unsaved local height');
      const received=attempted.length;
      await trigger.click();
      await status.filter({hasText:tr?/kaydedilmemiş ayar/:/unsaved settings/}).waitFor({timeout:6000});
      assert.equal(attempted.length,received,'writing one field must not clear a failed save for the other field');
      await taller(page).click();
      assert.deepEqual((await download()).chartDisplay,{height:600,wide:true});
      assert.deepEqual(errors,[]);
      await context.close();
    }
    console.log('Native chart display controls preserve independent saved settings across tabs at '+width+'px.');
    console.log('Native favorite clicks preserve newer additions and removals across tabs at '+width+'px.');
    console.log('Workspace download uses current saved preferences and refuses unsaved local changes at '+width+'px.');
  }
}finally{await browser.close();server.close();}
