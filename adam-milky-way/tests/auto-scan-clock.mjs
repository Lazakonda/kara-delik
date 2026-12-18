import assert from 'node:assert/strict';
import {autoScanBatch,planAutoScan} from '../src/auto-scan-clock.js';
const t=1800000000;
const row=(symbol,kind='none',interval='5',closedAt=t)=>({symbol,kind,interval,closedAt});
const rows=[row('A'),row('B','scenario','60'),row('C','closed'),row('D','stale'),row('E','unavailable')];
const when=t*1000+312000;
assert.deepEqual(planAutoScan(rows,new Map(),when-1),{scope:[],next:when});
assert.deepEqual(planAutoScan(rows,new Map(),when),{scope:['A'],next:when});
assert.deepEqual(planAutoScan(rows,new Map([['A',when]]),when+20000),{scope:[],next:when+300000});
assert.deepEqual(planAutoScan([row('A','none','5',t+300)],new Map(),when+100),{scope:[],next:when+300000});
assert.equal(planAutoScan(Array.from({length:20},(_,i)=>row('X'+i)),new Map(),when).scope.length,autoScanBatch);
assert.deepEqual(planAutoScan(rows.slice(2),new Map(),when),{scope:[],next:Infinity});
console.log('Auto scan deadlines, per-candle suppression, closed and stale isolation, bounded batch and slower timeframes passed.');

const {autoProfileForChart,autoReopenCandleDue,planAutoSessions}=await import('../src/auto-scan-clock.js');
assert.equal(autoProfileForChart(5),'fast');
assert.equal(autoProfileForChart('60'),'intraday');
assert.equal(autoProfileForChart('240'),'swing');
assert.equal(autoProfileForChart('unexpected'),'fast');
const base=t*1000;
const closures=Array.from({length:40},(_,i)=>({symbol:'FX'+i,source:'biquote',kind:'closed',sessionCheckedAt:base+i*500}));
const first=base+900000;
assert.deepEqual(planAutoSessions(closures,new Map(),first-1),{scope:[],next:first});
assert.deepEqual(planAutoSessions(closures,new Map(),first),{scope:['FX0'],next:first});
assert.equal(planAutoSessions(closures,new Map(),first+20000).scope.length,24);
assert.equal(planAutoSessions(closures,new Map(),first+20000,first+60000).scope.length,0);
assert.deepEqual(planAutoSessions(closures,new Map([['FX0',first]]),first+1000).scope,['FX1','FX2']);
assert.equal(autoReopenCandleDue('5',base+900001),base+1212000);
assert.equal(autoReopenCandleDue('60',base+900001),base+3612000);
console.log('Background closed sessions: per-market cooldown, provider-only bounded reload, delayed next confirmed candle and exact timeframe mapping.');

// Check the real stop path with a seeded incremental scan. BTC already
// completed, ETH still has a recoverable candle, and an unrelated symbol is excluded.
const {readFileSync}=await import('node:fs');
const js=readFileSync(new URL('../src/trade-desk.js',import.meta.url),'utf8');
const interrupt=js.slice(js.indexOf('  function interruptScan('),js.indexOf("  doc.defaultView?.addEventListener('offline'"));
const run=new Function(`
 const completed=new Map([['BTC/USD',{symbol:'BTC/USD',kind:'none'}]]);
 let pendingScan={scope:['BTC/USD','ETH/USD','XAU/USD'],completed};
 let style='fast',backgroundJob=true,autoSeeded=true,phase='loading',cancelledScan=false,remaining=[],rows=[];
 const interruptedAutoMarkets=new Set(),autoAnchors=new Map([['BTC/USD',{}],['ETH/USD',{}]]),reopenPending=new Map();
 const tradeProfiles={fast:{interval:'5'}},feedGroup={disclosure:{}};
 const clearJob=()=>{pendingScan=null;backgroundJob=false;};
 const mergeScanCheck=(old,now)=>now,deferredScanSymbols=rows=>rows.filter(x=>x.issue).map(x=>x.symbol);
 ${interrupt}
 interruptScan('connection-deferred');
 return {queue:[...interruptedAutoMarkets],rows};
`)();
assert.deepEqual(run.queue,['ETH/USD']);
assert.equal(run.rows.find(x=>x.symbol==='BTC/USD').kind,'none');
assert.equal(run.rows.find(x=>x.symbol==='ETH/USD').issue,'connection-deferred');
console.log('Interrupted incremental auto scans queue only unfinished previously tracked markets for recovery.');
const scheduler=js.slice(js.indexOf('  function queueAuto('),js.indexOf('  async function pumpAuto('));
const tab=js.slice(js.indexOf('  function selectWatch('),js.indexOf('  function open(){',js.indexOf('  function selectWatch(')));
const wake=new Function(`
let showingWatch=false,autoTimer=0;
const made=[],stopped=[];
const automatic=true,autoArmed=true,autoPaused=false,doc={hidden:false},online=()=>true;
const setTimeout=(cb,ms)=>{made.push(ms);return made.length;},clearTimeout=id=>stopped.push(id);
const scanHost={},heading={},phrase=(_,tr)=>tr,scanButton={setAttribute(){}};
const watch={show(){}},dial={open:true,dataset:{}},saveDeskPosition=()=>{},refresh=()=>{},restoreDeskPosition=()=>{};
${scheduler}
${tab}
queueAuto(20000);selectWatch(true);queueAuto(50);
if(made.length!==1)throw Error('watch re-armed a timer');
selectWatch(false);
return {made,stopped};
`)();
assert.deepEqual(wake.made,[20000,750]);
assert.equal(wake.stopped.includes(1),true);
console.log('Watch cancels unused scheduling ticks and a return wakes the due-time check once.');

