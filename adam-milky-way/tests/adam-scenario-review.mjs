import assert from 'node:assert/strict';
import {recipes} from "../src/adam-scenario-study.js";
import {scenarioRuleVersion} from '../src/market.js';
import {studyTriggerQualityAnswer,studyTriggerDistanceAnswer,studyLevelBasisAnswer,studyRiskDistanceAnswer,studyFreshnessAnswer,studyClosedAgeAnswer,studySourceAnswer,studyScoredAlternatives,studyFilteredOptions,studyInvalidation,studyEvidenceAnswer,studyWaitingReason as waitReason,studyReviewAnswer as review} from '../src/adam-scenario-view.js';
const ctx={price:n=>n.toFixed(2),time:String,t:(_,tr)=>tr};
const levels={direction:1,entry:100,stop:97,target:106};
const before={period:'5',closeTime:1000,scan:{cost:2,horizon:12},selection:{kind:'conditional',mode:'pullback',levels}};
const cmp=(selection={},extra={})=>review(before,{...before,...extra,selection:{...before.selection,...selection}},ctx);
const same=cmp();
assert.match(same.text,/Aynı kapanış[\s\S]*Yön ve görünen seviyeler aynı[\s\S]*yeni mum kapanmadı/);
assert.equal(same.details,'Mum kapanışı: 1300');
const changed=cmp({levels:{...levels,entry:101,target:108}}, {closeTime:1300,scan:{cost:4,horizon:16}});
assert.match(changed.text,/Yeni kapanış[\s\S]*Giriş eşiği 100.00 → 101.00 · TP 106.00 → 108.00/);
assert.doesNotMatch(changed.text,/SL |yeni mum kapanmadı/);
assert.match(changed.details,/1300 → 1600[\s\S]*Maliyet 2,00 → 4,00[\s\S]*12 → 16 mum/);
const reverted=cmp({kind:'hold',levels:null});
assert.match(reverted.text,/Eski seviyeler güncel değil/);
assert.doesNotMatch(reverted.text,/100.00|TP|SL/);
assert.match(cmp({kind:'confirmed'}).text,/Güncel grafik teyit veriyor/);
assert.match(review({...before,selection:{...before.selection,kind:'confirmed'}},before,ctx).text,/Teyit artık geçerli değil/);
assert.match(cmp({levels:{...levels,direction:-1,stop:103,target:94}}).text,/Yön değişti/);
assert.match(cmp({mode:'push-up'}).text,/senaryo değişti/);
assert.doesNotMatch(cmp({levels:{...levels,entry:100.001}}).text,/Giriş eşiği/);
const sourceWindow=[[700,100,103,97,101],[1000,101,104,98,102]];
const recorded={...before,scope:'local-tab|BTC/USD|Kraken|5',dataRevision:3,levelMode:'standard',
  scan:{...before.scan,window:sourceWindow}};
const settings={...recorded,scan:{...recorded.scan,cost:25}};
const costOnly=review(recorded,settings,ctx);
assert.equal(costOnly.costOnly,true);
assert.match(costOnly.text,/Mum verisi aynı|mum verisi aynı/);
assert.match(costOnly.text,/maliyet varsayımı değişti.*Yeni tetik veya çizim yok/);
assert.match(costOnly.details,/Maliyet 2,00 → 25,00/);
const rejectedOnCost=review(recorded,{...settings,selection:{kind:'hold',levels:null}},ctx);
assert.equal(rejectedOnCost.costOnly,true);
assert.match(rejectedOnCost.text,/Eski seviyeler güncel değil/);
assert.doesNotMatch(rejectedOnCost.text,/TP|SL|100.00/);
const newlyEligible=review({...recorded,selection:{kind:'hold',levels:null}},settings,ctx);
assert.match(newlyEligible.text,/Güncellenen ayarla.*Yeni piyasa teyidi yok/);
assert.doesNotMatch(newlyEligible.text,/Yeni bir senaryo oluştu|Güncel grafik teyit/);
const revisedWindow=[sourceWindow[0],[1000,101,104,98,103]];
const corrected=review(recorded,{...settings,dataRevision:4,scan:{...settings.scan,window:revisedWindow}},ctx);
assert.equal(corrected.costOnly,false);
assert.match(corrected.text,/Aynı kapanış, kaynak mum kaydı farklı/);
assert.match(corrected.text,/Maliyet varsayımı da değişti.*yeni mum teyidi değil/);
for(const changes of [{scope:'other tab'},{closeTime:1300},{dataRevision:4},
  {levelMode:'adaptive'},{scan:{...settings.scan,horizon:18}}])
  assert.equal(review(recorded,{...settings,...changes},ctx).costOnly,false);
