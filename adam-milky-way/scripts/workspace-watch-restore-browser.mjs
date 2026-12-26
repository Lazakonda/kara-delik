import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {makeWorkspaceBackup} from '../src/workspace-backup.js';
import {freezeTradePlan} from '../src/trade-follow.js';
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
<div id="watch-anchor"></div><div id="watch-host"></div>
<output id="status"></output><output id="favorites"></output>
<script type="module">
import {makeWorkspaceBackup, parseWorkspaceBackup, maxWorkspaceBackupBytes, planWorkspacePreferencesRestore} from '/src/workspace-backup.js';
import {beginJournalRestore, readRestoreBackupFile, readRestorePreview, chooseRestoreScope, returnRestoreFocus, createBackupImportGate} from '/src/restore-scope.js';
import {restoreArchiveEntries, previewArchiveRestore} from '/src/archive-store.js';
import {mergeJournalBackup, mergePaperBackup} from '/src/journal-backup.js';
import {createTradeWatchStore,mountTradeWatch} from '/src/trade-watch.js';
import {freezeTradePlan} from '/src/trade-follow.js';
const tr=new URLSearchParams(location.search).get('lang')==='tr';
const byId=id=>document.getElementById(id),phrase=(en,t)=>tr?t:en;
const instrumentsByName=new Map([['BTC/USD',true],['ETH/USD',true],['SOL/USD',true]]);
const watchKey='adam-milky-way-watchlist-v1',chartDisplayKey='adam-chart-display-v1',reviewSettingsKey='adam-review-settings-v1';
const knownWorkspaceSymbol=s=>instrumentsByName.has(s);
Date.now=()=>1740000900000;
const store=createTradeWatchStore();
const plan=s=>freezeTradePlan(s,'5',{source:'Kraken',closedAt:1740000000,mode:'breakout',direction:1,entry:100,stop:95,target:112},12);
window.watchFixture={
  seed:()=>store.add(plan('BTC/USD'),1740000010),
  saveOutcome:()=>{const active=store.read().find(r=>!r.lastOutcome);return store.record(new Map([[active.key,{
    status:'target',checkedAt:1740000900,outcomeTime:1740000600,triggerTime:1740000300,triggerPrice:102,observed:3}]]));},
  saved:()=>store.backupSnapshot().map(r=>[r.plan.symbol,r.lastOutcome?.status??null]),
};
const drawer=byId('drawer'),activeDrawer='journal',archives=new Map(),journal=[],journalPaperOutcomes={},backedUpPaperDecisions=[];
const readPaperDecisions=()=>[],ensureCurrentJournal=()=>{},allJournalOutcomes=()=>({}),journalControls=null;
const setJournalBackupStatus=message=>{byId('status').textContent=message?phrase(...message):'';};
const renderJournal=()=>{};
const watch=mountTradeWatch(document,{phrase,anchor:byId('watch-anchor'),host:byId('watch-host'),
 load:async()=>[],openChart:()=>{},formatPrice:String,formatTime:String});
watch.show(true);window.watchFixture.select=()=>watch.showSaved(plan('BTC/USD'));
const tradeDesk={restoreWatch:watch.restore,watchBackupSnapshot:watch.backupSnapshot};
${code('function prepareJournalRestore(', 'function installJournalControls(')}
const controls=installWorkspaceBackup(byId('controls'),createBackupImportGate());
controls.workspaceImport.id='restore-workspace';controls.workspaceImport.textContent='Import';
document.body.dataset.ready='yes';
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
      const open=async()=>{const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
        await p.goto('http://127.0.0.1:'+server.address().port+'/?lang='+(tr?'tr':'en'));
        await p.locator('body[data-ready=yes]').waitFor({timeout:6000});return p;};
      const peer=await open();
      const page=await open();
      const saved=()=>page.evaluate(()=>window.watchFixture.saved());
      const at=1740000000, plan=s=>freezeTradePlan(s,'5',{source:'Kraken',closedAt:at,mode:'breakout',direction:1,entry:100,stop:95,target:112},12);
      const plans=['BTC/USD','ETH/USD'].map(s=>({plan:plan(s),savedAt:at+10}));
      const file={name:'workspace.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(
        makeWorkspaceBackup(makeJournalBackup([],{}),[],undefined,undefined,plans)))};
      const dialog=page.getByRole('dialog'),picker=page.locator('input[type=file]'),status=page.locator('#status');
      const preview=async()=>{await picker.setInputFiles(file);await dialog.waitFor({timeout:6000});};
      const restore=async()=>{
        assert(await page.getByRole('button',{name:'Import',exact:true}).isDisabled());
        await dialog.getByRole('button',{name:tr?'Seçilenleri yükle':'Restore selected'}).click();
        await page.waitForFunction(()=>!document.getElementById('restore-workspace').disabled,null,{timeout:6000});
        return await status.textContent();
      };
      assert.equal((await peer.evaluate(()=>window.watchFixture.seed())).kind,'saved');
      assert.deepEqual(await saved(),[['BTC/USD',null]]);
      await preview();
      assert.equal(await peer.evaluate(()=>window.watchFixture.select()),true);
      await peer.getByRole('button',{name:(tr?'Takipten çıkar: ':'Remove from watch list: ')+'BTC/USD',exact:true}).click();
      assert.deepEqual(await saved(),[]);
      const changed=tr?/Takip listesi önizlemeden sonra değişti/:/Watch list changed after preview/;
      const stale=await restore();
      assert.deepEqual(await saved(),[],'older preview must not re-add the removed scenario');
      assert.match(stale,changed);
      assert.equal((await peer.evaluate(()=>window.watchFixture.seed())).kind,'saved');
      await preview();
      assert.equal(await peer.evaluate(()=>window.watchFixture.saveOutcome()),true);
      assert.match(await restore(),changed);
      assert.deepEqual(await saved(),[['BTC/USD','target']],'later outcome must survive and stale additions must wait');
      await preview();
      assert.doesNotMatch(await restore(),changed);
      assert.deepEqual(await saved(),[['ETH/USD',null],['BTC/USD','target']]);
      assert.deepEqual(errors,[]);
      await context.close();
    }
    console.log('Workspace restore preserves a watch removal and later outcome across browser tabs at '+width+'px.');
  }
}finally{await browser.close();server.close();}
