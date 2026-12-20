import assert from 'node:assert/strict';
import {normalizeAdam} from '../src/adam-conversation.js';
import {readAdamSavedDrawingIntent,readAdamDrawingOwnership,adamDrawingOwnershipRows} from '../src/adam-saved-drawing-intent.js';
const read=text=>readAdamSavedDrawingIntent(text,normalizeAdam);
assert.deepEqual(read('Çizimlerimi “ICT çizgi” adıyla kaydet.'),{kind:'save',name:'ICT çizgi'});
assert.deepEqual(read('ADAM, kayıtlı çizim “ICT çizgi” grafiğe yükle.'),{kind:'restore',name:'ICT çizgi'});
assert.deepEqual(read('Kayıtlı çizimlerimi listele'),{kind:'list'});
assert.deepEqual(read('Çizimlerimi kaydet'),{kind:'need-name'});
assert.deepEqual(read('Kayıtlı çizimi yükle'),{kind:'choose-restore'});
assert.deepEqual(read('Kayıtlı çizim “ICT çizgi” yüklenebilir mi?'),{kind:'check-restore',name:'ICT çizgi'});
assert.deepEqual(read('Kayıtlı çizim “ICT çizgi” hangi mumlara bağlı?'),{kind:'inspect-anchors',name:'ICT çizgi'});
assert.deepEqual(read('Çizim seti “ICT çizgi” bağlı olduğu mumlar hangileri?'),{kind:'inspect-anchors',name:'ICT çizgi'});
assert.equal(read('Kayıtlı çizim “ICT çizgi” hangi mumlara bağlı ve yükle'),null);

assert.deepEqual(read('Çizim seti “ICT çizgi” yüklemeye hazır mı?'),{kind:'check-restore',name:'ICT çizgi'});
assert.equal(read('Kayıtlı çizim “ICT çizgi” yüklenebilir mi ve yükle'),null);

assert.deepEqual(read('Kayıtlı çizim setini geri getir'),{kind:'choose-restore'});
assert.deepEqual(read('Açılacak set: “ICT Çizgi”'),{kind:'restore-choice',name:'ICT Çizgi'});
assert.deepEqual(read('Restore set: "A/B"'),{kind:'restore-choice',name:'A/B'});
for(const text of ['Kayıtlı çizimi yükleme','Kayıtlı çizimi yükle ve çiz','Açılacak set: “ICT” ve sil','Açılacak set: ICT'])
 assert.equal(read(text),null,text);

assert.deepEqual(read('Bu grafikteki çizimlerimi kaydet'),{kind:'need-name'});
assert.deepEqual(read('Set adı: “ICT Çizgi”'),{kind:'provide-name',name:'ICT Çizgi'});
assert.deepEqual(read('Set name: "A/B"'),{kind:'provide-name',name:'A/B'});
for(const text of ['“ICT çizgi”','Set adı: “ICT çizgi” ve çiz','Set adı: ““','Set adı: “   ”',
 'Set adı: “ICT” “Çizgi”','Set adı: “ICT"','Çizimlerimi kaydetme','Çizimlerimi kaydet ve sil'])
 assert.equal(read(text),null,text);

for(const text of ['Kaydetme “ICT çizgi”','Çizimlerimi “ICT çizgi” kaydetme','Çizimlerimi “ICT çizgi” kaydet ve başka sembol aç','Çizimleri “Galeri” “emir” kaydet','Kayıtlı çizimleri sil'])
 assert.equal(read(text),null,text);
assert.deepEqual(read('Kayıtlı çizim “ICT çizgi” içinde ne var?'),{kind:'inspect',name:'ICT çizgi'});
assert.deepEqual(read('“ICT çizgi” setinde hangi çizimler var?'),{kind:'inspect',name:'ICT çizgi'});
assert.deepEqual(read('ADAM, çizim seti “ict çizgi” içinde hangi çizimler var?'),{kind:'inspect',name:'ict çizgi'});
for(const text of ['Kayıtlı çizim ICT çizgi içinde ne var?', 'Kayıtlı çizim “ICT çizgi” içinde ne var ve yükle',
 'Kayıtlı çizim “ICT çizgi” içinde ne var söyleme','“ICT çizgi” setinde hangi çizimler var ve “Diğer” aç'])
 assert.equal(read(text),null,text);
console.log('Named drawing chat actions preserve exact quoted names and refuse negation or extra actions.');

for(const [query,group] of [
 ['ADAM bu grafiğe ne çizdi?','adam'],["ADAM'ın çizimleri hangileri?",'adam'],
 ['Benim çizimlerim hangileri?','manual'],['Bu grafikte hangi çizimler var?','all'],
])assert.equal(readAdamDrawingOwnership(query,normalizeAdam),group);
for(const q of ['Kayıtlı çizimlerimi listele','Benim çizimlerimi sil','Benim çizimlerim hangileri ve hepsini kaldır','FVG çiz'])
 assert.equal(readAdamDrawingOwnership(q,normalizeAdam),null,q);
const s={key:'chart-1',label:'XAU/USD',groups:[
 {kind:'manual',items:[{label:'Yatay çizgi',visible:false}]},
 {kind:'adam',items:[{label:'ADAM yapı çizimi',visible:true}]},
 {kind:'indicator',items:[{label:'FVG',visible:true}]},
]};
const tr=(_,tr)=>tr;
assert.match(adamDrawingOwnershipRows(s,'manual',tr).join(' '),/Senin çizimlerin.*Yatay çizgi.*gizli/);
assert.doesNotMatch(adamDrawingOwnershipRows(s,'manual',tr).join(' '),/ADAM|FVG/);
assert.match(adamDrawingOwnershipRows(s,'all',tr).join(' '),/Tamamlanmış ADAM çizimleri.*Gösterge katmanları, çizim değil/);
assert.match(adamDrawingOwnershipRows(null,'all',tr).join(' '),/doğrulayamıyorum/);
