import assert from 'node:assert/strict';
import {readScenarioRequest} from '../src/adam-scenario-request.js';
import {createScenarioScan,rankCandidates,netRatio,draftBoundary} from '../src/adam-scenario-study.js';
import {planGreyContext,scenarioSelection,scenarioFrame,paintScenario,studyAnswer} from '../src/adam-scenario-view.js';
import {readFileSync} from 'node:fs';
const resolve=q=>({'xauusd':'XAU/USD','xau/usd':'XAU/USD',altin:'XAU/USD',btc:'BTC/USD','btc/usd':'BTC/USD',eurusd:'EUR/USD'}[q]);
const parse=(s,context=false)=>readScenarioRequest(s,resolve,context);
for (const text of ['Çizmeden bi analiz etsene','Grafiği bi yorumla ama çizme','Çizmeden bir analiz etsene','Grafigi incele ve cizme'])
  assert.deepEqual(parse(text),{kind:'scan',symbol:null,interval:null,plot:false,focus:'read'},text);
for (const text of ['Bi analiz et de grafiğe çiz','Grafigi incele ve ciz','Bir analiz et de grafiğe çiz'])
  assert.deepEqual(parse(text),{kind:'scan',symbol:null,interval:null,plot:false,focus:'read',tour:true},text);
for (const text of ['Bi analiz et de grafiğe çizme','Analiz etme ama çiz',
  'Çizmeden bi analiz etsene ve emir aç','Grafiği bi yorumla ama çizme ve alarm kur','Bi analiz et de grafiğe çiz ve emir aç',
  'Bi analiz et de grafiğe çiz ya da sil','"Bi analiz et de grafiğe çiz"'])
  assert.equal(parse(text),null,text);

for(const [prefix,symbol,interval] of [
  ['BTC/USD 15 dk','BTC/USD','15'],['XAUUSD 1 sa','XAU/USD','60'],['EURUSD H4','EUR/USD','240'],
]){
  for(const command of ['Çizmeden bi analiz etsene','Grafiği bi yorumla ama çizme','Grafiği incele ve çizme'])
    assert.deepEqual(parse(prefix+' '+command),{kind:'scan',symbol,interval,plot:false,focus:'read'});
  for(const command of ['Analiz et','Bi analiz et de grafiğe çiz','Grafigi incele ve ciz'])
    assert.deepEqual(parse(prefix+' '+command),{kind:'scan',symbol,interval,plot:false,focus:'read',tour:true});
}
for(const text of [
  'BTC/USD 15 dk Çizmeden bi analiz etsene ve emir aç','BTC/USD 15 dk Bi analiz et de grafiğe çiz ve alarm kur',
  'BTC/USD 15 dk Analiz etme ama çiz',"BTC/USD 15 dk 'Bi analiz et de grafiğe çiz'",
  'BTC/USD XAUUSD 15 dk Bi analiz et de grafiğe çiz','BTC/USD 15 dk 1 sa Bi analiz et de grafiğe çiz',
])assert.notEqual(parse(text)?.kind,'scan',text);
assert.equal(parse('BTC/USD 2 dk Bi analiz et de grafiğe çiz')?.kind,'period');
assert.equal(parse('XYZZY 15 dk Bi analiz et de grafiğe çiz')?.kind,'clarify');

for(const line of ['işlem sun','bana işlem sunsana','adam işlem sunabilir misin?','işlem önerisi sun'])
  assert.deepEqual(parse(line),{kind:'scan',symbol:null,interval:null,plot:true},line);

for(const line of ['xausd işlem öbnerisi ver','XAU/USD işlem önerisi ver ve grafikte göster',
  'ADAM, bana ons altın için işlem önerir misin?', 'XAUUSD işlem ver','altın için entry TP SL ver',
  'XAUUSD long mı short mu?', 'Altın için bir işlem fikri ver', 'XAUUSD trade plan','XAUUSD yön ne?', 'XAUUSD için önerin var mı?', 'XAUUSD işlemi grafikte göster', 'XAUUSD işlem önerisi ver ve grafik üzerinde göster', 'Altın işlem tavsiyesi ver','XAUUSD işlem bulabilir misin?']){
  assert.equal(parse(line)?.symbol,'XAU/USD',line);assert.equal(parse(line).plot,true,line);
}
for(const s of ['işlem aç','XAUUSD 2 lot al','FX çiz','grafikte göster','alarm kur','işlem önerisi verme',
  'pozisyon aç ve işlem önerisi ver','işlem öner ve emir gönder','işlem önerisi ver, sonra sil','BTC işlem açma','işlem önerisi nedir','işlem önerisi ver istemiyorum','XAUUSD işlem önerisi verme','grafikte ICT çiz'])
  assert.equal(parse(s),null,s);
for(const s of ['grafikte göster','grafiğe yansıt','bunu çiz','aynısını grafikte göster'])assert.equal(parse(s,true).kind,'repeat');
assert.equal(parse('XAUUSD ve BTC işlem önerisi ver').kind,'clarify');
assert.equal(parse('XYZZY işlem önerisi ver').kind,'clarify');
assert.equal(parse('XAUUSD 5 dk 1 saat işlem önerisi ver').kind,'period');
assert.equal(parse('BTC H4 işlem önerisi ver').interval,'240');
assert.equal(parse('işlem önerisi ver ama çizme')?.plot!==true,true);
assert.equal(parse('işlem önerisi ver çizme').plot,false);
assert.equal(parse('işlem planını sil').kind,'remove');
// Natural follow-ups refer to the current plan, not a new market or an order.
const naturalReviews=['Bir daha baştan bakar mısın?', 'Hâlâ aynı fikirde misin?', 'Bu planı baştan inceler misin?', 'bu plânı gözden gçir'];
const naturalExplanations=['Bu yönü niçin seçtin?', 'Ters yönü de değerlendirir misin?', 'Planın gerekçesi ne?'];
for(const line of ['önceki plan hedefe geldi mi','stopa değdi mi','tetik çalıştı mı','TP oldu mu','ADAM, SL’ye vurdu mu?']){
  assert.deepEqual(parse(line,true),{kind:'review',focus:'outcome'},line);
  assert.equal(parse(line),null,line);
}
for(const line of ['BTC stopa değdi mi','stopa değdi mi ve emir aç','tetik çalıştı mı ve alarm kur','stopa değmedi mi'])
  assert.equal(parse(line,true),null,line);
for(const line of ['neden işlem önermedin','neden bekle dedin','giriş için ne eksik','giriş için neyi bekliyoruz','Ne bekliyoruz?','Neyi takip edeceğim?','Neyi izlemeliyim?','What should I watch next?']){
  assert.deepEqual(parse(line,true),{kind:'review',focus:'wait'},line);
  assert.equal(parse(line),null,line);
}
for(const line of ['BTC için neden işlem önermedin','neden bekle dedin ve emir aç','neden pozisyon açmadın','Neyi takip edeceğim ve emir aç?','Neyi izlemeliyim ve grafikte çiz?','XAUUSD ne bekliyoruz?'])
  assert.equal(parse(line,true),null,line);
for(const line of ['bu kararı hangi mumda verdin','bu plan hangi kapanışa dayanıyor','Kararı ne zaman verdin?','Karar verirken kaç mum inceledin?']){
  assert.deepEqual(parse(line,true),{kind:'review',focus:'evidence'},line);
  assert.equal(parse(line),null,line);
}
for(const line of ['BTC planı hangi kapanışa dayanıyor','bu kararı hangi mumda verdin ve emir aç','kaç mum kaldı'])
  assert.equal(parse(line,true),null,line);