const cancelled=review(recorded,{...recorded,closeTime:1300,audit:{status:'cancelled',outcomeTime:1300},
  selection:{kind:'hold',levels:null}},ctx);
assert.match(cancelled.text,/taslak iptal[\s\S]*Yeni giriş yok[\s\S]*ters yönde sinyal değildir/);
assert.doesNotMatch(cancelled.text,/100.00|97.00|106.00/);

const scoped={...before,symbol:'XAU/USD',provider:'biquote'};
assert.match(waitReason(scoped,ctx),/XAU\/USD · 5 dk · biquote[\s\S]*1300[\s\S]*Geri test[\s\S]*100.00/);
const pausedWait=waitReason({...scoped,stopTouched:true},ctx);
assert.match(pausedWait,/temas kaydedildi.*duraklatıldı.*kapanmış mumla yeniden kontrol/);
assert.doesNotMatch(pausedWait,/Eksik koşul:|100.00|Fitil tek başına/);
assert.match(waitReason({...scoped,scan:{trace:[{mode:'push-up',trend:1,reason:'distance'}]},
  selection:{kind:'hold'}},ctx),/giriş yoktu.*tetik uzak/);
const splitWait=waitReason({...scoped,scan:{split:true},selection:{kind:'hold'}},ctx);
assert.match(splitWait,/İki yönün puanları[\s\S]*doğrulanmış giriş seviyesi kaydedilmedi[\s\S]*yeni analiz veya çizim yapmadım/);
assert.doesNotMatch(splitWait,/100.00|97.00|106.00/);
const blockedWait=waitReason({...scoped,scan:{split:true},gateStatus:'cost-impossible',selection:{kind:'hold'}},ctx);
assert.match(blockedWait,/maliyet varsayımına göre riski karşılamıyor/);
assert.doesNotMatch(blockedWait,/İki yönün puanları|100.00|97.00|106.00/);

assert.match(waitReason({...scoped,scan:{trace:[],rows:[{reason:'cost',score:null},{reason:'cost',score:null}]},
  selection:{kind:'hold'}},ctx),/maliyet veya risk/);

assert.match(waitReason({...scoped,selection:{kind:'managed'}},ctx),/mevcut planı izliyordu/);
assert.match(waitReason({...scoped,selection:{kind:'read'}},ctx),/grafik okumasıydı; giriş kararı vermedim/);
assert.match(waitReason({...scoped,selection:{kind:'confirmed'}},ctx),/bekleme kararı yoktu/);
assert.match(studyInvalidation(scoped,ctx),/geri test[\s\S]*> 100.00[\s\S]*Teyitten önce[\s\S]*≤ 97.00/i);
assert.doesNotMatch(studyInvalidation(scoped,ctx),/temas kaydedildi/);
assert.match(studyInvalidation({...scoped,stopTouched:true},ctx),/temas kaydedildi.*duraklatıldı.*yeni teyit değil/);
assert.doesNotMatch(studyInvalidation({...scoped,stopTouched:true,selection:{...scoped.selection,
  levels:{...levels,stop:0}}},ctx),/temas kaydedildi|100.00|≤ 0.00/);
