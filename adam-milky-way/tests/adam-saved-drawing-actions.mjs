import assert from 'node:assert/strict';
import {normalizeAdam} from '../src/adam-conversation.js';
import {readAdamSavedDrawingIntent} from '../src/adam-saved-drawing-intent.js';
const read=text=>readAdamSavedDrawingIntent(text,normalizeAdam);
assert.deepEqual(read('Çizimlerimi “ICT çizgi” adıyla kaydet.'),{kind:'save',name:'ICT çizgi'});
assert.deepEqual(read('ADAM, kayıtlı çizim “ICT çizgi” grafiğe yükle.'),{kind:'restore',name:'ICT çizgi'});
assert.deepEqual(read('Kayıtlı çizimlerimi listele'),{kind:'list'});
for(const text of ['Kaydetme “ICT çizgi”','Çizimlerimi “ICT çizgi” kaydetme','Çizimlerimi “ICT çizgi” kaydet ve başka sembol aç','Çizimleri “Galeri” “emir” kaydet','Kayıtlı çizimleri sil'])
 assert.equal(read(text),null,text);
console.log('Named drawing chat actions preserve exact quoted names and refuse negation or extra actions.');
