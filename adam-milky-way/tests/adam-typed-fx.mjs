import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {adamChatPhrase} from '../src/adam-chat-phrases.js';
import {readAdamWatchLevelIntent} from '../src/adam-watch-level-intent.js';
import {readAdamOverlayRemoval,paintGuidedPlot} from '../src/adam-guided-plot.js';
import {readFxChannelDrawing,fxChannelPlotItems} from '../src/sloped-channel.js';

for(const prefix of ['','ADAM ','Rica etsem ','Bana ','Lütfen ','Benim için ']){
  for(const cmd of ['FX çiz','FX çizer misin?','FX kanallarını ekler misin?', 'Buna fx czi',
    'Grafiğe FX çizsene','Sedat Kişisal gibi çiz','Sedat Kişial gibi çizer misin?',
    'fxmatik kanallarını göster','FX’i tekrar çiz','Fx çizimini güncelle','f x çiz','ef iks çiz']){
    assert.equal(readAdamWatchLevelIntent(adamChatPhrase(prefix+cmd))?.fx,true,prefix+cmd);
  }
  for(const cmd of ['FX sil','FX çizimini kaldırır mısın?','FX bölgelerini temizle','FX’i kapat','FX kanallarını silsene']){
    assert.equal(readAdamOverlayRemoval(adamChatPhrase(prefix+cmd)),'fx',prefix+cmd);
  }
}
for(const text of ['FX çizme','fx silme','“FX çiz”','FX çiz?','FX çiz ve alarm kur','FX çiz sonra sat','FX çiz ve emir gönder',
 'FVG kapatma','sadece ne yapacağını söyle','FX çizme sakın','grafikten her şeyi sil','FX çiz veya ICT çiz','FX çiz; BTC aç',
 'FX çizince ne olur?','BTC açma','EMA -20 çiz','EMA 1.5 aç','USDTRY alarmını aç','Long aç','Pozisyon kapat','FVG kapat koşuluyla FX çiz']){
  assert.equal(adamChatPhrase(text),text);
}
for(const [raw,expected] of [
 ['Bu FX çizimi gerçekten tam hesaplı mı?','FX hesap yöntemi'],['FX nasıl hesaplandı?','FX hesap yöntemi'],
 ['FX kırıldı mı?','FX kontrol'],['Son mum nasıl kapandı?','son kapanmış mumu oku'],
 ['Grafiği teknik olarak yorumla','teknik özet ver'],['Hangi indikatörler var?','Hangi göstergeler açık?'],
 ['ADAM orderblok nerde','orderblock nerede'],['Altın grafiğini açar mısın?','XAUUSD aç'],
 ["BTC’ye geçer misin?",'BTC aç'],['Zaman dilimini 15 dakikaya çevir','15 dk aç'],
 ['Bir saatlik grafiğe geç','1 sa aç'],['5 dakikalık grafiği aç','5 dk aç'],
 ['9 ve 21 EMA eklesene','ema 9 21 kur'],['Üstel hareketli ortalama 20 çiz','ema 20 kur'],
 ['RSI 14 ne anlatıyor?','rsi 14 yorumla'],['FVG açsana','fvg aç'],['ICT çizsene','ict çiz'],
 ['Tekrar FX çiz','FX çiz'],['Hangi komutları biliyorsun?','komut örnekleri']
])assert.equal(adamChatPhrase(raw),expected,raw);

const file=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
const dock=await file('src/chart-reading-dock.js'),study=await file('src/adam-study-view.js');
assert.doesNotMatch(dock+study,/adam-fx-draw|adam-five-launch|adam-five-commands/);
assert.match(dock,/history.start\(\{message:value/);
const start=1750003200;
const candles=Array.from({length:150},(_,i)=>[start+i*300,100+i,101+i,99+i,100+i]);
const proof=readFxChannelDrawing(candles,5,candles.at(-1)[0]+300,{zones:true});
const items=fxChannelPlotItems(proof.levels,candles.slice(-60),{
 position:i=>20+i*5,priceY:p=>100+(236-p)*9,title:(r,p,s)=>s+' '+r});
const labels=[];
const ctx=new Proxy({measureText:t=>({width:t.length*5}),fillText:t=>labels.push(t)},{get:(obj,k)=>obj[k]??(()=>{})});
assert(paintGuidedPlot(ctx,{items,box:[10,10,331,270],frame:{amountAt:()=>1,done:true}}));
assert(labels.some(t=>t.startsWith('↓ ')));
assert(labels.some(t=>t.startsWith('↑ ')));
assert.equal(labels.length,4);
console.log('Typed requests, negative and mixed guards, FX method, chat controls and manual zoom passed.');