for(const line of ['Son kontrolde ne değişti?', 'Öncekiyle şimdiki plan arasında ne değişti?', 'Son kontrolün sonucunu söyle', 'Son karşılaştırmanın sonucu ne?']){
  assert.deepEqual(parse(line,true),{kind:'review',focus:'review-receipt'},line);
  assert.deepEqual(parse(line,false),{kind:'review',focus:'review-receipt'},line);
}
for(const line of ['Son kontrolde ne değişti ve emir ver', 'Son kontrolün sonucunu söyle ve yeniden çiz']){
  assert.equal(parse(line,true),null,line);
}
for(const line of ['Bu plan ne zaman geçersiz olur?', 'Bu plan hangi koşulda bozulur?', 'Bu senaryoyu ne geçersiz kılar?']){
  assert.deepEqual(parse(line,true),{kind:'review',focus:'invalidation'},line);
  assert.equal(parse(line.slice(0,-1)+' ve emir ver',true),null,line);
}
for(const line of ['Neresi bozuldu?', 'Ne geçersiz kıldı?', 'Bu taslağın neresi bozuldu?','What invalidated it?']){
  assert.deepEqual(parse(line,true),{kind:'review',focus:'invalidation'},line);
  assert.equal(parse(line),null,line);
  assert.equal(parse(line.slice(0,-1)+' ve emir ver',true),null,line);
}
assert.deepEqual(parse('Bu plan bozuldu mu?',true),{kind:'review'});
for(const line of ['Elediğin seçenekler hangileri?', 'Son planda hangi alternatifleri eledin?', 'Hangi senaryolar filtreden geçmedi?']){
  assert.deepEqual(parse(line,true),{kind:'review',focus:'filtered-options'},line);
  assert.equal(parse(line.slice(0,-1)+' ve emir ver',true),null,line);
}
for(const line of ['Seçilmemiş ama filtreden geçen senaryolar hangileri?', 'Hangi seçenekler elenmedi ama seçilmedi?']){
  assert.deepEqual(parse(line,true),{kind:'review',focus:'scored-alternatives'},line);
  assert.equal(parse(line.slice(0,-1)+' ve emir ver',true),null,line);
}
for(const line of ['Bu plan neden güncel değil?','Bu plan neden geçmiş referans oldu?','Planın güncelliğini ne bozdu?']){
  assert.deepEqual(parse(line,true),{kind:'review',focus:'plan-freshness'},line);
  assert.deepEqual(parse(line,false),{kind:'review',focus:'plan-freshness'},line);
  assert.equal(parse(line.slice(0,-1)+' ve emir ver',true),null,line);
}
for(const line of ['Bu plandan sonra kaç mum kapandı?','Bu plan kaç mum önce hazırlanmıştı?']){
  assert.deepEqual(parse(line,true),{kind:'review',focus:'plan-closed-age'},line);
  assert.deepEqual(parse(line,false),{kind:'review',focus:'plan-closed-age'},line);
  assert.equal(parse(line.slice(0,-1)+' ve emir ver',true),null,line);
}
for(const line of ['Bu plan hangi zaman diliminde hazırlanmıştı?','Bu planın kaynak grafiği ne?','Bu karar hangi grafiğe ait?']){
  assert.deepEqual(parse(line,true),{kind:'review',focus:'plan-source'},line);
  assert.deepEqual(parse(line,false),{kind:'review',focus:'plan-source'},line);
  assert.equal(parse(line.slice(0,-1)+' ve emir ver',true),null,line);
}
for(const line of ['Bu plan niye çizilmedi?','Bu plan grafiğe çizildi mi?','Bu taslak ekranda mı?','Bu plan eski çizim mi?']){
  assert.deepEqual(parse(line,true),{kind:'review',focus:'plot-status'},line);
  assert.equal(parse(line),null,line);
}
for(const line of ['BTC planı grafiğe çizildi mi','bu plan grafiğe çizildi mi ve grafiğe çiz','bu plan ekranda mı ve emir gönder'])
  assert.equal(parse(line,true),null,line);
assert.equal(parse('bu planı grafikte göster',true).kind,'repeat');
const naturalFx=['Bu plan FX’e uyuyor mu?', 'FX ile çelişiyor mu?'];
for(const [lines,focus] of [[naturalReviews,undefined],[naturalExplanations,'explain'],[naturalFx,'fx']])for(const line of lines){
  assert.deepEqual(parse(line,true),{kind:'review',...(focus?{focus}:{})},line);
  assert.equal(parse(line),null,line);
}
for(const line of ['bu planı baştan inceler misin ve emir aç','bu yönü niçin seçtin BTC',
  'bu plan FX’e uyuyor mu ve alarm kur','bu planı gözden geçirme','ters yönü de değerlendir ve işlem aç'])
  assert.equal(parse(line,true),null,line);
for(const [line,symbol,interval] of [
  ['Sadece grafiği oku, işlem önerme.',null,null],
  ['İşlem önerisi verme, sadece altın grafiğini oku','XAU/USD',null],
  ['XAUUSD 5 dk grafiğini oku ama sinyal verme','XAU/USD','5'],
  ['BTC grafiğini yorumla, çizim yapma','BTC/USD',null],
  ['Grafiği oku, işlem önermeden',null,null],
]){
  assert.deepEqual(parse(line),{kind:'scan',symbol,interval,plot:false,focus:'read'},line);
}
for(const line of ['grafiği okuma işlem önerme','grafiği oku işlem önerme ve alarm kur',
  'grafiği oku, long mu short mu, işlem önerme','grafiği oku, işlem önerme ama grafiğe çiz',
  'işlem önerisi verme','işlem önerme ve emir aç'])
  assert.equal(parse(line),null,line);
