import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {readIndicatorDialogue as read,indicatorChoiceText} from '../src/adam-indicator-dialogue.js';
const phrase=(_en,tr)=>tr;
for(const context of [false,true]){
 for(const q of ['İndikatörü çiz','göstergeyi çiz','İndikatörü animasyonlu çiz','Göstergeyi animasyonla çiz',
  'İndikatörü animasyonlu olarak çiz','ADAM grafikte indikatörü tekrar animasyonlu çizer misin?',
  'Animate the selected indicator','Draw the indicator with animation'])
  assert.deepEqual(read(q,context),{kind:'choose'},q);
 for(const q of ['SMA 20 animasyonlu çiz','SMA20 animasyonla grafiğe çiz','SMA 20’yi grafikte animasyonlu göster',
  'Animate SMA 20','Plot SMA20 with animation'])
  assert.deepEqual(read(q,context),{kind:'select',id:'sma20'},q);
 for(const q of ['FVG animasyonlu çiz','FVG animasyonla çizer misin?','Animate FVG'])
  assert.deepEqual(read(q,context),{kind:'select',id:'fvg'},q);
 assert.deepEqual(read('EMA 50 ve 20 animasyonlu çiz',context),{kind:'select',spec:{type:'EMA',periods:[20,50]}});
 assert.deepEqual(read('Show Bollinger 20 with animation',context),{kind:'select',spec:{type:'BB',periods:[20]}});
 for(const q of ['“İndikatörü animasyonlu çiz”','SMA 20 animasyonlu çiz?','Göstergeyi animasyonla çizme',
  'İndikatörü animasyonlu çiz ve sat','indikatörü animasyonlu çiz?','indikatör çiz?','animasyonlu çiz',
  'FVG animasyonlu çiz ve alarm kur','EMA 1 animasyonlu çiz','BB 20 ve 30 animasyonlu çiz',
  'SMA 20 ve 20 animasyonlu çiz','BTC SMA 20 animasyonla çiz','gri animasyonlu çiz','likidite animasyonlu çiz',
  'Giriş SL TP katmanı animasyonlu çiz','Show EMA 201 with animation','Animate FVG and sell',
  'Animate the indicator?','Do not animate the indicator','FVG animasyonla çiz\nEMA 20 çiz','"Animate SMA20"'])
  assert.equal(read(q,context),null,q);
}
assert.deepEqual(read('Neler?',true),{kind:'current'});
for(const text of ['indikaötürleri ekrana ver','İndikatörleri grafiğe yansıt','Lütfen göstergeleri göster','indkatorleri goseter','indikatürleri ekrana ver'])
  assert.deepEqual(read(text),{kind:'choose'},text);
for(const text of ['ne var','neler var','bana şu an olanlar','hangi göstergeler var?','şu an açık olanlar','aktif olanlar','hangileri açık'])
  assert.deepEqual(read(text),{kind:'current'},text);
for(const text of ['hangi göstergeleri açabilirim','mevcut indikatörleri listele','göstergeler neler'])
  assert.deepEqual(read(text),{kind:'catalog'},text);
