import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const code=await readFile('src/observatory.js','utf8');
const take=(a,b)=>{const i=code.indexOf(a),j=code.indexOf(b,i+1);assert(i>=0&&j>i);return code.slice(i,j);};
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1">
<link rel=stylesheet href='/src/observatory.css'><link rel=stylesheet href='/src/mission-shell.css'>
<header id=header><details id=mission-workspace hidden><summary>Çalışma alanı</summary><label>Gerçek ayar<input id=existing-setting type=checkbox></label></details></header>
<div id=chart-panel><button id=anchor>Grafik</button><canvas id=chart tabindex=0></canvas></div>
<details class=market-question><form id=question-form><label>Mesaj <input id=question-input></label><button>Sor</button></form><p id=question-answer role=status></p></details>
<dialog id=old-panel><p>Eski pencere</p></dialog>
<script type=module>
import {mountChartReadingDock} from '/src/chart-reading-dock.js';
import {readScanSymbolCoverage,formatScanSymbolCoverage} from '/src/adam-scan-symbol-coverage.js';
import {asksAdamScanCoverage,formatAdamScanCoverage} from '/src/adam-scan-coverage.js';
import {readAdamScanOrWorkspace,formatAdamScanSnapshot} from '/src/adam-scan-chat.js';
const byId=id=>document.getElementById(id),phrase=(en,tr)=>location.search==='?en'?en:tr,form=byId('question-form'),answer=byId('question-answer');
const missionShell={workspace:byId('mission-workspace')};
const existing=byId('existing-setting');
const chartReadingDock=mountChartReadingDock({chart:byId('chart-panel'),launcherAnchor:byId('anchor'),form,answer,phrase,getContext:()=>'BTC/USD · 5 dk'});
const tradeDesk={saveScanAudit:()=>{window.scanAuditSaved=true;return true;},adamScanSnapshot:()=>({total:167,interval:'5',canExportAudit:true,coverage:{checked:167,assessed:30,issues:46,expiredAssessments:91,pending:0},dataReasons:{context:34,candles:8,stale:4},confirmed:0,waiting:3,results:[],symbolStatus:[{symbol:'EUR/USD',source:'biquote',code:'context',contextDetail:'provider-limit'},{symbol:'BTC/USD',source:'Kraken',code:'checked'},{symbol:'XAU/USD',code:'not-started'},...Array.from({length:33},(_,i)=>({symbol:i===32?'XAG/USD':'FIXTURE-'+i,code:'context',contextDetail:i<20?'not-configured':'gaps',...(i===32?{contextEvidence:{interval:'H1',observed:23,required:24}}:{})}))]})};
const currentSymbol=()=>['BTC/USD'],loadedInterval='5',priceText=String;
let chartQuestion=null;
const present=(text,kind)=>{answer.textContent=text;chartReadingDock.response(kind);};
function renderChartAnswer(){
 ${take('  if(chartQuestion.scanInChat){','  if(chartQuestion.workspaceReply)')}
 if(chartQuestion.workspaceReply)present(chartQuestion.workspaceReply,'notice');
 else if(chartQuestion.intent==='levels'&&!chartQuestion.plot)present('Teyitli giriş yok. Üst zaman dilimi doğrulanmalı.','ready');
}
chartReadingDock.open({focus:false});
window.refreshDock=chartReadingDock.refresh;
form.addEventListener('submit',e=>{e.preventDefault();const input=byId('question-input').value;
 ${take('    const scanStatusScope=readScanSymbolCoverage(input);','    const action=chartReadingDock.workspace')}
});
const baseline=tradeDesk.adamScanSnapshot;
tradeDesk.adamScanSnapshot=()=>window.zeroCoverage?
 {total:167,interval:'5',coverage:window.zeroCoverage,confirmed:0,waiting:0,results:[]}:baseline();
