import assert from 'node:assert/strict';
import { describeMarketReadiness, mountMarketReadiness } from '../src/market-readiness.js';
const en=(a,b)=>a,tr=(a,b)=>b,timeLabel=seconds=>'UTC '+seconds;
const now=20_000;
const market={source:'Kraken',interval:'5',lastOpen:18_100,fetchedAt:19_940,now,state:'ready',view:'bars',online:true};
const read=(changes={},locale=en)=>describeMarketReadiness({...market,...changes},locale,{timeLabel});
assert.equal(read().kind,'stale'); // receipt is recent, price history is not
assert.equal(read().lastClosed,18_400);
assert.equal(read().fetchedAt,19_940);
assert.match(read().detail,/Last closed candle: UTC 18400 · Received: UTC 19940/);
assert.equal(read({lastOpen:19_600}).kind,'latest');
assert.equal(read({lastOpen:19_600,paused:true}).kind,'paused');
assert.equal(read({lastOpen:19_600,refreshFailed:true}).kind,'stale');
assert.equal(read({lastOpen:19_600,online:false}).kind,'offline');
assert.equal(read({lastOpen:19_600,state:'loading'}).kind,'refreshing');
assert.equal(read({lastOpen:null,online:false}).kind,'offline-empty');
assert.equal(read({lastOpen:null,state:'archive-only',online:false}).kind,'archive-empty');
assert.equal(read({lastOpen:null,state:'loading'}).kind,'loading');
assert.equal(read({lastOpen:null,state:'error'}).kind,'unavailable');
assert.equal(read({lastOpen:null}).kind,'empty');
const archive = read({source:'CSV',sourceLabel:'Exness Demo · CSV',online:false,paused:true},tr);
assert.equal(archive.kind,'archive');
assert.equal(archive.fetchedAt,null);
assert.equal(archive.headline,'Yerel arşiv · canlı değil');
assert.match(archive.detail,/Exness Demo · CSV/);
assert(!archive.detail.includes('alındığı'));
assert.equal(read({panned:true}).kind,'history');
assert.equal(read({replay:true}).kind,'replay');
assert.match(read({replay:true},tr).detail,/Görünen kapanış/);
assert.equal(read({lastOpen:19_999}).lastClosed,null);
assert.equal(read({fetchedAt:now+1}).fetchedAt,null);
assert(!read({fetchedAt:null}).detail.includes('Received'));
assert.equal(read({view:'image'}).visible,false);
class Node {
  constructor(tag) { this.tag=tag; this.children=[]; this.dataset={}; this.textContent=''; }
  setAttribute(name,value){this[name]=value;}
  append(...nodes){this.children.push(...nodes);}
  after(node){this.sibling=node;}
}
globalThis.document={createElement:tag=>new Node(tag)};
const hook=new Node('div');
const ui=mountMarketReadiness(hook);
assert.equal(ui.element.hidden,true);
assert.equal(ui.element.role,'status');
ui.update({...market,online:false},tr,{timeLabel});
assert.equal(hook.sibling,ui.element);
assert.equal(ui.element.dataset.kind,'offline');
assert.match(ui.element.children[0].textContent,/Çevrimdışı/);
ui.update({...market,view:'image'},tr,{timeLabel});
assert.equal(ui.element.hidden,true);
console.log('Market readiness fixtures passed: closure vs receipt, stale/offline/paused/empty/replay, source and mount.');

