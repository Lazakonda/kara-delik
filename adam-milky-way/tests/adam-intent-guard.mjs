import assert from 'node:assert/strict';
import {guardedAdamIntent} from '../src/adam-intent-guard.js';
for(const [text,expected] of [
 ['FVG çizme','no-drawing'],['Çizme','no-drawing'],['Grafiği çizme','no-drawing'],['Grafiğe kırılımı işaretleme','no-drawing'],
 ['FVG nedir?',null],['FVG nerede?',null],['FVG nedir çizme',null],
 ['Bu nerede?','clarify-study'],['Pine kodu yaz','pine'],['Pine nedir?',null],
 ['Geçmiş stratejiyi backtest et','backtest'],['geri test nedir',null],
 ['Sesli anlat','voice'],['Bu CSV dosyasını ekle','file'],['Emir gönder','execution'],
 ['Emir nerede?',null],['XAUUSD işlem önerisi ver grafikte çiz',null],['Kırılımı göster',null],
])assert.equal(guardedAdamIntent(text),expected,text);
assert.equal(guardedAdamIntent('Bu nerede?',{previousStudy:'fvg'}),null);
console.log('Explicit no-draw commands, unsupported requests and missing referent stay distinct.');
