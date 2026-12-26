import {scenarioRuleVersion} from '../src/market.js';
import assert from 'node:assert/strict';
import {readScenarioRequest} from '../src/adam-scenario-request.js';
import {readContext,contextRisk,auditPrior,inspectPriorWindow,inspectRecheckReadiness} from '../src/adam-scenario-context.js';
import {contextCopy,auditCopy,auditEvidenceCopy,auditWindowCopy,auditTriggerCopy,auditExitCopy,auditRetestCopy,auditDataCopy,recheckReadinessCopy} from '../src/adam-context-copy.js';
import {createScenarioScan,measureVisibleHistoricalReading} from '../src/adam-scenario-study.js';
import {scenarioSelection,studyAnswer,studyRecapAnswer} from '../src/adam-scenario-view.js';
const parse=s=>readScenarioRequest(s,x=>['xauusd','altin','xau/usd'].includes(x)?'XAU/USD':null,true);
const wickIntent={kind:'review',focus:'plan-trigger-quality'};
for(const q of ['Bu planda iğne yeterli mi?','Bu taslakta fitil tek başına yeter mi?','Does a wick count for this draft?','Is a wick enough for this plan?']){
 for(const hasPlan of [true,false])assert.deepEqual(readScenarioRequest(q,()=>null,hasPlan),wickIntent,q);
}
for(const q of ['İğne yetiyor mu?','Fitil yeter mi?','Is a wick enough?']){
 assert.deepEqual(parse(q),wickIntent,q);
 assert.equal(readScenarioRequest(q,()=>null,false),null,q);
}
for(const q of ['İğne yeter mi ve çiz','Bu planda iğne yeterli mi ve emir aç','Which wick is higher?','Fitili ölç']){
 assert.notEqual(parse(q)?.focus,'plan-trigger-quality',q);
}
for(const s of ['Emin misin?','tekrar kontrol eder misin','Bu pozisyon hâlâ geçerli mi?',
 'Emin misin tekrar kontrol et','SL geldi mi','teyit geldi mi','pozisyonu tekrar kontrol et',
 'bir daha bak','işlem önerisini kontrol eder misin?','işlem ne durumda','tekrar bakabilir misin'])assert.equal(parse(s)?.kind,'review',s);
for(const s of ['neden bu yön','niye','neden short','ters senaryo ne'])assert.equal(parse(s)?.focus,'explain',s);
assert.deepEqual(parse('neden bekliyoruz'),{kind:'review',focus:'wait'});
for(const s of ['XAUUSD grafiğini oku','altın için grafik ne diyor','XAU/USD teknik analiz yap','FX ile grafiği oku']){
  const q=parse(s);assert.equal(q?.focus,'read',s);assert.equal(q.plot,false);
}
for(const s of ['FX ile işlem öner','altın fx bölgelerine göre işlem önerisi ver','XAUUSD FX ile pozisyon önerisi ver','FX destekliyor mu']){
  assert.equal(parse(s)?.focus,'fx',s);
}
for(const s of ['XAUUSD grafiğini oku ve işlem önerisi ver','XAUUSD 5 dk grafiği baştan sona oku, yön ver ve giriş TP SL çiz',
 'FX indikatörüne göre XAUUSD işlem önerisi ver','altına işlem öner','XAUUSD işlem bulurmusun','bana altın için long mu short mu söyler misin']){
  const q=parse(s);assert.equal(q?.symbol,'XAU/USD',s);assert.equal(q?.plot,true,s);
}
for(const s of ['FX çiz','FX sil','bu pozisyonu kapat','işlem aç','pozisyon aç','bir lot al','FX ile emir gönder',
 'FX grafiğini oku ve pozisyon aç','neden short aç','tekrar kontrol et ve al','grafiği okuma','FX ile işlem önerme','alarm kur'])assert.equal(parse(s),null,s);

for(const q of ['Bu taslak hakkında ne sorabilirim?', 'Peki son plan hakkında neler sorabilirim?',
 'What can I ask about this draft?', 'Please what can I ask about my plan?']){
  assert.deepEqual(readScenarioRequest(q,()=>null,false),{kind:'review',focus:'plan-help'});
}
assert.equal(parse('Which chart interval was this plan prepared on?')?.focus,'plan-source');
for(const q of ['Bu taslak alış mı satış mı?','Önceki taslağın yönü neydi?','Was this draft long or short?']){
 assert.deepEqual(readScenarioRequest(q,()=>null,false),{kind:'review',focus:'plan-direction'},q);
}
for(const q of ['Bu taslak alış mı satış mı ve emir ver','Was this draft long or short and submit an order']){
 assert.equal(parse(q),null,q);
}

for(const q of ['Bu planı hangi veri sağlayıcıyla hazırladın?',
 'Peki bu taslak hangi kaynaktan?', 'Bu planın veri sağlayıcısı neydi?',
 'Which data provider was used for this plan?', 'What data source was used for my draft?']){
  assert.deepEqual(readScenarioRequest(q,()=>null,false),{kind:'review',focus:'plan-source'},q);
}
for(const q of ['Veri sağlayıcısını değiştir','Bu planı hangi veri sağlayıcıyla hazırladın ve emir gönder',
 'Which data provider was used for this plan and submit an order']){
  assert.equal(parse(q),null,q);
}

assert.equal(parse('Bu taslak hakkında ne sorabilirim ve emir gönder'),null);