const short={...scoped,selection:{kind:'conditional',levels:{direction:-1,entry:100,stop:103}}};
assert.match(studyInvalidation(short,ctx),/< 100.00[\s\S]*≥ 103.00/);
assert.match(studyInvalidation({...scoped,selection:{kind:'hold'}},ctx),/geçersizlik seviyesi yok/);
assert.doesNotMatch(studyInvalidation({...scoped,selection:{kind:'confirmed',levels}},ctx),/97.00|100.00/);
assert.doesNotMatch(studyInvalidation({...short,selection:{...short.selection,levels:{direction:-1,entry:100,stop:97}}},ctx),/97.00|100.00/);
const rows=recipes.map(([mode],i)=>({mode,score:i<2?null:1,reason:i===0?'distance':i===1?'not-a-real-reason':'ready'}));
const filtering=(records)=>studyFilteredOptions({...scoped,scan:{rows:records}},ctx);
const filtered=filtering(rows);
assert.match(filtered,/XAU\/USD · 5 dk · biquote[\s\S]*elenenler: 2[\s\S]*tetik uzak[\s\S]*gerekçe kayıtlı değil/);
assert(!filtered.includes(recipes[2][2]));
assert.match(filtering(rows.map(x=>({...x,score:1}))),/elenen senaryo yok/);
assert.match(filtering(undefined),/doğrulayamadım/);
assert.match(filtering([...rows.slice(0,-1),rows[0]]),/doğrulayamadım/);
const ranked=(scan,selection=scoped.selection)=>studyScoredAlternatives({...scoped,scan,selection},ctx);
const winner={rows,choice:rows[2],split:false};
const alternatives=ranked(winner);
assert.match(alternatives,/puan alıp seçilmeyenler: 5[\s\S]*olasılık göstermez/);
for(const [,,name] of recipes.slice(0,3))assert(!alternatives.includes(name));
assert.match(ranked({...winner,choice:null,split:true}),/tarama birinci seçmedi/);
assert.match(ranked(winner,{kind:'confirmed',levels}),/teyitli girişi bu sıralamadan ayrı/);
assert.match(ranked({...winner,choice:rows[3]}),/doğrulayamadım/);
assert.match(ranked({rows:rows.map(x=>({...x,score:null})),split:false,choice:null}),/başka puanlı senaryo yok/);
const evidence={...scoped,closeTime:1800000000,scan:{at:1800000300,inputBars:280,scanned:256,tests:2048,skipped:1}};
const receipt=studyEvidenceAnswer(evidence,ctx);
assert.match(receipt,/XAU\/USD · 5 dk · biquote/);
assert.match(receipt,/2027-01-15 08:05 UTC/);
assert.match(receipt,/280 kapanmış mum.*256 adet 24 mumluk pencere.*2048 kural kontrolü/);
assert.match(receipt,/1 pencere, eksik mum nedeniyle atlandı/);
for(const patch of [{at:1800000000},{inputBars:279},{tests:-1},{skipped:undefined}]){
  assert.match(studyEvidenceAnswer({...evidence,scan:{...evidence.scan,...patch}},ctx),/doğrulayamadım/);
}
console.log('Scenario review: accurate candle times, changed levels only, cost and horizon, withdrawn/reversed plan, no new close.');

const provenance=(study=evidence,currentPeriod='5',current=true)=>studySourceAnswer(study,{...ctx,currentPeriod,current});
assert.match(provenance(),/Planın kaynağı: XAU\/USD · 5 dk · biquote[\s\S]*2027-01-15 08:05 UTC[\s\S]*Görüntülenen zaman dilimi: 5 dk[\s\S]*kontrol edilmiş veri durumuna ait[\s\S]*Yeni analiz yapmadım/);
assert.match(provenance(evidence,'60'),/Görüntülenen zaman dilimi: 60 dk[\s\S]*geçmiş referanstır, yeni sinyal değildir/);
assert.match(provenance(evidence,'5',false),/güncel geçerliliği doğrulanmadı/);
for(const study of [{...evidence,scan:{...evidence.scan,at:1}},{...evidence,period:'foo'},{...evidence,provider:null}])
  assert.match(provenance(study),/kaynağını doğrulayamadım/);

const baseStamp=evidence.closeTime;
const seq=[0,300,600,900].map(offset=>[baseStamp+offset,100,105,95,101]);
const age=(rows=seq,elapsed=900,stud=evidence)=>studyClosedAgeAnswer(stud,rows,{now:baseStamp+elapsed,t:ctx.t});
assert.match(age(),/kapanışı: 2[\s\S]*Oluşan mum hariç[\s\S]*geçerlilik teyidi/);
assert.match(age(seq.slice(0,1),300),/kapanışı: 0[\s\S]*Sonraki kapanmış mum yüklü değil/);
assert.match(age([seq[0],seq[2],seq[3]]),/kapanışı: 1[\s\S]*Zaman kopukluğu var: 1/);
assert.match(age(seq.slice(1)),/Kaynak mum yüklü kapanmış geçmişte bulunmuyor/);
assert.match(age([seq[0],seq[0]]),/doğrulayamadım/);
assert.match(age(seq,900,{...evidence,scan:{at:1}}),/doğrulayamadım/);
assert.match(age([seq[0],[baseStamp+300,100,90,95,101],seq[2],seq[3]]),/doğrulayamadım/);

