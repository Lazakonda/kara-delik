import assert from 'node:assert/strict';
import {reviewAdaptation,renderAdaptationReview} from '../src/adaptation-review.js';
import {collectResearchCases,buildResearchReport} from '../src/research-review.js';

const t=1700002800,step=300,horizon=12;
const minutes=5, cost={total:10,split:false,spread:0,fee:0,slippage:0};
const settings={cadence:step,horizon,mode:'breakout',cost};
const up=Array.from({length:800},(_,i)=>{const p=100+Math.floor(i/12)*.25;return [t+i*step,p,p+.1,p-.1,p];});
assert.equal(reviewAdaptation(up.slice(0,200),settings,()=>assert.fail('short sample must not run')).kind,'short');
assert.equal(reviewAdaptation(up,{...settings,cadence:60},()=>assert.fail('unsupported period')),null);
const long={direction:1,mode:'breakout',entry:100,stop:99,target:102,initialRisk:1.02,
  triggerPrice:100.02,grossR:1.98/1.02,outcome:'target'};
const short={direction:-1,mode:'breakout',entry:100,stop:101,target:98,initialRisk:1.02,
  triggerPrice:99.98,grossR:-1,outcome:'stop'};
const late={...long,triggerPrice:101.8,initialRisk:2.8};
const unknown={...long,grossR:null,outcome:'open'};
const rows=[...Array.from({length:35},()=>long),...Array.from({length:35},()=>short),late,unknown];
const fixture=(_,{acceptPlan,transformPlan})=>({cases:acceptPlan?rows.filter((p,i)=>acceptPlan(p,300+i)):
  rows.filter((p,i)=>transformPlan({...p,setup:true,distance:.4,atr:1,targetBasis:'projection'},300+i))});
const res=reviewAdaptation(up,settings,fixture);
assert.equal(res.kind,'comparison');
assert.deepEqual([res.fixed.setups,res.fixed.costRejected,res.fixed.resolved,res.fixed.unresolved],[72,1,70,1]);
assert.deepEqual([res.adapted.setups,res.adapted.costRejected,res.adapted.resolved,res.adapted.unresolved],[37,1,35,1]);
assert(res.adapted.meanNet>res.fixed.meanNet);
const shallow=reviewAdaptation(up,settings,(_,{acceptPlan})=>({cases:acceptPlan?.(long,300)?[long]:[]}));
assert.equal(shallow.kind,'limited');assert.equal(shallow.adapted.meanNet,null);
assert.equal(reviewAdaptation(up,settings,()=>({cases:[]})).kind,'no-setups');
const broken=up.map((b,i)=>i===150?[b[0]+60,...b.slice(1)]:b);
const gap=reviewAdaptation(broken,settings,(_,{acceptPlan})=>({cases:acceptPlan?.(long,300)?[long]:[]}));
assert.equal(gap.kind,'no-context');

class El{constructor(tag,text){this.tag=tag;this.text=text;this.children=[];}append(...a){this.children.push(...a);}}
const panel=new El('main');
renderAdaptationReview(panel,res,{phrase:(_en,tr)=>tr,format:String,element:(tag,text)=>new El(tag,text)});
assert.equal(panel.children[0].children[0].text,'Piyasa uyarlaması testi');
assert.match(panel.children[0].children[4].text,/Uyarlamalı filtre: 37 kurulum/);
assert.match(panel.children[0].children[1].text,/Canlı giriş değişmez/);
const opts={symbol:'FIXTURE',source:'CSV',interval:minutes,mode:'breakout',horizon,cost};
const history=Array.from({length:2400},(_,i)=>{const p=100+i*.02+Math.sin(i/25);return [t+i*step,p,p+.1,p-.1,p];});
const report=buildResearchReport(history,opts);
assert(Object.isFrozen(report.adaptation));
const otherEarlier=history.map(([ts,o,h,l,c],i)=>i<1680?[ts,o*2,h*2,l*2,c*2]:[ts,o,h,l,c]);
assert.deepEqual(report.adaptation,buildResearchReport(otherEarlier,opts).adaptation,'no borrowing the earlier 70%');
const without=collectResearchCases(history,settings);
assert.deepEqual(without,collectResearchCases(history,{...settings,acceptPlan:()=>true}));
assert.equal(collectResearchCases(history,{...settings,acceptPlan:()=>false}).cases.length,0);
console.log('Adaptation review: same cost gate, shortlist by known closed mode, separate holdout, unresolved samples and UI.');