const start=1800000000,step=300;
const bars=Array.from({length:360},(_,i)=>[start+i*step,100+i,102+i,99+i,101+i]);
const now=bars.at(-1)[0]+step;
const read=(arr,at=now)=>readContext(arr,step,at);
const ctx=read(bars);
assert.equal(ctx.higher.minutes,60);assert.equal(ctx.higher.trend,1);
assert.equal(ctx.sma20,450.5);assert.equal(ctx.sma50,435.5);assert.equal(ctx.rsi,100);
assert.equal(ctx.structure,null);assert.equal(ctx.line.length,24);
assert.equal(ctx.fx.cutoff,now);
assert(ctx.fx.channels.main&&ctx.fx.channels.sub);
assert.equal(read(bars,now-1),null);
assert.equal(read(bars.slice(-24)).sma50,null);
assert.equal(read([...bars.slice(0,300),...bars.slice(-22)]),null);
assert.equal(read([...bars.slice(0,300),...bars.slice(-31)]).higher,null);
const append=[...bars,[now,460,9999,100,9998]];
assert.deepEqual(read(append,now+step).higher,ctx.higher);
assert.equal(read(append,now+step).breakSide,1);
const plan={entry:100,target:110,stop:95,direction:1};
const zone={price:105,inner:104,role:'roof',confirmed:true};
const risk=z=>contextRisk({higher:{trend:-1},structure:-1,fx:{levels:[z]}},plan);
assert.equal(risk(zone).barrier,zone);
assert.equal(risk({...zone,confirmed:false}).barrier,undefined);
assert.equal(risk({...zone,inner:111,price:112}).barrier,undefined);
assert(risk(zone).penalty>risk({...zone,confirmed:false}).penalty);
const prev={selection:{kind:'conditional',levels:plan},period:'5',closeTime:start,scan:{horizon:6}};
const candle=(n,o,h,l,c)=>[start+n*step,o,h,l,c];
const first=candle(0,98,100,97,99),trig=candle(1,99,104,98,101);
const track=(...after)=>auditPrior(prev,[first,...after],step,now)?.status;
assert.equal(track(),undefined);
assert.equal(track(trig),'active');
assert.equal(track(candle(1,98,99,96,99)),'waiting');
assert.equal(track(candle(1,98,99,94,96)),'cancelled');
assert.equal(track(trig,candle(2,101,111,96,105)),'target');
assert.equal(track(trig,candle(2,101,109,94,100)),'stop');
assert.equal(track(trig,candle(2,101,111,93,105)),'ambiguous');
assert.equal(track(trig,candle(3,101,111,93,105)),'gap');
assert.equal(track(trig,candle(2,111,113,110,112)),'ambiguous');
assert.equal(track(...Array.from({length:6},(_,i)=>candle(i+1,98,99,97,98))),'expired');
assert.equal(auditPrior({...prev,selection:{kind:'confirmed',levels:plan}},[first,trig],step,now),null);
assert.equal(auditPrior({...prev,scan:{horizon:6,window:[[start,97,100,97,99]]}},[first,trig],step,now).status,'revised');
for(const t of [(en,tr)=>tr,(en,tr)=>en]){
 const opts={t,price:v=>v.toFixed(2),time:String,symbol:'XAU/USD',interval:'5',source:'fixture',gate:{ready:true,status:'no-match'}};
 const scan=createScenarioScan(bars,{cadence:step,now}).advance(720).result;
 const sel=scenarioSelection(scan,opts.gate);
 assert(contextCopy(scan,sel,opts).details.length>5);
 const msg=studyAnswer(scan,sel,{...opts,focus:'read'});
 assert.match(msg.text,/RSI14/);assert.doesNotMatch(msg.text,/TP |SL |NaN|undefined/);
 assert(auditCopy({status:'ambiguous'},step,opts).length>10);
}
console.log('ADAM context, FX, review outcomes, read-only questions and intent boundaries passed.');

for(const [phrase,evidence] of [
 ['Planın sonucu neden belirsiz?','reason'],['Bu taslağın sonucu niye belirsiz?','reason'],
 ['Tetik ve stop aynı mumda mı?','trigger-stop'],['Aynı mumda hedef ve stop görüldü mü?','both-exits'],
 ['Aynı mumda stop ve hedef görüldüyse hangisi önceydi?','both-exits'],
 ['Aynı mumda TP ve SL geldiyse hangisi önce geldi?','both-exits'],
 ['Which came first, stop or target, in the same candle?','both-exits']
]){
 for(const context of [false,true])assert.deepEqual(readScenarioRequest(phrase,()=>null,context),{kind:'review',focus:'outcome',evidence});
 for(const suffix of [' ve çiz',' ve emir ver']){
  const mixed=parse(phrase.slice(0,-1)+suffix);
  assert.ok(!mixed||mixed.kind==='clarify',phrase+suffix);
 }
}
const tr=(en,tr)=>tr;
const recorded={...prev,scan:{horizon:6,window:[first]}};
function evidence(rows,question='reason',draft=recorded){
 const closed=[first,...rows];
 const out=auditPrior(draft,closed,step,now);
 return auditEvidenceCopy(draft,out,closed,{t:tr,question});
}
assert.match(evidence([candle(1,99,106,94,104)],'trigger-stop'),/stopa temas etti ve kapanışı tetik/);
assert.match(evidence([candle(1,99,112,94,104)],'both-exits'),/Mum hedefe de temas etti, ancak tetik teyidi sayılmadı/);
assert.match(evidence([candle(1,99,112,96,111)]),/hedefte veya hedefin ötesinde kapandı/);
assert.match(evidence([trig,candle(2,101,111,94,105)],'both-exits'),/aynı mum hem stopa hem hedefe temas etti/);
assert.match(evidence([trig,candle(2,101,111,94,105)],'trigger-stop'),/sorduğun çakışmayı göstermiyor/);
assert.match(evidence([trig,candle(2,111,113,110,112)]),/hedef seviyesinin ötesinde açıldı/);
assert.match(evidence([trig,candle(2,94,96,93,96)]),/stop seviyesinin ötesinde açıldı/);
assert.match(evidence([trig,candle(3,101,111,94,105)]),/eksik veya kesintili/);
assert.equal(evidence([trig], 'reason',{...recorded,scan:{horizon:6,window:[candle(0,98,100,96,99)]}}),'');
assert.equal(evidence([trig,candle(2,101,111,94,105)],'reason',prev),'');
assert.equal(evidence([trig],'reason'),'');
const short={...recorded,selection:{kind:'conditional',levels:{direction:-1,entry:100,stop:105,target:90}}};
assert.match(evidence([candle(1,101,103,96,99),candle(2,89,90,87,88)],'reason',short),/hedef seviyesinin ötesinde açıldı/);

