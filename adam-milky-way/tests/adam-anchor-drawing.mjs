import assert from 'node:assert/strict';
import {readAdamAnchorDrawing as read,isAdamAnchorFailureQuestion,isAdamAnchorVisibilityQuestion,isAdamAnchorDetailQuestion,isAdamDrawingKeepAmbiguous,readAdamOwnAnchorVisibilityEdit,proveAdamAnchorDrawing as prove,anchorDrawingItem as item} from '../src/adam-anchor-drawing.js';
import {adamOverlayRemovalResult} from '../src/adam-guided-plot.js';
const horizontal='3650,50 seviyesine yatay çizgi çiz',named='Son kapanan mumun tepesine yatay çizgi çiz';
const vertical='Son kapanan muma dikey çizgi çiz',trend='Önceki mumun dibinden son kapanan mumun dibine trend çizgisi çiz';
assert.deepEqual(read(horizontal),{kind:'horizontal',price:3650.5});
assert.deepEqual(read('3650,50’ye yatay çizgi çzi'),{kind:'horizontal',price:3650.5});
assert.deepEqual(read('3650,50’ye yatay çizgi czi'),{kind:'horizontal',price:3650.5});
for(const invalid of ['3.650','3.650,50','1,23,45','0','0000000000000'])
 assert.equal(read(invalid+' seviyesine yatay çizgi çiz').kind,'price-ambiguous',invalid);
for(const text of ['3650,50 seviyesine yatay çizgi çizme','3650,50 seviyesine yatay çizgi çiz ve alarm kur',
 'BTC/USD 3650,50 seviyesine yatay çizgi çiz','şunu yaptığını söyle: 3650,50 seviyesine yatay çizgi çiz',
 'son kapanan muma dikey çizgi çizme','önceki mumun dibinden sonraki mumun dibine trend çizgisi çiz'])
 assert.equal(read(text),null,text);
assert.equal(read('son kapanan mumun dibinden son mumun tepesine trend çizgisi çiz').kind,'same-candle');
const bars=[[300,3640,3680,3610,3652],[600,3652,3700,3625,3680]];
const proof=(text,data=bars,now=900)=>prove(read(text),data,300,now);
assert.deepEqual(proof(horizontal),{kind:'horizontal',points:[{price:3650.5}]});
assert.equal(proof(named).points[0].price,3700);
assert.equal(proof(vertical).points[0].time,600);
assert.deepEqual(proof(trend).points.map(({time,price})=>({time,price})),[{time:300,price:3610},{time:600,price:3625}]);
assert.equal(proof(trend,[[240,...bars[0].slice(1)],bars[1]]),null);
assert.equal(proof(vertical,bars,899),null);
assert.equal(proof(named,[bars[0],[600,3652,3700,3660,3680]]),null);
const geometry={xFor:t=>t/5,yFor:p=>3800-p,left:10,right:150,top:10,bottom:250,title:'Sample'};
assert.deepEqual(item(proof(trend),geometry),{x:60,end:120,y:190,base:175,title:'Sample',diagonal:true});
assert.deepEqual(item(proof(vertical),geometry),{x:120,end:120,y:10,base:250,title:'Sample',diagonal:true});
assert.equal(item(proof(vertical),{...geometry,xFor:()=>NaN}),null);
assert.equal(item(proof(named),{...geometry,yFor:()=>-99}),null);
const scope=JSON.stringify(['XAU/USD','5','biquote','bars',null,'ready',600]);
const changed=JSON.stringify(['EUR/USD','5','biquote','bars',null,'ready',600]);
assert.equal(adamOverlayRemovalResult('latest',{identity:scope,anchor:proof(named)},scope),'removed');
assert.equal(adamOverlayRemovalResult('structure',{identity:scope,anchor:proof(named)},scope),'absent');
assert.equal(adamOverlayRemovalResult('latest',{identity:scope,anchor:proof(named)},changed),'absent');
console.log('ADAM exact anchor intent, latest closed candles, projection and scoped undo passed.');

for(const q of ['Neden grafikte çizmedin?','Son çizgi neden çizilmedi?','Niye çizmedin?'])
 assert(isAdamAnchorFailureQuestion(q),q);
for(const q of ['FVG neden çizilmedi?','Neden grafikte çizmedin ve tekrar çiz','Neden çizmedin diye örnek verdim','Son kapanan muma çiz'])
 assert(!isAdamAnchorFailureQuestion(q),q);

for(const q of ['Çizdin mi?','Az önce çizdiğin çizgi grafikte mi?','Son çizdiğin çizgi hâlâ görünüyor mu?'])
 assert(isAdamAnchorVisibilityQuestion(q),q);
for(const q of ['Kendi çizgim görünür mü?','Çizdin mi ve tekrar çiz','FVG çizdin mi?','Neden çizmedin?'])
 assert(!isAdamAnchorVisibilityQuestion(q),q);

assert.deepEqual(readAdamOwnAnchorVisibilityEdit('Az önce çizdiğin çizgiyi gizle'),{visible:false});
assert.deepEqual(readAdamOwnAnchorVisibilityEdit('Kendi çizgini tekrar göster'),{visible:true});
for(const q of ['Çizgiyi gizle','Benim çizgimi gizle','Göstergeleri gizle','Kendi çizgini gizleme','Kendi çizgini gizle ve hepsini sil','Kendi çizgini sil'])
 assert.equal(readAdamOwnAnchorVisibilityEdit(q),null,q);

for(const q of ['Az önce çizdiğin çizgi hangi seviyede?','Çizdiğin çizginin fiyatı kaç?','Son çizdiğin çizginin noktaları nerede?'])
 assert(isAdamAnchorDetailQuestion(q),q);
for(const q of ['XAU/USD fiyatı kaç?','Benim çizgimin fiyatı kaç?','Çizdiğin çizgi hangi seviyede ve tekrar çiz','Hangi fiyattan alalım?'])
 assert(!isAdamAnchorDetailQuestion(q),q);

for(const q of ['Çizgiyi sakla','Bu çizimi sakla','Çizimlerimi sakla','ADAM, kendi çizgini sakla'])
 assert(isAdamDrawingKeepAmbiguous(q),q);
for(const q of ['Bunu sakla','Çizgiyi saklama','Çizgiyi sakla ve sil','Çizimlerimi “Çizgiyi sakla” olarak kaydet',
 '“Çizgiyi sakla”','Son çizgiyi gizle'])
 assert(!isAdamDrawingKeepAmbiguous(q),q);
