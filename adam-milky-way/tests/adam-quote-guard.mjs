import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {adamChatPhrase,isAdamQuotedMessage} from '../src/adam-chat-phrases.js';
import {isAdamAmbiguousClearChart,isAdamClearChart} from '../src/adam-guided-plot.js';
import {readAdamSavedDrawingIntent} from '../src/adam-saved-drawing-intent.js';
import {normalizeAdam} from '../src/adam-conversation.js';
import {readIndicatorDialogue} from '../src/adam-indicator-dialogue.js';
import {readLiquidityLayerCommand} from '../src/adam-layer-command.js';
const view=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const dock=readFileSync(new URL('../src/chart-reading-dock.js',import.meta.url),'utf8');
const take=(source,a,b)=>{
  const i=source.indexOf(a),j=source.indexOf(b,i+1);
  assert(i>=0&&j>i);return source.slice(i,j);
};
// Run the real submit listener, including routes before execute().
// Any fallthrough into the normalizer or a workspace action is a failure.
const listener=take(view,"byId('question-form').addEventListener('submit', (event) => {",'function marketButton(');
const draft=take(dock,'  function draftIntent(){','  function decidedDraft(){');
let submit,value,reply,prevented,reads=0;
const input={get value(){return value;}};
const byId=id=>id==='question-form'?{addEventListener:(type,fn)=>{assert.equal(type,'submit');submit=fn;}}:input;
const readDraft=new Function('input','isAdamQuotedMessage','getDraftIntent','adamChatPhrase',
  'let checkedText=null,checkedIntent=null;'+draft+'return draftIntent;')(
    input,isAdamQuotedMessage,()=>{reads++;return {needsChart:true,planKind:'fvg'};},adamChatPhrase);
const sentinel=Error('normal route');
new Function('byId','chartReadingDock','isAdamQuotedMessage','isAdamAmbiguousClearChart','phrase','replyAdam',listener)(
 byId,{isOpen:()=>true,commandText:()=>{throw sentinel;}},isAdamQuotedMessage,isAdamAmbiguousClearChart,
 (en,tr)=>tr,t=>{reply=t;});
function send(q){
  value=q;reply=null;prevented=false;
  submit({preventDefault(){prevented=true;}});
  assert.equal(prevented,true);
}
const samples=['Çizimleri temizle','Çizimleri sil','Grafiği temizle','clear the chart','SMA 50 kapat',
 'EMA 20 çiz','SMA 20 çiz','FVG aç','FVG kapat','Gann aç','FX çiz','ICT çiz','VP çiz',
 'BB 20 kapat','Bollinger 20 çiz','gri','gri kapat','analiz et','piyasayı tara','Alarmı kur',
 'uygula','onayla','geri al','grafikte çiz','XAUUSD aç','Fibonacci ekle','SMA 20’yi çiz',
 'BTC aç ve FVG çiz','Kayıtlı çizim “Mavi” yükle','show MACD','Turn on FVG','çizimleri\ntemizle'];
let count=0;
for(const pair of ['""',"''",'“”','‘’','«»','„“','‹›','「」','『』','\x60\x60']){
 for(const command of samples)for(const suffix of ['', ' ?', '…', '!!']){
  const q='  '+pair[0]+command+pair[1]+suffix+' ';
  value=q;
  assert(isAdamQuotedMessage(q));assert.equal(adamChatPhrase(q),q);
  assert.equal(readDraft(),null);assert.equal(reads,0);
  send(q);assert.match(reply,isAdamAmbiguousClearChart(q)?/hiçbir şeyi silmedim/:/tırnaksız gönder/i);
  count++;
 }
}
assert.equal(count,1280);
for(const x of [null,undefined,{},42,'',"'"])assert.equal(isAdamQuotedMessage(x),false);
for(const raw of ['gri','FX çiz','FVG aç','SMA 20’yi çiz','EMA 20 çizer misin?','grafiği temizle',
 'Çizimlerimi “ICT çizgi” adıyla kaydet.','“ICT çizgi” setinde hangi çizimler var?','Set adı: “ICT Çizgi”',
 'FVG ne demek?','Kayıtlı çizim “Mavi” yükle','Please draw EMA 20']){
 assert(!isAdamQuotedMessage(raw),raw);assert.throws(()=>send(raw),e=>e===sentinel,raw);
 assert.equal(readDraft().planKind,'fvg');
}
assert.equal(readAdamSavedDrawingIntent('Çizimlerimi “ICT çizgi” adıyla kaydet.',normalizeAdam).name,'ICT çizgi');
assert.equal(readAdamSavedDrawingIntent('“ICT çizgi” setinde hangi çizimler var?',normalizeAdam).kind,'inspect');
assert.equal(readIndicatorDialogue('Bollinger 20’yi grafikte göster').kind,'select');
assert.deepEqual(readLiquidityLayerCommand('gri'),{id:'liquidity',enabled:true});
assert(isAdamClearChart('temizle grafiği'));assert(isAdamAmbiguousClearChart('temizle grafiği?'));
console.log('Quoted chart text: 1280 submit/draft checks; normal commands, Turkish suffixes and named drawings remain routed.');
