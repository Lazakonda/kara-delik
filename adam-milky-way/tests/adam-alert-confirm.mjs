import assert from 'node:assert/strict';
import {isAdamAlertConfirmation,isAdamAlertRemoval,confirmAdamAlert} from '../src/adam-alert-confirm.js';
for(const input of ['BU ALARMI ONAYLA','bu alarmı kur!','Bu fiyat alarmını onayla','confirm this price alarm']){
 assert.equal(isAdamAlertConfirmation(input),true);
}
for(const input of ['', 'Evet', 'Onayla', 'Alarm kur', 'İşlemi onayla', 'Bu alarmı kur ve eskisini sil'])
 assert.equal(isAdamAlertConfirmation(input),false);
for(const question of ['Bu alarmı onayla?', 'Bu alarmı kur?!', 'Bu alarmı kur？！', 'Confirm this alarm?'])
 assert.equal(isAdamAlertConfirmation(question),false,question);
for(const question of ['Bu alarmı kaldır?', 'Remove this alarm?!'])
 assert.equal(isAdamAlertRemoval(question),false,question);
assert.equal(isAdamAlertRemoval('Bu alarmı kaldır!'),true);
const scout={key:'same',scope:{symbol:'XAU/USD'},status:{kind:'none'}};
const result={kind:'preview',level:101};
const q={ticket:{},key:'same',status:JSON.stringify(scout.status),result,request:{asInput:'101'}};
const panel={confirmPreview(scope,ticket,preview){
 assert.equal(ticket,q.ticket);assert.equal(scope,scout.scope);assert.equal(preview.asInput,'101');
 return {kind:'armed'};
}};
assert.deepEqual(confirmAdamAlert(null,scout,panel,result),{kind:'missing'});
assert.deepEqual(confirmAdamAlert(q,{...scout,key:'other'},panel,result),{kind:'changed'});
assert.deepEqual(confirmAdamAlert(q,{...scout,status:{kind:'armed'}},panel,result),{kind:'changed'});
assert.deepEqual(confirmAdamAlert(q,scout,panel,{...result,level:102}),{kind:'changed'});
assert.deepEqual(confirmAdamAlert(q,scout,panel,result),{kind:'armed'});
console.log('ADAM alarm confirmation: explicit language, fixed draft and active chart guards.');
