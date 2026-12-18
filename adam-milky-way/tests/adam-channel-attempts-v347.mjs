import assert from 'node:assert/strict';
import {readAdamChannelAttempts,adamChannelAttempts} from '../src/adam-channel-attempts.js';
const phrase=(_,tr)=>tr;
for(const q of ['Son 3 çatı denemesini göster','Son 3 Çatı denemeleri','list last 3 roof tests'])
  assert.deepEqual(readAdamChannelAttempts(q),{count:3,role:'roof'},q);
assert.deepEqual(readAdamChannelAttempts('Son 2 zemin denemesini listele'),{count:2,role:'floor'});
for(const q of ['6 çatı denemesi','Çatıyı göster','Çatı denemesi ve emir aç'])assert.equal(readAdamChannelAttempts(q),null);
const event=(at,price,outcome)=>({firstAt:at,lastAt:at+2,extremeAt:at,price,outcome});
const active={roof:11,floor:5,startsAt:10,knownAt:12,
 roofTests:[event(20,11,'touched'),event(40,12,'closed-break'),event(90,13,'rejected')],
 floorTests:[event(35,4,'rejected')]};
const channel={cutoff:65,snapshot:{state:'watching-break',active}};
let out=adamChannelAttempts(channel,{count:1,role:'roof'},{phrase}).join('\n');
assert.match(out,/Çatı 11 · Doğrulanmış deneme: 2/);
assert.match(out,/Sınır dışında kapanış · Deneme fiyatı: 12 · Deneme saati: 40 · Denemedeki son kapanış: 42/);
assert.doesNotMatch(out,/Deneme saati: (20|35|90)/);
out=adamChannelAttempts(channel,{count:2,role:'floor'},{phrase}).join('\n');
assert.match(out,/Geri dönüş · Deneme fiyatı: 4/);
assert.doesNotMatch(out,/Deneme saati: 40/);
assert.match(adamChannelAttempts({cutoff:65,snapshot:{state:'forming'}},{count:3,role:'roof'},{phrase})[0],/aktif bant yok/);
assert.equal(adamChannelAttempts(null,{count:1,role:'roof'},{phrase}),null);
console.log('ADAM channel attempts: active band, verified cutoff and distinct event outcomes.');