for(const phrase of ['Bu taslağın izleme süresi ne zaman doluyor?','Planı kaç mum daha izliyorsun?','Bu planın izleme süresi doldu mu?','Bu taslak kaç mum geçerliydi?','kaç mum izlendi bu plan?','How many candles was this draft monitored for?','Bu taslak iptal mi oldu, yoksa süresi mi doldu?','Was this draft cancelled or did it expire?','Was the plan canceled or did it expire?']){
 for(const context of [true,false])assert.deepEqual(readScenarioRequest(phrase,()=>null,context),{kind:'review',focus:'outcome',window:true});
 assert.equal(parse(phrase.slice(0,-1)+' ve alarm kur'),null);
 assert.equal(parse(phrase.slice(0,-1)+' ve çiz'),null);
}
function windowAnswer(after,draft=recorded,cutoff=now){
 const closed=[first,...after].filter(b=>b[0]+step<=cutoff);
 return auditWindowCopy(draft,auditPrior(draft,closed,step,cutoff),closed,step,{time:String,t:tr});
}
const waitingBars=Array.from({length:6},(_,i)=>candle(i+1,98,99,97,98));
assert.match(windowAnswer([]),/Doğrulanmış mum: 0\/6.*kalan mum: 6/);
assert.match(windowAnswer([trig,waitingBars[1]],recorded,start+2*step),/Doğrulanmış mum: 1\/6.*kalan mum: 5/);
assert.match(windowAnswer([trig]),new RegExp('son izleme kapanışı: '+(start+7*step)));
assert.match(windowAnswer(waitingBars),/Doğrulanmış mum: 6\/6.*kapanışlarıyla doldu/);
assert.match(windowAnswer([trig,...waitingBars.slice(1)]),/kapanışlarıyla doldu/);
assert.match(windowAnswer([trig,candle(2,101,111,94,105),waitingBars[2]]),/Doğrulanmış mum: 2\/6.*mum sınırı dolmadan sona erdi/);
assert.match(windowAnswer([...waitingBars.slice(0,5),candle(6,99,106,94,104)]),/Son izleme mumunda bir sonuç durumu/);
assert.doesNotMatch(windowAnswer([trig,waitingBars[2]]),/kalan mum|son izleme kapanışı|Doğrulanmış mum:/);
assert.match(windowAnswer([trig], {...recorded,scan:{horizon:6,window:[candle(0,98,100,96,99)]}}),/ilerlemeyi ya da sürenin dolduğunu doğrulayamıyorum/);
assert.match(windowAnswer([trig],prev),/ilerlemeyi ya da sürenin dolduğunu doğrulayamıyorum/);
assert.match(windowAnswer([trig],{...recorded,scan:{...recorded.scan,horizon:2}}),/doğrulanabilir bir izleme süresi kayıtlı değil/);

