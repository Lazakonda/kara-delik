import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {reactionZones} from '../src/reaction-zones.js';
import {readAdamLayerCommand,readLiquidityLayerCommand,readGreyZoneQuestion} from '../src/adam-layer-command.js';
import {adamChatPhrase} from '../src/adam-chat-phrases.js';

for(const q of ['gri alanları ve okları çiz','videodaki gri alanlar ve oklar','Gri bölgeleri ve okları göster','gri alanları oklarla göster',
 'Gri dönüş alanlarını çiz','ADAM gri alanları oklarıyla çizer misin?','Snipe çiz','grey reaction areas',
 'Show grey areas and arrows','Draw the gray zones with arrows on the chart']){
 for(const read of [readLiquidityLayerCommand,readAdamLayerCommand]){
  assert.deepEqual(read(q),{id:'reaction',enabled:true},q);
  assert.deepEqual(read(adamChatPhrase(q)),{id:'reaction',enabled:true},q);
 }
 assert.equal(readGreyZoneQuestion(q,true,true),null,q);
}
for(const q of ['gri alanları ve okları kaldır','Hide gray areas and arrows'])
 assert.deepEqual(readLiquidityLayerCommand(q),{id:'reaction',enabled:false},q);
for(const q of ['Griye değdi neden ok yok?', 'griye dokundu, neden ok çıkmadı?', 'gri neden ok vermedi?', 'gri alan test edildi mi?',
 'SNIPE neden ok yok?', 'why is there no grey arrow?', 'gri ok neden çıkmadı?', 'griye dokundu mu?',
 'Was the gray area tested?', 'why is there no arrow in the gray zone?', 'Did price touch the grey area?']){
 assert.equal(readGreyZoneQuestion(q),'detail',q);
 assert.equal(readAdamLayerCommand(q),null,q);
}
for(const q of ['Ok niye yok?', 'Ok neden çıkmadı?', 'Değdi mi?', 'Test edildi mi?', 'Why no arrow?', 'Was it tested?']){
 assert.equal(readGreyZoneQuestion(q),null);
 assert.equal(readGreyZoneQuestion(q,false,true),null);
 assert.equal(readGreyZoneQuestion(q,true,false),null);
 assert.equal(readGreyZoneQuestion(q,true,true),'detail');
}
for(const q of ['gri alanlar ve oklar?', 'gri alanları ve okları çizme','gri alanları ve okları çiz?',
 '“Gri alanları ve okları çiz”', 'gri alanları ve okları çiz ve al', 'grey zones with arrows and sell',
 'griye dokundu mu, FX çiz', 'gri ok çıkmadı diye sat', 'gri ok yoksa emir aç','griye değdi\nniye ok yok?',
 'EQH/EQL oklarını çiz','gri renk yap','okları kapat','gri alanları çiz ve okları gizle','gri/ok çiz']){
 assert.equal(readGreyZoneQuestion(q,true,true),null,q);
 assert.equal(readLiquidityLayerCommand(q),null,q);
 assert.equal(readAdamLayerCommand(q),null,q);
}
assert.deepEqual(readAdamLayerCommand('EQH/EQL çiz'),{id:'liquidity',enabled:true});
const source=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const start=source.indexOf('function greyReactionReason('),stop=source.indexOf('function greyZoneAbsence(',start);
assert(start>=0&&stop>start);
const reason=runInNewContext(source.slice(start,stop)+';greyReactionReason');
const prefix=[...Array.from({length:9},()=>[103,104,102,103]),[101,102,100,101],[102,104,101.5,103],[104,106,103,105],
 [105,106,104,105],[104,105,102,103]];
const mirror=([o,h,l,c])=>[206-o,206-l,206-h,206-c];
const outside=[102,105,101.5,104];
for(const tr of [false,true])for(const lower of [true,false]){
 const phrase=(en,local)=>tr?local:en;
 for(const [candle,pattern] of [
   [[103,103.2,100.8,102],tr?/orta çizgiye ulaşmadı/:/did not reach/],
   [[102,103,100,100.1],tr?(lower?/üstüne/:/altına/):(lower?/above/:/below/)],
   [[100.1,104,100,103],tr?(lower?/Alt fitil.*%20/:/Üst fitil.*%20/):(lower?/lower wick.*20%/:/upper wick.*20%/)]
 ]){
  const rows=[...prefix,candle,outside,outside].map((b,i)=>[(i+1)*300,...lower?b:mirror(b)]);
  const before=structuredClone(rows);
  for(let end=14;end<=17;end++){
   const z=reactionZones(rows,end,300,1800000000).zones.find(z=>z.lower===lower);
   assert(z&&z.arrow===null);
   const bounded=new Proxy(rows,{get(a,k){if(typeof k==='string'&&/^\d+$/.test(k))assert(+k<end);return a[k];}});
   const msg=reason(z,bounded,end,phrase);
   if(end===14)assert.match(msg,tr?/Temas tek başına/:/touch alone/);
   else{
    assert.match(msg,pattern);
    if(end===17)assert.match(msg,tr?/sona erdi/:/test is over/);
    else assert(msg.endsWith(': '+(17-end)+'.'));
   }
  }
  assert.deepEqual(rows,before);
 }
 const confirmed=[...prefix,[103,103.2,100.1,102]].map((b,i)=>[(i+1)*300,...lower?b:mirror(b)]);
 const z=reactionZones(confirmed,15,300,1800000000).zones[0];
 assert.equal(z.arrow,14);
 assert.equal(reason(z,confirmed,15,phrase),'');
 const dual=[...prefix.slice(0,12),[106,109,105,107],[106,107,104,105],[105,106,103,104],[104,110,99,104]]
  .map((b,i)=>[(i+1)*300,...b]);
 const zones=reactionZones(dual,16,300,1800000000).zones;
 assert.equal(zones.length,2);
 for(const zone of zones)assert.match(reason(zone,dual,16,phrase),tr?/iki alana/:/both areas/);
}
console.log('Grey area requests and read-only arrow explanations: TR/EN, mirrored tests, ambiguity, expiry, negation and closed cutoff passed.');
