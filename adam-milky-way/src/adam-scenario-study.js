import {chartDepth} from './adam-chart-depth.js?v=99896';
import {measureReading} from './adam-price-reading.js?v=99685';
import {readContext,contextRisk} from './adam-scenario-context.js?v=99897';
import {scenarioFor,followScenario,scenarioOutcomeR,reviewHorizons,validBar} from './market.js?v=99896';
import {wilderAtr,scenarioTrend} from './scenario-levels.js?v=99125';

export const recipes=[
  ['breakout','Trend break','Trend kırılımı'],['pullback','Retest','Geri çekilme'],
  ['range-up','Upper range','Üst bant'],['range-down','Lower range','Alt bant'],
  ['push-up','High break','Kısa tepe kırılımı'],['push-down','Low break','Kısa dip kırılımı'],
  ['sweep-up','Low reclaim','Dip süpürmesi'],['sweep-down','High rejection','Tepe süpürmesi']
];
export const ruleName=(id,t)=>{const r=recipes.find(row=>row[0]===id);return r?t(r[1],r[2]):t('Chart model','Grafik modeli');};
const cap=(v,min,max)=>Math.max(min,Math.min(max,v));
const extreme=(rows,d)=>rows.reduce((a,b)=>d*(b[d===1?2:3]-a[d===1?2:3])>=0?b:a);
const sameStep=(rows,cadence)=>rows.every((b,i)=>!i||b[0]-rows[i-1][0]===cadence);
const native=new Set(recipes.slice(0,4).map(r=>r[0]));

// Additional research rules. The most recent bar must be closed. A sweep
// requires an actual wick beyond the previous 12 bars and a reclaim.
function localRule(rows,mode,atr){
  const d=mode.endsWith('up')?1:-1, sweep=mode.startsWith('sweep');
  const last=rows.at(-1),price=last[4],edge=d===1?2:3,base=d===1?3:2;
  const boundary=extreme(rows.slice(-13,-1),-d)[base];
  const piv=extreme(rows.slice(sweep?-1:-6),d);
  const entry=piv[edge]+d*atr*.08;
  const stopEdge=extreme(rows.slice(sweep?-1:-3),-d)[base];
  const risk=Math.max(.85*atr,d*(entry-stopEdge)+atr*.12);
  const stop=entry-d*risk;
  const walls=rows.slice(2,-2).filter((b,i)=>d*(b[edge]-entry)>.08*atr&&
    [-2,-1,1,2].every(k=>d*(b[edge]-rows[i+2+k][edge])>=0));
  const room=Math.min(2*risk,...walls.map(b=>d*(b[edge]-entry)-.08*atr));
  const swept=d*(last[base]-boundary)<0&&d*(price-boundary)>0&&d*(price-last[1])>0;
  const levelStatus=sweep&&!swept?'no-sweep':risk>2.25*atr?'wide-stop':
    d*(entry-price)>1.6*atr?'distance':room<1.5*risk?'room':'ready';
  return {mode,direction:d,entry,stop,target:entry+d*room,atr,levelStatus,setup:levelStatus==='ready',
    stopBasis:risk>.85*atr?'swing':'atr',targetBasis:room<2*risk?'swing':'projection'};
}