for(const phrase of ['Bu planı hangi mum tetikledi?','Planın tetik kapanışı kaçtı?','Tetik hangi mumda teyit edildi?','Teyit geldi mi, yoksa hâlâ bekliyor mu?','Bu taslak tetik teyidi aldı mı?','Is the trigger confirmed or still pending?']){
 for(const context of [true,false])assert.deepEqual(readScenarioRequest(phrase,()=>null,context),{kind:'review',focus:'outcome',receipt:true});
 assert.equal(parse(phrase.slice(0,-1)+' ve emir ver'),null);
 assert.equal(parse(phrase.slice(0,-1)+' ve çiz'),null);
}
for(const q of ['Kapanış geldi ama neden teyit olmadı?','Bu planın son kapanışı neden teyit sayılmadı?','Why didn’t the close confirm this plan?']){
 for(const context of [true,false])assert.deepEqual(readScenarioRequest(q,()=>null,context),{kind:'review',focus:'outcome',receipt:true,whyPending:true});
 assert.equal(parse(q.slice(0,-1)+' ve emir ver'),null);
 assert.equal(parse(q.slice(0,-1)+' ve çiz'),null);
}
for(const q of ['İğne eşiği geçti mi, mum nerede kapandı?','Fitil eşiği aştı mı, mum nerede kapandı?','Did the wick cross the threshold and where did the candle close?']){
 for(const context of [true,false])assert.deepEqual(readScenarioRequest(q,()=>null,context),{kind:'review',focus:'outcome',receipt:true,wickClose:true});
 assert.equal(parse(q.slice(0,-1)+' ve emir ver'),null);
 assert.equal(parse(q.slice(0,-1)+' ve çiz'),null);
}
for(const q of ['Teyit için sadece gövde mi eksikti?','Sadece mum gövdesi mi yetersizdi?','Was the candle body the only thing missing for confirmation?']){
 for(const context of [true,false])assert.deepEqual(readScenarioRequest(q,()=>null,context),{kind:'review',focus:'outcome',receipt:true,whyPending:true,bodyOnly:true});
 assert.equal(parse(q.slice(0,-1)+' ve çiz'),null);
}
for(const q of ['Kapanış eşiği geçtiyse payı ne kadar eksikti?','Kapanış payı ne kadar eksik kaldı?','How far short was the close of the required clearance?']){
 for(const context of [true,false])assert.deepEqual(readScenarioRequest(q,()=>null,context),{kind:'review',focus:'outcome',receipt:true,clearance:true});
 assert.equal(parse(q.slice(0,-1)+' ve çiz'),null);
}
const receiptOptions={time:String,price:String,t:tr};
function receipt(after,draft=recorded,cutoff=now){
 const closed=[first,...after].filter(b=>b[0]+step<=cutoff);
 return auditTriggerCopy(draft,auditPrior(draft,closed,step,cutoff),closed,step,receiptOptions);
}
assert.match(receipt([trig]),new RegExp('kapanış saati: '+(start+2*step)+'.*\\s+Gözlenen tetik kapanışı: 101 · Planlanan giriş: 100'));
assert.match(receipt([trig,candle(2,101,111,94,105)]),/Gözlenen tetik kapanışı: 101[\s\S]*Sonraki çıkışın sonucu belirsiz/);
assert.match(receipt([candle(1,99,106,94,104)]),/teyit sayılmadı/);
assert.doesNotMatch(receipt([trig],recorded,start+step),/Gözlenen tetik/);
assert.match(receipt([waitingBars[0]]),/henüz tetiklenmedi/);
const wickClose=(after,draft=recorded,cutoff=now)=>{
 const closed=[first,...after].filter(b=>b[0]+step<=cutoff);
 return auditTriggerCopy(draft,auditPrior(draft,closed,step,cutoff),closed,step,{...receiptOptions,wickClose:true,now:cutoff});
};
assert.match(wickClose([candle(1,99,102,97,99)]),/En yüksek: 102 · Kapanış: 99 · Giriş eşiği: 100.*Fitil eşiği geçti.*Kapanış eşiğin gerisinde/);
assert.match(wickClose([candle(1,101,103,98,101)],short),/En düşük: 98 · Kapanış: 101.*Fitil eşiği geçti/);
assert.match(wickClose([candle(1,99,100,97,100)]),/eşiğe değdi ama aşmadı.*Mum tam eşikte kapandı/);
assert.match(wickClose([waitingBars[0]]),/uç fiyatı eşiğe ulaşmadı/);
assert.match(wickClose([trig]),/gövdesi de eşiğin ötesine geçti.*tek başına teyit ya da gerçekleşen emir/);
assert.doesNotMatch(wickClose([trig],recorded,start+step),/Giriş eşiği:/);
assert.match(wickClose([waitingBars[2]]),/eksik mum/);
const clearanceDraft=(draft,levels)=>({...draft,selection:{kind:'conditional',levels:{...levels,
 pattern:'double-bottom',ruleVersion:scenarioRuleVersion,minBody:1,minClearance:2}}});
const clearanceCopy=(after,draft,cutoff=now)=>{
 const closed=[first,...after].filter(b=>b[0]+step<=cutoff);
 return auditTriggerCopy(draft,auditPrior(draft,closed,step,cutoff),closed,step,{...receiptOptions,clearance:true,now:cutoff});
};
const measuredLong=clearanceDraft(recorded,plan);
assert.match(clearanceCopy([trig],measuredLong),/kapanış payı: 1 · Kayıtlı alt sınır: 2.*Eksik pay: 1 fiyat birimi/);
assert.match(clearanceCopy([waitingBars[0]],measuredLong),/payı: -2.*giriş eşiğini aşmadı.*Eksik pay: 4/);
assert.match(clearanceCopy([candle(1,99,105,97,102)],measuredLong),/payı: 2.*koşulu karşılandı/);
assert.match(clearanceCopy([candle(1,101,103,96,99)],clearanceDraft(short,short.selection.levels)),/kapanış payı: 1.*Eksik pay: 1/);
assert.match(clearanceCopy([trig],recorded),/alt sınırı kayıtlı değil/);
assert.match(clearanceCopy([waitingBars[2]],measuredLong),/eksik mum/);
assert.doesNotMatch(clearanceCopy([trig],measuredLong,start+step),/Eksik pay:/);
const pendingWhy=(after,draft=recorded,cutoff=now,bodyOnly=false)=>{
 const closed=[first,...after].filter(b=>b[0]+step<=cutoff);
 return auditTriggerCopy(draft,auditPrior(draft,closed,step,cutoff),closed,step,{...receiptOptions,whyPending:true,bodyOnly,now:cutoff});
};
assert.match(pendingWhy([waitingBars[0]]),/Son incelenen kapanış: 98.*Kapanış giriş eşiğini aşmadı/);
assert.match(pendingWhy([candle(1,103,105,99,101)]),/Mum gövdesi plan yönünde kapanmadı/);
assert.match(pendingWhy([candle(1,103,105,99,101)],recorded,now,true),/tek koşul gövdeydi[\s\S]*Mum gövdesi plan yönünde kapanmadı/);
assert.match(pendingWhy([waitingBars[0]],recorded,now,true),/Gövde dışında da karşılanmayan koşullar[\s\S]*giriş eşiğini aşmadı/);
assert.match(pendingWhy([candle(1,97,99,97,98)],recorded,now,true),/Gövde kendi koşulunu karşıladı[\s\S]*giriş eşiğini aşmadı/);
assert.doesNotMatch(pendingWhy([trig],recorded,now,true),/tek koşul gövdeydi/);
assert.doesNotMatch(pendingWhy([waitingBars[0]],recorded,start+step,true),/tek koşul gövdeydi|Gövde kendi koşulunu/);

assert.doesNotMatch(pendingWhy([trig]),/Son incelenen kapanış:/);
assert.doesNotMatch(pendingWhy([waitingBars[0]],recorded,start+step),/Son incelenen kapanış:/);
assert.match(pendingWhy([waitingBars[2]]),/eksik mum/);
assert.match(pendingWhy([trig],{...recorded,selection:{kind:'conditional',levels:{...plan,mode:'pullback'}}}),/Daha önce ayrı bir mumda geri test yoktu/);

