import assert from 'node:assert/strict';
import { compareHeader,timedReading,mountOcrComparison } from '../lab/ocr-compare.js';
const expected={symbol:'XAU/USD',interval:'60'};
assert.deepEqual(compareHeader('XAUUSDm · H1',expected),{symbol:'XAU/USD',interval:'60',symbolOK:true,intervalOK:true,ambiguous:false});
assert.equal(compareHeader('XAUUSDH1',expected).intervalOK,true);
assert.equal(compareHeader('XAUUSD H1\nXAUUSD M5',expected).ambiguous,true);
assert.equal(compareHeader('',expected).symbolOK,false);
assert.equal(compareHeader('XAUUSD M1',expected).intervalOK,false);
assert.deepEqual(await timedReading(async()=>({heading:'XAUUSD H1'}),(()=>{let t=1000;return()=>t+=800;})()),{heading:'XAUUSD H1',seconds:.8});
assert.equal((await timedReading(async()=>{throw new Error('Model açılamadı');},()=>0)).error,'Model açılamadı');
class Ui{
 constructor(tag){this.tag=tag;this.children=[];this.listeners={};this.value='';this.files=[];}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(){this.children=[];}
 setAttribute(){}
 addEventListener(type,fn){this.listeners[type]=fn;}
 toDataURL(){return 'data:image/png,test';}
 getContext(){return {fillRect(){},fillText(){},drawImage(){}};}
}
globalThis.document={createElement:tag=>new Ui(tag)};
globalThis.Image=class{naturalWidth=1000;naturalHeight=700;decode(){return Promise.resolve();}};
const root=new Ui('section');
mountOcrComparison(root,{readSpider:()=>Promise.resolve({heading:'XAUUSD H1',axis:{count:10}}),readTrOCR:()=>Promise.resolve('XAUUSD M1')});
const [,,,fields,button,status,output]=root.children;
assert.equal(button.textContent,'İki okuyucuyu karşılaştır');
await button.listeners.click();
assert.equal(output.children.length,2);
assert.match(output.children[0].children.map(x=>x.textContent).join(' '),/H1 · doğru/);
assert.match(output.children[1].children.map(x=>x.textContent).join(' '),/M1 · eşleşmedi/);
assert.match(status.textContent,/tekrar dene/);
assert.equal(fields.children.length,3);
console.log('OCR comparison UI: independent scores, duration, conflicts, failed engine and both result cards.');
