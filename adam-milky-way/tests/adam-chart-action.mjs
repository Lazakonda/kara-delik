import assert from 'node:assert/strict';
import {readAdamReadOnlyStudy,adamChartStudy,adamTermExplanations,pickAdamStudyMark} from '../src/adam-chart-action.js';
assert.equal(adamChartStudy('FVG'),'fvg');
assert.equal(adamChartStudy('kırılım'),'breaks');
assert.equal(adamChartStudy('BOS nerede?'),'breaks');
assert.equal(adamChartStudy('Bu nerede?','fvg'),'fvg');
assert.equal(adamChartStudy('Bu nerede?'),null);
assert.equal(adamChartStudy('FVG nedir?'),null);
assert.equal(adamChartStudy('FVG çizme'),null);
assert.equal(adamChartStudy('FVG ve BOS nerede?'),'ambiguous');
const bars=Array.from({length:5},(_,i)=>[i,0,1,0,1]);
const old=['breaks',5,'BOS',0,undefined,2],latest=['breaks',7,'BOS',1,undefined,4],future=['breaks',9,'BOS',3,undefined,5];
assert.equal(pickAdamStudyMark([latest,old,future],'breaks',bars),latest);
assert.equal(pickAdamStudyMark([latest,old,future],'breaks',bars.slice(0,4)),old);
assert.equal(pickAdamStudyMark([['fvg',3,'FVG',4,2]],'fvg',bars),null);
assert.equal(adamChartStudy('kırlım nerde'),'breaks');
assert.equal(adamChartStudy('O hangi mumda?','fvg'),'fvg');
assert.equal(adamChartStudy('FVG daha önce sormuştum'),null);
assert.equal(adamChartStudy('FVG çizmeni istemiyorum'),null);
assert.equal(adamChartStudy('FVG seviyorum'),null);
assert.deepEqual(adamTermExplanations('FVG ve CHoCH nedir?').map(x=>x.name),['FVG','CHoCH']);
assert.deepEqual(adamTermExplanations('SMA ne demek?').map(x=>x.name),['SMA']);
assert.deepEqual(adamTermExplanations('FVG nerede?'),[]);
assert.equal(adamChartStudy('XAUUSD FVG',null,{name:'XAU/USD',code:'XAUUSD'}),'fvg');
assert.equal(adamChartStudy('XAUUSD FVG seviyorum',null,{name:'XAU/USD',code:'XAUUSD'}),null);

for(const q of ['Çizmeden son FVG nerede?', 'Grafiğe dokunma, son FVG nerede?', 'Çizimlere dokunmadan son FVG’yi göster', 'Where is the last FVG without drawing'])
 assert.deepEqual(readAdamReadOnlyStudy(q),{study:'fvg',breakFilter:null},q);
assert.deepEqual(readAdamReadOnlyStudy('Grafiği değiştirmeden son BOS nerede?'),{study:'breaks',breakFilter:'BOS'});
assert.deepEqual(readAdamReadOnlyStudy('Son CHoCH nerede, işaretlemeden söyle'),{study:'breaks',breakFilter:'CHoCH'});
for(const q of ['Çizmeden son FVG’yi grafikte çiz','Grafiğe dokunmadan BTC aç, sonra son FVG nerede?', 'Grafiğe dokunma, alarmı sil'])
 assert.deepEqual(readAdamReadOnlyStudy(q),{study:null},q);
for(const q of ['Son FVG nerede?', 'Son FVG’yi grafikte çiz', 'FVG, grafik'])
 assert.equal(readAdamReadOnlyStudy(q),null,q);

for(const prompt of ['Neden ATR değerleri farklı?','ATR değerleri neden farklı?','Why are the ATR values different?','Why do ATR values differ?']){
 const [answer]=adamTermExplanations(prompt);
 assert.equal(answer?.name,'ATR',prompt);
 assert.match(answer.tr,/14 gerçek aralığın basit ortalaması.*Wilder.*önceki mumların etkisi.*kesin nedeni/s);
 assert.match(answer.en,/simple average of 14 true ranges.*Wilder.*earlier candles.*exact cause/s);
}
for(const prompt of ['ATR değerleri neden farklı ve FX çiz?','Why are ATR values different and draw FX?','Bu ATR kaç?'])
 assert.deepEqual(adamTermExplanations(prompt),[],prompt);