assert.equal(parse('XAUUSD ve BTC grafiklerini oku, işlem önerme')?.kind??null,null);
const series=(n=720,d=1)=>Array.from({length:n},(_,i)=>{
 const o=4000+d*(Math.sin(i*.37)*13+i*.4),c=4000+d*(Math.sin((i+1)*.37)*13+(i+1)*.4);
 return [1800000000+i*300,o,Math.max(o,c)+2,Math.min(o,c)-2,c];
});
const run=(data,options={},batch=999)=>{
 const work=createScenarioScan(data,{cadence:300,now:data.at(-1)[0]+301,...options});if(!work)return null;
 let result;do{result=work.advance(batch);}while(!result.done);return result.result;
};
const data=series(),r=run(data);
assert.equal(r.tests,5576);assert.equal(r.scanned,697);assert.equal(r.inputBars,720);assert.equal(r.rows.length,8);
assert.deepEqual(r,run(data,{},13));
assert.equal(r.choice.direction,1);
assert.equal(run(series(720,-1)).choice.direction,-1);
assert.equal(run(series(23)),null);
assert.equal(run(data,{now:data.at(-1)[0]+299}),null);
assert.equal(run(data,{now:data.at(-1)[0]+760}),null);
assert.equal(run(data,{cost:-1}),null);
assert.equal(run(data,{horizon:50}),null);
const broken=series();broken[19][0]=broken[18][0];assert.equal(run(broken),null);
const gap=series();gap.splice(-5,1);assert.equal(run(gap),null);
const older=series();older.splice(100,1);assert.equal(run(older).skipped,23);
const malformed=series();malformed[5][2]=0;assert.equal(run(malformed),null);
assert.equal(run(data,{cost:500}).choice,null);
const flat=data.map(b=>[b[0],9,9,9,9]);assert.equal(run(flat).choice,null);
for(const [,h] of r.history){
 assert.equal(h.tested,h.hit+h.stop+h.open+h.unclear+h.miss);
 assert(h.tested<=Math.ceil((data.length-23)/13));
}
const small=run(series(24));assert.equal(small.history.length,0);
assert.deepEqual(run(series(52)).trace,run(data.slice(0,52)).trace);
assert.equal(rankCandidates([{mode:'a',direction:1,reason:'ready',strength:2},{mode:'b',direction:-1,reason:'ready',strength:2.1}],new Map()).choice,null);
const gate={ready:true,status:'no-match',now:12,until:13};
const proposal=scenarioSelection(r,gate);
assert.equal(proposal.kind,'conditional');
assert.equal(scenarioSelection(r,{...gate,ready:false}).levels,null);
assert.equal(scenarioSelection(r,{...gate,status:'managed'}).levels,null);
const ok={...gate,status:'technical',levels:r.choice.plan};
assert.equal(scenarioSelection(r,ok).kind,'confirmed');
assert.equal(scenarioSelection(r,{...ok,until:12}).levels,null);
assert.equal(scenarioSelection(r,{...ok,levels:{entry:1,target:1,stop:2}}).levels,null);
assert.equal(netRatio({entry:3,target:4,stop:2,direction:-1}),null);
const t=(_,tr)=>tr;
const answer=studyAnswer(r,proposal,{symbol:'XAU/USD',interval:5,source:'fixture',gate,price:String,time:String,t});
assert.match(answer.text,/Koşullu/);assert.match(answer.text,/TP .*SL /);assert.match(answer.details,/olası/);
const labels=[],ctx=new Proxy({fillText:v=>labels.push(v),measureText:v=>({width:v.length*6})},{get:(o,k)=>o[k]??(()=>{})});
for(const width of [280,1100]){
 const bars=data.slice(-50),box=[10,12,width,380];
 for(const ms of [0,700,1100,1830,2710,4140,5260,6100,6950]){
   const frame=scenarioFrame(ms,true,r);
   assert(paintScenario(ctx,{scan:r,selection:proposal,frame},{box,bars,x:i=>12+i*(width-24)/50,
     y:p=>200-(p-r.last)*10,t,price:p=>p.toFixed(2)}));
 }
}
assert.equal(scenarioFrame(0,false,r).phase,'done');
for(const label of ['Tetik','TP','SL','Kapanışlar','FX · fiyat bölgeleri','SMA20 · dönüş noktaları'])assert(labels.some(v=>v.includes(label)));
const app=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
assert(app.includes("if(tradeStudyRequest){runScenarioRequest(isAdamH4Auto(rawMessage)&&tradeStudyRequest.focus==='read'?"));
assert(app.includes('{...tradeStudyRequest,h4Context:true}:tradeStudyRequest);return;}'));
assert(!app.slice(app.indexOf('function studyScope()'),app.indexOf('function liveAdamScenarioProof(')).includes('createElement('));
console.log('ADAM study: Turkish requests, safety, mirrored cases, gaps, ranking, expiry, costs, layout and motion checked.');

for(const line of ['Bu planın risk ödül oranı ne?','Bu planda stop mesafesi kaç?','Bu planın giriş ile stop arasındaki mesafesi ne?','Bu planın hedef mesafesi kaç?','Bu planın RR oranı ne?']){
  for(const context of [true,false])assert.deepEqual(parse(line,context),{kind:'review',focus:'plan-risk-distances'},line);
  assert.equal(parse(line.slice(0,-1)+' ve emir ver',true),null,line);
  assert.equal(parse(line.slice(0,-1)+' ve çiz',true),null,line);
}

for(const [line,part] of [['Bu stop neden burada?','stop'],['Stopu neye göre koydun?','stop'],['Hedefi neye göre belirledin?','target'],['Bu planın stop ve hedef seviyelerini neden seçtin?','both']]){
  for(const context of [true,false])assert.deepEqual(parse(line,context),{kind:'review',focus:'plan-level-basis',part},line);
  for(const tail of [' ve emir ver',' ve çiz'])assert.equal(parse(line.slice(0,-1)+tail,true),null,line);
}
const exactGateLevels={...r.choice.plan,stopBasis:'atr',targetBasis:'swing'};
const retained=scenarioSelection(r,{...ok,levels:exactGateLevels});
assert.equal(retained.levels.stopBasis,'atr');
assert.equal(retained.levels.targetBasis,'swing');
const unrecorded=scenarioSelection(r,{...ok,levels:{entry:exactGateLevels.entry,target:exactGateLevels.target,stop:exactGateLevels.stop,stopBasis:'bad'}});
assert.equal(unrecorded.kind,'confirmed');
assert.equal(unrecorded.levels.stopBasis,undefined);
assert.equal(unrecorded.levels.targetBasis,undefined);
const unknownDetails=studyAnswer(r,{...proposal,levels:{...proposal.levels,stopBasis:null,targetBasis:'bad'}},{symbol:'XAU/USD',interval:5,source:'fixture',gate,price:String,time:String,t});
assert.match(unknownDetails.details,/Stop gerekçesi: kayıtlı değil\. · Hedef gerekçesi: kayıtlı değil/);

for(const line of ['Tetiğe kaç kaldı?','Bu planda tetiğe ne kadar kaldı?','Son kapanış giriş seviyesinden ne kadar uzakta?','Tetik mesafesi kaç?','Bu planın tetiğine kaç ATR kaldı?']){
  for(const context of [true,false])assert.deepEqual(parse(line,context),{kind:'review',focus:'plan-trigger-distance'},line);
  for(const tail of [' ve emir ver',' ve çiz'])assert.equal(parse(line.slice(0,-1)+tail,true),null,line);
}

for(const q of ['Tetik için mum gövdesi ne kadar olmalı?','Bu planda asgari mum gövdesi ne?','Tetik payı kaç?','Teyit için eşik kaç puan aşılmalı?']){
  for(const context of [true,false])assert.deepEqual(parse(q,context),{kind:'review',focus:'plan-trigger-quality'},q);
  assert.equal(parse(q.slice(0,-1)+' ve emir ver',true),null,q);
}

// These mirrored windows used to produce drafts already beyond the stop.
for(const d of [1,-1]){
  const a=run(series(280,d));
  assert.equal(a.choice,null);
  assert(a.rows.some(x=>x.reason==='stop-side'));
  assert.equal(scenarioSelection(a,gate).kind,'hold');
  const invalid=studyAnswer(a,scenarioSelection(a,gate),{symbol:'Fixture',interval:5,source:'fixture',gate,price:String,time:String,t});
  assert.match(invalid.text,/stop sınırında/);
  assert.doesNotMatch(invalid.text,/TP |SL |Giriş koşulu/);
  const plan={direction:d,entry:100,stop:100-2*d,target:100+4*d};
  assert.equal(draftBoundary(plan,100-d),null);
  assert.equal(draftBoundary(plan,plan.stop),'stop-side');
  assert.equal(draftBoundary(plan,plan.stop-d),'stop-side');
  assert.equal(draftBoundary(plan,plan.entry),'trigger-side');
  assert.equal(draftBoundary(plan,plan.entry+d),'trigger-side');
  const row={plan,direction:d,reason:'ready',mode:'test',strength:2};
  const ranked=(ctx,cost=0)=>rankCandidates([row],new Map(),ctx,cost);
  const opposing={higher:{trend:-d},structure:-d};
  assert.equal(ranked(opposing).rows[0].reason,'opposing-structure');
  assert(ranked({structure:-d}).choice);
  const zone={confirmed:true,role:d>0?'roof':'floor',inner:100+3*d,price:100+3.25*d};
  const fx={levels:[zone]};
  assert(ranked({fx}).choice);
  assert.equal(ranked({fx},5).rows[0].reason,'fx-room');
  assert(ranked({fx:{levels:[{...zone,confirmed:false}]}},5).choice);
}
assert.match(answer.text,/Kural geçmişi · net sonuç yok · örnek yetersiz/);
const stopped=[];
assert(paintScenario(new Proxy({measureText:s=>({width:s.length*5}),fillText:s=>stopped.push(s)},
 {get:(o,k)=>o[k]??(()=>{})}),{scan:r,selection:proposal,frame:scenarioFrame(0,false,r),stopTouched:true},
 {box:[0,0,560,320],bars:data,x:i=>i,y:n=>n,t,price:String}));
