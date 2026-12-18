import assert from 'node:assert/strict';
import {createGuidedPlayback,readAdamOverlayRemoval} from '../src/adam-guided-plot.js';
import {readAdamLayerCommand,canApplyAdamLayer} from '../src/adam-layer-command.js';
for(const x of ['çizimi sil','grafikte çizimi sil','Çzidiklerini sil','ADAM, kendi çizdiklerini kaldır','grafikte çizimi sil lütfen','çizgileri sil','geri kaldır','çizgileri geri kaldır'])assert.equal(readAdamOverlayRemoval(x),'latest',x);
for(const x of ['ıctyi sil','grafikten ıct sil','Grafikteki ICT işaretlerini kaldır','SMC’yi sil'])assert.equal(readAdamOverlayRemoval(x),'structure',x);
for(const x of ['çizimi sik','geri sil','geri sil grafikteki nesneleri','bütün çizimleri sil'])assert.equal(readAdamOverlayRemoval(x),'clarify',x);
for(const x of ['ICT ve SMC çiz','FVG sil','çizimi silme','önce grafikte çizimi sil sonra işlem aç','bütün alarmları sil'])assert.equal(readAdamOverlayRemoval(x),null,x);
for(const x of ['kanal geçişlerini çiz grafikte','grafikte kanal geçişlerini çiz','kanal geçişlerini gösterir misin'])assert.deepEqual(readAdamLayerCommand(x),{id:'channelWatch',enabled:true},x);
assert.equal(readAdamLayerCommand('kanal geçişlerini çizme'),null);
assert.equal(canApplyAdamLayer({id:'channelWatch',scope:'a',before:false,enabled:true},{ready:true,scope:'b',before:false,actual:false}),false);
const scope=(symbol='XAU/USD',period='5',source='biquote',replay=null,state='ready',end=300)=>JSON.stringify([symbol,period,source,'bars',replay,state,end]);
const tasks=new Set();
const guided=createGuidedPlayback({allowed:()=>true,schedule:cb=>(tasks.add(cb),cb),cancel:cb=>tasks.delete(cb),paint(){}});
guided.start({identity:scope(),count:1,examples:[{label:'FVG'}]});
for(const current of [scope('BTC/USD'),scope('XAU/USD','15'),scope('XAU/USD','5','Kraken'),scope('XAU/USD','5','biquote',3)]){
 assert.equal(guided.clear('structure',current),'absent');assert(guided.get());
}
assert.equal(guided.clear('clarify',scope()),'clarify');assert(guided.get());
assert.equal(guided.clear('structure',scope('XAU/USD','5','biquote',null,'error',600)),'removed');
assert.equal(guided.get(),null);assert.equal(tasks.size,0);
guided.start({identity:scope(),count:3,plan:{levels:{entry:50,stop:48,target:56}}});
assert.equal(guided.clear('structure',scope()),'absent');assert(guided.get()?.plan);
assert.equal(guided.clear('latest',scope()),'removed');
assert.equal(guided.clear('latest',scope()),'absent');
console.log('Natural drawing requests route safely; scoped removal preserves other overlays and works without new candles.');

// Finished lines run in reverse order, replacing the old callback and ending cleanly.
let canAnimate=true,forwardFinishes=0,reverseFinishes=0;
const queue=new Set();
const playback=createGuidedPlayback({allowed:()=>canAnimate,schedule:cb=>(queue.add(cb),cb),
 cancel:cb=>queue.delete(cb),paint:()=>{if(playback.get())playback.get().visible=true;}});
function tick(time){const next=[...queue];queue.clear();for(const cb of next)cb(time);}
const start=()=>playback.start({identity:scope(),count:3,plan:{levels:{entry:50,stop:48,target:56}},finish:()=>forwardFinishes++});
start();tick(0);tick(3000);
assert.equal(forwardFinishes,1);
assert.equal(playback.clear('latest',scope(),{animate:true,finish:()=>reverseFinishes++}),'reversing');
tick(3010);tick(3290);
assert.equal(playback.get().frame.amountAt(0),1);
assert(playback.get().frame.amountAt(2)<1);
tick(3800);
assert.equal(playback.get(),null);assert.equal(queue.size,0);
assert.equal(reverseFinishes,1);
start();tick(4000);tick(7000);
canAnimate=false;
assert.equal(playback.clear('latest',scope(),{animate:true}),'removed');
assert.equal(playback.get(),null);
canAnimate=true;start();tick(7100);tick(10100);
assert.equal(playback.clear('latest',scope(),{animate:true,finish:()=>reverseFinishes++}),'reversing');
start();tick(10200);assert.equal(reverseFinishes,1);
assert.equal(playback.get().reversing,undefined);
playback.stop();assert.equal(queue.size,0);
