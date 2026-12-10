import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const events={}, sent=[], opened=[];
const self={
 registration:{scope:'https://example.github.io/project/adam-milky-way/',showNotification:async(...a)=>sent.push(a)},
 clients:{openWindow:async url=>opened.push(url)},
 addEventListener:(name,callback)=>events[name]=callback
};
vm.runInNewContext(readFileSync(new URL('../personal-notifications.js',import.meta.url),'utf8'),{self,URL});
let waited;
events.push({data:{json:()=>({body:'private',url:'https://external.invalid'})},waitUntil:value=>{waited=value;}});
await waited;
assert.equal(sent.length,1);assert(!JSON.stringify(sent).includes('private'));
events.notificationclick({notification:{close(){}},waitUntil:value=>{waited=value;}});
await waited;
assert.equal(opened[0],'https://example.github.io/project/adam-milky-way/index.html#terminal');
assert.equal(events.fetch,undefined,'Worker does not intercept application or API requests');
console.log('Notification worker uses a generic preview and opens only the same project.');
