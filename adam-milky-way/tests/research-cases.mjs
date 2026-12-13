import assert from 'node:assert/strict';
import { frozenCaseWindow,pickCases,mountResearchCases } from '../src/research-cases.js';
const candles=Array.from({length:52},(_,i)=>Object.freeze([600+60*i,10,12+i/10,9,11]));
const base={anchor:1800,start:1860,finish:1980};
const gap={anchor:2100,start:2160,finish:2280};
const gapCandles=candles.filter(bar=>bar[0]!==2220);
const resolved={...base,outcome:'target',netR:1.8};
const unknown={...gap,outcome:'gap',netR:null};
const open={...base,outcome:'open'};
const options={report:{settings:{cadence:60},periods:{later:{cases:[resolved,unknown,open]}}},candles:gapCandles,phrase:(_,tr)=>tr,timeLabel:n=>String(n),format:n=>Number(n).toFixed(2)};
assert.deepEqual(pickCases([resolved,unknown,open],'resolved'),[resolved]);
assert.deepEqual(pickCases([resolved,unknown,open],'uncertain'),[unknown,open]);
assert.equal(frozenCaseWindow(gapCandles,base,60).after.length,3);
assert.equal(frozenCaseWindow(gapCandles,gap,60).after.length,1);
assert.equal(frozenCaseWindow(gapCandles,gap,60).missing,true);
assert.equal(frozenCaseWindow(gapCandles,{...base,finish:2010},60),null);
assert.equal(frozenCaseWindow(gapCandles,{...base,anchor:2220,start:2280,finish:2280},60),null);
class UI {
 constructor(tag){this.tag=tag;this.children=[];this.listeners={};this.attrs=new Set();this.value='';this.open=false;}
 append(...children){this.children.push(...children);}
 replaceChildren(){this.children=[];}
 setAttribute(k){this.attrs.add(k);}
 toggleAttribute(k,v){if(v)this.attrs.add(k);else this.attrs.delete(k);}
 addEventListener(k,fn){this.listeners[k]=fn;}
 fire(k){this.listeners[k]?.();}
}
globalThis.document={createElement:tag=>new UI(tag),createElementNS:(_,tag)=>new UI(tag)};
const area=new UI('section');area.ownerDocument=globalThis.document;
mountResearchCases(area,options);
const d=area.children[0];
assert.equal(d.children[0].textContent,'Örnekleri mum mum incele');
d.open=true;d.fire('toggle');
const [,,,status,buttons,chart,latest,outcome]=d.children;
const [prev,next,step,reveal,hide]=buttons.children.flatMap(group=>group.children);
const select=d.children[2].children[0];
assert.equal(prev.disabled,true);
assert.match(status.textContent,/0\/3/);
assert.match(outcome.textContent,/Sonuç gizli/);
assert.equal(chart.children.length,25);
step.fire('click');assert.match(status.textContent,/1\/3/);
assert.match(latest.textContent,/^1860/);
assert.match(outcome.textContent,/Sonuç gizli/);
reveal.fire('click');assert.match(outcome.textContent,/Hedefe ulaştı · 1.80R/);
hide.fire('click');assert.match(outcome.textContent,/Sonuç gizli/);
next.fire('click');step.fire('click');
assert.match(status.textContent,/eksik mum/);
assert.equal(step.disabled,true);
assert.match(outcome.textContent,/Sonuç gizli/);
reveal.fire('click');assert.match(outcome.textContent,/sonuç bilinmiyor/);
select.value='untriggered';select.fire('change');
assert.match(status.textContent,/filtreye uyan örnek yok/);assert.equal(chart.attrs.has('hidden'),true);
console.log('Research case review: frozen windows, no future leak, step, reveal, hide, filter and no fabricated candles after gaps.');