assert.match(stopped.join(' '),/Stopa temas/);
assert.doesNotMatch(stopped.join(' '),/Long|Short|SL |TP |Tetik/);

const losers=series(280);
losers.at(-1)[4]+=8;
losers.at(-1)[2]=Math.max(losers.at(-1)[2],losers.at(-1)[4]+.1);
const noWins=run(losers);
assert.equal(noWins.choice,null);
const historicalBlock=noWins.rows.find(row=>row.reason==='stops-only');
assert.equal(historicalBlock.past.hit,0);
assert.equal(historicalBlock.past.stop,13);
assert.match(studyAnswer(noWins,scenarioSelection(noWins,gate),{symbol:'Fixture',interval:5,source:'fixture',gate,price:String,time:String,t}).text,/13 stop, net sonuçlarda hedef yok/);
const record=(hit,stop)=>rankCandidates([{mode:'test',direction:1,reason:'ready',strength:2}],
 new Map([['test|1',{hit,stop,unclear:20,miss:15,open:8,net:-stop+hit*2}]]));
assert(record(0,4).choice);
assert.equal(record(0,5).choice,null);
assert(record(1,5).choice);

for(const direction of [1,-1]){
  const levels={...proposal.levels,entry:100,stop:100-direction*2,target:100+direction*4,direction};
  const plan=studyAnswer(r,{...proposal,levels},{symbol:'XAU/USD',interval:5,source:'fixture',gate,price:String,time:String,t});
  assert.match(plan.text,/Teyit bekleniyor: giriş eşiğini fitille aşmak yeterli değil/);
  assert(plan.text.includes('Teyitten önce SL’ye temas taslağı geçersiz kılar: fiyat '+(direction===1?'≤ ':'≥ ')+levels.stop+' olursa.'));
  assert.match(plan.text,/Giriş koşulu/);
}

const {scenarioHistoricalAnalogs}=await import('../src/adam-scenario-study.js');
const {isAdamHistoricalAnalogs,formatAdamHistoricalAnalogs}=await import('../src/adam-history-summary.js');
for(const q of ['Geçmişe bak','gecmise bk','Eskiden aynı yerlere bak','Eskiden aynı yerlerde ne olmuş?',
 'Eskiden böyle olunca ne olmuş?', 'Bunun benzeri daha önce olmuş mu?', 'Bu kurulum geçmişte çalışmış mı?',
 'Bunu eski mumlarda dene','Şuna bi backtest at','Lütfen geçmişe bak', 'Backtest this plan',
 'Geçmişte aynı yerlerde ne olmuş?', 'Geçmişte benzer durumlarda ne olmuş?',
 'Eski grafikte benzer yerleri kontrol et','Daha önce böyle olunca ne olmuş?',
 'Bu plan geçmişte nasıl çalışmış?', 'Buna backtest et','Benzer geçmiş örnekleri bul',
 'Check similar historical setups','How did this plan work in the past?'])
  assert(isAdamHistoricalAnalogs(q),q);
for(const q of ['Geçmişe bakma','“Geçmişe bak”','Geçmişe bak ve grafiğe çiz','Geçmiş test özeti','4s kırılım testi',
 'XAUUSD grafiğine geç','Geçmişe bak ve emir gönder','Bunu eski mumlarda deneme',
 "'Geçmişe bak'", 'Geçmişte benzer durumlarda ne olmuş ve çiz','Bu plan geçmişte nasıl çalışmış? İşlem aç',
 'Benzer geçmiş örnekleri bulma','Check similar historical setups and place an order'])
  assert(!isAdamHistoricalAnalogs(q),q);
const ref={cadence:300,closeTime:data.at(-1)[0],horizon:12,mode:r.choice.mode,levels:r.choice.plan,cost:0};
const matches=scenarioHistoricalAnalogs(data,ref);
assert(matches.total>0);
assert.equal(matches.total,Object.values(matches.counts).reduce((a,b)=>a+b,0));
assert.equal(matches.finished,matches.counts.target+matches.counts.stop+matches.counts.timeLimit);
assert.equal(matches.barCount,719);
assert(matches.anchorTimes.every((t,i,a)=>t<ref.closeTime&&(!i||t-a[i-1]>=13*300)));
const allAnalogAnchors=[...matches.anchorTimes,...matches.comparisonAnchorTimes].sort((a,b)=>a-b);
assert(allAnalogAnchors.every((t,i,a)=>t<ref.closeTime&&(!i||t-a[i-1]>=13*300)),
 'similar and comparison groups share one disjoint outcome schedule');
assert.equal(allAnalogAnchors.length,matches.total+matches.comparison.total);
assert.equal(matches.comparison.finished,matches.comparison.counts.target+
 matches.comparison.counts.stop+matches.comparison.counts.timeLimit);
if(matches.finished<20||matches.comparison.finished<20){
  assert.equal(matches.comparison.rate,null);
  assert.equal(matches.comparison.difference,null);
}
const future=[...data,[ref.closeTime+300,100,101,99,100]];
assert.equal(scenarioHistoricalAnalogs(future,ref),null);
assert.equal(scenarioHistoricalAnalogs(data,{...ref,levels:{...ref.levels,stop:500}}),null);
assert.equal(scenarioHistoricalAnalogs(gap,ref),null);
const word=(en,tr)=>tr,textFormat={phrase:word,format:String,time:String,percent:v=>(v*100).toFixed(1).replace('.',',')+'%'};
const expected={...matches,finished:40,total:42,rate:21/40,counts:{target:21,stop:14,timeLimit:5,noTrigger:1,cancelled:0,ambiguous:1,incomplete:0}};
const chartRef={symbol:'BTC/USD',provider:'Kraken',period:'5',closeTime:ref.closeTime,cadence:300,horizon:12};
assert.match(formatAdamHistoricalAnalogs(chartRef,expected,textFormat),/52,5% \(21 \/ 40\)/);
assert.match(formatAdamHistoricalAnalogs(chartRef,{...expected,rate:null},textFormat),/Oran vermek için/);
const summary=formatAdamHistoricalAnalogs(chartRef,expected,textFormat);
assert.match(summary,/hedef \+ stop \+ tam izlenmiş süre dolumu/);
assert.match(summary,/sırası belirsiz ve takibi eksik örnekler hariç/);
assert.match(summary,/Referans kapanış: /);
assert.match(summary,/12 mumluk takip/);
assert.match(summary,/Wilson.*37,5% – 67,1%/);
assert.match(summary,/bağımsız örnek varsayımı/);
const allWins={...expected,finished:20,total:20,rate:1,counts:{target:20,stop:0,timeLimit:0,noTrigger:0,cancelled:0,ambiguous:0,incomplete:0}};
assert.match(formatAdamHistoricalAnalogs(chartRef,allWins,textFormat),/Wilson.*83,9% – 100,0%/);
assert.doesNotMatch(formatAdamHistoricalAnalogs(chartRef,{...allWins,rate:null},textFormat),/Wilson/);
assert.doesNotMatch(formatAdamHistoricalAnalogs(chartRef,null,textFormat),/Wilson/);
const engFormat={...textFormat,phrase:en=>en};
assert.match(formatAdamHistoricalAnalogs(chartRef,expected,engFormat),/Wilson.*independent examples/);

const compare={rate:.545,finished:200,counts:{target:109},difference:.525-.545,sensitivity:'stable'};
const withComparison={...expected,comparison:compare};
assert.match(formatAdamHistoricalAnalogs(chartRef,withComparison,textFormat),
 /54,5% \(109 \/ 200\) · -2 yüzde puan\. Geçmiş örneklerde daha yüksek hedef oranı görülmedi/);
