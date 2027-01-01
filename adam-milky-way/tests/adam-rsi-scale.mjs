import assert from 'node:assert/strict';
import {mountStudyView} from '../src/adam-study-view.js';
import {technicalReport} from '../src/adam-technical.js';
import {readFive} from '../src/adam-five.js';
import {adamRsiAtrEvidence,formatAdamRsiAtrReading} from '../src/adam-rsi-atr-reading.js';
import {rsiText,rsiZone} from '../src/adam-rsi-display.js';
import {contextCopy} from '../src/adam-context-copy.js';
import {describeReading} from '../src/adam-reading-copy.js';
import {createScenarioScan} from '../src/adam-scenario-study.js';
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
  // One gain of k followed by one loss of 100-k. Flat closes retain
  // this ratio; the value is known independently of the RSI code.
  for(const [k,digits,zone] of [[29.996,'29.996','lower'],[30,'30.0','lower'],[30.00001,'>30','middle'],
    [30.004,'30.004','middle'],[30.04,'30.04','middle'],[69.96,'69.96','middle'],
    [69.996,'69.996','middle'],[69.99999,'<70','middle'],[70,'70.0','upper'],[70.004,'70.004','upper']]){
    const bars=sample(0).map(([t],i)=>{
      const x=i===0?100:i===1?100+k:2*k;
      return [t,x,x+1,x-1,x];
    });
    const report=technicalReport(bars,readFive('RSI 14 oku').steps[0],opts);
    const label=digits.replace('.',phrase('.',','));
    const region={lower:phrase('lower zone','alt bölge'),middle:phrase('middle zone','orta bölge'),upper:phrase('upper zone','üst bölge')}[zone];
    assert.equal(report.text,'RSI 14  '+label+' · '+region);
    const proof=adamRsiAtrEvidence(bars,['rsi'],{end:bars.length,interval:'5',verifiedClosedAt:until,now:until});
    assert.equal(proof.values[0][1].zone,zone);
    assert.equal(proof.values[0][1].value,report.studies[0].points.at(-1));
    assert(Math.abs(proof.values[0][1].value-k)<1e-11);
    assert.equal(formatAdamRsiAtrReading(proof,{phrase})[1],
      'RSI14: '+(Number.isInteger(k)?k:label)+' · Wilder RSI');
    const scan=createScenarioScan(bars,{cadence,now:until}).advance(720).result;
    const config={price:String,time:String,t:phrase,interval:'5'};
    assert.equal(describeReading(scan,config).rsi,'RSI14 '+label);
    assert(contextCopy(scan,null,config).details.some(s=>s.includes('RSI14 '+label)));
    view.show(report.studies);
    const sliderLabel=Number.isInteger(k)?label+'0':label;
    for(const i of [0,29,59]){
      position(i);
      assert(slider.getAttribute('aria-valuetext').startsWith('RSI 14  '+sliderLabel+' · '));
    }
  }
  for(const edge of [30,70])for(const sign of [-1,1]){
    assert.equal(rsiZone(edge+sign*1e-13),edge===30?'lower':'upper');
    assert.equal(rsiText(edge+sign*1e-8,phrase,2),(sign<0?'<':'>')+edge);
  }
  assert.equal(rsiZone(NaN),null);assert.equal(rsiText(null,phrase),'—');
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
  // A candle is identified by its close, not its position within each trace.
  const end=Date.UTC(2027,0,1,0,5)/1000;
  const batch=[{...rsi,until:end},{...simple,points:[1,2,3,4],until:end},
    {...simple,label:'MACD',until:end},{...simple,label:'EMA 20 / 50',until:end,cadence:600},
    {...simple,label:'VWAP · UTC',until:end-cadence,priceLabels:['4.51','4.52']}];
  const select=i=>tabs.children[i].onclick();
  const stamp=()=>view.panel.children[2].children[1].textContent;
  const check=(index,time)=>{
    assert.equal(slider.value,String(index));
    assert.equal(stamp(),time);assert(slider.getAttribute('aria-valuetext').endsWith(' · '+time));
    assert(Math.abs(+dot.getAttribute('cx')-trace()[index][0])<.006);
  };
  const latest='2027-01-01 00:05 UTC',before='2026-12-31 23:55 UTC';
  const missing=phrase('Selected close unavailable. Latest: ','Seçilen kapanış yok. Son değer: ')+latest;
  view.show(batch);position(3);select(1);check(1,before);
  assert(slider.getAttribute('aria-valuetext').startsWith('ATR 14  2 · '));
  select(1);check(1,before);select(2);check(1,missing);
  select(3);check(0,before);select(4);check(0,before);
  assert(slider.getAttribute('aria-valuetext').startsWith('VWAP · UTC  4.51 · '));
  select(0);check(3,before);position(4);select(3);check(1,missing);
  position(0);check(0,before);select(0);check(3,before);
  view.show(batch);check(3,before);
  view.show([...batch]);check(5,latest);
  position(0);view.show(null);view.show(batch);check(5,latest);
  view.show(null);assert(view.panel.hidden);assert.equal(slider.oninput,null);
}
console.log('RSI scale: 0/50/100, narrow changes, UTC rollover, TR/EN, plot and cursor alignment, clean switches passed.');
