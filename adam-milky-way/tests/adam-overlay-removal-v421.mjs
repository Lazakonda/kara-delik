import assert from 'node:assert/strict';
import {createGuidedPlayback,readAdamOverlayRemoval} from '../src/adam-guided-plot.js';
import {readAdamLayerCommand,canApplyAdamLayer} from '../src/adam-layer-command.js';
for(const x of ['çizimi sil','grafikte çizimi sil','Çzidiklerini sil','ADAM, kendi çizdiklerini kaldır','grafikte çizimi sil lütfen'])assert.equal(readAdamOverlayRemoval(x),'latest',x);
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
