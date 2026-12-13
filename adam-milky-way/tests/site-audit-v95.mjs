import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {prepareTerminalBoot,bustTerminalAssets,terminalLanguage,releaseVersion} from '../src/release.js';
import {terminalEntryRoute} from '../src/entry-route.js';
import {notificationCapability,createPersonalClient,mergePersonalWatches,validatePersonalFeed} from '../src/personal-workspace.js';
import {sanitizeWorkspacePreferences,planWorkspacePreferencesRestore} from '../src/workspace-backup.js';
import {freezeTradePlan} from '../src/trade-follow.js';

const shell='<html><head><link href="./src/observatory.css?v=31" rel="stylesheet"></head><body><script src="src/observatory.js?v=31"></script></body></html>';
const tiny='not a document';
test('S01 explicit Turkish takes precedence over browser locale',()=>assert.equal(terminalLanguage('tr','en-US'),'tr'));
test('S02 explicit English takes precedence over browser locale',()=>assert.equal(terminalLanguage('en','tr-TR'),'en'));
test('S03 unsupported saved language uses Turkish browser locale',()=>assert.equal(terminalLanguage('de','tr-TR'),'tr'));
test('S04 unknown locale uses English before unlock',()=>assert.equal(terminalLanguage(null,'es'),'en'));
test('S05 old terminal JS revision is replaced',()=>assert.match(bustTerminalAssets(shell,releaseVersion),new RegExp('observatory.js\\?v='+releaseVersion)));
test('S06 old terminal CSS revision is replaced',()=>assert.match(bustTerminalAssets(shell,releaseVersion),new RegExp('observatory.css\\?v='+releaseVersion)));
test('S07 external URL is not silently rewritten',()=>assert.equal(bustTerminalAssets('<script src="https://other.invalid/src/observatory.js?v=1"></script>'),
  '<script src="https://other.invalid/src/observatory.js?v=1"></script>'));
test('S08 malformed asset revision is rejected',()=>assert.throws(()=>bustTerminalAssets(shell,'../bad'),/invalid release version/));
test('S09 invalid HTML remains unchanged instead of creating a partial shell',()=>assert.equal(prepareTerminalBoot(tiny),tiny));
test('S10 translated loading shell is inserted once',()=>{
 const page=prepareTerminalBoot(shell,{turkish:true});assert.match(page,/Grafik açılıyor/);assert.equal(prepareTerminalBoot(page,{turkish:true}),page);
});
test('S11 ordinary chart deep link never opens a blocking chooser',()=>assert.deepEqual(terminalEntryRoute('#terminal',['journal']),
 {desk:false,chart:true,drawer:null}));
test('S12 approved drawer links do not open unrelated trade desk',()=>assert.deepEqual(terminalEntryRoute('#journal',['journal']),
 {desk:false,chart:false,drawer:'journal'}));
test('S13 unknown drawer anchors do not jump to an arbitrary panel',()=>assert.equal(terminalEntryRoute('#random',['journal']).drawer,null));
const mockKey='B'+'a'.repeat(86);
test('S14 private server advertised disabled cannot request permission',()=>assert.equal(notificationCapability({enabled:false,publicKey:mockKey}),null));
test('S15 unverified capability does not accept a truthy string as enabled',()=>assert.equal(notificationCapability({enabled:'true',publicKey:mockKey}),null));
test('S16 broken notification public key leaves feature disabled',()=>assert.equal(notificationCapability({enabled:true,publicKey:mockKey+'!'}),null));
test('S17 verified format can enable the consent button',()=>assert.deepEqual(notificationCapability({enabled:true,publicKey:mockKey}),{publicKey:mockKey}));
test('S18 private HTTP endpoints and embedded credentials are refused',()=>{
 const key='a'.repeat(40);assert.throws(()=>createPersonalClient('http://a.invalid',key),/setup/);
 assert.throws(()=>createPersonalClient('https://user:secret@a.invalid',key),/setup/);
});
test('S19 private service cannot redirect its authorized request',async()=>{
 const key='a'.repeat(40);
 const client=createPersonalClient('https://relay.invalid',key,async (url,options)=>{
   assert.equal(url.origin,'https://relay.invalid');assert.equal(options.redirect,'error');
   assert.equal(options.credentials,'omit');assert.equal(options.cache,'no-store');
   return Response.json({revision:0,items:[]});
 });
 assert.deepEqual(await client.watch(),{revision:0,items:[]});
});
test('S20 site connection secret never becomes portable workspace preference',()=>{
 assert.deepEqual(sanitizeWorkspacePreferences({language:'tr',token:'private',server:'hidden',favorites:['BTC/USD']}),{language:'tr',favorites:['BTC/USD']});
});
test('S21 device language is not overwritten when importing preferences',()=>{
 assert.deepEqual(planWorkspacePreferencesRestore({language:'en'},{hasLanguage:true}),{patch:{},skipped:['language']});
});
test('S22 private watch merge preserves an already-followed lane',()=>{
 const data=entry=>({savedAt:1800000000,plan:freezeTradePlan('BTC/USD','5',{source:'Kraken',closedAt:1800000000,mode:'breakout',direction:1,entry,stop:95,target:112})});
 const result=mergePersonalWatches([data(100)],[data(101)]);
 assert.equal(result.items[0].plan.entry,100);assert.equal(result.changed,0);assert.equal(result.skipped,1);
});
test('S23 broker sample does not use a future candle',()=>{
 const series=[[1800000000,100,102,99,101]];
 assert.throws(()=>validatePersonalFeed({source:'MT5',symbol:'XAU/USD',interval:5,brokerSymbol:'XAUUSDm',series},
  'XAU/USD','5',1800000200),/feed/);
});
test('S24 new trigger pin cannot inherit an old journal risk band',()=>{
 const app=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
 assert.match(app,/const activeLevels = fixed\?\(approved\?fixed:null\)/);
 const handoff=app.slice(app.indexOf('  openChart:(name,interval,mode,frozen,origin)=>{'),
   app.indexOf('  formatPrice:priceText,formatTime:timeLabel,followHorizon:'));
 assert.match(handoff,/activeTrackId='';\s*frozenTradePlan=frozen\?freezeTradePlan[\s\S]*?:null;/);
 const desk=readFileSync(new URL('../src/trade-desk.js',import.meta.url),'utf8');
 assert.match(desk,/if\(finished\)openChart\(plan.symbol,plan.interval\);/);
 assert.match(desk,/else openChart\(plan.symbol,plan.interval,plan.mode,plan,mode\);/);
});
test('S25 a private server capability is checked before requesting browser permission',()=>{
 const s=readFileSync(new URL('../src/personal-workspace.js',import.meta.url),'utf8');
 const click=s.slice(s.indexOf("notifications.addEventListener('click'"),s.indexOf("off.addEventListener('click'"));
 assert.match(click,/!pushReady.*return/);assert.match(click,/Notification\.requestPermission/);
 assert.doesNotMatch(click,/await sendClient\.push/);
});
