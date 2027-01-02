import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {reactionZones} from '../src/reaction-zones.js';
import {readAdamLayerCommand,readLiquidityLayerCommand,readGreyZoneQuestion} from '../src/adam-layer-command.js';
import {adamChatPhrase,isAdamEditQuestion} from '../src/adam-chat-phrases.js';
import {candlePriceLabels} from '../src/candle-data-view.js';
import {normalizeAdam} from '../src/adam-conversation.js';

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
// Run the actual submit branch. A pending layer preview is context only;
// this harness deliberately has no apply, toggle, drawing or order actions.
const from=source.indexOf('  const priorGreyOwner=');
const to=source.indexOf('  if(chartReadingDock?.isOpen()&&isAdamAmbiguousClearChart',from);
assert(from>0&&to>from);
const submit=runInNewContext('(rawMessage,chartQuestion,render,open)=>{'+
 'const renderChartAnswer=()=>render(chartQuestion),adamLayerOwner=()=>"A",chartReadingDock={isOpen:()=>open};'+
 source.slice(from,to)+'}',{readGreyZoneQuestion,normalizeAdam});
function route(message,prior=null,open=true){
 let result=null;
 submit(message,prior,answer=>{assert.equal(result,null);result={...answer};},open);
 return result;
}
const previous=(id,owner)=>[{greyOwner:owner,reactionHelp:id==='reaction'},
 {layerCommand:{id,owner,enabled:true}},{namedLayerStatus:{id,status:{owner}}}];
const reaction=previous('reaction','A'),native=previous('liquidity','A');
const stale=previous('reaction','B');
const detail={greyHelp:'detail',greyOwner:'A',reactionHelp:true};
for(const [type,questions] of [
 ['visibility',['LİKİDİTE neden yok?', 'likidite niye görünmüyor?', 'EQH/EQL neden yok?', 'Why are liquidity zones missing?']],
 ['detail',['LİKİDİTE detayları', 'LİKİDİTE detayları'.normalize('NFD'), 'LİKİDİTE\tdetay', 'LIKIDITE detay',
   'EQH/EQL detay','Liquidity zone details','Show liquidity details']]
])for(const q of questions)for(const prior of [...reaction,...native,...stale,null]){
 assert.deepEqual(route(q,prior),{...detail,greyHelp:type,reactionHelp:false},q);
 assert.equal(readAdamLayerCommand(adamChatPhrase(q)),null,q);
}
const explicit=['Gri alan var mı?', 'Gri bölge var mı?', 'griye temas var mı?', 'Fiyat gri alana girdi mi?',
 'Griye girdi mi?', 'Gri ok çıktı mı?', 'Gri ok geldi mi?', 'Gri alanda ok var mı?', 'Gri alan ok verdi mi?',
 'Snipe ok geldi mi?', 'FİYAT GRİYE TEMAS ETTİ Mİ?'.normalize('NFD'), 'Did the grey zone get tested?',
 'Is there a gray zone?', 'Did a grey arrow appear?', 'Did price enter the gray area?'];
const followups=['Ok geldi mi?', 'ok çıktı mı?', 'ok var mı?', 'Peki temas var mı?', 'temas etti mi?',
 'Ok oluştu mu?', 'Did an arrow appear?', 'Was it touched?', 'Is there an arrow?'];
for(const q of [...explicit,...followups]){
 for(const text of new Set([q,adamChatPhrase(q)])){
  assert(!isAdamEditQuestion(text),text);
  assert.equal(readAdamLayerCommand(text),null,text);
  assert.equal(readLiquidityLayerCommand(text),null,text);
  for(const prior of reaction){
   assert.deepEqual(route(text,prior),detail,text);
   assert.equal(route(text,prior,false),null,text);
  }
  for(const prior of [null,{},...native,...stale,{reactionHelp:true},{namedLayerStatus:{id:'sma20',status:{owner:'A'}}}])
   assert.deepEqual(route(text,prior),explicit.includes(q)?detail:null,text);
 }
}
for(const q of ['“ok geldi mi?”','"gri ok çıktı mı?"','ok geldi mi ve FX çiz', 'temas var mı?\ngri çiz',
 'gri alan var mı yok mu çiz', 'ok gelirse al', 'griye girince sat', 'ok çizme', 'ok var mı? kapat',
 'FVG ok çıktı mı?', 'Did an arrow appear and sell?', 'gri ok geldi mi'.repeat(12)]){
 assert.equal(route(q,reaction[0]),null,q);
 assert.equal(readAdamLayerCommand(q),null,q);
}
assert.equal(route('Kısayolu ne?',route('LİKİDİTE detayları',reaction[0])).reactionHelp,false);
assert.equal(route('Kısayolu ne?',stale[0]),null);
assert.equal(route('Ok geldi mi?',route('LİKİDİTE detayları',reaction[0])),null);