export function netRatio(p,cost=0){
  if(!p||![p.entry,p.target,p.stop].every(n=>Number.isFinite(n)&&n>0)||
    ![1,-1].includes(p.direction)||!Number.isFinite(cost)||cost<0)return null;
  const fee=p.entry*cost/10000, risk=p.direction*(p.entry-p.stop),reward=p.direction*(p.target-p.entry);
  return risk>0&&reward>fee?(reward-fee)/(risk+fee):null;
}
// A conditional trigger is still ahead of the close, with its cancellation
// boundary behind the close. The same test must apply at historical anchors.
export function draftBoundary(plan,close){
  const d=plan?.direction;
  if(![1,-1].includes(d)||![close,plan.entry,plan.stop].every(Number.isFinite))return 'invalid';
  if(d*(close-plan.stop)<=0)return 'stop-side';
  if(d*(plan.entry-close)<=0)return 'trigger-side';
  return null;
}
function candidates(window,cadence,cost,only=null){
  const atr=wilderAtr(window);
  if(!(atr>0))return recipes.map(([mode])=>({mode,reason:'volatility'}));
  const trend=scenarioTrend(window,atr), close=window.at(-1)[4];
  const fast=window.slice(-5).reduce((s,b)=>s+b[4]/5,0);
  const slow=window.slice(-20).reduce((s,b)=>s+b[4]/20,0);
  const pressure=cap(window.slice(-6).reduce((s,b)=>s+(b[4]-b[1])/atr,0)/3,-1,1);
  return (only?recipes.filter(([mode])=>mode===only):recipes).map(([mode])=>{
    const p=native.has(mode)?scenarioFor(window,mode,{cadence}):localRule(window,mode,atr);
    const ratio=netRatio(p,cost), d=p?.direction, distance=Math.abs(p?.entry-close)/atr;
    const reason=!p?.setup?p?.levelStatus??'trend':!ratio||ratio<1.5?'cost':
      draftBoundary(p,close)??(mode.startsWith('push')&&trend===-d?'trend-conflict':distance<.001?'trigger-side':'ready');
    const align=trend===d?1:trend===-d?-1:0;
    const strength=reason==='ready'?Math.min(ratio,3)+.32*align+.16*d*Math.sign(fast-slow)+
      .16*d*pressure-.13*distance+.09*Math.min(4,p.quality??0):null;
    return {mode,reason,plan:p,direction:d,trend,ratio,distance,strength};
  });
}

const empty=()=>({tested:0,hit:0,stop:0,unclear:0,open:0,miss:0,net:0,next:0});
function sample(stats,plan,tail,at,anchor,options){
  if(at<stats.next||tail.length!==options.horizon||tail.some((b,i)=>b[0]!==anchor+(i+1)*options.cadence))return;
  const out=followScenario(plan,tail,options.horizon,{anchorTime:anchor,cadence:options.cadence});
  // A full, disjoint forward horizon per rule and direction. Never infer
  // whether TP or SL came first from a candle crossing both.
  stats.next=at+options.horizon+1;stats.tested++;
  const net=scenarioOutcomeR(plan,out.status,out.triggerPrice,options.cost);
  if(net!==null){
    stats.net+=net;
    if(out.status==='target')stats.hit++;else stats.stop++;
  }else if(['ambiguous','invalid','gap','target','stop'].includes(out.status))stats.unclear++;
  else if(out.status==='unresolved')stats.open++;
  else stats.miss++;
}
// Apply the contextual veto only at the current decision. Disjoint historical
// observations above describe the base rule, never today's filtered strategy.
export function rankCandidates(rows,stats,context=null,cost=0){
  const sorted=rows.map(row=>{
    const past=stats.get(row.mode+'|'+row.direction)??empty();
    const n=past.hit+past.stop;
    // A small, capped historical tie-break. No probability fitting.
    const adjustment=n>=5?cap(past.net/(n+12),-.25,.25):0;
    const friction=contextRisk(context,row.plan);
    const barrier=friction.barrier;
    const room=barrier?netRatio({...row.plan,target:barrier.inner},cost):null;
    let reason=row.reason;
    if(reason==='ready'){
      if(friction.counter&&friction.mixed)reason='opposing-structure';
      else if(barrier&&!(room>=1.5))reason='fx-room';
      // Only resolved, disjoint outcomes of this rule and side count.
      // Use the same minimum as the historical tie-break above.
      else if(n>=5&&past.hit===0)reason='stops-only';
    }
    return {...row,reason,past,friction,room,score:reason==='ready'?row.strength+adjustment-friction.penalty:null};
  }).sort((a,b)=>(b.score??-Infinity)-(a.score??-Infinity));
  const first=sorted.find(r=>r.score!==null),opposite=first&&sorted.find(r=>r.score!==null&&r.direction===-first.direction);
  const split=!!opposite&&first.score-opposite.score<.15;
  return {rows:sorted,choice:split?null:first??null,split};
}