assert.match(receipt([trig,waitingBars[2]]),/eksik mum/);
assert.match(receipt([trig],prev),/Tetik mumunu doğrulayamadım/);
assert.match(receipt([trig],{...recorded,scan:{...recorded.scan,window:[candle(0,98,100,96,99)]}}),/kaynak mumun yüklü değerleri kayıttan farklı/);
assert.match(auditTriggerCopy(recorded,{status:'active',triggerTime:trig[0],triggerPrice:105},[first,trig],step,receiptOptions),/Tetik mumunu doğrulayamadım/);
assert.match(receipt([candle(1,101,103,96,99)],short),/Gözlenen tetik kapanışı: 99 · Planlanan giriş: 100/);

for(const [phrase,exitReceipt] of [['Stopa hangi mumda değdi?','stop'],['Hedefe ne zaman temas etti?','target'],['Çıkış hangi mumda görüldü?','either'],['Teyitten önce stopa hangi mumda değdi?','cancelled'],['Which candle touched the stop before confirmation?','cancelled'],['Teyit gelmeden stop oldu mu?','cancelled'],['Tetik onayı gelmeden stopa değdi mi?','cancelled'],['Did the stop get touched before confirmation?','cancelled']]){
 for(const context of [true,false])assert.deepEqual(readScenarioRequest(phrase,()=>null,context),{kind:'review',focus:'outcome',exitReceipt});
 assert.equal(parse(phrase.slice(0,-1)+' ve kapat'),null);
 assert.equal(parse(phrase.slice(0,-1)+' ve çiz'),null);
}
function exitAnswer(after,requested='either',draft=recorded,cutoff=now,duration=false){
 const closed=[first,...after].filter(b=>b[0]+step<=cutoff);
 return auditExitCopy(draft,auditPrior(draft,closed,step,cutoff),closed,step,{...receiptOptions,requested,duration});
}
const stopBar=candle(2,101,109,94,100),targetBar=candle(2,101,111,96,105);
for(const [q,exitReceipt] of [['Tetik teyidinden sonra hedefe kadar kaç mum geçti?','target'],
 ['Teyitten sonra stopa kadar kaç mum geçti?','stop'],['How many closed candles passed from confirmation to exit?','either']]){
 for(const context of [true,false])assert.deepEqual(readScenarioRequest(q,()=>null,context),{kind:'review',focus:'outcome',exitReceipt,exitDuration:true});
 assert.equal(parse(q.slice(0,-1)+' ve çiz'),null);
}
const duration=(rows,requested='target',draft=recorded,cutoff=now)=>exitAnswer(rows,requested,draft,cutoff,true);
assert.match(duration([trig,targetBar]),/Teyitten hedef temasına: 1 kapanmış mum/);
assert.match(duration([trig,candle(2,101,108,97,104),candle(3,104,111,101,108)]),
 /Teyitten hedef temasına: 2 kapanmış mum[\s\S]*Teyit mumu hariç, temas mumu dahil/);
assert.match(duration([trig,stopBar],'stop'),/Teyitten stop temasına: 1 kapanmış mum/);
for(const rows of [[trig,stopBar],[candle(1,98,99,94,96)],[trig,candle(2,101,111,94,105)],
 [trig,candle(3,101,111,96,105)]]){
 assert.doesNotMatch(duration(rows),/Teyitten (?:hedef|stop) temasına:/);
}
assert.match(duration([trig,targetBar],'target',recorded,start+2*step),/çıkış görülmedi/);
assert.match(duration([trig,targetBar],'target',{...recorded,scan:{...recorded.scan,window:[candle(0,98,100,96,99)]}}),/kayıttan farklı/);
assert.match(auditExitCopy(recorded,{status:'target',triggerTime:trig[0],outcomeTime:start+3*step},
 [first,trig,candle(3,104,111,101,108)],step,{...receiptOptions,requested:'target',duration:true}),/kapanmış mumları doğrulayamadım/);
assert.match(exitAnswer([trig,stopBar],'stop'),new RegExp('mum kapanış saati: '+(start+3*step)+'[\\s\\S]*Mumun en düşüğü: 94 · Planlanan stop: 95'));
assert.match(exitAnswer([trig,stopBar],'target'),/hedef değil, stop teması kaydetti/);
assert.match(exitAnswer([trig,targetBar],'stop'),/stop değil, hedef teması kaydetti/);
assert.match(exitAnswer([trig,targetBar],'target'),/Mumun en yükseği: 111 · Planlanan hedef: 110/);
assert.match(exitAnswer([candle(1,101,103,96,99),candle(2,99,104,89,93)],'target',short),/Mumun en düşüğü: 89 · Planlanan hedef: 90/);
assert.match(exitAnswer([candle(1,101,103,96,99),candle(2,99,106,91,99)],'stop',short),/Mumun en yükseği: 106 · Planlanan stop: 105/);
const preStop=candle(1,98,99,94,96),preShortStop=candle(1,101,105,100,102);
assert.match(exitAnswer([preStop]),/taslak iptal oldu, bu bir çıkış sayılmadı/);
assert.match(exitAnswer([preStop],'cancelled'),new RegExp('İptal mumunun kapanış saati: '+(start+2*step)+'[\\s\\S]*Mumun en düşüğü: 94 · Planlanan stop: 95'));
assert.doesNotMatch(exitAnswer([preStop],'cancelled',recorded,preStop[0]+step-1),/İptal mumunun kapanış saati|Planlanan stop/);
assert.match(exitAnswer([preShortStop],'cancelled',short),/Mumun en yükseği: 105 · Planlanan stop: 105/);
assert.doesNotMatch(exitAnswer([candle(1,99,99.5,95.1,96)],'cancelled'),/İptal mumunun kapanış saati|Planlanan stop/);
assert.match(exitAnswer([trig,stopBar],'cancelled'),/teyitten önce stop teması göstermiyor.*tetikten sonra SL/);
assert.doesNotMatch(exitAnswer([trig,stopBar],'cancelled'),/İptal mumunun kapanış saati|Planlanan stop/);
assert.match(exitAnswer([candle(1,99,105,94,101)],'cancelled'),/doğrulayamadım.*sıralama belirsiz/);
assert.match(exitAnswer([candle(2,98,99,94,96)],'cancelled'),/doğrulayamadım.*eksik mum/);
assert.match(exitAnswer([preStop],'cancelled',{...recorded,scan:{...recorded.scan,window:[candle(0,98,100,96,99)]}}),/doğrulayamadım.*kayıttan farklı/);
assert.match(auditExitCopy(recorded,{status:'cancelled',triggerTime:null,outcomeTime:preStop[0]},
 [first,candle(1,99,100,96,97)],step,{...receiptOptions,requested:'cancelled'}),/Teyitten önce stop temasını doğrulayamadım/);