assert.match(formatAdamHistoricalAnalogs(chartRef,{...withComparison,comparison:{...compare,sensitivity:'changes'}},textFormat),
 /farkın yönü değişiyor/);
assert.match(formatAdamHistoricalAnalogs(chartRef,{...withComparison,comparison:{...compare,rate:null}},textFormat),
 /kıyas oranı gösterilmiyor/);

const {buildAnalysisMarkup,analysisMarkupCopy}=await import('../src/adam-scenario-view.js');
const sample=Array.from({length:110},(_,i)=>[1800000000+i*300,100,110,90,100]);
sample[103]=[sample[103][0],102,116,101,114]; // close clears the prior 100 candle highs
sample[104]=[sample[104][0],114,118,105,107]; // confirmed close back below the level
const frame={at:sample.at(-1)[0]+300,window:sample.slice(-24),
 context:{run:110,fx:{levels:[
  {scope:'sub',role:'floor',price:90,inner:93,confirmed:true,wicks:[sample[85][0]]},
  {scope:'sub',role:'roof',price:110,inner:108,confirmed:true,wicks:[sample[93][0]]},
 ],channels:{sub:{side:'up',phase:'returned',breakAt:sample[103][0]+300,returnAt:sample[104][0]+300}}}},
 reading:{band:{high:118,highAt:sample[104][0],low:90,lowAt:sample[89][0]},recent:null}};
const markup=buildAnalysisMarkup(frame,sample);
assert.deepEqual(markup.items.slice(0,2).map(x=>[x.id,x.at,x.price,x.inner]),[
 ['fx-floor',sample[85][0],90,93],['fx-roof',sample[93][0],110,108]]);
assert.equal(markup.items.length,4);
assert(markup.details.some(x=>x.id==='high-100'&&x.at===sample[103][0]&&x.level===110));
assert(markup.details.some(x=>x.id==='failed-break'&&x.at===sample[104][0]&&x.level===110));
assert(markup.details.some(x=>x.id==='measured-target'&&x.price===130));
assert.match(analysisMarkupCopy(markup.items[1],word,String),/Yakın direnç.*108–110/);
assert.match(analysisMarkupCopy(markup.items.find(m=>m.id==='high-100'),word,String),/100-bar High Breakout/);
assert.match(analysisMarkupCopy(markup.items.find(m=>m.id==='failed-break'||m.id==='fx-fail'),word,String),/Failed Breakout/);
assert.equal(buildAnalysisMarkup(frame,sample.filter((_,i)=>i!==98)),null);
const noClose=sample.map((b,i)=>i===103?[b[0],102,116,101,109]:b);
assert(!buildAnalysisMarkup(frame,noClose).details.some(x=>x.id==='high-100'));
console.log('Compact FX chart markup: exact price zones, closed 100-bar breakout and failed return, four visible marks, rejects gaps and wick-only breaks.');
const tNear=sample.map(b=>b.slice());
tNear.at(-1).splice(1,4,111,116,110,113);
tNear[80][2]=126;tNear[84][2]=121;
const nearFrame={...frame,window:tNear.slice(-24),context:{...frame.context,fx:{
  ...frame.context.fx,levels:[...frame.context.fx.levels,
    {scope:'main',role:'roof',price:126,inner:124,confirmed:true,wicks:[tNear[80][0]],touches:3},
    {scope:'main',role:'roof',price:121,inner:119,confirmed:false,wicks:[tNear[84][0]],touches:1}]
}}};
const near=buildAnalysisMarkup(nearFrame,tNear);
assert.equal(near.items.find(x=>x.id==='fx-roof').price,126,'expired 110 resistance and provisional 121 cannot win');
nearFrame.context.fx.levels.at(-1).confirmed=true;
nearFrame.context.fx.levels.at(-1).touches=2;
const closer=buildAnalysisMarkup(nearFrame,tNear);
assert.equal(closer.items.find(x=>x.id==='fx-roof').price,121,'closest verified resistance wins over higher-touch but distant zone');
assert.equal(closer.evidence.find(x=>x.role==='roof').distance,6);
assert(analysisMarkupCopy(closer.items[1],word,String).includes('119–121'));

// Guided analysis must use the same causal EQH/EQL geometry as the native
// layer, never a fabricated mark supplied by the caller.
const eqPrices=[95,96,100,96,95,94,96,100.1,96,95,100,102];
const eqRows=Array.from({length:80},(_,i)=>[1801000000+i*300,94,95,93,94]);
eqPrices.forEach((h,i)=>{
 const j=eqRows.length-eqPrices.length+i;
 eqRows[j]=[eqRows[j][0],h-1,h,h-3,h-1];
});
eqRows.at(-1).splice(1,4,99,102,97,98);
const eqFrame=rows=>({at:rows.at(-1)[0]+300,window:rows.slice(-24),context:{run:rows.length},
 reading:{band:{high:102,highAt:eqRows.at(-1)[0],low:93,lowAt:eqRows[0][0]},recent:null}});
const eq=buildAnalysisMarkup(eqFrame(eqRows),eqRows,[['liquidity',99999,'EQH',0,99998]]);
const eqh=eq.items.find(x=>x.id==='eqh');
assert(eqh,'guided analysis must display verified equal highs');
assert.equal(eqh.state,'swept');assert.equal(eqh.kind,'zone');
assert.equal(eqh.at,eqRows.at(-3)[0]);assert.equal(eqh.end,eqRows.at(-1)[0]);
assert.equal(eqh.tagAt,eqh.end);assert(eqh.price<101&&eqh.low>99);
assert(eq.items.length<=4);
assert.match(analysisMarkupCopy(eqh,word,String),/^EQH · Sweep · /);
const beforeEq=eqRows.slice(0,-3);
assert(!buildAnalysisMarkup(eqFrame(beforeEq),beforeEq)?.items.some(x=>x.id==='eqh'));
const noFuture=eqRows.slice(0,-1);
const earlier=buildAnalysisMarkup(eqFrame(noFuture),noFuture).items.find(x=>x.id==='eqh');
assert(earlier&&earlier.state!=='swept');assert.equal(earlier.price,eqh.price);assert.equal(earlier.low,eqh.low);
assert.equal(buildAnalysisMarkup(eqFrame(eqRows),eqRows.filter((_,i)=>i!==eqRows.length-10)),null);
const eqFX={...eqFrame(eqRows),context:{run:eqRows.length,fx:{levels:[
 {scope:'main',role:'roof',confirmed:true,wicks:[eqRows.at(-1)[0]],price:102,inner:101.5},
 {scope:'main',role:'floor',confirmed:true,wicks:[eqRows[0][0]],price:93,inner:93.2}
]}}};
const withFX=buildAnalysisMarkup(eqFX,eqRows);
assert(withFX.items.some(x=>x.id==='fx-floor')&&withFX.items.some(x=>x.id==='fx-roof'));
assert(withFX.items.some(x=>x.id==='eqh')&&withFX.items.length<=4);
const overlap=structuredClone(eqFX);
overlap.context.fx.levels[0].inner=99;
assert(!buildAnalysisMarkup(overlap,eqRows).items.some(x=>x.id==='eqh'),'do not duplicate existing FX band');
console.log('Guided EQH: verified closure, immutable geometry, sweep timing, no forged marks, respects FX and four-item cap.');

