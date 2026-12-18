import assert from 'node:assert/strict';
import {readAdamFvgFollowup,pinAdamFvgFollowup,recheckAdamFvgFollowup} from '../src/adam-fvg-followup.js';
const bar=(time,low,high)=>[time,low,high,low,high];
const up=[bar(0,1,3),bar(60,2,7),bar(120,5,8)];
const mark=['fvg',5,'FVG',0,3];
const scope='XAU/USD|1|biquote|live';
const pin=pinAdamFvgFollowup(scope,mark,up,60);
assert(pin);
assert.equal(readAdamFvgFollowup('BU FVG DOLDU MU?'),'filled');
assert.equal(readAdamFvgFollowup('Bu FVG’ye temas oldu mu?'),'contact');
assert.equal(readAdamFvgFollowup('Has this FVG filled?'),'filled');
for(const q of ['FVG nerede?','BTCUSD FVG doldu mu?','Bu FVG doldu mu ve emir aç','Bu FVG doldu mu? grafiğe çiz'])assert.equal(readAdamFvgFollowup(q),null);
const checked=(bars,key=scope)=>recheckAdamFvgFollowup(pin,key,bars,60);
assert.equal(checked(up).touch,'no-touch');
assert.equal(checked([...up,bar(180,5,7)]).touch,'near-edge');
assert.equal(checked([...up,bar(180,4,7)]).touch,'partial');
assert.equal(checked([...up,bar(180,3,7)]).touch,'far-edge');
assert.equal(checked([...up,bar(180,1,2)]).touch,'unknown');
assert.equal(checked([...up,bar(240,4,7)]).complete,false);
const withNewer=[...up,bar(180,7,10),bar(240,9,12),bar(300,11,13),bar(360,9,13)];
assert.equal(checked(withNewer).touch,'no-touch');
assert.equal(checked([...withNewer,bar(420,3,11)]).touch,'far-edge');
assert.equal(checked(up,'XAU/USD|1|biquote|replay#3'),null);
assert.equal(checked(up,'XAU/USD|1|Kraken|live'),null);
assert.equal(checked(up,'XAU/USD|5|biquote|live'),null);
assert.equal(checked(up,'EUR/USD|1|biquote|live'),null);
assert.equal(checked(up.slice(1)),null);
assert.equal(checked([up[0],bar(60,2,9),up[2]]),null);
assert.equal(recheckAdamFvgFollowup(null,scope,up,60),null);
console.log('Verified same FVG formation across appended closed candles, no replacement or overclaim.');
const focus={hasFocus:true};
for(const [q,expected] of [
 ['Peki, doldu mu?', 'filled'],['O FVG KAPANDI MI?', 'filled'],
 ['bu fvg tamamen dolmus mu?', 'filled'],['FVGYE dokundu mu?', 'contact'],
 ['Peki buna değdi mi?', 'contact'],['temas etti mi?', 'contact'],
 ['ilk temas hangi mumda oldu?', 'first-touch'],['kaç mum sonra değdi?', 'first-touch'],
 ['Bu FVG’ye hangi mumda dokundu?', 'first-touch']
])assert.equal(readAdamFvgFollowup(q,focus),expected,q);
for(const q of ['Peki, doldu mu?','buna değdi mi?','hangi mumda dokundu?'])
 assert.equal(readAdamFvgFollowup(q),null,q);
for(const q of ['son FVG doldu mu?','EURUSD FVG doldu mu?','doldu mu? çiz','dolmadı mı?',
 'ne zaman doldu?','bu FVG temas etti mi ve emir aç','kapanış teyitli mi?'])
 assert.equal(readAdamFvgFollowup(q,focus),null,q);