window.sameControl=()=>byId('existing-setting')===existing;
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;if(path==='/')return res.setHeader('content-type','text/html; charset=utf8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.(?:js|css)$/.test(path))return res.writeHead(404).end();
 try{res.setHeader('content-type',path.endsWith('.css')?'text/css':'text/javascript').end(await readFile('.'+path));}catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:750},hasTouch:width<500,isMobile:width<500});page.setDefaultTimeout(6000);
  const issues=[];page.on('pageerror',error=>issues.push(error.message));
  // Use the real dock. Catch submissions before the scan-only fixture handler.
  for(const locale of ['tr','en']){
   await page.goto('http://127.0.0.1:'+server.address().port+'/?'+locale);
   await page.locator('body[data-ready=yes]').waitFor();
   const draft=page.locator('#question-input'),box=page.locator('#adam-slash-commands');
   const option=box.getByRole('option'),send=page.locator('#question-form button:not([type=button])');
   await page.evaluate(()=>{
    window.submissions=[];
    document.querySelector('#question-form').addEventListener('submit',e=>{
     e.preventDefault();e.stopImmediatePropagation();
     window.submissions.push(document.querySelector('#question-input').value);
    },true);
   });
   // Modified, composing and already handled keys must leave the draft and slash menu alone.
   const strayKeys=await page.evaluate(()=>{
    const input=document.getElementById('question-input'),menu=document.getElementById('adam-slash-commands');
    const dock=document.getElementById('chart-reading-dock'),changes=[];
    const selection=()=>input.getAttribute('aria-activedescendant');
    const cases=[['Enter','gri çiz'],['Enter','/gri'],['Escape','/gri'],['Escape','gri çiz'],
      ['ArrowDown','/'],['ArrowUp','/']];
    for(const flag of ['ctrlKey','altKey','metaKey','cancel','keyCode','isComposing','shiftKey']){
     for(const [key,value] of cases){
      if(dock.hidden)document.querySelector('.chart-reading-launch').click();
      input.focus();input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));
      if(menu.hidden===value.startsWith('/'))throw Error('missing editor state: '+value);
      const n=window.submissions.length,active=selection(),hidden=menu.hidden;
      const event=new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true,[flag]:flag==='keyCode'?229:true});
      if(flag==='cancel')event.preventDefault();
      input.dispatchEvent(event);
      const effect=n!==window.submissions.length?'sent':dock.hidden?'closed':input.value!==value?'picked':
       menu.hidden!==hidden?'menu':active!==selection()?'selection':event.defaultPrevented!==(flag==='cancel')?'consumed':'';
      if(effect)changes.push([flag,key,value,effect]);
     }
    }
    return changes;
   });
   assert.deepEqual(strayKeys,[],width+'px '+locale+' composer key isolation');
   const sent=[];
   await draft.fill('gri çiz');await draft.press('Escape');
   assert(await page.locator('#chart-reading-dock').isHidden());
   await page.locator('.chart-reading-launch').click();
   assert.equal(await draft.inputValue(),'gri çiz');
   await draft.fill('/gri');
   // A held Enter must only accept the draft, not send it on autorepeat.
   const grey=locale==='tr'?'gri':'Grey zones';
   await page.keyboard.down('Enter');
   assert.equal(await draft.inputValue(),grey);
   await page.keyboard.down('Enter');await page.keyboard.up('Enter');
   assert.deepEqual(await page.evaluate(()=>window.submissions),[]);
   assert.equal(await draft.inputValue(),grey);
   await draft.press('Enter');sent.push(grey);
   assert.deepEqual(await page.evaluate(()=>window.submissions),sent);

   await draft.fill('/fx');
   for(const flags of [{isComposing:true},{keyCode:229},{repeat:true}]){
    const blocked=await draft.evaluate((el,flags)=>{
     const event=new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true,...flags});
     el.dispatchEvent(event);return event.defaultPrevented;
    },flags);
    assert.equal(blocked,!!flags.repeat,'do not consume IME composition');
    assert.equal(await draft.inputValue(),'/fx');assert(await box.isVisible());
   }
   await draft.press('Tab');
   assert(await draft.evaluate(el=>document.activeElement!==el));
   await page.evaluate(()=>window.refreshDock());
   assert(await box.isHidden());assert.equal(await draft.getAttribute('aria-activedescendant'),null);
   await draft.focus();
   assert(await box.isVisible());assert.equal(await draft.inputValue(),'/fx');
   await draft.fill('/');await draft.press('ArrowDown');
   assert.equal(await draft.getAttribute('aria-activedescendant'),'adam-slash-option-1');
   await draft.press('Enter');assert.equal(await draft.inputValue(),grey);
   await draft.press('Shift+Enter');
   assert.equal(await draft.inputValue(),grey+'\n');
   assert.deepEqual(await page.evaluate(()=>window.submissions),sent);
   await draft.fill('/backtest');
   assert.equal(await option.count(),2);
   await draft.press('Escape');
   assert.equal(await draft.inputValue(),'/backtest');
   assert.deepEqual(await page.evaluate(()=>window.submissions),sent);
   for(const [key,tr,en] of [['gri','gri','Grey zones'],['vp','VP çiz','Show the volume profile'],
     ...['help','komutlar','ne-var'].map(key=>[key,'Komutları göster','Show commands']),
     ...['hacim-profili','volume-profile','volumeprofile'].map(key=>[key,'VP çiz','Show the volume profile']),
     ...['veri-kaynagi','data-source'].map(key=>[key,'Grafik verisi nereden geliyor?','Where does this chart data come from?']),
     ['backtest-preview','Geçmiş test ön izlemesi','Preview the backtest'],
     ['backtest-summary','Geçmiş test özeti','Backtest summary'],
     ['fx','FX çiz','Draw FX'],['ıct','ICT çiz','Draw ICT'],['analiz','Analiz et','Analyze'],
     ['snipe','gri','Grey zones'],['gray','gri','Grey zones'],['analyze','Analiz et','Analyze']]){
    const expected=locale==='tr'?tr:en;
    await draft.fill('/'+key);
    assert.equal(await option.count(),1,key);
    assert((await option.innerText()).endsWith(' · '+expected));
    assert(await send.isDisabled());
    if(sent.length%2)await option[width<500?'tap':'click']();else await draft.press('Enter');
    assert(await box.isHidden());assert.equal(await draft.inputValue(),expected);
    assert(await send.isEnabled());
    assert.deepEqual(await page.evaluate(()=>window.submissions),sent);
    await draft.press('Enter');sent.push(expected);
    assert.deepEqual(await page.evaluate(()=>window.submissions),sent);
   }
   await draft.fill('/gri');await draft.press('Escape');await draft.press('Enter');
   assert(await box.isHidden());assert.equal(await draft.inputValue(),'/gri');
   await draft.fill('/unknown');await draft.press('Enter');assert.equal(await option.count(),0);
   assert.deepEqual(await page.evaluate(()=>window.submissions),sent);
   await draft.fill('“/gri”');assert(await box.isHidden());
   await draft.fill('text /vp');assert(await box.isHidden());
   console.log(width+'px '+locale+': chart shortcuts draft first, submit once, Escape and unknown stay idle.');
   // Simulate a second tab with isolated, shared memory. Cancel the fixture's download.
   const results=await page.evaluate(async lang=>{
    const {mountAdamLocalReportPanel}=await import('/src/adam-local-report-panel.js');
    const {createAdamLocalStatReports}=await import('/src/adam-local-stat-reports.js');
    const phrase=(en,tr)=>lang==='en'?en:tr;
    let raw=null,stamp=900,downloads=0;
    const memory={getItem:()=>raw,setItem:(_,text)=>{raw=text;}};
    const make=()=>createAdamLocalStatReports(memory,{now:()=>stamp});
    const store=make(),other=make();
    const sample={kind:'counts',symbol:'BTC/USD',source:'Kraken',interval:5,
     measure:{firstOpen:300,lastClose:900,limit:2,checked:2,counts:{up:1,down:1,flat:0}}};
    const saveAgain=()=>{
     if(other.remove(other.list().rows[0].id).kind!=='removed')throw Error('fixture remove');
     stamp+=300;if(other.save(sample).kind!=='saved')throw Error('fixture save');
    };
    const catchCsv=e=>{if(e.target.matches('a[download]')){e.preventDefault();downloads++;}};
    const panel=mountAdamLocalReportPanel({document,store,phrase,formatTime:String});
    const root=panel.element,get=selector=>root.querySelector(selector);
    document.addEventListener('click',catchCsv,true);document.body.append(root);
    try{
     store.save(sample);panel.open();
     const remove=()=>get('[data-remove-report]').click(),csv=()=>get('li button').click();
     const status=()=>get('[role=status]').textContent;
     const staleNotice=()=>status().includes(phrase('changed or was removed','değişti veya kaldırıldı'))
      &&document.activeElement===get('summary');
     const initial=get('[data-remove-report]').textContent;
     remove();const asked=get('[data-remove-report]').textContent!==initial;
     saveAgain();const first=raw;remove();
     const staleDelete=raw===first&&get('small')?.textContent.endsWith('1200')&&staleNotice();
     if(!staleDelete)return {asked,staleDelete};
     remove();saveAgain();panel.refresh();
     const cancelled=get('[data-remove-report]').textContent===initial;
     saveAgain();const latest=raw;csv();
     const staleCsv=downloads===0&&latest===raw&&get('small').textContent.endsWith('1800')
      &&staleNotice();
     csv();const freshCsv=downloads===1&&latest===raw;
     remove();remove();
     return {asked,staleDelete,cancelled,staleCsv,freshCsv,removed:store.list().rows.length===0};
    }finally{document.removeEventListener('click',catchCsv,true);root.remove();}
   },locale);
   assert.deepEqual(results,{asked:true,staleDelete:true,cancelled:true,staleCsv:true,freshCsv:true,removed:true});
   console.log(width+'px '+locale+': stale delete and CSV refused, refresh resets confirmation, current actions work.');
  }
  await page.goto('http://127.0.0.1:'+server.address().port);await page.locator('body[data-ready=yes]').waitFor();
  const input=page.locator('#question-input'),answer=page.locator('#question-answer');
  const ask=async (text,expected)=>{await input.fill(text);await input.press('Enter');assert.match(await answer.innerText(),expected);};
  assert.equal(await page.locator('header#header #mission-workspace').isVisible(),false);
  for(const [key,label] of [['pending','Bekleyen'],['closed','Seansı kapalı'],['issues','Veri sorunu'],
    ['expiredAssessments','Süresi dolan değerlendirme'],['expiredSessions','Seans kontrolü gerekli'],['awaitingClose','Mum kapanışı bekliyor']]){
   await page.evaluate(field=>{window.zeroCoverage={checked:field==='pending'?0:167,assessed:0,pending:0,issues:0,[field]:167};},key);
   await ask('senaryo tara',/Güncel değerlendirme yok [(]0[/]167[)]/);
   const message=await answer.innerText();
   assert(message.includes(label+': 167'),message);
   assert.doesNotMatch(message,/teyitli senaryo yok|Kapanmış mumlara dayanır|Tetik bekliyor|liste geçici/i);
   assert.equal(await page.locator('dialog[open]').count(),0);
  }
  await page.evaluate(()=>{window.zeroCoverage=null;});
  await ask('senaryo tara',/30\/167 piyasa değerlendirildi/);
  assert.match(await answer.innerText(),/Teyitli: 0 · Tetik bekliyor: 3 · Veri sorunu: 46/);
  await ask('neden 30/167',/30\/167 piyasa değerlendirildi, 167 kontrol edildi/);
  assert.match(await answer.innerText(),/46 veri sorunu: Üst zaman dilimi eksik 34 · Eksik veya kesintili mumlar 8 · Güncel olmayan mumlar 4/);
  assert.match(await answer.innerText(),/Üst zaman dilimi ayrıntısı: doğrudan H1 yapılandırılmamış 20 · kaynak sınırı 1 · üst dilim geçmişi kesintili 13/);
  assert.doesNotMatch(await answer.innerText(),/TP|SL/);
  await page.getByRole('button',{name:'Tüm tarama kaydını indir',exact:true}).click();
  assert.equal(await page.evaluate(()=>window.scanAuditSaved),true);
  await ask('EURUSD tarama durumu',/EUR\/USD · biquote · üst zaman dilimi eksik · sağlayıcı sorgu sınırı/);
  await ask('taramada hangi semboller değerlendirilemedi',/EUR\/USD · üst zaman dilimi eksik/);
  assert.doesNotMatch(await answer.innerText(),/BTC|XAU|TP|SL/);
  await ask('XAGUSD tarama durumu',/H1: 23\/24 penceredeki kapanmış mum/);
  await ask('XAUUSD neden taranmadı',/XAU\/USD · bu taramada kontrol başlamadı/);
  await ask('BTCUSD tarama durumu',/BTC\/USD · Kraken · değerlendirildi/);
  await ask('grafik analizi',/Teyitli giriş yok/);
  await ask('çalışma alanını aç',/ayarları burada/);
  const node=page.locator('#chart-reading-dock #mission-workspace');
  assert.equal(await node.isVisible(),true);assert.equal(await page.evaluate(()=>window.sameControl()),true);
  await node.getByRole('checkbox',{name:'Gerçek ayar'}).check();assert.equal(await node.getByRole('checkbox').isChecked(),true);
  assert.equal(await page.locator('dialog[open]').count(),0);assert.deepEqual(issues,[]);
  await page.close();
 }
 console.log('ADAM cutover: actual composer and route, no legacy popup, scan counts preserved, workspace settings node reused at 320/390/1440.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
