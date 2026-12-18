import assert from 'node:assert/strict';
import {createAdamSessionHistory} from '../src/adam-session-history.js';
const h=createAdamSessionHistory();
assert.equal(h.start({message:'   '}),null);
const xau=h.start({message:'FVG nerede?',scope:'XAU/USD · 5 dk · biquote'});
assert.equal(h.start({message:'BOS'}),null);
assert.equal(h.finish(xau+1,{answer:'Wrong result',kind:'ready'}),false);
assert(h.finish(xau,{answer:'FVG bulundu',kind:'ready'}));
assert.deepEqual(h.list(),[{id:xau,message:'FVG nerede?',scope:'XAU/USD · 5 dk · biquote',answer:'FVG bulundu',kind:'ready'}]);
const stopped=h.start({message:'Başka grafikte çiz'});
assert(h.finish(stopped,{kind:'stopped'}));
assert.equal(h.finish(stopped,{answer:'Late result',kind:'ready'}),false);
h.clear();
assert.deepEqual(h.list(),[]);
const old=h.start({message:'Bekle'});
h.clear();
const recent=h.start({message:'Yeni soru'});
assert.notEqual(old,recent);
assert.equal(h.finish(old,{kind:'error'}),false);
assert(h.finish(recent,{kind:'blocked'}));
for(let i=0;i<20;i++){
 const id=h.start({message:'test '+i});assert(h.finish(id,{kind:'ready',answer:'ok'}));
}
assert.equal(h.list().length,16);
assert.equal(h.list()[0].message,'test 4');
console.log('Session history: prior scope retained, obsolete/duplicate replies ignored, clear and bound tested.');
