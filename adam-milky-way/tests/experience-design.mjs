import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mountExperiencePanel,mountExperienceAtlas} from '../src/experience-design.js';
const node=tag=>({tag,children:[],dataset:{},append(...items){this.children.push(...items);},
  prepend(...items){this.children.unshift(...items);}});
const doc={createElement:node};
const body={...node('div'),ownerDocument:doc};
const existing=node('article');
body.append(existing);
const localize=mountExperiencePanel(body);
for(const [key,note] of [
 ['analysis-panel','Son doğrulanmış kapanmış mumları kullanır.'],
 ['validation','İki kuralı aynı mumlar ve masraflarla test eder.'],
 ['pair-compare','Aynı zaman aralığındaki mumları karşılaştırır.'],
 ['imports','İçe aktarmadan önce sembolü, periyodu ve kaynağı doğrula.'],
 ['lab','Sonuçları kıyaslamadan önce örneklemi ve dönemi kontrol et.'],
 ['history','Kayıtlar sembol, periyot ve kaynağa göre ayrılır.'],
 ['chart-settings',''],['journal','']
]){
 localize(key,(_,tr)=>tr);
 assert.equal(body.children[0].tag,'p');
 assert.equal(body.children[0].children.length,0,'no duplicate heading or decoration');
 assert.equal(body.children[0].textContent,note);
 assert.equal(body.children[0].hidden,!note);
 assert.equal(body.children[0].dataset.panel,note?key:undefined);
 assert.equal(body.children[1],existing);
}
localize('unknown');
assert.equal(body.children[0].hidden,true);
const sky={...node('section'),ownerDocument:doc};
const canvas=node('canvas');sky.append(canvas);
mountExperienceAtlas(sky)((_,tr)=>tr);
assert.equal(sky.children[0],canvas);
assert.match(sky.children[1].children[1].textContent,/ölçekli değil/);
const chart=readFileSync(new URL('../src/observatory.css',import.meta.url),'utf8');
assert.match(chart,/^@import url\('\.\/experience-tokens\.css\?v=\d+'\);/);
const entry=readFileSync(new URL('../src/access.css',import.meta.url),'utf8');
assert.doesNotMatch(entry,/@import\b/);
const tokens=readFileSync(new URL('../src/experience-tokens.css',import.meta.url),'utf8');
assert(entry.slice(entry.indexOf('\n')+1).startsWith(tokens+'\n:root {'),
 'keep the locked page copy identical to experience-tokens.css');
const col=key=>tokens.match(new RegExp('--mw-'+key+':#([a-f0-9]{6})'))[1];
const lumi=key=>col(key).match(/../g).map(x=>parseInt(x,16)/255)
 .map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
for(const [a,b] of [['text','surface'],['muted','surface'],['accent','accent-dark'],['amber','surface'],['danger','recess']]){
 const l=[lumi(a),lumi(b)].sort((a,b)=>b-a);
 assert((l[0]+.05)/(l[1]+.05)>=4.5,a+' vs '+b);
}
console.log('Shared visual tokens: colour contrast, chart/workshop/archive/journal labels and scene caption without moving functional controls.');