// Inventory questions are read-only, with or without a prior selection.
const activeQuestions=["Grafikte neler açık?","Şu an hangi indikatörler aktif?","Grafikte şu anda hangi göstergeler açık?","Açık olan göstergeleri listele","Aktif indikatörleri göster","Grafikte açık olanları göster","Hangi göstergeler etkin?","Which indicators are active?","What indicators are on this chart?","Show active indicators"];
const catalogQuestions=["Hangi indikatörleri ekleyebilirim?","Hangi göstergeleri kullanabilirim?","Eklenebilen göstergeleri göster","Tüm indikatörleri listeler misin?","Which indicators can I add?","List available indicators"];
for(const context of [false,true]){
 for(const text of [...activeQuestions,'Şu an grafiğimde hangi göstergeler var?','Which indicators are currently enabled?','Şu anda grafikte hangi indikatörler etkin?',
   'ADAM grafiğimde neler açık','Grafikteki aktif göstergeleri say','Şuan açık olanları listeler misin?',
   'Bu grafikte hangi göstergeler kurulu?','HANGİ İNDİKATÖRLER AKTİF?',
   'Please show me the active indicators','Which indicators are enabled on my chart?',
   'What indicators do I have enabled?','List the indicators on this chart'])
  assert.deepEqual(read(text,context),{kind:'current'},text);
 for(const text of [...catalogQuestions,'Lütfen tüm göstergeleri listeler misin?',
   'Hangi indikatörleri kullanabilirim','Grafiğe hangi göstergeleri ekleyebilirim?',
   'Ekleyebileceğim göstergeleri listele','What indicators are available?',
   'Which indicators can I use on this chart?','Please show me all available indicators'])
  assert.deepEqual(read(text,context),{kind:'catalog'},text);
 for(const text of ['Grafikte neler açık ve FVG ekle','Aktif indikatörleri gösterme',
   'Tüm indikatörleri listeleme','“Grafikte neler açık?”','"Show active indicators"',
   'Hangi göstergeleri kullanabilirim? Alarm kur','BTC grafiğinde hangi göstergeler aktif?',
   'Which indicators are active? Buy BTC','Do not list active indicators','List available indicators then add EMA',
   'Show active indicators and place an order','Show all indicators','Show active orders',
   'Hangi işlemler açık?','Hangi indikatörler kapalı?','Açık olanları kapat','Grafikte EMA var mı?'])
  assert.equal(read(text,context),null,text);
}
for(const text of ['Başka ne ekleyebilirim?','Başka neler ekleyebilirim?','What else can I add?']){
 assert.equal(read(text),null,text);
 assert.deepEqual(read(text,true),{kind:'catalog'},text);
}
console.log('Current vs available indicators: bilingual read-only questions, contextual follow-ups and negative controls.');
for(const text of ['Grafikte hangi göstergeler açık, EMA da var mı?', 'Hangi indikatörler açık ve EMA açık mı?',
 'Which indicators are active, and is EMA on?'])
  assert.deepEqual(read(text),{kind:'current-ema'},text);
for(const text of ['Grafikte hangi göstergeler açık, EMA ekle','EMA aç ve alarm kur',
 'Which indicators are active, and is EMA on? Buy BTC'])
  assert.equal(read(text,true),null,text);
for(const text of ['Peki EMA niye görünmüyor?', 'EMA neden grafikte görünmüyor?', 'Why can’t I see the EMA?', "Why isn't EMA visible?"])
  assert.deepEqual(read(text),{kind:'ema-visibility'},text);
for(const text of ['EMA görünmüyor, aç', 'EMA niye görünmüyor ve alarm kur', 'BTC grafiğinde EMA niye görünmüyor?', 'EMA neden görünmüyor? EMA 20 ekle'])
  assert.equal(read(text,true),null,text);
for(const text of ['FVG açık ama niye görünmüyor?', 'FVG neden görünmüyor?', 'Why can’t I see FVG on the chart?'])
  assert.deepEqual(read(text),{kind:'fvg-visibility'},text);
for(const text of ['FVG açık ama niye görünmüyor, aç', 'FVG neden görünmüyor ve alarm kur', 'BTC grafiğinde FVG niye görünmüyor?'])
  assert.equal(read(text,true),null,text);
for(const text of ['göster','grafikte çiz','çizsin','grafiğe yansıt','bakalım']){
  assert.equal(read(text),null,text);
  assert.deepEqual(read(text,true),{kind:'choose'},text);
}
for(const text of ['FVG','FVG göster','FVG grafiğe yansıt','FVG bakalım'])
  assert.deepEqual(read(text,true),{kind:'select',id:'fvg'},text);
assert.deepEqual(read('EMA 20',true),{kind:'select',spec:{type:'EMA',periods:[20]}});
for(const text of ['SMA 20’yi grafikte göster','Grafikte SMA20 çiz','SMA 20 gösterir misin?'])
  assert.deepEqual(read(text),{kind:'select',id:'sma20'},text);