assert.match(exitAnswer([trig,candle(2,101,111,94,105)]),/sıralama belirsiz, sonuç sayılmadı/);
assert.match(exitAnswer([trig,candle(3,101,111,96,105)]),/eksik mum/);
assert.match(exitAnswer([trig,stopBar],'stop',prev),/çıkış mumunu doğrulayamadım/);
assert.match(exitAnswer([trig,stopBar],'stop',recorded,start+2*step),/çıkış görülmedi/);
assert.match(auditExitCopy(recorded,{status:'stop',triggerTime:trig[0],outcomeTime:targetBar[0]},[first,trig,targetBar],step,{...receiptOptions,requested:'stop'}),/çıkış mumunu doğrulayamadım/);

for(const q of ['Son planı kısaca özetle','Bu taslağın kısa özeti ne?','Planı baştan sona hatırlat']){
 for(const context of [true,false])assert.deepEqual(readScenarioRequest(q,()=>null,context),{kind:'review',focus:'plan-recap'});
 assert.equal(parse(q.replace(/\?$/,'')+' ve çiz'),null);
 assert.equal(parse(q.replace(/\?$/,'')+' ve emir aç'),null);
}
const summaryPlan={...recorded,symbol:'XAU/USD',provider:'fixture',scan:{...recorded.scan,at:start+step}};
const recapOpts={currentPeriod:'5',current:true,price:String,t:tr};
const recap=(p=summaryPlan,o=recapOpts)=>studyRecapAnswer(p,o);
assert.match(recap(),/Kaynak mum kapanışı: .* UTC[\s\S]*yeni analiz yapmadım[\s\S]*giriş teyit edilmemişti[\s\S]*Long · Giriş: 100 · Stop: 95 · Hedef: 110/);
assert.match(recap(summaryPlan,{...recapOpts,currentPeriod:'60',current:false}),/Grafiğin zaman dilimi farklı.*geçmiş referans/);
assert.match(recap(summaryPlan,{...recapOpts,current:false}),/güncel geçerliliği kontrol edilmedi/);
assert.match(recap({...summaryPlan,selection:{kind:'confirmed',levels:short.selection.levels}}),/Grafik teyidi kaydedilmişti[\s\S]*Short · Giriş: 100 · Stop: 105 · Hedef: 90/);
assert.match(recap({...summaryPlan,selection:{kind:'managed'}}),/mevcut planı izliyordu/);
assert.match(recap({...summaryPlan,selection:{kind:'hold'},scan:{...summaryPlan.scan,trace:[],split:true}}),/karar beklemekti.*İki yönün puanları birbirine çok yakın/);
assert.doesNotMatch(recap({...summaryPlan,selection:{kind:'conditional',levels:{...plan,stop:100}}}),/Giriş: /);
assert.doesNotMatch(recap({...summaryPlan,scan:{...summaryPlan.scan,at:0}}),/Giriş: |Kaynak mum kapanışı/);

for(const q of ['Bu planın geri testi hangi mumda oldu?','Teyitten önce geri test var mıydı?','Bu taslakta retest kaydı var mı?','Geri test girişi onayladı mı?','Retest girişi teyit etti mi?','Bu taslakta retest girişi doğruladı mı?','Did the retest confirm the entry for this draft?']){
 for(const context of [true,false])assert.deepEqual(readScenarioRequest(q,()=>null,context),{kind:'review',focus:'outcome',retestReceipt:true});
 assert.equal(parse(q.slice(0,-1)+' ve çiz'),null);
 assert.equal(parse(q.slice(0,-1)+' ve emir aç'),null);
}
const pullback={...recorded,selection:{kind:'conditional',levels:{...plan,mode:'pullback'}}};
const touch=candle(1,101,103,99,100),separate=candle(2,100,105,98,103);
function retestAnswer(after,draft=pullback,cutoff=now){
 const closed=[first,...after].filter(b=>b[0]+step<=cutoff);
 return auditRetestCopy(draft,auditPrior(draft,closed,step,cutoff),closed,step,receiptOptions);
}
assert.match(retestAnswer([touch,separate]),new RegExp('Geri test mumunun kapanışı: '+(start+2*step)+'[\\s\\S]*Ayrı teyit mumu daha sonra kapandı: '+(start+3*step)));
assert.match(retestAnswer([touch,separate],pullback,start+2*step),/tek başına girişi teyit etmedi/);
assert.doesNotMatch(retestAnswer([touch,separate],pullback,start+2*step),/Ayrı teyit mumu/);
assert.match(retestAnswer([touch,candle(2,99,104,94,103)]),/tek başına girişi teyit etmedi[\s\S]*sıralama belirsiz/);
assert.match(retestAnswer([touch,candle(2,98,99,94,96)]),/taslak iptal/);
assert.match(retestAnswer([touch,...waitingBars.slice(1)]),/tetiklenmeden süresi doldu/);
assert.match(retestAnswer([waitingBars[0]]),/geri test teması kaydedilmedi/);
assert.match(retestAnswer([touch,waitingBars[2]]),/eksik mum/);
assert.match(retestAnswer([touch,separate],recorded),/ayrı bir geri test koşulu kayıtlı değil/);
assert.match(retestAnswer([touch],{...pullback,scan:{...pullback.scan,window:[candle(0,98,100,96,99)]}}),/kaynak mumun yüklü değerleri kayıttan farklı/);
assert.match(auditRetestCopy(pullback,{status:'active',retestTime:touch[0],triggerTime:touch[0],triggerPrice:100},[first,touch],step,receiptOptions),/doğrulayamadım/);
const shortPullback={...short,selection:{kind:'conditional',levels:{...short.selection.levels,mode:'pullback'}}};
assert.match(retestAnswer([candle(1,99,101,96,100),candle(2,100,101,95,97)],shortPullback),/Ayrı teyit mumu daha sonra kapandı/);