const scenarioSample=input=>input.slice(-720).map(b=>Array.isArray(b)?b.slice(0,5):null);
function checkScenarioSample(data,cadence,now){
  if(data.some((b,i)=>!validBar(b)||b[3]<=0||!Number.isSafeInteger(b[0])||
      b[0]+cadence>now||i>0&&b[0]-data[i-1][0]<cadence))return {kind:'unverified'};
  if(data.length<24)return {kind:'short',count:data.length};
  if(now-data.at(-1)[0]-cadence>cadence+120)return {kind:'stale'};
  const recent=data.slice(-24);
  if(!sameStep(recent,cadence)){
    const gap=recent.every((b,i)=>!i||b[0]-recent[i-1][0]>=cadence);
    return {kind:gap?'gap':'unverified'};
  }
  return null;
}

export function scenarioReadDataBlock(input,{cadence,now,sessionClosed=false}={}){
  if(!Array.isArray(input)||!Number.isSafeInteger(cadence)||cadence<=0||!Number.isFinite(now))return null;
  const blocked=checkScenarioSample(scenarioSample(input),cadence,now);
  // Only a verified provider session can label a closure. Do not explain a
  // hole *in* a delivered series as a scheduled break from its size alone.
  return sessionClosed&&!['unverified','gap','short'].includes(blocked?.kind)?{kind:'session'}:blocked;
}

// One pass for every eligible rolling anchor, including the current close.
// Batch boundaries are for cooperative scheduling, never for sampling bars.
export function createScenarioScan(input,{cadence,now,cost=0,horizon=12,readOnly=false,costKnown=cost>0}={}){
  if(!Array.isArray(input)||!Number.isSafeInteger(cadence)||cadence<=0||!Number.isFinite(now)||
    !Number.isFinite(cost)||cost<0||!reviewHorizons.includes(horizon))return null;
  const data=scenarioSample(input);
  if(checkScenarioSample(data,cadence,now))return null;
  // A chart reading has no candidate selection, forward test or rule score.
  // Keep the same cooperative interface so the UI can cancel it before paint.
  if(readOnly){
    let result;
    return {advance(){
      if(!result){
        let begin=data.length-24;
        while(begin>0&&data[begin][0]-data[begin-1][0]===cadence)begin--;
        const reading=measureVisibleHistoricalReading(data.slice(begin),{cadence,now});
        if(!reading)throw new Error('Invalid closed-candle reading');
        const window=data.slice(-24),recent=window.slice(-20);
        result={...reading,depth:begin?chartDepth(data,cadence,now):reading.depth,window,high:extreme(recent,1),low:extreme(recent,-1),last:window.at(-1)[4],
          samples:data.slice(begin).map(b=>[b[0],b[4]]),atr:wilderAtr(window),
          firstClose:data[0][0]+cadence,inputBars:data.length,horizon,scanned:0,tests:0,skipped:0,rows:[],history:[],choice:null};
      }
      return {done:true,progress:1,scanned:0,tests:0,result};
    }};
  }
  const stats=new Map(),samples=[];
  let scanned=0,skipped=0,index=23,result=null;
  function advance(batch=16){
    const end=Math.min(data.length,index+Math.max(1,Math.trunc(batch)||1));
    for(;index<end;index++){
      const window=data.slice(index-23,index+1);
      if(!sameStep(window,cadence)){skipped++;continue;}
      const rows=candidates(window,cadence,cost),anchor=data[index][0];
      scanned++;
      samples.push([anchor,data[index][4]]);
      for(const row of rows){
        if(row.reason!=='ready'||index+horizon>=data.length)continue;
        const key=row.mode+'|'+row.direction;
        if(!stats.has(key))stats.set(key,empty());
        sample(stats.get(key),row.plan,data.slice(index+1,index+1+horizon),index,anchor,{horizon,cost,cadence});
      }
      if(index===data.length-1){
        const context=readContext(data,cadence,now);
        const summary=rankCandidates(rows,stats,context,cost),recent=window.slice(-20);
        const trace=rows.map(r=>summary.rows.find(item=>item.mode===r.mode));
        result={...summary,context,reading:measureReading(data,cadence,context),depth:chartDepth(data,cadence,now),inputBars:data.length,scanned,skipped,tests:scanned*recipes.length,samples,cost,costKnown:Boolean(costKnown),horizon,at:anchor+cadence,
          last:data[index][4],atr:wilderAtr(window),high:extreme(recent,1),low:extreme(recent,-1),
          trace,window,history:[...stats.entries()]};
      }
    }
    return {done:!!result,progress:(index-23)/(data.length-23),scanned,tests:scanned*recipes.length,result};
  }
  return {advance};
}