const freshnessPlan={...evidence,scope:'s',revision:'r',key:'k'};
const freshnessState={period:'5',scope:'s',revision:'r',key:'k',ready:true,lastClosed:evidence.closeTime};
const fresh=(state={},plan=freshnessPlan)=>studyFreshnessAnswer(plan,{...freshnessState,...state,t:ctx.t});
assert.match(fresh(),/fark bulamadım[\s\S]*giriş teyidi veya yeni analiz değildir/);
assert.match(fresh({period:'60',scope:'s2',lastClosed:evidence.closeTime+600}),/zaman dilimi farklı: 5 dk → 60 dk[\s\S]*Grafik kapsamı/);
assert.doesNotMatch(fresh({period:'60',lastClosed:evidence.closeTime+600}),/Sonraki doğrulanmış mum/);
assert.match(fresh({lastClosed:evidence.closeTime+300,revision:'r2',key:'k2'}),/Sonraki doğrulanmış mum[\s\S]*revizyonu farklı[\s\S]*karar durumu farklı/);
assert.match(fresh({ready:false,gateNote:'Piyasa kapalı.'}),/hazır olduğu doğrulanmadı. Piyasa kapalı/);
assert.match(fresh({}, {...freshnessPlan,key:null}),/durumunu doğrulayamadım/);

const distances=(selection=scoped.selection,cost=2)=>studyRiskDistanceAnswer({...scoped,selection,scan:{cost}},ctx);
assert.match(distances(),/Koşullu taslak; giriş teyit edilmedi[\s\S]*Long[\s\S]*Giriş-stop fiyat mesafesi: 3.00[\s\S]*Giriş-hedef fiyat mesafesi: 6.00[\s\S]*Brüt ödül\/risk: 2,00R[\s\S]*2 baz puan[\s\S]*Net ödül\/risk: 1,98R[\s\S]*Yeni analiz yapmadım/);
assert.match(distances({kind:'confirmed',levels:{direction:-1,entry:100,stop:103,target:94}},0),/gerçekleşen emir değil[\s\S]*Short[\s\S]*3.00[\s\S]*6.00[\s\S]*Net ödül\/risk: 2,00R/);
assert.match(studyRiskDistanceAnswer({...scoped,scan:{}},ctx),/Brüt ödül\/risk: 2,00R[\s\S]*maliyet yok; net oranı doğrulayamıyorum/);
for(const cost of [null,-1,NaN,'2'])assert.match(distances(scoped.selection,cost),/net oranı doğrulayamıyorum/);
assert.match(distances(scoped.selection,600),/pozitif net ödül\/risk doğrulanamıyor/);
for(const l of [null,{...levels,stop:100},{...levels,target:99},{...levels,direction:-1},{...levels,entry:NaN},{...levels,stop:0}]){
  assert.match(distances({kind:'conditional',levels:l}),/doğrulanmış giriş, stop ve hedef mesafeleri yok/);
}
for(const kind of ['hold','managed'])assert.match(distances({kind,levels}),/mesafeleri yok/);

const basis=(selection=scoped.selection,part='both')=>studyLevelBasisAnswer({...scoped,selection},{...ctx,part});
const swing={kind:'conditional',levels:{...levels,stopBasis:'swing',targetBasis:'projection'}};
assert.match(basis(swing),/Koşullu taslak[\s\S]*SL 97.00 · Stop gerekçesi: gözlenen fiyat salınımı[\s\S]*TP 106.00 · Hedef gerekçesi: hesaplanan izdüşüm; gözlenen bir fiyat seviyesi değil[\s\S]*yeni analiz yapmadım/);
assert.doesNotMatch(basis(swing,'stop'),/TP |Hedef gerekçesi/);
assert.doesNotMatch(basis(swing,'target'),/SL |Stop gerekçesi/);
assert.match(basis({kind:'confirmed',levels:{direction:-1,entry:100,stop:103,target:94,stopBasis:'atr',targetBasis:'swing'}}),/gerçekleşen emir değil[\s\S]*ATR tabanlı[\s\S]*gözlenen fiyat bariyeri/);
assert.match(basis({kind:'confirmed',levels:{...levels,stopBasis:'bogus'}}),/Stop gerekçesi: kayıtlı değil[\s\S]*Hedef gerekçesi: kayıtlı değil/);
assert.match(basis({kind:'conditional',levels:{...levels,stopBasis:'atr'}}),/ATR tabanlı[\s\S]*Hedef gerekçesi: kayıtlı değil/);
for(const selection of [{kind:'hold',levels},{kind:'managed',levels},{kind:'conditional',levels:null},{kind:'conditional',levels:{...levels,stop:110}}])
  assert.match(basis(selection),/doğrulanmış plan seviyesi yok/);