for(const q of ['Planın sonucunu kontrol ederken hangi mum eksik?','Bu taslağın sonuç verisinde boşluk nerede?','Bu planın kaynak mumları değişti mi?','Sonuca karar vermek için veri yeterli mi?','Bu taslağın sonucunu doğrulamak için yeterli mum var mı?','Is there enough verified data to check this draft’s outcome?']){
 for(const context of [true,false])assert.deepEqual(readScenarioRequest(q,()=>null,context),{kind:'review',focus:'outcome',dataReceipt:true});
 assert.equal(parse(q.slice(0,-1)+' ve çiz'),null);
 assert.equal(parse(q.slice(0,-1)+' ve emir ver'),null);
}
const diagnose=(bars,draft=recorded,cutoff=now)=>inspectPriorWindow(draft,bars,step,cutoff);
const printData=check=>auditDataCopy(check,step,receiptOptions);
assert.equal(diagnose([trig]).reason,'anchor-missing');
assert.match(printData(diagnose([trig])),new RegExp('Kapanışı: '+(start+step)));
assert.deepEqual(diagnose([first,candle(2,101,111,96,105)]),{reason:'forward-gap',at:start+step,later:start+2*step,audit:'gap'});
assert.match(printData(diagnose([first,candle(2,101,111,96,105)])),new RegExp('kapanışı: '+(start+2*step)+'. Sonraki yüklü kapanış: '+(start+3*step)));
assert.equal(diagnose([first,candle(1,99,90,98,101)]).reason,'invalid-forward');
assert.equal(diagnose([first,trig,trig]).reason,'invalid-forward');
assert.equal(diagnose([first],recorded,start+step).reason,'not-closed');
assert.equal(diagnose([first]).reason,'no-forward');
assert.equal(diagnose([candle(0,98,103,97,99),trig]).reason,'source-changed');
const back=candle(-1,97,99,96,98);
assert.equal(diagnose([first,trig],{...recorded,scan:{horizon:6,window:[back,first]}}).reason,'source-unmatched');
assert.match(printData(diagnose([first,trig],prev)),/Kaynak pencere kayıtlı değil/);
assert.match(printData(diagnose([first,trig])),/kayıtlı mumlarla eşleşiyor/);
assert.equal(auditPrior({...recorded,scan:{horizon:6,window:[back,first]}},[first,trig],step,now).status,'revised');
assert.equal(auditPrior(recorded,[first,trig,trig],step,now).status,'gap');

// Missing middle source candle is not an OHLC revision, even with leading history.
const sourceWindow=[candle(-2,98,100,97,99),candle(-1,98,100,97,99),first];
const preciseDraft={...recorded,scan:{...recorded.scan,window:sourceWindow}};
const missingSource=[candle(-3,98,100,97,99),sourceWindow[0],first,trig];
const changedSource=[sourceWindow[0],candle(-1,98,101,97,99),first,trig];
const verifySource=(rows,reason)=>{
 const check=inspectPriorWindow(preciseDraft,rows,step,start+1200);
 const outcome=auditPrior(preciseDraft,rows,step,start+1200);
 assert.equal(check.reason,reason);
 assert.equal(outcome.status,'revised');assert.equal(outcome.sourceReason,reason);
 assert.equal(outcome.triggerTime,undefined);assert.equal(outcome.outcomeTime,undefined);
 const expects=reason==='source-unmatched'?/eşleştirilemedi.*değiştiği doğrulanmadı/:/kaynak mumun yüklü değerleri kayıttan farklı/;
 assert.match(auditDataCopy(check,step,receiptOptions),expects);
 for(const copy of [
   auditCopy(outcome,step,receiptOptions),
   auditTriggerCopy(preciseDraft,outcome,rows,step,receiptOptions),
   auditExitCopy(preciseDraft,outcome,rows,step,{...receiptOptions,requested:'stop'}),
   auditRetestCopy({...preciseDraft,selection:{kind:'conditional',levels:{...plan,mode:'pullback'}}},outcome,rows,step,receiptOptions)
 ]){assert.match(copy,expects);assert.match(copy,/Sonuç doğrulanamadı/);}
};
verifySource(missingSource,'source-unmatched');
verifySource(changedSource,'source-changed');
verifySource([candle(-3,98,100,97,99),candle(-2,98,101,97,99),first,trig],'source-unmatched');
assert.match(auditCopy({status:'revised'},step,receiptOptions),/kayıtlı pencereyle eşleşmiyor/);

