import assert from 'node:assert/strict';
import {isAdamAlertConfirmation,confirmAdamAlert} from '../src/adam-alert-confirm.js';
for(const input of ['BU ALARMI ONAYLA','bu alarmı kur!','Bu fiyat alarmını onayla','confirm this price alarm']){
 assert.equal(isAdamAlertConfirmation(input),true);
}
for(const input of ['', 'Evet', 'Onayla', 'Alarm kur', 'İşlemi onayla', 'Bu alarmı kur ve eskisini sil'])
 assert.equal(isAdamAlertConfirmation(input),false);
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