const triggerAnchor=1800000000,triggerNow=triggerAnchor+310;
const triggerFixture=(close=98,direction=1,atr=2)=>{
  const row=[triggerAnchor,close,close+1,close-1,close];
  const plan={...scoped,closeTime:triggerAnchor,scan:{at:triggerAnchor+300,last:close,atr,window:[row]},
    selection:{kind:'conditional',levels:{entry:100,stop:100-direction*3,target:100+direction*6,direction}}};
  return {plan,row};
};
const trigger=(close,direction,atr)=>{const {plan,row}=triggerFixture(close,direction,atr);return studyTriggerDistanceAnswer(plan,row,{...ctx,now:triggerNow})};
assert.match(trigger(98,1,2),/Long[\s\S]*Kaynak mum kapanışı: 2027-01-15 08:05 UTC[\s\S]*Kapanış fiyatı: 98.00 · Giriş eşiği: 100.00[\s\S]*Tetiğe kalan fiyat mesafesi: 2.00[\s\S]*yaklaşık 1,00 ATR[\s\S]*giriş teyidi değildir[\s\S]*Yeni analiz yapmadım/);
assert.match(trigger(102,-1,2),/Short[\s\S]*Tetiğe kalan fiyat mesafesi: 2.00/);
for(const direction of [1,-1]){
  assert.match(trigger(100,direction,2),/Kapanış tam tetik eşiğinde/);
  assert.match(trigger(100+direction*2,direction,2),/tetik eşiğini şu fiyat mesafesiyle aşmış: 2.00/);
}
for(const atr of [null,0,-1,NaN,'2'])assert.match(trigger(98,1,atr),/Geçerli kayıtlı ATR yok/);
const validTrigger=triggerFixture();
const triggerRead=(plan=validTrigger.plan,row=validTrigger.row,now=triggerNow)=>studyTriggerDistanceAnswer(plan,row,{...ctx,now});
for(const row of [null,[...validTrigger.row.slice(0,4),99],[triggerAnchor+300,...validTrigger.row.slice(1)], [triggerAnchor,98,99,97.5,98]])
  assert.match(triggerRead(validTrigger.plan,row),/kaynak mum kapanışını doğrulayamadım/);
assert.match(triggerRead(validTrigger.plan,validTrigger.row,triggerAnchor+299),/doğrulayamadım/);
assert.match(triggerRead({...validTrigger.plan,scan:{...validTrigger.plan.scan,at:triggerAnchor}}),/doğrulayamadım/);
assert.match(triggerRead({...validTrigger.plan,selection:{kind:'conditional',levels:{...levels,stop:101}}}),/doğrulayamadım/);
for(const kind of ['hold','managed','confirmed'])assert.match(triggerRead({...validTrigger.plan,selection:{kind,levels}}),/bekleyen koşullu tetik yok/);

assert.match(triggerRead({...validTrigger.plan,scan:{...validTrigger.plan.scan,last:undefined,window:[[triggerAnchor,98,99,97]]}},[triggerAnchor,98,99,97]),/doğrulayamadım/);

const quality=(l,kind='conditional')=>studyTriggerQualityAnswer({...scoped,selection:{kind,levels:l,mode:'pullback'}},ctx);
const measured={...levels,pattern:'double-bottom',ruleVersion:scenarioRuleVersion,minBody:.18,minClearance:.06};
const measuredWait=l=>waitReason({...scoped,selection:{...scoped.selection,levels:l}},ctx);
assert.match(measuredWait(measured),/Fitil tek başına.*Asgari mum gövdesi: 0,18.*kapanış payı: 0,06/);
const unverifiableWait=measuredWait({...measured,ruleVersion:'old'});
assert.match(unverifiableWait,/Kayıtlı formasyon eşiklerini doğrulayamadım/);
assert.doesNotMatch(unverifiableWait,/0,18|0,06/);
assert.match(quality(measured),/üstünde kapanmalı[\s\S]*Fitil tek başına[\s\S]*Asgari mum gövdesi: 0,18 · Tetiği aşan asgari kapanış payı: 0,06[\s\S]*ayrı bir mumda geri test/);
assert.match(quality({...measured,pattern:'double-top',direction:-1,stop:103,target:94}),/altında kapanmalı/);
assert.match(quality(levels),/sayısal gövde veya kapanış payı alt sınırı yok/);
for(const patch of [{pattern:'fake'},{ruleVersion:'old'},{minBody:0},{minClearance:Infinity}])
  assert.match(quality({...measured,...patch}),/eşiklerini doğrulayamadım/);
for(const kind of ['hold','confirmed','managed'])assert.match(quality(measured,kind),/bekleyen koşullu tetik yok/);