for(const q of ['Bu planı ne zaman tekrar kontrol etmek mantıklı?','Bu planı tekrar kontrol etmek için hangi kapanışı beklemeliyim?','Planı tekrar kontrol etmek için yeni mum bekleyeyim mi?']){
 for(const context of [true,false])assert.deepEqual(readScenarioRequest(q,()=>null,context),{kind:'review',focus:'recheck-readiness'});
 assert.equal(parse(q.slice(0,-1)+' ve emir ver'),null);
 assert.equal(parse(q.slice(0,-1)+' ve alarm kur'),null);
}
for(const q of ['Bekliyor diyorsun, son kapanış ne zaman?','Bu plan için son doğrulanmış kapanış ne zaman?','When was the last verified close for this plan?']){
 for(const context of [true,false])assert.deepEqual(readScenarioRequest(q,()=>null,context),{kind:'review',focus:'recheck-readiness',closeTime:true});
 assert.equal(parse(q.slice(0,-1)+' ve emir ver'),null);
}
const readyDraft={...recorded,scan:{...recorded.scan,at:start+step}};
const readReady=(rows=[first],opts={},draft=readyDraft)=>inspectRecheckReadiness(draft,rows,step,{
 now:start+2*step-1,ready:true,online:true,autoFollow:true,session:'open',viewOffset:0,...opts
});
assert.deepEqual(readReady(),{reason:'same-close',lastClose:start+step,next:start+2*step});
assert.equal(readReady([first],{session:null}).next,null);
assert.deepEqual(readReady([first,trig],{now:start+2*step}),{reason:'new-close',lastClose:start+2*step});
assert.equal(readReady([first,trig],{ready:false}).reason,'forming');
assert.equal(readReady([first,trig],{ready:false}).next,undefined);
assert.equal(readReady([first],{now:start+2*step}).reason,'not-loaded');
assert.equal(readReady([first],{ready:false}).reason,'not-ready');
assert.equal(readReady([first],{autoFollow:false}).reason,'paused');
assert.equal(readReady([first],{online:false}).reason,'offline');
assert.equal(readReady([first],{session:'closed'}).reason,'closed');
assert.equal(readReady([first],{viewOffset:1}).reason,'historical-view');
assert.equal(readReady([trig]).reason,'anchor-missing');
assert.equal(readReady([candle(0,98,103,97,99)]).reason,'source-changed');
assert.equal(readReady([first,candle(2,99,102,98,100)],{now:start+3*step}).reason,'gap');
assert.equal(readReady([first],{}, {...readyDraft,scan:{...readyDraft.scan,window:[candle(-1,98,100,97,99),first]}}).reason,'source-unmatched');
assert.match(recheckReadinessCopy(readReady(),receiptOptions),/beklenen sonraki kapanış: .*Yeni analiz yapmadım/);
assert.doesNotMatch(recheckReadinessCopy(readReady([first],{session:null}),receiptOptions),/beklenen sonraki kapanış/);
const pausedDraftOptions={...receiptOptions,pausedDraft:true};
const pausedDraftCopy=recheckReadinessCopy(readReady(),pausedDraftOptions);
assert.match(pausedDraftCopy,/Son doğrulanmış kapanış: .*Stop teması nedeniyle.*yeni ve doğrulanmış bir kapanış/);
assert.doesNotMatch(pausedDraftCopy,/beklenen sonraki kapanış/);
for(const reason of ['closed','offline','source-changed','gap','not-ready']){
  const guarded=recheckReadinessCopy({reason},pausedDraftOptions);
  assert.doesNotMatch(guarded,/Stop teması nedeniyle|Son doğrulanmış kapanış:|beklenen sonraki kapanış/);
}

const closeCopy=(check,loadedClose)=>recheckReadinessCopy(check,{...receiptOptions,closeTime:true,loadedClose});
assert.match(closeCopy(readReady(),start+step),new RegExp('Son doğrulanmış kapanış: '+(start+step)));
assert.doesNotMatch(closeCopy(readReady(),start+step),/Son yüklü kapanış|beklenen sonraki/);
assert.match(closeCopy(readReady([first,trig],{ready:false}),start+step),/Son doğrulanmış kapanış: .*Yeni mum henüz oluşuyor/);
assert.match(closeCopy({reason:'gap'},start+3*step),/doğrulayamadım.*Son yüklü kapanış \(bu plan için doğrulanmadı\)/);
assert.doesNotMatch(closeCopy({reason:'gap'},start+3*step),/Son doğrulanmış kapanış:/);

const viewRows=bars.slice(120,170),viewAt=viewRows.at(-1)[0]+step;
const viewRead=measureVisibleHistoricalReading(viewRows,{cadence:step,now});
assert.equal(viewRead.firstClose,viewRows[0][0]+step);
assert.equal(viewRead.at,viewAt);
assert.equal(viewRead.inputBars,50);
assert.equal(viewRead.reading.candle.close,viewRows.at(-1)[4]);
assert.equal(viewRead.context.run,50);
assert.deepEqual(viewRead.trace,[]);
assert.equal(measureVisibleHistoricalReading(viewRows,{cadence:step,now:viewAt-1}),null);
assert.equal(measureVisibleHistoricalReading(viewRows.slice(0,23),{cadence:step,now}),null);
assert.equal(measureVisibleHistoricalReading(viewRows.filter((_,i)=>i!==20),{cadence:step,now}),null);
const viewAnswer=studyAnswer(viewRead,{kind:'read',levels:null},{symbol:'XAU/USD',interval:'5',source:'fixture',
 focus:'read',price:String,time:String,t:tr});
assert.match(viewAnswer.text,/Kapanmış mumlar/);
assert.match(viewAnswer.details,new RegExp('Son kapanış '+viewRows.at(-1)[4]+' · '+viewAt));
assert.doesNotMatch(viewAnswer.text,/TP |SL |Giriş koşulu/);