// A 167-symbol catalog can contain stale Biquote rows past the first 24
// session-reconciliation slots. Every such row must get a bounded status turn.
const staleCatalog=Array.from({length:167},(_,i)=>({symbol:'S'+i,kind:'stale',source:i<4?'Kraken':'biquote',scanCheck:{at:base}}));
const probed=new Set(), attempts=new Map();
for(let n=0;n<7;n++){
  const at=first+n*60000;
  const {scope}=planAutoSessions(staleCatalog,attempts,at,at);
  assert.equal(scope.length,n<6?24:19);
  for(const symbol of scope){assert(!probed.has(symbol));probed.add(symbol);attempts.set(symbol,at);}
}
assert.equal(probed.size,163);
assert(!probed.has('S0'));
assert.deepEqual(planAutoSessions([{symbol:'bad',kind:'stale',source:'biquote'}],new Map(),first),{scope:[],next:Infinity});
assert.deepEqual(planAutoSessions(staleCatalog,new Map(),first,first+60000),{scope:[],next:first+60000});

// A valid gap initially has one candle recheck. If the feed never advances,
// the row must eventually leave its dead end and get a status-only turn.
for(const [interval,step] of [['5',300],['60',3600],['240',14400]]){
  const gap={symbol:'G',kind:'gap',source:'biquote',interval,closedAt:t,
    gapRecheckCloseAt:t+2*step,scanCheck:{at:base+60000}};
  const probeAt=gap.gapRecheckCloseAt*1000+12000+900000;
  const used=new Map([['G',gap.gapRecheckCloseAt*1000+12000]]);
  assert.deepEqual(planAutoScan([gap],used,probeAt),{scope:[],next:Infinity});
  assert.deepEqual(planAutoSessions([gap],new Map(),probeAt-1),{scope:[],next:probeAt});
  assert.deepEqual(planAutoSessions([gap],new Map(),probeAt),{scope:['G'],next:probeAt});
  assert.deepEqual(planAutoSessions([gap],new Map([['G',probeAt]]),probeAt+1000),{scope:[],next:probeAt+900000});
  assert.deepEqual(planAutoSessions([{...gap,source:'Kraken'}],new Map(),probeAt),{scope:[],next:Infinity});
  assert.deepEqual(planAutoSessions([{...gap,gapRecheckCloseAt:t}],new Map(),probeAt),{scope:[],next:Infinity});
}

const {scanSessionRecoveryRow}=await import('../src/auto-scan-clock.js');
const priorGap={symbol:'G',kind:'gap',source:'biquote',interval:'5',closedAt:t,gapRecheckCloseAt:t+300,
  scanCheck:{at:base+5000}};
