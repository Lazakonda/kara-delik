import assert from 'node:assert/strict';
import {mountStudyView} from '../src/adam-study-view.js';
import {technicalReport} from '../src/adam-technical.js';
import {readFive} from '../src/adam-five.js';
function element(tag){
  const attrs=new Map();
  return {tag,children:[],textContent:'',style:{},
    append(...nodes){this.children.push(...nodes);},
    replaceChildren(...nodes){this.children=nodes;},
    setAttribute(k,v){attrs.set(k,String(v));},removeAttribute(k){attrs.delete(k);},
    getAttribute(k){return attrs.get(k)??null;},addEventListener(k,fn){this['on'+k]=fn;}};
}
const doc={createElement:element,createElementNS:(_,tag)=>element(tag)};
const until=Date.UTC(2026,11,21,0,0)/1000,cadence=300;
const sample=delta=>Array.from({length:120},(_,i)=>{
  const p=300+delta*i;return [until-(120-i)*cadence,p,p+1,p-1,p];
});
for(const tr of [false,true]){
  const phrase=(en,t)=>tr?t:en;
  const view=mountStudyView({doc,phrase});
  const [tabs,stage]=view.panel.children,[graph,slider]=stage.children;
  const [ref,rails,path,secondary,down,guide,dot,marker,downMarker]=graph.children;
  const ticks=()=>rails.children.filter(el=>el.tag==='text').map(el=>el.textContent);
  const trace=()=>path.getAttribute('points').split(' ').map(p=>p.split(',').map(Number));
  const position=i=>{slider.value=String(i);slider.oninput();};
  const opts={cadence,now:until,scope:'fixture',phrase,priceText:String,timeLabel:String};
  const studies=(q,d)=>technicalReport(sample(d),readFive(q).steps[0],opts).studies;
  for(const [delta,value,y] of [[-1,0,68],[0,50,37],[1,100,6]]){
    for(const q of ['RSI 14 oku','Teknik özet ver']){
      const series=studies(q,delta),snapshot=structuredClone(series);
      view.show(series);
      tabs.children.find(b=>b.textContent==='RSI 14').onclick();
      assert.deepEqual(ticks(),['30','70']);
      assert.equal(trace().length,60);assert(trace().every(p=>p[1]===y));
      assert.match(slider.getAttribute('aria-label'),tr?/0–100 ölçeği.*30 ve 70/:/0–100 scale.*30 and 70/);
      assert.equal(slider.getAttribute('aria-valuetext'),'RSI 14  '+value+(tr?',00':'.00')+' · 2026-12-21 00:00 UTC');
      assert.equal(ref.getAttribute('y1'),'37');assert.equal(ref.getAttribute('x1'),'21');
      assert.equal(marker.getAttribute('visibility'),'hidden');assert.equal(downMarker.getAttribute('visibility'),'hidden');
      for(const p of [secondary,down])assert.equal(p.getAttribute('points'),null);
      for(let i=0;i<60;i++){
        position(i);
        assert.equal(+dot.getAttribute('cy'),y);
        assert(Math.abs(+dot.getAttribute('cx')-trace()[i][0])<.006);
        assert.equal(guide.getAttribute('x1'),dot.getAttribute('cx'));
      }
      position(58);assert.match(slider.getAttribute('aria-valuetext'),/2026-12-20 23:55 UTC/);
      assert.deepEqual(series,snapshot);
    }
  }
  const rsi={label:'RSI 9',points:[0,30,49.9,50.1,70,100],base:50,cadence,until};
  const simple={label:'ATR 14',points:[49.9,50.1],cadence,until};
  view.show([rsi,{...simple,label:'Stoch 14',companion:[40,55]},
    {...simple,label:'ADX / DMI 14',plusDI:[11,13],minusDI:[18,16]},
    simple,{...simple,label:'Bollinger 20',points:[-40,145],base:50},
    {...simple,label:'VWAP · UTC'},{...simple,label:'EMA 20 / 50'},{...simple,label:'MACD'}]);
  assert.deepEqual(trace().map(p=>p[1]),[68,49.4,37.06,36.94,24.6,6]);
  assert.deepEqual(rails.children.filter(el=>el.tag==='line').map(el=>+el.getAttribute('y1')),[49.4,24.6]);
  for(let i=1;i<8;i++){
    tabs.children[i].onclick();
    assert.deepEqual(ticks(),i===1?['20','80']:i===2?['0','50','100']:[]);
    if(i>2)assert.deepEqual(trace().map(p=>p[1]),[68,6]);
    assert.doesNotMatch(slider.getAttribute('aria-label'),/0–100/);
    tabs.children[0].onclick();assert.deepEqual(ticks(),['30','70']);
    assert.equal(marker.getAttribute('visibility'),'hidden');assert.equal(downMarker.getAttribute('visibility'),'hidden');
    assert.equal(secondary.getAttribute('points'),null);assert.equal(down.getAttribute('points'),null);
    position(2);assert.match(slider.getAttribute('aria-valuetext'),tr?/49,90/:/49\.90/);
  }
  view.show(null);assert(view.panel.hidden);assert.equal(slider.oninput,null);
}
console.log('RSI scale: 0/50/100, narrow changes, UTC rollover, TR/EN, plot and cursor alignment, clean switches passed.');
