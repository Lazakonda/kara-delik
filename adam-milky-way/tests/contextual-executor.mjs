import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const raw=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const fn=raw.slice(raw.indexOf('function applyContextualIntent('),raw.indexOf('function submitQuickReading('));
const xau={name:'XAU/USD'},btc={name:'BTC/USD'};
const calls=[];
const env={phrase:(_,tr)=>tr,quickRequest:{type:'symbol',name:xau.name,interval:'60'},view:'bars',imageUrl:'',
 instrumentsByName:new Map([[xau.name,xau],[btc.name,btc]]),currentSymbol:()=>[xau.name],
 showComposerError:v=>calls.push(['message',v]),dismissComposerPanels:()=>calls.push('dismiss'),pairQuery:null,
 byId:()=>({value:''}),selectInstrument:v=>calls.push(['instrument',v.name]),startComposerPair:v=>calls.push(['pair',v.instruments.map(i=>i.name),v.interval]),
 state:'ready',bars:Array(100).fill(null),replayEnd:null,moveReplay:n=>calls.push(['replay',n]),
 source:'data',uploadState:'',imageAxisRequest:null,automaticAxis:{},axisState:'ready',
 clearImageMatch:()=>calls.push('clear'),scanSelection:async()=>calls.push('scan'),renderQuickReading:()=>calls.push('render'),
 composerNote:''};
vm.createContext(env);vm.runInContext(fn,env);
const ask=intent=>{calls.length=0;return {did:vm.runInContext('applyContextualIntent('+JSON.stringify(intent)+')',env),calls:[...calls]};};
assert.equal(ask({type:'blocked-trade'}).did,false);
assert.equal(ask({type:'no-action'}).did,false);
assert.deepEqual(ask({type:'set-context-interval',interval:'240'}),{did:true,calls:['dismiss',['instrument',xau.name]]});
assert.equal(env.quickRequest.interval,'240');
let pair=ask({type:'compare-context',other:btc});
assert.equal(pair.did,true);
assert.equal(JSON.stringify(pair.calls),JSON.stringify(['dismiss',['pair',[xau.name,btc.name],'240']]));
assert.deepEqual(ask({type:'replay-context',move:-1}).calls[0],['replay',99]);
assert.equal(ask({type:'set-context-interval',interval:'unsupported'}).did,false);
env.quickRequest={type:'image'};env.view='image';env.imageUrl='blob:test';
assert.equal(ask({type:'set-context-interval',interval:'240'}).did,false);
let scan=ask({type:'rescan-image'});assert.equal(scan.did,true);
assert.equal(scan.calls.at(-1),'scan');
console.log('Exact contextual executor checked for no-op, unsupported interval, schedule replay and attached-image rescan.');