const transportError={symbol:'G',kind:'unavailable',issue:'timeout',source:'biquote',interval:'5',scanCheck:{at:base+350000}};
const recovery=scanSessionRecoveryRow(transportError,priorGap);
const recoveryAt=transportError.scanCheck.at+900000;
assert.deepEqual(planAutoSessions([recovery],new Map(),recoveryAt-1),{scope:[],next:recoveryAt});
assert.deepEqual(planAutoSessions([recovery],new Map(),recoveryAt),{scope:['G'],next:recoveryAt});
assert.equal(transportError.kind,'unavailable','clock hint must not overwrite the real failure');
for(const delta of [{issue:'limited'},{issue:'limit-deferred'},{issue:'forbidden'},{issue:'wrong-source'},
  {source:'Kraken'},{source:undefined},{interval:'60'},{symbol:'OTHER'}]){
  const row={...transportError,...delta};
  assert.equal(scanSessionRecoveryRow(row,priorGap),row);
}

const {reopenReadNeedsStatus,canProbeScanSession}=await import('../src/auto-scan-clock.js');
const emptyAfterOpen={symbol:'HALT',source:'biquote',kind:'unavailable',interval:'5',scanCheck:{at:base},reopenStatusOnly:true};
for(const issue of ['no-candles','timeout','network','server']){
  const row={...emptyAfterOpen,issue};
  assert(reopenReadNeedsStatus(row));
  assert(!canProbeScanSession({...row,reopenStatusOnly:false}),'unproven reopening does not add a probe');
  assert.deepEqual(planAutoScan([row],new Map(),first).scope,[]);
  assert.deepEqual(planAutoSessions([row],new Map(),first-1).scope,[]);
  assert.deepEqual(planAutoSessions([row],new Map(),first).scope,['HALT']);
}
for(const issue of ['forbidden','limited','limit-deferred','wrong-source','conflicting-candles','browser']){
  assert(!canProbeScanSession({...emptyAfterOpen,issue}));
}
assert(!canProbeScanSession({...emptyAfterOpen,source:'Kraken',issue:'timeout'}));

const resumeAfterLimit=when+900000;
const mixed=[{...row('Gold'),source:'biquote'},{...row('Bitcoin'),source:'Kraken'}];
const allowedAt=(_symbol,source)=>source==='biquote'?resumeAfterLimit:0;
assert.deepEqual(planAutoScan(mixed,new Map(),when,8,allowedAt),{scope:['Bitcoin'],next:when});
assert.deepEqual(planAutoScan(mixed.slice(0,1),new Map(),resumeAfterLimit-1,8,allowedAt),{scope:[],next:resumeAfterLimit});
assert.deepEqual(planAutoScan(mixed.slice(0,1),new Map(),resumeAfterLimit,8,allowedAt),{scope:['Gold'],next:resumeAfterLimit});
const waitGap={...priorGap,gapRecheckCloseAt:t+300};
assert.deepEqual(planAutoScan([waitGap],new Map(),when,8,allowedAt),{scope:[],next:resumeAfterLimit});
assert.deepEqual(planAutoScan([waitGap],new Map([['G',when]]),resumeAfterLimit,8,allowedAt),{scope:[],next:Infinity});

// Match the reported catalog shape in a deterministic fixture. Only the
// dispatch order is under test; this says nothing about live data coverage.
const plan=js.slice(js.indexOf('  const candlePlan='),js.indexOf('  const reopenedCandleDue='));
const dispatch=js.slice(js.indexOf('  async function pumpAuto('),js.indexOf('  function beginAutoScan('));
const timeline=await new Function('catalog','at','planAutoSessions','planAutoScan','tradeScanUniverse',`
  return (async()=>{
    let now=at;
    const delivered=[], sessionAttempts=new Map(), autoAttempts=new Map();
    const autoAnchors=new Map(catalog.filter(r=>r.kind==='gap'||r.source==='Kraken').map(r=>[r.symbol,r]));
    const autoScanBatch=8,autoScanPaceMs=20000;
    let autoArmed=true,autoPaused=false,autoSeeded=true,autoTimer=null,showingWatch=false,autoNext=Infinity;
    let job=null,autoSessionJob=null,style='fast',biquoteCandleDue=0,peerBeforeStatus=false,autoSessionDue=0;
    const firstReadRecovery=new Map(),heldInitialBiquote=new Set(),reopenPending=new Map();
    const doc={hidden:false},tradeProfiles={fast:{}},online=()=>true,autoInitialStyle=()=>style;
    const autoClock=()=>now,paintAuto=()=>{},queueAuto=()=>{};
    const providerCandleDue=()=>0;
    ${plan}
    const sessionProbePlan=t=>planAutoSessions(catalog,sessionAttempts,t,autoSessionDue);
    const sourceFor=name=>autoAnchors.get(name)?.source,sourceOf=row=>row.source;
    const interruptedCandlePlans=()=>[], recoveryNext=()=>Infinity;
    async function probeAutoSessions(scope,t){
      delivered.push(['status',scope]);
      for(const name of scope)sessionAttempts.set(name,t);
      autoSessionDue=t+60000;
      now+=11000;
    }
    async function start(id,add,mode,scope){delivered.push(['candles',scope]);}
    ${dispatch}
    await pumpAuto();
    now+=20000;
    await pumpAuto();
    return delivered;
  })()
`)([
  ...staleCatalog.slice(4,151),
  ...Array.from({length:16},(_,i)=>({symbol:'GAP'+i,source:'biquote',interval:'5',kind:'gap',
    closedAt:t,gapRecheckCloseAt:t+300,scanCheck:{at:base}})),
  ...Array.from({length:4},(_,i)=>({...row('K'+i,'none','5',t+600),source:'Kraken'}))
],base+912000,planAutoSessions,planAutoScan,x=>[...new Set(x)]);
assert.deepEqual(timeline[0],['candles',['K0','K1','K2','K3']],
  'ready Kraken candles should not queue behind an immediately due slow Biquote status batch');
