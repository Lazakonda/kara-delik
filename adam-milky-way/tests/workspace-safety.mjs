import assert from 'node:assert/strict';
import {describeWorkspaceSafety,mountWorkspaceSafety} from '../src/workspace-safety.js';

const tr = (_,turkish) => turkish;
const anchor = () => ({ownerDocument:{createElement:()=>({textContent:''})},after(node){this.note=node}});
const saved = new Map(); let writes = 0;
const storage = {getItem:key=>saved.get(key),setItem(key,value){++writes;saved.set(key,value)}};
const first=anchor(), status=mountWorkspaceSafety(first,{storage});
status.refresh(tr);
assert.equal(writes,0);
assert.match(first.note.textContent,/kayıtlı yedek indirmesi yok/);
assert.match(first.note.textContent,/Başka cihazda.*geri yükle/);
assert.equal(status.recordDownload('failure'),false);
assert.equal(status.recordDownload('journal',Date.now()+3600000),false);
assert.equal(writes,0);
assert.equal(status.recordDownload('journal',1704067200000),true);
assert.equal(writes,1);
assert.match(first.note.textContent,/Son başlatılan indirme: Günlük yedeği/);
assert.doesNotMatch(first.note.textContent,/dosya kaydedildi/);
const second=anchor(), reloaded=mountWorkspaceSafety(second,{storage});
reloaded.refresh(tr,{journalAvailable:false,archiveAvailable:false});
assert.match(second.note.textContent,/Günlük ve arşiv depolamasına erişilemiyor/);
assert.match(second.note.textContent,/Günlük yedeği/);
assert.equal(writes,1);
reloaded.recordDownload('workspace-partial');
assert.match(second.note.textContent,/Kısmi çalışma alanı yedeği/);
const blocked=anchor(), privateTab=mountWorkspaceSafety(blocked,{storage:{
  getItem(){throw new Error('blocked');},setItem(){throw new Error('quota');},
}});
privateTab.refresh(tr,{archiveAvailable:false});
assert.match(blocked.note.textContent,/çalışma alanı yedeği eksik olabilir/);
assert.doesNotMatch(blocked.note.textContent,/kayıtlı yedek indirmesi yok/);
assert.equal(privateTab.recordDownload('workspace'),true);
assert.match(blocked.note.textContent,/Son başlatılan indirme: Çalışma alanı yedeği/);
assert.match(blocked.note.textContent,/indirme geçmişini saklayamayabilir/);
assert.match(describeWorkspaceSafety(),/not an account/);
assert.doesNotMatch(describeWorkspaceSafety({marker:{kind:'journal',at:Infinity}}),/Last download started/);
console.log('Workspace safety passed: no automatic writes, reload, partial markers, blocked storage, cross-device and local-only copy.');