// A dot is a legend question, never a layer action or a live signal.
const marker={...detail,greyHelp:'marker'};
const namedDots=['Gri alandaki kırmızı nokta ne demek?', 'Gri alanda mavi nokta nedir?',
 'Gri bölgede nokta var ama ok yok neden?', 'Gri bölgelerdeki noktalar ne anlama geliyor?',
 'GRİ ALANDAKİ KIRMIZI VE MAVİ NOKTALAR NEDİR?'.normalize('NFD'),
 'Gri banttaki mavi nokta neyi gösteriyor?', 'Snipe bölgesindeki kırmızı nokta nedir?',
 'Gri alanda nokta var, neden ok yok?', 'Gri bölgede nokta var ama ok görünmüyor',
 'What does the red dot in the grey zone mean?', 'What do the blue dots on the gray areas mean?',
 'Why is there a blue dot but no arrow in the grey zone?', 'What does the red wick dot in the snipe zone mean?'];
const shortDots=['Kırmızı nokta ne anlama geliyor?', 'Peki mavi nokta ne?', 'Noktalar nedir?',
 'Nokta var ama ok yok', 'Niye nokta var ama ok yok?', 'Why is there a blue dot but no arrow?',
 'What does the red dot mean?', 'What do the red and blue dots mean?'];
for(const q of [...namedDots,...shortDots]){
 assert.equal(readAdamLayerCommand(q),null,q);
 assert.equal(readLiquidityLayerCommand(q),null,q);
 assert(!isAdamEditQuestion(q),q);
 for(const prior of reaction){
  assert.deepEqual(route(q,prior),marker,q);
  assert.equal(route(q,prior,false),null,q);
 }
 for(const prior of [...native,...stale,null,{}, {reactionHelp:true}])
  assert.deepEqual(route(q,prior),namedDots.includes(q)?marker:null,q);
}
for(const q of ['“Gri alandaki kırmızı nokta ne demek?”','EQH/EQL kırmızı nokta ne demek?',
 'Likiditede mavi nokta nedir?', 'FVG nedir ve kırmızı nokta ne demek?',
 'Gri alanda kırmızı nokta varsa sat','Gri alanda nokta var ama ok yok, FX çiz',
 'Gri bölgedeki nokta nedir ve al','Nokta ne demek?\nGri çiz','Gri alanda yeşil nokta ne?',
 'What does the red dot in the grey zone mean and buy', 'What does the blue dot on RSI mean?',
 'Gri alandaki kırmızı nokta ne demek?'.repeat(5)]){
 assert.equal(route(q,reaction[0]),null,q);
 assert.equal(readLiquidityLayerCommand(q),null,q);
 assert.equal(readAdamLayerCommand(q),null,q);
}
assert.equal(route('Nokta ne?',route('EQH/EQL detay',marker)),null);
assert.deepEqual(route('Ok geldi mi?',marker),detail);

const start=source.indexOf('function greyReactionReason('),stop=source.indexOf('function greyZoneAbsence(',start);
assert(start>=0&&stop>start);
const reason=runInNewContext(source.slice(start,stop)+';greyReactionReason');
const prefix=[...Array.from({length:9},()=>[103,104,102,103]),[101,102,100,101],[102,104,101.5,103],[104,106,103,105],
 [105,106,104,105],[104,105,102,103]];
