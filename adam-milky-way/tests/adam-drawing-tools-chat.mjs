import assert from 'node:assert/strict';
import {chartObjects,readAdamChartObject as read,readAdamChartObjectRemoval as remove} from '../src/chart-object-catalog.js';
import {createMarketDrawingState} from '../src/manual-market-drawings.js';
assert.equal(chartObjects.length,30);
const drawing=createMarketDrawingState();
drawing.setScope('verified');
drawing.select('horizontal');
assert(drawing.point({time:1,price:100}));
const before=structuredClone(drawing.get().items);
for(const def of chartObjects){
 const commands=[def.tr+' çiz','Grafikte '+def.tr+' aracını aç','Çizim aracı olarak '+def.tr+' seç',
   'select the '+def.en+' tool','Draw a '+def.en+' on the chart'];
 for(const q of commands)assert.equal(read(q)?.id,def.id,q);
 const tool=read(def.tr+' çiz');
 drawing.select(tool.id,tool.id==='text'?'Entered by user':'');
 assert.equal(drawing.get().mode,def.id);
 assert.deepEqual(drawing.get().anchors,[]);
 assert.deepEqual(drawing.get().items,before);
}
for(const [q,id] of Object.entries({
 'Grafiğe yatay çizgi çizer misin?':'horizontal','Gann fanı çizim aracını aç':'gannfan',
 'fibo çiz! ':'fib','Andrews pitchfork çiz':'andrews','Fibonacci genişlemesi aracını seç':'fibextension',
 'İtici Elliott dalgasını çiz':'elliott5','Fiyat ve zaman aralığını grafiğe çiz':'datePrice'
}))assert.equal(read(q)?.id,id,q);
for(const q of ['çizgileri sil','Fibonacci aç','Gann fanı aç','Elips kapat','FVG aç','gann aç',
 'yatay çizgi çizme','grafikte ne çizelim?','trend çizgisi yerine ok çiz','RSI çiz','elips çiz ve fib sil',
 'grafikte yatay çizgi çiz ve alarm aç','dikdörtgeni sil','3.600 seviyesine çiz','select Bollinger','daire\nçiz']){
 assert.equal(read(q),null,q);
}
assert.equal(remove('fib grafikten kaldır')?.id,'fib');
assert.equal(remove('fib aracını aç'),null);
console.log('30 exact manual drawing modes, scoped language forms, no premature placement/deletion and no indicator alias collision.');