// A native terminal band and guided highlight can share the very same
// rectangle. Exercise the production handoff and both painters on one frame.
{
 const {liquidityZoneMarks}=await import('../src/liquidity-zones.js');
 const {paintAnalysisMarkup,overlapsGuidedLiquidity}=await import('../src/adam-scenario-view.js');
 const begin=app.indexOf('    if (showSpiderRange) {',app.indexOf('function draw() {'));
 const finish=app.indexOf('    const anchor = analysis?.lab?.anchor;',begin);
 assert(begin>0&&finish>begin);
 const nativePaint=new Function('visibleMarks','savedAnalysis','projection','overlapsGuidedLiquidity',
   'position','priceY','closedBars','firstVisible','marketClip','context','tracePoints',
   app.slice(app.indexOf('let layerReveal=null;'),app.indexOf('let reactionCache=null;'))+'const showSpiderRange=false,chartOffset=0,replayEnd=null,colors={},chartLabel=x=>x,progress=1,right=marketClip[2],fixed=null,tracked=null;'+app.slice(begin,finish));
 const marks=liquidityZoneMarks(eqRows,300),before=structuredClone(marks);
 const high=marks.find(m=>m[2]==='EQH · Sweep');
 assert(high&&marks.some(m=>m[5]===undefined));
 function pair({width=390,saved=eq,projection=null,first=0,box=[10,14,width-76,340],scale=20,gap=(width-100)/80,native=marks}={}){
   const fills=[],labels=[],trace=[],bars=eqRows.slice(first);
   const c=new Proxy({fillRect(...rect){fills.push([this.fillStyle,...rect]);},fillText(copy){labels.push(copy);}},
     {get:(o,k)=>o[k]??(()=>{})});
   const x=i=>15+gap*(i+.5),y=v=>20+(103-v)*scale;
   const active=projection?.frame.phase==='markup';
   nativePaint([...native],active?null:saved,projection,overlapsGuidedLiquidity,x,y,bars,first,box,c,trace);
   const drawn=active?projection.markup:saved;
   if(drawn)paintAnalysisMarkup(c,drawn,{box,bars,x,y,t:word,price:String,progress:active?projection.frame.fraction:1});
   return {fills,labels,native:trace.map(t=>t[4])};
 }
 for(const width of [320,390,1440]){
   const result=pair({width});
   const same=result.fills.filter(f=>f[2]===20+(103-eqh.price)*20);
   assert.equal(same.length,1,'one terminal EQH fill at '+width);
   assert.equal(same[0][0],'#a8afb924');
   assert(!result.native.includes(high[2]));
   assert(result.labels.some(s=>s.startsWith('EQH · Sweep')));
   assert(result.native.some(s=>s.startsWith('EQL')),'open band keeps its right-side extension');
 }
 const projected=(fraction,reference=false)=>({frame:{phase:'markup',fraction},markup:eq,reference});
 assert(!pair({projection:projected(1)}).native.includes(high[2]));
 assert(!pair({first:30}).native.includes(high[2]));
 for(const q of [{saved:null},{projection:projected(.01)},{projection:projected(1,true)},
   {first:78},{box:[10,14,115,340]},{box:[10,14,310,75]},{gap:1},{scale:1}]){
   assert(pair(q).native.includes(high[2]),JSON.stringify(q));
 }
 for(const diff of [{at:eqh.at-300},{end:eqh.end-300},{tagAt:eqh.at},{price:eqh.price+.001},
   {low:eqh.low+.001},{state:'broken'},{id:'eql'},{kind:'pin'}]){
   assert(pair({saved:{items:[{...eqh,...diff}]}}).native.includes(high[2]),JSON.stringify(diff));
 }
 // Check both sides and both terminal states on real mirrored prices.
 for(const mirror of [true,false])for(const closedBeyond of [true,false]){
   const rows=structuredClone(eqRows);
   if(closedBeyond)rows.at(-1)[4]=101;
   if(mirror)for(const b of rows)b.splice(1,4,200-b[1],200-b[3],200-b[2],200-b[4]);
   const terminal=liquidityZoneMarks(rows,300).find(m=>m[2]===(mirror?'EQL':'EQH')+(closedBeyond?' · Breakout':' · Sweep'));
   assert(terminal);
   const at=rows[terminal[3]][0],end=rows[terminal[5]][0];
   const item={id:mirror?'eql':'eqh',kind:'zone',state:closedBeyond?'broken':'swept',at,end,tagAt:end,price:terminal[1],low:terminal[4]};
   const axes={bars:rows,box:[0,0,800,500],x:i=>5*i,y:v=>250-(v-100)*20,firstVisible:0};
   assert(overlapsGuidedLiquidity(terminal,{items:[item]},axes));
   assert(!overlapsGuidedLiquidity(terminal,{items:[item]},{...axes,progress:.79}));
   assert(!overlapsGuidedLiquidity(terminal,{items:[item]},{...axes,box:[0,0,320,500]}));
   assert(!overlapsGuidedLiquidity(terminal,{items:[item]},{...axes,box:[0,0,800,180]}));
 }
 assert.deepEqual(marks,before);
 assert(pair({saved:null}).native.includes(high[2]),'clearing the guided read restores native ink');
 console.log('Overlapping EQH: one terminal band, retained/native restoration, exact timing, state and bounds at 320/390/1440.');
}

// A sweep is not its own follow-through. The arrow belongs to the next
// verified candle, and never to the wick, the pivot or the original band.
{
 const flip=b=>[b[0],200-b[1],200-b[3],200-b[2],200-b[4]];
 const inspect=(rows,marks=[])=>buildAnalysisMarkup(eqFrame(rows),rows,marks);
 const events=m=>m?.details.filter(p=>p.id.startsWith('sweep-return-'))??[];
 const follow=(rows,ohlc)=>[...rows,[rows.at(-1)[0]+300,...ohlc]];
 const good=[98,99,94,96];
 for(const mirror of [false,true]){
   const side=mirror?'eql':'eqh',id=mirror?'sweep-return-up':'sweep-return-down';
   const chart=rows=>mirror?rows.map(flip):rows;
   const rows=chart(follow(eqRows,good));
   const old=inspect(chart(eqRows)),next=inspect(rows);
   assert.equal(events(old).length,0,'no return at the sweep itself');
   const hit=next.items.find(i=>i.id===id);
   assert(hit,'expected return on a later closed candle: '+side);
   assert.deepEqual(events(next),[hit]);
   assert.equal(hit.at,rows.at(-1)[0]);assert.equal(hit.end,hit.at);assert.equal(hit.tagAt,hit.at);
   assert.equal(hit.confirmedAt,hit.at+300);assert.equal(hit.price,rows.at(-1)[4]);
   assert.equal(hit.threshold,rows.at(-2)[mirror?2:3]);
   assert.equal(hit.kind,'pin');assert.equal(next.items.length<=4,true);
   assert(analysisMarkupCopy(hit,word,String).startsWith(mirror?'EQL Return ↑':'EQH Return ↓'));
   const swept=old.details.find(m=>m.id===side);
   assert.deepEqual(next.details.find(m=>m.id===side),swept,'sweep geometry and original timestamp remain frozen');
   const more=inspect(chart(follow(follow(eqRows,good),[96,104,92,103])));
   assert.deepEqual(events(more),[hit],'a later candle must not move historical confirmation');
   const partial=structuredClone(rows);partial.at(-1)[0]+=300;assert.equal(inspect(partial),null);
   assert.equal(buildAnalysisMarkup(eqFrame(rows.slice(0,-1)),rows),null,'future data never contributes');
   const broken=structuredClone(eqRows);broken.at(-1)[4]=101;
   assert.equal(events(inspect(chart(follow(broken,good)))).length,0,'breakout is not a sweep');
   for(const miss of [[98,99,94,97],[98,99,94,97.01],[96.9,99,94,96],[98,100.05,94,96],[98,102.5,94,96]]){
     const wrong=chart(follow(eqRows,miss));
     assert.equal(events(inspect(wrong,[['liquidity',100,'EQH · Sweep',0,99,1]])).length,0,'no forged, gap, wick or zone reentry: '+miss);
   }
   const late=chart(follow(follow(eqRows,[98,99,97,98]),good));
   assert.equal(events(inspect(late)).length,0,'no delayed confirmation');
   const expired=Array.from({length:24}).reduce(r=>follow(r,[95,96,94,95]),rows);
   assert.equal(events(inspect(expired)).length,0,'no stale arrow after 24 subsequent closes');
   const scan=createScenarioScan(rows,{cadence:300,now:rows.at(-1)[0]+301}).advance(1000).result;
   const native=buildAnalysisMarkup(scan,rows);
   assert(native.items.some(i=>i.id===id)&&native.items.some(i=>i.id===(mirror?'fx-floor':'fx-roof')));
   const {paintAnalysisMarkup}=await import('../src/adam-scenario-view.js');
   for(const width of [320,390,1440]){
     const labels=[],triangles=[];
     const c=new Proxy({fillText(label){labels.push(label);},moveTo(x,y){this.xy=[x,y];},closePath(){triangles.push(this.xy);}},
       {get:(o,k)=>o[k]??(()=>{})});
     const x=i=>8+i*(width-30)/rows.length,y=v=>150+(100-v)*5;
     const axes={box:[4,4,width-12,318],bars:rows,x,y,t:word,price:String};
     paintAnalysisMarkup(c,{items:[hit]},{...axes,progress:0});
     assert.equal(labels.length+triangles.length,0);
     paintAnalysisMarkup(c,{items:[hit]},axes);
     assert.equal(labels.length,1);
     assert.deepEqual(triangles,[[x(rows.length-1),y(hit.price)]]);
   }
 }
 const mixed=Array.from({length:80},(_,i)=>[1801000000+i*300,95,96,94,95]);
 for(const i of [61,67])mixed[i][2]=100;
 for(const i of [64,70])mixed[i][3]=90;
 mixed[78].splice(1,4,95,102,88,94);
 mixed[79].splice(1,4,94,95,86,87);
 const dual=inspect(mixed);
 assert.equal(dual.details.filter(o=>o.state==='swept').length,2);
 assert.equal(events(dual).length,0,'no directional event from a two-sided sweep');
 mixed[64][3]=94;
 assert.equal(events(inspect(mixed)).length,1,'one-sided positive control');
 console.log('Sweep returns: separate closed-bar pin, strict rejection, both sides, stale and forged input guards, FX and viewport checks.');
}