// Measure only the verified viewport. A historical read is not a strategy
// scan: it never ranks entries or consumes candles outside the visible window.
export function measureVisibleHistoricalReading(input,{cadence,now}){
  if(!validVisibleCloses(input,cadence,now)||input.length<24)return null;
  const at=input.at(-1)[0]+cadence;
  const context=readContext(input,cadence,at);
  const reading=context&&measureReading(input,cadence,context);
  return reading?{context,reading,depth:chartDepth(input,cadence,at),trace:[],at,firstClose:input[0][0]+cadence,inputBars:input.length}:null;
}


function validVisibleCloses(input,cadence,now,gaps=null){
  if(!Array.isArray(input)||!input.length||!Number.isSafeInteger(cadence)||cadence<=0||
     !Number.isFinite(now))return false;
  for(let i=0;i<input.length;i++){
    const b=input[i];
    if(!validBar(b)||!Number.isSafeInteger(b[0])||b[0]+cadence>now||b[3]<=0)return false;
    if(i>0){
      const from=input[i-1][0]+cadence,to=b[0];
      if(to<from)return false; // Duplicate, reversed or overlapping candles.
      if(to>from){
        if(!gaps)return false;
        gaps.push({from,to});
      }
    }
  }
  return true;
}

// Availability check for an explicit visible-only reading; no scan runs here.
export function validVisibleReadingSample(input,{cadence,now}){
  return validVisibleCloses(input,cadence,now,[]);
}

// A short viewport supports observable OHLC facts, not the full technical read.
export function measureShortVisibleReading(input,{cadence,now}){
  if(!Array.isArray(input)||input.length>=24||!validVisibleCloses(input,cadence,now))return null;
  return visibleOhlcFacts(input,cadence);
}

// Each included candle is verified. A time jump is an observation, not an
// inferred session closure, missing candle, or continuous analytic sample.
export function measureGappedVisibleReading(input,{cadence,now}){
  const gaps=[];
  if(!validVisibleCloses(input,cadence,now,gaps)||!gaps.length)return null;
  return {...visibleOhlcFacts(input,cadence),gapCount:gaps.length,recentGaps:gaps.slice(-3)};
}

function visibleOhlcFacts(input,cadence){
  const counts={up:0,down:0,flat:0};
  let high=-Infinity,low=Infinity,highAt=null,lowAt=null;
  for(const [at,open,h,l,close] of input){
    counts[close>open?'up':close<open?'down':'flat']++;
    if(h>=high){high=h;highAt=at;}
    if(l<=low){low=l;lowAt=at;}
  }
  return {inputBars:input.length,firstClose:input[0][0]+cadence,at:input.at(-1)[0]+cadence,
    first:input[0][4],last:input.at(-1)[4],high,low,highAt,lowAt,counts};
}

// Compare the actual selected recipe against windows that precede its close.
// Selection uses only observable features; outcomes run in a separate pass.
const ANALOG_MIN=20, ANALOG_LIMIT=720;
export function recordSetup(study,input,{tab,chartType,contract,original}={}){
  const {symbol,provider,broker,period,selection,scan,closeTime}=study;
  if(!['candles','hollow'].includes(chartType)||!selection?.levels||!Array.isArray(input)||!scan||!symbol||!provider)return null;
  const confirmed=selection.kind==='confirmed',step=Number(period)*60;
  // For an already confirmed decision the original setup pre-dates the
  // confirmation. It cannot be substituted with today's best research row.
  if(confirmed&&(!original||original.symbol!==symbol||original.source!==provider||
    String(original.interval)!==String(period)||original.mode!==selection.mode))return null;
  const plan=confirmed?original:selection.levels;
  const horizon=confirmed?plan.horizon:scan.horizon,mode=selection.mode;
  const anchor=confirmed?plan.closedAt-step:closeTime;
  if(!['confirmed','conditional'].includes(selection.kind)||!reviewHorizons.includes(horizon)||
    !recipes.some(([name])=>name===mode)||!Number.isSafeInteger(anchor)||anchor>closeTime||
    !Number.isSafeInteger(step)||step<=0||scan.at!==closeTime+step||
    !['entry','target','stop','direction'].every(k=>plan[k]===selection.levels[k]))return null;
  const index=input.findIndex(b=>b?.[0]===anchor);
  if(index<23)return null;
  const rows=input.slice(Math.max(0,index+1-ANALOG_LIMIT),index+1).map(b=>b?.slice(0,5));
  if(!validVisibleReadingSample(rows,{cadence:step,now:anchor+step})||!sameStep(rows.slice(-24),step))return null;
  const levels=Object.freeze({entry:plan.entry,stop:plan.stop,target:plan.target,direction:plan.direction,
    pattern:plan.pattern??null,ruleVersion:plan.ruleVersion??null});
  return Object.freeze({symbol,provider,period,broker,tab,chartType,contract,mode,levels,cadence:step,
    closeTime:anchor,horizon,cost:scan.cost,rows:Object.freeze(rows.map(row=>Object.freeze(row)))});
}