// Actual answer path: the last close may confirm an arrow, but the same
// question one candle earlier must not reveal it or change the chart.
const renderStart=source.indexOf('  if(chartQuestion.greyHelp){');
const renderEnd=source.indexOf('  if(chartQuestion.layerCommandResult){',renderStart);
assert(renderStart>0&&renderEnd>renderStart);
const render=runInNewContext('(chartQuestion,rows,chartOffset,phrase,present,reactionOn=true)=>{'+
 'const chartReadingDock={showResearchAction(action){if(action!==null)throw Error("edit");}},'+
 'adamLayerOwner=()=>"A",greyViewportKey=()=>"view",revealed=()=>rows,replayEnd=null,loadedInterval=5,'+
 'currentAdamNamedLayerStatus=id=>({kind:id==="reaction"&&reactionOn?"on":"off"}),priceText=String,timeLabel=String,'+
 'reactionReading=(data,end)=>reactionZones(data,end,300,1800000000);'+source.slice(renderStart,renderEnd)+'}',
 {reactionZones,greyReactionReason:reason,candlePriceLabels});
for(const tr of [true,false]){
 const rows=[...prefix,[103,103.2,100.1,102]].map((b,i)=>[(i+1)*300,...b]);
 const before=structuredClone(rows);
 const answer=(message,offset)=>{
  const lines=[];
  render(route(message,reaction[0]),rows,offset,(en,local)=>tr?local:en,text=>lines.push(text));
  assert.equal(lines.length,1);
  return lines[0];
 };
 const off=[];
 render(route(tr?'Gri neden yok?':'Why are grey zones missing?'),rows,0,
   (en,local)=>tr?local:en,text=>off.push(text),false);
 assert.equal(off.length,1);
 assert.match(off[0],tr?/“Gri çiz”/:/“Draw grey zones”/);
 assert.doesNotMatch(off[0],/apply|uygula/i);
 const legend=answer(tr?namedDots[0]:shortDots[5],0);
 assert.match(legend,tr?/Kırmızı nokta üst fitilin.*mavi nokta alt fitilin.*Temas.*%20.*ok.*sığmayabilir.*sinyali değil/s:
  /red dot.*upper wick.*blue dot.*lower wick.*touch.*20%.*arrow.*not a trade signal/is);
 assert.doesNotMatch(legend,/4800|↑|↓|Rejection close:|Dönüş kapanışı:/);
 assert.equal(legend,answer(tr?shortDots[0]:namedDots[9],1),'explanation is independent of visible candles');
 const question=tr?'Ok çıktı mı?':'Did an arrow appear?';
 assert.match(answer(question,0),tr?/↑ Dönüş kapanışı: 4800/:/↑ Rejection close: 4800/);
 assert.match(answer(question,1),tr?/Henüz test edilmedi/:/Not yet tested/);
 assert.doesNotMatch(answer(question,1),/↑|4800/);
 assert.match(answer(tr?'LİKİDİTE neden yok?':'Liquidity details',0),
   tr?/Likidite katmanı kapalı/:/liquidity layer is off/);
 // Help should point to the direct command, not a second action that
 // will never appear. Both questions are read-only, including after a grey turn.
 for(const q of tr?['EQH/EQL kısayolu ne?','Likidite neden yok?']:
   ['How do I draw EQH/EQL?','Why are liquidity zones missing?']){
  const hint=answer(q,0);
  assert.match(hint,tr?/“EQH\/EQL çiz”/:/“Draw EQH\/EQL”/);
  assert.doesNotMatch(hint,/apply|uygula/i);
 }
 assert.deepEqual(rows,before);
}
// A time-expired second area must not cause a false dual-touch explanation.
for(const tr of [true,false])for(const early of [true,false]){
 const i=early?155:156;
 const seed=[...prefix.slice(0,12),[106,109,105,107],[106,107,104,105],[105,106,103,104]];
 const rows=[...seed,...Array.from({length:i-seed.length},()=>[104,105,103,104]),[104,110,99,104]]
  .map((b,j)=>[(j+1)*300,...b]);
 const lines=[];
 render(route(tr?'Ok çıktı mı?':'Did an arrow appear?',reaction[0]),rows,0,(en,local)=>tr?local:en,text=>lines.push(text));
 assert.equal(lines.length,1);
 assert.equal(lines[0].includes(tr?'iki alana':'both areas'),early);
 assert.equal(lines[0].includes(tr?'↓ Dönüş kapanışı: 47400':'↓ Rejection close: 47400'),!early);
}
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
