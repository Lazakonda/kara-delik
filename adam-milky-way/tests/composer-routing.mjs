import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {parseQuickCommand} from '../src/quick-reading.js';
import {interpretContextual,planContextualFollowup} from '../src/contextual-intents.js';
import {planComposerRequest} from '../src/composer-planner.js';
import {answerGroundedQuestion} from '../src/grounded-questions.js';
import {comparisonIntent} from '../src/quick-comparison.js';
const source=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const route=source.slice(source.indexOf('function submitQuickReading('),source.indexOf('function renderQuickReading('));
const calls=[];
const nodes=new Map();
const byId=id=>{if(!nodes.has(id))nodes.set(id,{value:'',click:()=>calls.push(id)});return nodes.get(id)};
const instruments=['XAU/USD','BTC/USD','ETH/USD'].map(name=>({name,code:name.replace('/','')}));
let result;
const env={instruments,byId,parseQuickCommand,comparisonIntent,planComposerRequest,answerGroundedQuestion,interpretContextual,planContextualFollowup,
  applyContextualIntent:intent=>{calls.push(intent.type);return intent.type!=='blocked-trade';},
  marketSearchKey:value=>value.toLowerCase().replaceAll('ı','i').normalize('NFD').replace(/[^a-z0-9]/g,''),
  answerComposerQuestion:v=>v==='Son kapanış kaç?'?'Kapanış bilgisi':null,
  imageUrl:'',generalRequest:null,generalAnswer:'',pendingGeneralQuestion:'',pendingIntentProposal:null,allowLocalGeneral:false,pendingScreenshotPreview:'',composerQuestion:'',uploadState:'',
  phrase:(_,tr)=>tr,view:'bars',language:1,composerNote:'',quickRequest:null,composerCompareVisible:false,
  quickReading:{setInput:(...a)=>calls.push(['input',...a])},document:{},window:{scrollTo(){}},
  askComposerGeneral:q=>calls.push(['general',q]),
  showComposerError:msg=>calls.push(['error',msg]), dismissComposerPanels:()=>calls.push('dismiss'),
  selectInstrument:i=>calls.push(i.name),renderQuickReading:()=>calls.push('render'),lastWorkspace:null,
  openComposerPanel:name=>calls.push(['panel',name]),startComposerPair:command=>{ result=command; },
  compareImageWithHistory:()=>calls.push('match'),imageMatch:null,axisState:'ready',
  clearImageMatch:()=>calls.push('clear'),requestImageReference:()=>calls.push('reference'),
  lastImageReference:null,needsImageReference:false,pairQuery:null,imageRefQuery:null,
  cosmicScene:{pause:()=>calls.push('pause'),resume:()=>calls.push('resume')}
};
vm.createContext(env);
vm.runInContext(route,env);
const submit=v=>{calls.length=0;vm.runInContext('submitQuickReading('+JSON.stringify(v)+')',env);return [...calls];};
assert.deepEqual(submit('Altın H4'),['dismiss','XAU/USD']);
assert.deepEqual(submit('Altın H4’ü aç, sonra son 12 mumu özetle'),['dismiss','XAU/USD','render']);
assert.equal(env.composerQuestion,'son 12 mumu özetle');assert.equal(env.quickRequest.interval,'240');assert.equal(byId('lens').value,'240');
assert.deepEqual(submit('Bunu 4 saate al'),['set-context-interval']);
assert.deepEqual(submit('Bunu 4 saate al, sonra son 12 mumu özetle'),['set-context-interval','render']);
assert.deepEqual(submit('BTC long pozisyon aç'),['blocked-trade']);
assert.deepEqual(submit('Aynısını ETH’ye de yap'),['repeat-context','render']);
assert.deepEqual(submit('Son kapanış kaç?'),['render']);assert.equal(env.composerQuestion,'Son kapanış kaç?');
assert.deepEqual(submit('Altın H4 son mum kaçtan kapattı?'),['dismiss','XAU/USD']);assert.equal(env.composerQuestion,'Altın H4 son mum kaçtan kapattı?');
assert.deepEqual(submit('Günlüğü aç'),[['panel','journal']]);
assert.deepEqual(submit('Arşivi aç'),[['panel','archive']]);
assert.deepEqual(submit('Geçmiş testi aç'),[['panel','backtest']]);
assert.deepEqual(submit('Ayarlara git').map(x=>x[0]),['error']);
assert.deepEqual(submit('Ayarları aç'),[['panel','settings']]);
submit('BTC ile ETH’yi kıyasla');assert.deepEqual(result.instruments.map(x=>x.name),['BTC/USD','ETH/USD']);
env.view='image';env.quickRequest={type:'image'};
assert.deepEqual(submit('Grafikleri kıyasla'),['match','render']);
assert.deepEqual(submit('Nerede ayrışıyorlar?'),['render']);assert.equal(env.quickRequest.question,'Fiyat farkı');
assert.deepEqual(submit('Neden eşleşmedi?'),['render']);assert.equal(env.quickRequest.question,'Neden eşleşmedi?');
assert.deepEqual(submit('Güncel grafiği göster'),['reference']);
assert.deepEqual(submit('Görsel XAUUSD H4'),['clear','match']); assert.equal(byId('image-match-symbol').value,'XAU/USD');
assert.deepEqual(submit('Örümcek'),[['panel','drawing']]);
assert.deepEqual(submit('Parola'),[['error','Açık veriden buna yanıt bulamadım. Örnekler için “Yardım”, grafik dışı konular için “Genel soru: …” yaz.']]);
assert.equal(submit('Hareketi durdur')[0],'pause');
assert.deepEqual(submit('Kilitle'),['lock-terminal']);
assert.deepEqual(submit('Genel soru: Satürn nedir?'),[['general','Satürn nedir?']]);
console.log('Exact composer handler: chart, pair, panels, screenshot compare, safe follow-up, manual scope, motion and lock.');
