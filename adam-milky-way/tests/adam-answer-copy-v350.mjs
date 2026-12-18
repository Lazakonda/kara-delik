import assert from 'node:assert/strict';
import {mountAdamAnswerCopy} from '../src/adam-answer-copy.js';
const createElement=()=>({children:[],listeners:{},hidden:false,disabled:false,textContent:'',
  append(...items){this.children.push(...items);},
  setAttribute(){},addEventListener(type,fn){this.listeners[type]=fn;}});
const calls=[],navigator={clipboard:{async writeText(t){calls.push(t);}}};
const doc={createElement,defaultView:{navigator}};
const answer={textContent:'Kanıtlı kapanış: 123 UTC'};
const copy=mountAdamAnswerCopy({document:doc,answer,phrase:(_,tr)=>tr});
const [button,feedback]=copy.element.children;
copy.update('working');
assert(copy.element.hidden);
await button.listeners.click();assert.equal(calls.length,0);
copy.update('ready');assert(!copy.element.hidden);
assert.equal(calls.length,0);
await button.listeners.click();
assert.deepEqual(calls,[answer.textContent]);assert.equal(feedback.textContent,'Yanıt kopyalandı');
navigator.clipboard.writeText=()=>Promise.reject(new Error('denied'));
await button.listeners.click();assert.match(feedback.textContent,/Kopyalanamadı/);
let resolve;
navigator.clipboard.writeText=t=>new Promise(done=>{calls.push(t);resolve=done;});
const waiting=button.listeners.click();
assert(button.disabled);
answer.textContent='Yeni yanıt';copy.update('ready');
resolve();await waiting;
assert.equal(feedback.textContent,'');assert(!button.disabled);
assert.deepEqual(calls,['Kanıtlı kapanış: 123 UTC','Kanıtlı kapanış: 123 UTC']);
navigator.clipboard=undefined;copy.update('notice');assert(copy.element.hidden);
console.log('ADAM answer copy: explicit local write, blocked permission and no stale success.');