assert.equal(timeline[1][0],'status','one peer batch cannot starve Biquote');
assert.equal(timeline[1][1].length,24);

// A stale response from the continuous Kraken spot feed is not a closed
// session, and should not be permanently dropped from automatic scanning.
const kAt=base+100000;
const staleKraken={symbol:'BTC/USD',kind:'stale',source:'Kraken',interval:'5',closedAt:t-7200,scanCheck:{at:kAt}};
const kDue=kAt+900000;
assert.deepEqual(planAutoScan([staleKraken],new Map(),kDue-1),{scope:[],next:kDue});
assert.deepEqual(planAutoScan([staleKraken],new Map(),kDue),{scope:['BTC/USD'],next:kDue});
assert.deepEqual(planAutoScan([staleKraken],new Map([['BTC/USD',kDue]]),kDue+300000),{scope:[],next:kDue+900000});
assert.deepEqual(planAutoScan([{...staleKraken,source:'biquote'}],new Map(),kDue),{scope:[],next:Infinity});
assert.deepEqual(planAutoScan([{...staleKraken,scanCheck:{at:kDue+1000}}],new Map(),kDue),{scope:[],next:Infinity});

// Kraken cannot switch to Biquote's session route once a valid gap retry
// returned the unchanged window. Keep the data-only retry paced.
for(const [kind,interval,step] of [['gap','5',300],['insufficient','60',3600],['gap','240',14400]]){
  const spotGap={symbol:'BTC/USD',source:'Kraken',kind,interval,closedAt:t,gapRecheckCloseAt:t+step};
  const projected=base+step*1000+12000,last=projected+2000;
  assert.deepEqual(planAutoScan([spotGap],new Map(),projected),{scope:['BTC/USD'],next:projected});
  const tried=new Map([['BTC/USD',last]]);
  const next=last+Math.max(900000,step*1000);
  assert.deepEqual(planAutoScan([spotGap],tried,next-1),{scope:[],next});
  assert.deepEqual(planAutoScan([spotGap],tried,next),{scope:['BTC/USD'],next});
  assert.deepEqual(planAutoScan([spotGap],tried,next,8,()=>next+1000),{scope:[],next:next+1000});
  assert.deepEqual(planAutoScan([{...spotGap,gapRecheckCloseAt:undefined}],tried,next),{scope:[],next:Infinity});
  assert.deepEqual(planAutoSessions([spotGap],tried,next),{scope:[],next:Infinity});
}

// An explicitly parked, measured gap is different from a refused request.
const heldGap={symbol:'XAU/USD',source:'biquote',kind:'unavailable',issue:'limit-deferred',heldWindowStatusOnly:true};
assert(canProbeScanSession(heldGap));
assert(!canProbeScanSession({...heldGap,issue:'limited'}));
assert(!canProbeScanSession({...heldGap,source:'Kraken'}));
assert(!canProbeScanSession({...heldGap,heldWindowStatusOnly:false}));