// Return bands describe the price geometry frozen at a verified close.
{
 const {readScenarioRequest}=await import('../src/adam-scenario-request.js');
 const {paintAnalysisMarkup}=await import('../src/adam-scenario-view.js');
 const read=text=>readScenarioRequest(text,()=>null);
 for(const text of ['Dönüş bantlarını çiz','W bantları çiz','W bandı göster','dönüş bandını grafikte göster','Draw return bands']){
  assert.deepEqual(read(text),{kind:'scan',symbol:null,interval:null,plot:false,focus:'read',lens:'returns',tour:true},text);
 }
 for(const text of ['W bantlarını çizme','W bantlarını çiz ve işlem aç','W bantlarını çiz?','“Dönüş bantlarını çiz”','Dönüş bandı nedir','W bantlarını çiz sonra alarm kur','Show return bands then buy','Do not draw return bands']){
  assert.notEqual(read(text)?.lens,'returns',text);
 }
 const append=(r,v)=>[...r,[r.at(-1)[0]+300,...v]];
 const inspect=(rows,force=false)=>buildAnalysisMarkup(eqFrame(rows),rows,[],{returnBands:force});
 const down=append(eqRows,[98,99,94,96]);
 assert(!inspect(eqRows).bands,'no automatic envelope until confirmation');
 const overshoot=inspect(append(eqRows,[98,99,79,80])).details.find(p=>p.id==='sweep-return-down');
 assert(overshoot&&!overshoot.geometry,'no invented ratio after closing beyond the opposite band');
 assert(inspect(eqRows,true).bands?.length,'manual price bands need no sweep return');
 const flat=eqRows.map(r=>[r[0],94,95,93,94]);
 assert(!inspect(flat,true)?.bands,'flat series has no band width');
 assert(!inspect(down.filter((_,i)=>i!==down.length-12),true),'no gap bridge');
 for(const up of [false,true]){
  const rows=up?down.map(([t,o,h,l,c])=>[t,200-o,200-l,200-h,200-c]):down;
  const scene=inspect(rows),point=scene.bands.at(-1);
  const arrow=scene.items.find(p=>p.id===(up?'sweep-return-up':'sweep-return-down'));
  const cs=rows.slice(-20).map(b=>b[4]),mu=cs.reduce((v,c)=>v+c,0)/20;
  const std=Math.sqrt(cs.reduce((v,c)=>v+(c-mu)**2,0)/20);
  assert.equal(point.at,rows.at(-1)[0]);
  for(const [name,factor] of [['mid',0],['hi',2],['lo',-2],['hiInner',1.5],['loInner',-1.5]])
    assert(Math.abs(point[name]-(mu+factor*std))<1e-10,name);
  const g=arrow.geometry;
  assert.equal(g.wick,rows.at(-2)[up?3:2]);
  assert.equal(g.opposite,up?point.hi:point.lo);
  assert(Math.abs(g.ratio-Math.abs(arrow.price-g.opposite)/Math.abs(arrow.price-g.wick))<1e-10);
  const after=inspect(append(rows,[100,105,90,103]));
  assert.deepEqual(after.bands.at(-2),point,'new close must not revise earlier bands');
  assert.match(analysisMarkupCopy(arrow,word,String),/R:R 1:/);
  assert(!analysisMarkupCopy(arrow,word,()=>'-').includes('R:R'),'no ratio if displayed levels coincide');
  for(const width of [320,390,1440]){
   const colors=[],labels=[],fills=[];
   const ctx=new Proxy({stroke(){colors.push(this.strokeStyle);},fill(){fills.push(this.fillStyle);},fillText(text){labels.push(text);}},
     {get:(o,k)=>o[k]??(()=>{})});
   const axes={box:[4,4,width-10,315],bars:rows.slice(-40),x:i=>10+i*(width-30)/40,y:p=>150+(100-p)*6,t:word,price:String};
   const ink=()=>colors.filter(color=>color==='#f0c96e').length;
   paintAnalysisMarkup(ctx,scene,{...axes,progress:0});assert.equal(ink(),0);
   paintAnalysisMarkup(ctx,scene,{...axes,progress:.15});const early=ink();
   colors.length=0;labels.length=0;fills.length=0;
   paintAnalysisMarkup(ctx,scene,axes);
   assert(ink()>early&&early>0,'band reveal follows animation');
   assert(fills.includes('#f47e9024')&&fills.includes('#54d3ac24'));
   assert(labels.length<=4&&labels.some(s=>s.includes('Return')&&s.includes('1:')));
   colors.length=0;
   paintAnalysisMarkup(ctx,scene,{...axes,showBands:false});
   assert.equal(ink(),0,'manual Bollinger has priority');
   paintAnalysisMarkup(ctx,scene,{...axes,bars:rows.slice(0,20)});
   assert.equal(ink(),0,'do not draw at unrelated timestamps');
  }
 }
}
console.log('Return envelopes: anchored 20-close geometry, conditional distances, both directions, no stale or mixed intent.');