// Reuse the live close/retest and conservative same-bar ordering rules.
// A trigger is not a fill. Simulate the next open only inside SL and TP,
// within the original horizon measured from the setup, never the signal bar.
export function measureMatch(plan,forward,horizon,step,anchor){
  const out=followScenario(plan,forward,horizon,{cadence:step,anchorTime:anchor});
  const triggered=Number.isFinite(out.triggerTime);
  const result=(status,filled=false)=>({category:status,triggered,filled});
  if(!triggered){
    if(['expired','cancelled'].includes(out.status))return result(out.status==='expired'?'noTrigger':'cancelled');
    return result(out.status==='ambiguous'?'ambiguous':'incomplete');
  }
  const signal=forward.findIndex(b=>b?.[0]===out.triggerTime);
  if(signal<0)return result('incomplete');
  if(signal+1>=horizon)return result('unfilled');
  const fill=forward[signal+1];
  if(!validBar(fill)||fill[0]!==out.triggerTime+step||fill[3]<=0)return result('incomplete');
  const d=plan.direction;
  if(d*(fill[1]-plan.stop)<=0||d*(plan.target-fill[1])<=0)return result('unfilled');
  const status=out.status==='unresolved'?'timeLimit':
    ['target','stop','ambiguous'].includes(out.status)?out.status:'incomplete';
  return result(status,true);
}
function analogFeatures(plan,close,atr){
  const d=plan?.direction;
  if(![1,-1].includes(d)||!(atr>0)||![close,plan.entry,plan.stop,plan.target].every(Number.isFinite))return null;
  const values=[d*(plan.entry-close),d*(plan.entry-plan.stop),d*(plan.target-plan.entry)].map(v=>v/atr);
  return values[1]>0&&values[2]>0?values:null;
}
function analogDistance(a,b){
  return Math.max(...a.map((v,i)=>Math.abs(v-b[i])/Math.max(.20,Math.abs(v)*.45)));
}
function analogCounts(){
  return {target:0,stop:0,timeLimit:0,noTrigger:0,cancelled:0,unfilled:0,ambiguous:0,incomplete:0};
}
function analogMeasured(c){
  return c.target+c.stop+c.timeLimit;
}
export function measureAnalogSplit(windows,threshold){
  const similar=analogCounts(),comparison=analogCounts();
  let triggered=0,filled=0;
  for(const row of windows){
    if(row.distance>threshold){comparison[row.category]++;continue;}
    similar[row.category]++;
    if(row.triggered)triggered++;
    if(row.filled)filled++;
  }
  const finished=analogMeasured(similar),comparisonFinished=analogMeasured(comparison);
  const rates=finished>=ANALOG_MIN?[similar.target,similar.stop,similar.timeLimit].map(n=>n/finished):null;
  return {similar,comparison,finished,comparisonFinished,triggered,filled,rates,
    difference:finished>=ANALOG_MIN&&comparisonFinished>=ANALOG_MIN?
      similar.target/finished-comparison.target/comparisonFinished:null};
}
export function scenarioHistoricalAnalogs(input,ref){
  if(!Array.isArray(input)||!ref||(ref.chartType&&!['candles','hollow'].includes(ref.chartType))||!Number.isSafeInteger(ref.cadence)||ref.cadence<=0||
     !Number.isSafeInteger(ref.closeTime)||!reviewHorizons.includes(ref.horizon)||
     !Number.isFinite(ref.cost)||ref.cost<0||!recipes.some(([mode])=>mode===ref.mode))return null;
  const {cadence,closeTime,horizon,cost,mode,levels}=ref;
  // Candle timestamps are opens. The reference candle has already closed,
  // but none of the historical outcomes may use that candle or a later one.
  const data=input.slice(-ANALOG_LIMIT);
  if(data.length<24||data.at(-1)?.[0]!==closeTime||
     data.some((b,i)=>!validBar(b)||b[3]<=0||!Number.isSafeInteger(b[0])||i>0&&b[0]-data[i-1][0]<cadence))return null;
  const current=data.slice(-24);
  if(!sameStep(current,cadence))return null;
  const atr=wilderAtr(current);
  if(!(atr>0))return null;
  const trend=scenarioTrend(current,atr);
  const shape=analogFeatures(levels,current.at(-1)[4],atr);
  if(!shape)return null;
  // Only provide rates when this is the rule that produced the displayed
  // plan. Do not attribute a separately confirmed plan to another recipe.
  const actual=candidates(current,cadence,cost,mode).find(r=>r.mode===mode&&r.direction===levels.direction);
  if(!actual?.plan||!['entry','stop','target'].every(k=>actual.plan[k]===levels[k])||
    (levels.pattern??null)!==(actual.plan.pattern??null)||
    (levels.ruleVersion&&actual.plan.ruleVersion&&levels.ruleVersion!==actual.plan.ruleVersion))return null;
  const anchors=[];
  let next=23;
  for(let i=23;i<data.length-1;i++){
    if(i<next)continue;
    const w=data.slice(i-23,i+1);
    if(!sameStep(w,cadence))continue;
    const a=wilderAtr(w);
    if(!(a>0)||scenarioTrend(w,a)!==trend)continue;
    const row=candidates(w,cadence,cost,mode).find(r=>r.mode===mode&&r.reason==='ready'&&r.direction===levels.direction);
    if(!row||(row.plan.pattern??null)!==(actual.plan.pattern??null)||row.plan.ruleVersion!==actual.plan.ruleVersion)continue;
    const features=analogFeatures(row.plan,w.at(-1)[4],a);
    if(!features)continue;
    // Choose one chronological schedule before inspecting any outcome or
    // flagging similarity. Both groups are exclusive on this fixed schedule.
    anchors.push({index:i,plan:row.plan,distance:analogDistance(shape,features)});
    next=i+horizon+1;
  }
  const windows=anchors.map(({index,plan,distance})=>{
    const forward=data.slice(index+1,Math.min(index+horizon+1,data.length-1));
    return {index,distance,...measureMatch(plan,forward,horizon,cadence,data[index][0])};
  });
  const split=measureAnalogSplit(windows,1);
  const {similar:counts,finished,comparison,comparisonFinished,difference}=split;
  const sensitivities=[.8,1.2].map(threshold=>measureAnalogSplit(windows,threshold).difference);
  const sensitivity=difference===null||sensitivities.includes(null)?'insufficient':
    sensitivities.some(change=>Math.sign(change)!==Math.sign(difference))?'changes':'stable';
  const total=c=>Object.values(c).reduce((sum,count)=>sum+count,0);
  return {counts,total:total(counts),finished,triggered:split.triggered,filled:split.filled,rates:split.rates,rate:finished>=ANALOG_MIN?counts.target/finished:null,
    comparison:{counts:comparison,total:total(comparison),finished:comparisonFinished,
      rate:difference===null?null:comparison.target/comparisonFinished,difference,sensitivity},
    firstClose:data[0][0]+cadence,lastClose:data.at(-2)[0]+cadence,barCount:data.length-1,
    anchorTimes:windows.filter(x=>x.distance<=1).map(x=>data[x.index][0]),
    comparisonAnchorTimes:windows.filter(x=>x.distance>1).map(x=>data[x.index][0])};
}