for(const text of ['EMA 20’yi grafiğe yansıt','Grafiğe EMA 20 çiz','EMA 20 gösterir misin?'])
  assert.deepEqual(read(text),{kind:'select',spec:{type:'EMA',periods:[20]}},text);
assert.deepEqual(read('SMA 50’yi ekrana ver'),{kind:'select',id:'sma50'});
assert.deepEqual(read('Bollinger 20’yi grafikte göster'),{kind:'select',spec:{type:'BB',periods:[20]}});
for(const text of ['“SMA 20’yi grafikte göster”','SMA 20’yi gösterme','SMA 20’yi grafikte göster ve emir ver',
 'EMA 20’yi grafikte göster?','EMA 1’yi çiz','EMA 201 göster','EMA 20 ve 20 çiz','BTC EMA 20’yi çiz'])
  assert.equal(read(text),null,text);

assert.deepEqual(read('EMA',true),{kind:'period',name:'EMA'});
for(const text of ['FVG?','FX çiz','grafikte çizme','FVG gösterme','“FVG göster”','ne var ve emri aç','FVG çiz ve alarm kur'])
  assert.equal(read(text,true),null,text);
assert.deepEqual(read('RSI göster',true),{kind:'read-only',name:'RSI'});
assert.notEqual(indicatorChoiceText('choose',0,phrase),indicatorChoiceText('choose',1,phrase));
assert.notEqual(indicatorChoiceText('current',0,phrase),indicatorChoiceText('catalog',1,phrase));

const app=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
function source(a,b){
  assert(app.includes(a));const end=app.indexOf(b,app.indexOf(a)+a.length);assert(end>0);
  return app.slice(app.indexOf(a),end);
}
const route=source('  const indicatorTalk=','  if(chartReadingDock?.isOpen()&&(submitted');
const fixture=runInNewContext(`
  let tab='XAU/USD', chartQuestion=null, spotlight='', changed=0, named='on';
  const view='bars',state='ready',bars=[[1]],source='biquote',loadedInterval='240',chartBroker='';
  const chartTabOwner=()=>tab,adamLayerScope=()=>tab,layerSnapshot=()=>({custom:null});
  const byId=()=>({value:'240'}),layerNames={fvg:['FVG','FVG'],sma20:['SMA20','SMA20']};
  const pairWorkspace=null,chartReadingDock={isOpen:()=>true},objectTreeScope=()=>tab, objectTreeLayers={has:()=>false};
  const currentAdamNamedLayerStatus=id=>({name:layerNames[id][1],kind:id==='fvg'?named:'off'});
  const changeIndicators=()=>{changed++;return {changed:true,text:'FVG açıldı.'};};
  let answer=null;
  const replyAdam=text=>{chartQuestion=null;answer={text};};
  const renderChartAnswer=()=>{answer=adamIndicatorDialogueReply(chartQuestion.indicatorDialogue);};
  ${source('function adamIndicatorDialogueOwner(){','function adamLayerScope() {')}
  function submit(rawMessage){${route}}
  ({submit, switchTab:()=>tab='EUR/USD',hide:()=>named='hidden',
    result:()=>({text:answer?.text,changed,focus:!!chartQuestion?.focusWhenReady})});
`,{readIndicatorDialogue:read,indicatorChoiceText,phrase});
fixture.submit('ne var');assert.match(fixture.result().text,/Şu an açık: FVG/);
fixture.hide();fixture.submit('şu an olanlar');assert.match(fixture.result().text,/Açık ama gizli: FVG/);
fixture.submit('hangi göstergeleri açabilirim');assert.match(fixture.result().text,/SMA20/);
fixture.submit('indikaötürleri ekrana ver');assert.equal(fixture.result().changed,0);
fixture.submit('FVG');assert.equal(fixture.result().changed,1);assert.equal(fixture.result().focus,true);
fixture.switchTab();fixture.submit('grafiğe yansıt');assert.match(fixture.result().text,/Grafik değişti/);
assert.equal(fixture.result().changed,1);
console.log('Indicator conversation: exact command route, read-only inventory, choice, and stale-chart guard passed.');