// A stale native mark must not revive a swept zone or its R:R label if a
// correction puts the intervening close on the far side of the entire band.
{
 const flip=b=>[b[0],200-b[1],200-b[3],200-b[2],200-b[4]];
 for(const mirror of [false,true]){
  const id=mirror?'eql':'eqh',arrow=mirror?'sweep-return-up':'sweep-return-down';
  const inspect=close=>{
   const prices=[95,96,100,95,94,98,106,105,96,95,100.1,95,94,100,102,99];
   const rows=Array.from({length:80},(_,i)=>[1801000000+i*300,94,95,93,94]);
   const j=rows.length-prices.length;
   prices.forEach((h,i)=>rows[j+i].splice(1,4,h-1,h,h-3,h-1));
   rows[j+6].splice(1,4,99,106,98,close);rows[j+7].splice(1,4,99,105,96,97);
   rows.at(-2).splice(1,4,99,102,97,98);rows.at(-1).splice(1,4,98,99,94,96);
   const sample=mirror?rows.map(flip):rows;
   const forged=[['liquidity',100.2,id.toUpperCase()+' · Sweep',j+12,99.8,j+14]];
   const scan=createScenarioScan(sample,{cadence:300,now:sample.at(-1)[0]+301}).advance(1000).result;
   return [eqFrame(sample),scan].map(frame=>buildAnalysisMarkup(frame,sample,forged));
  };
  for(const m of inspect(99))assert(m.details.some(i=>i.id===arrow),'valid wick-only return');
  for(const m of inspect(105)){
   assert(!m.details.some(i=>i.id===arrow||i.id===id),'no guided zone or return from a broken pair');
   assert(!m.items.some(i=>i.id===arrow||i.id===id),'no misleading chart pin');
   assert.equal(m.bands,null,'no automatic envelope from an invalid return');
  }
 }
}

// Never paint a historical return retroactively when the left boundary
// advances. A genuine, independent match remains visible at the same time.
for(const mirror of [false,true]){
 const bars=Array.from({length:190},(_,i)=>[1801000000+i*300,94,95,93,94]);
 for(const [i,h] of [[2,110],[20,100],[30,110.1],[40,100.1]])bars[i][2]=h;
 bars[163].splice(1,4,99,103,97,98);
 bars[164].splice(1,4,98,99,94,96);
 const sample=mirror?bars.map(b=>[b[0],200-b[1],200-b[3],200-b[2],200-b[4]]):bars;
 const arrow=mirror?'sweep-return-up':'sweep-return-down';
 const read=r=>buildAnalysisMarkup(createScenarioScan(r,{cadence:300,now:r.at(-1)[0]+301}).advance(1000).result,r);
 const control=structuredClone(sample);
 control[2]=[control[2][0],...control[1].slice(1)];
 for(const n of [165,180,181,182,188]){
  const label=read(sample.slice(0,n));
  assert(![...label.items,...label.details].some(x=>x.id===arrow),'no return backfill at '+n);
  const observed=read(control.slice(0,n)).details.find(x=>x.id===arrow);
  assert.equal(observed?.confirmedAt,sample[164][0]+300,'a genuine pin keeps its confirmation close');
 }
}

// Both sides swept at the same close. The older zone exits the view at
// 181 bars; it must not turn that old two-sided wick into a one-sided call.
for(const mirror of [false,true]){
 const bars=Array.from({length:190},(_,i)=>[1801000000+i*300,95,96,94,95]);
 for(const i of [61,67])bars[i][2]=100;
 for(const i of [2,8])bars[i][3]=90;
 bars[163].splice(1,4,95,102,88,94);
 bars[164].splice(1,4,94,95,86,87);
 const sample=mirror?bars.map(b=>[b[0],200-b[1],200-b[3],200-b[2],200-b[4]]):bars;
 const control=structuredClone(sample);
 control[2]=[control[2][0],...control[1].slice(1)];
 const read=r=>buildAnalysisMarkup(createScenarioScan(r,{cadence:300,now:r.at(-1)[0]+301}).advance(1000).result,r);
 for(const n of [165,180,181,182,188,189]){
   const dual=read(sample.slice(0,n)),single=read(control.slice(0,n));
   const event=p=>p.id.startsWith('sweep-return-');
   assert(![...dual.details,...dual.items].some(event),'two-sided sweep backfill at '+n);
   assert(!dual.bands,'no automatic return envelope for a two-sided sweep');
   const seen=single.details.find(event);
   if(n<=188){
     assert.equal(seen?.id,mirror?'sweep-return-up':'sweep-return-down');
     assert.equal(seen.confirmedAt,sample[164][0]+300);
     assert(single.bands);
   }else assert(!seen);
 }
}

// Single-swing grey zones are evidence, independent of ranking and EQH/EQL.
// Replay each case with the real scanner and both price directions.
{
 const deep=[103,105.9,102.8,104],shallow=[103,105.2,102.8,104],away=[104,104.9,103,104.5];
 const past=[...Array(35).fill([103,104,102,103]),[105,106,104,105],[104,104.5,102,103],
    [102,103,100,101],[101,102,100,101],[102,104,101,103]];
 for(const minutes of [1,5,15,30,60,120,240,1440])for(const lower of [false,true]){
  const step=minutes*60,first=1750000000;
  const read=tail=>{
    const rows=[...past,...tail].map(([o,h,l,c],i)=>[first+i*step,...lower?[206-o,206-l,206-h,206-c]:[o,h,l,c]]);
    const now=rows.at(-1)[0]+step,scan=run(rows,{cadence:step,now});
    const selection=scenarioSelection(scan,{...gate,now});
    const before=structuredClone(selection),greyContext=planGreyContext(rows,scan,step,now);
    assert.deepEqual(selection,before);
    const config={symbol:'Test',interval:minutes,source:'fixture',gate:{...gate,now},price:String,time:String,t,greyContext};
    const reply=studyAnswer(scan,selection,config);
    assert.match(reply.text,/Gri bölge ·/);
    assert.doesNotMatch(studyAnswer(scan,selection,{...config,focus:'read'}).text,/Gri bölge ·/);
    assert.doesNotMatch(studyAnswer(scan,selection,{...config,gate:{...gate,ready:false}}).text,/Gri bölge ·/);
    assert.equal(planGreyContext(rows,scan,step,now-1),null);
    assert.equal(planGreyContext(rows,scan,step,now+step+121),null);
    assert.equal(planGreyContext(rows,scan,step*2,now),null);
    const correction=structuredClone(rows);correction.at(-2)[2]+=.01;
    assert.equal(planGreyContext(correction,scan,step,now),null);
    return {reply,area:greyContext.areas.find(a=>a.lower===lower),scan,config};
  };
  const unseen=read([]);assert.equal(unseen.area.tests,0);
  const touch=read([shallow]);assert.equal(touch.area.marker,null);
  assert.match(touch.reply.details,/Son temas orta çizgiye ulaşmadı/);
  const hit=read([deep]);
  assert.equal(hit.area.marker,hit.scan.at);
  const dir=lower?1:-1;
  for(const d of [dir,-dir]){
    const sample={...proposal,kind:'confirmed',levels:{direction:d,entry:103,stop:103-d*3,target:103+d*5}};
    const reply=studyAnswer(hit.scan,sample,hit.config);
    assert.match(reply.text,d===dir?/Planla aynı yönde/:/Planla ters yönde.*Giriş ile hedef arasında/);
    assert.match(reply.details,/Giriş teyidi değildir/);
    assert.match(studyAnswer(hit.scan,sample,{...hit.config,t:en=>en}).text,
      d===dir?/Same direction as the plan/:/Opposes the plan/);
  }
  const next=read([deep,away,shallow]);
  assert.equal(next.area.tests,2);assert.equal(next.area.marker,hit.area.marker);
  assert.match(next.reply.text,/Tekrar test. Yeni işaret yok/);
  assert.doesNotMatch(next.reply.text,/Planla (aynı|ters) yönde/);
  assert.equal(read([deep,deep]).area.tests,1);
  assert.equal(read([shallow,away,deep]).area.marker,next.scan.at);
  assert.equal(read([shallow,away,away,deep]).area.marker,null);
 }
 console.log('Plan grey context: 8 intervals, both sides, first/late tests, timing and conflict checks passed.');
}
