import {withinRequestBudget} from './request-budget.js?v=99188';
import {adaptiveObservation} from './adaptive-observer.js?v=99896';
import {nativeAdaptiveInterval} from './adaptive-regime-live.js?v=99584';
import {adaptiveDisplayMessage,adaptiveReferenceDisplay} from './chart-level-display.js?v=99185';
import {chartEntryLine} from './chart-entry-status.js?v=99896';
import {followFrozenTrade,freezeTradePlan} from './trade-follow.js?v=99896';
import {confirmedChartDecision,confirmedEntryExpiresAt} from './confirmed-chart-levels.js?v=99896';
import {describeTradeFeedContext} from './trade-feed-context.js?v=99896';

export const tradeWatchKey='adam-scenario-watch-v3';
export const priorTradeWatchKey='adam-scenario-watch-v2';
export const legacyTradeWatchKey='adam-scenario-watch-v1';
export const tradeWatchMax=12;
export const tradeWatchHistoryMax=12;
const maxRows=tradeWatchMax+tradeWatchHistoryMax;
const lane=p=>JSON.stringify([p.symbol,p.interval,p.source]);
const resolved=new Set(['cancelled','expired','unresolved','stop','target','ended-unknown','model-target','model-stop']);
const maxStamp=253402300799;
const stamp=n=>Number.isSafeInteger(n)&&n>0&&n<=maxStamp;
const windowEnd=plan=>plan.closedAt+plan.horizon*Number(plan.interval)*60;
function endedUnknown(plan,checkedAt,read){
  const end=windowEnd(plan);
  if(!stamp(checkedAt)||!stamp(end)||checkedAt<end||resolved.has(read?.status))return null;
  const observed=Number.isInteger(read?.observed)&&read.observed>=0&&read.observed<=plan.horizon?read.observed:0;
  // Elapsed time ends tracking; it cannot verify any market outcome.
  return {status:'ended-unknown',checkedAt,outcomeTime:end,triggerTime:null,triggerPrice:null,observed};
}
const isAdaptive=row=>row?.displayMode==='adaptive';
const validDisplayMode=mode=>mode===undefined||mode==='standard'||mode==='adaptive';
const fingerprint=(p,mode)=>JSON.stringify([p.ruleVersion,p.symbol,p.interval,p.source,p.mode,p.closedAt,p.horizon,p.entry,p.stop,p.target,p.direction,
  ...(p.pattern?[p.pattern,p.minBody,p.minClearance]:[]),...(mode==='adaptive'?['adaptive']:[])]);
const modelStatuses=new Set(['model-target','model-stop']);
const savedOutcome=(raw,plan,displayMode)=>{
  const status=raw?.status;
  if(displayMode==='adaptive'&&modelStatuses.has(status)){
    const step=Number(plan.interval)*60,{checkedAt,outcomeTime,triggerTime}=raw;
    if(![checkedAt,outcomeTime,triggerTime].every(stamp)||triggerTime<plan.closedAt||triggerTime>=outcomeTime||
      (triggerTime-plan.closedAt)%step||(outcomeTime-plan.closedAt)%step||outcomeTime+step>Math.min(checkedAt,windowEnd(plan)))return null;
    return {status,checkedAt,outcomeTime,triggerTime,triggerPrice:null,observed:(outcomeTime-plan.closedAt)/step+1};
  }
  if(modelStatuses.has(status)||(displayMode==='adaptive'&&status!=='ended-unknown'))return null;
  return settledOutcome(raw,plan);
};
function normalized(plan) {
  if(typeof plan?.symbol!=='string'||!plan.symbol.trim()||plan.symbol.length>64||
    !stamp(plan.closedAt))return null;
  const candidate=freezeTradePlan(plan.symbol,plan.interval,plan,plan.horizon);
  return candidate&&candidate.ruleVersion===plan.ruleVersion&&stamp(windowEnd(candidate))?candidate:null;
}
function settledOutcome(raw,plan) {
  if(raw?.status==='ended-unknown'){
    if(raw.outcomeTime!==windowEnd(plan)||!Number.isInteger(raw.observed)||raw.observed<0||raw.observed>plan.horizon)return null;
    return endedUnknown(plan,raw.checkedAt,{observed:raw.observed});
  }
  if(!raw||!resolved.has(raw.status)||!stamp(raw.checkedAt)||!stamp(raw.outcomeTime)||
    raw.outcomeTime<plan.closedAt||raw.checkedAt<raw.outcomeTime||!Number.isInteger(raw.observed)||
    raw.observed<1||raw.observed>plan.horizon)return null;
  const triggerTime=stamp(raw.triggerTime)&&raw.triggerTime>=plan.closedAt&&raw.triggerTime<=raw.outcomeTime?raw.triggerTime:null;
  const triggerPrice=triggerTime&&Number.isFinite(raw.triggerPrice)&&
    plan.direction*(raw.triggerPrice-plan.entry)>0&&plan.direction*(plan.target-raw.triggerPrice)>0?raw.triggerPrice:null;
  if(['stop','target','unresolved'].includes(raw.status)&&(triggerTime===null||triggerPrice===null))return null;
  return {status:raw.status,checkedAt:raw.checkedAt,outcomeTime:raw.outcomeTime,triggerTime,triggerPrice,observed:raw.observed};
}
function decodeTradeWatch(raw) {
  let root;
  try {if(typeof raw!=='string'||raw.length>64000)return null;root=JSON.parse(raw);}catch{return null;}
  return [1,2,3].includes(root?.version)&&Array.isArray(root.items)?root.items:null;
}
export function readTradeWatch(raw) {
  return compactTradeWatch(validatedRows(decodeTradeWatch(raw)??[]));
}
function validatedRows(items) {
  const seen=new Set(),rows=[];
  for(const item of items.slice(0,maxRows)){
    const plan=normalized(item?.plan),displayMode=item?.displayMode;
    if(!plan||!validDisplayMode(displayMode)||!stamp(item?.savedAt)||item.savedAt<plan.closedAt)continue;
    const key=fingerprint(plan,displayMode);
    if(seen.has(key))continue;
    seen.add(key);rows.push({key,plan,savedAt:item.savedAt,lastOutcome:savedOutcome(item.lastOutcome,plan,displayMode),
      ...(displayMode==='adaptive'?{displayMode}:{})});
  }
  return rows;
}
function compactTradeWatch(rows){
  const active=new Map();
  for(const row of rows){
    if(row.lastOutcome)continue;
    const key=lane(row.plan),prior=active.get(key);
    // Migrate older rescan duplicates without changing the original thresholds.
    if(!prior||row.savedAt<prior.savedAt||(row.savedAt===prior.savedAt&&row.plan.closedAt<prior.plan.closedAt))active.set(key,row);
  }
  const ongoing=[...active.values()].sort((a,b)=>b.savedAt-a.savedAt).slice(0,tradeWatchMax);
  const history=rows.filter(row=>row.lastOutcome)
    .sort((a,b)=>b.lastOutcome.outcomeTime-a.lastOutcome.outcomeTime||b.savedAt-a.savedAt)
    .slice(0,tradeWatchHistoryMax);
  return [...ongoing,...history];
}
export function cleanTradeWatchItems(items){
  if(!Array.isArray(items)||items.length>maxRows)throw Error('trade-watch-format');
  const rows=validatedRows(items);
  if(rows.length!==items.length||items.some((item,i)=>item.lastOutcome!=null&&!rows[i]?.lastOutcome))throw Error('trade-watch-format');
  return rows;
}

export function tradeWatchBucket(result){
  if(resolved.has(result?.status))return 'finished';
  if(result?.feedStale||result?.marketClosed||result?.fresh===false)return 'review';
  if(result?.adaptive&&result.levels&&!result.levels.management)return 'confirmed';
  if(result?.status==='active')return result.entryReady===true?'confirmed':'review';
  if(result?.status==='waiting'||result?.status==='retested'||!result)return 'pending';
  return 'review';
}

export function createTradeWatchStore(getStorage=()=>globalThis.localStorage) {
  let memory=[], writesBlocked=false, diskBaseline, priorBaseline, legacyBaseline;
  function read() {
    if(writesBlocked)return memory;
    try {
      const storage=getStorage();if(!storage)return memory;
      const raw=storage.getItem(tradeWatchKey);
      diskBaseline=raw;
      // Read old bookmarks until the first write, then isolate older tabs.
      priorBaseline=raw===null?storage.getItem(priorTradeWatchKey):undefined;
      legacyBaseline=raw===null&&priorBaseline==null?storage.getItem(legacyTradeWatchKey):undefined;
      memory=readTradeWatch(raw??priorBaseline??legacyBaseline);return memory;
    } catch {return memory;}
  }
  function backupSnapshot() {
    if(writesBlocked)throw Error('watch-backup-session');
    let raw;
    try {
      const storage=getStorage();
      if(!storage)throw Error('storage');
      raw=storage.getItem(tradeWatchKey)??storage.getItem(priorTradeWatchKey)??storage.getItem(legacyTradeWatchKey);
    } catch {throw Error('watch-backup-unavailable');}
    if(raw===null)return [];
    const items=decodeTradeWatch(raw);
    if(!items)throw Error('watch-backup-unavailable');
    return compactTradeWatch(validatedRows(items));
  }
  function write(rows,durableOnly=false) {
    rows=compactTradeWatch(rows);
    if(!durableOnly)memory=rows;
    try {
      const storage=getStorage();
      if(!storage)throw Error('storage');
      // Never overwrite another tab's changes with a previously failed in-memory write.
      if(diskBaseline===undefined||storage.getItem(tradeWatchKey)!==diskBaseline||
        (diskBaseline===null&&(storage.getItem(priorTradeWatchKey)!==priorBaseline||
          (priorBaseline==null&&storage.getItem(legacyTradeWatchKey)!==legacyBaseline))))throw Error('storage-changed');
      const text=JSON.stringify({version:3,items:rows});
      storage.setItem(tradeWatchKey,text);
      diskBaseline=text;writesBlocked=false;memory=rows;
      return true;
    } catch {if(!durableOnly)writesBlocked=true;return false;}
  }
  function add(plan,savedAt=Math.floor(Date.now()/1000),displayMode) {
    plan=normalized(plan);
    if(!plan||!validDisplayMode(displayMode)||!stamp(savedAt)||savedAt<plan.closedAt)return {kind:'invalid'};
    const rows=read().map(row=>row.lastOutcome?row:{...row,lastOutcome:endedUnknown(row.plan,savedAt)});
    const key=fingerprint(plan,displayMode);
    const exact=rows.find(row=>row.key===key);
    if(exact)return {kind:exact.lastOutcome?'finished':'exists',key};
    if(endedUnknown(plan,savedAt))return {kind:'finished',key};
    const followed=rows.find(row=>!row.lastOutcome&&lane(row.plan)===lane(plan));
    if(followed)return {kind:isAdaptive(followed)===(displayMode==='adaptive')?'exists':'other-mode',key:followed.key};
    if(rows.filter(row=>!row.lastOutcome).length>=tradeWatchMax)return {kind:'full'};
    const persisted=write([{key,plan,savedAt,lastOutcome:null,...(displayMode==='adaptive'?{displayMode}:{})},...rows]);
    return {kind:persisted?'saved':'session',key};
  }
  function remove(key) {return write(read().filter(row=>row.key!==key));}
  function record(settled) {
    const rows=read();
    let changed=false;
    const next=rows.map(row=>{
      const outcome=savedOutcome(settled.get(row.key),row.plan,row.displayMode);
      if(!outcome||row.lastOutcome)return row;
      changed=true;return {...row,lastOutcome:outcome};
    });
    return changed?write(next):true;
  }
  function restore(incoming,expectedSnapshot) {
    const rows=read(),guarded=expectedSnapshot!==undefined;
    const notRestored=()=>({added:0,session:0,kept:0,full:0,changed:true});
    if(guarded){
      try{
        // Verify both the rows read for merging and the current durable list.
        // The compare-before-write below remains the final guard.
        if(expectedSnapshot===null||JSON.stringify(rows)!==expectedSnapshot||
           JSON.stringify(backupSnapshot())!==expectedSnapshot)return notRestored();
      }catch{return notRestored();}
    }
    const known=new Set(rows.map(row=>row.key)), next=[...rows];
    let added=0, kept=0, full=0;
    for(const row of cleanTradeWatchItems(incoming).sort((a,b)=>a.savedAt-b.savedAt)){
      if(known.has(row.key)||!row.lastOutcome&&next.some(existing=>!existing.lastOutcome&&lane(existing.plan)===lane(row.plan))){
        kept++;continue;
      }
      const sameKind=next.filter(candidate=>Boolean(candidate.lastOutcome)===Boolean(row.lastOutcome)).length;
      if(sameKind>=(row.lastOutcome?tradeWatchHistoryMax:tradeWatchMax)){full++;continue;}
      // Keep destination outcomes untouched; import is an additive operation.
      known.add(row.key);next.push(row);added++;
    }
    if(added&&!write(next,guarded))return guarded?notRestored():{added:0,session:added,kept,full};
    return {added,session:0,kept,full};
  }
  function state(plan,checkedAt=Math.floor(Date.now()/1000),displayMode){
    const clean=normalized(plan);
    if(!clean||!validDisplayMode(displayMode))return null;
    const rows=read();
    const query=fingerprint(clean,displayMode), exact=rows.find(row=>row.key===query);
    if(exact?.lastOutcome||endedUnknown(clean,checkedAt))return 'finished';
    const active=rows.find(row=>!row.lastOutcome&&!endedUnknown(row.plan,checkedAt)&&lane(row.plan)===lane(clean));
    return active?(isAdaptive(active)===(displayMode==='adaptive')?'watching':'other-mode'):null;
  }
  return {read,backupSnapshot,add,remove,record,restore,state};
}
export function tradeWatchEntry(plan,result,costBps=0,checkedAt=result?.checkedAt){
  if(!result || result.status!=='active')return result;
  const fresh=result.fresh===true&&Number.isFinite(checkedAt)&&
    Number.isFinite(result.latestCloseAt)&&checkedAt-result.latestCloseAt<=Number(plan.interval)*60+120;
  const decision=confirmedChartDecision(plan,{...result,fresh,checkedAt},null,costBps);
  return {...result,entryReady:Boolean(decision.levels),entryReason:decision.reason,entryRatio:decision.execution?.ratio,levels:decision.levels};
}

// Adaptive watches are read from the original anchor, never a standard outcome or a stored adjusted number.
function adaptiveWatchResult(observation,{checkedAt,latestCloseAt,costBps,marketClosed,feedStale}){
  const o=observation??{kind:'unavailable'};
  const status=o.kind!=='observed'?'unavailable':
    ['waiting','retested','active'].includes(o.trial)?o.trial:o.trial==='managed'?'active':'review';
  return {status,adaptive:true,observation:o,levels:o.levels??null,checkedAt,latestCloseAt,costBps,marketClosed,feedStale};
}
function adaptiveEntryDeadline(plan,observation){
  if(Number.isFinite(observation?.expiry))return observation.expiry;
  return Number.isFinite(observation?.confirmationTime)?observation.confirmationTime+Number(plan.interval)*120+120:null;
}
export function watchRefreshAt(plan,result){
  const step=Number(plan.interval)*60;
  const expiry=result?.adaptive?adaptiveEntryDeadline(plan,result.observation):confirmedEntryExpiresAt(plan,result);
  const freshUntil=Number.isFinite(result?.latestCloseAt)?result.latestCloseAt+step+121:Infinity;
  return Math.min(Number.isFinite(expiry)?expiry:Infinity,freshUntil);
}
export function currentWatchResult(row,result,cost,now){
  if(row.lastOutcome)return row.lastOutcome;
  if(!isAdaptive(row)){
    // Pending cards must not keep a current-looking trigger after their last verified candle goes stale.
    if(result?.fresh===true&&['waiting','retested'].includes(result.status)&&
      Number.isFinite(result.latestCloseAt)&&Number.isFinite(now)&&now>=watchRefreshAt(row.plan,result))
      return {...result,status:'unavailable',fresh:false,feedStale:true,levels:null};
    return tradeWatchEntry(row.plan,result,cost,now);
  }
  if(!result?.adaptive)return result;
  if(result.costBps!==cost)return {...result,status:'unavailable',observation:{kind:'cost-changed'},levels:null};
  const step=Number(row.plan.interval)*60;
  const expiry=adaptiveEntryDeadline(row.plan,result.observation);
  if(Number.isFinite(expiry)&&now>=expiry)
    return {...result,status:'review',observation:{...result.observation,kind:'observed',trial:'active',reason:'window'},levels:null};
  if(!Number.isFinite(result.latestCloseAt)||!Number.isFinite(now)||now-result.latestCloseAt>step+120)
    return {...result,status:'unavailable',observation:{kind:'paused'},levels:null,feedStale:!result.marketClosed};
  return result;
}
// Pending refreshes may show only a still-actionable prior observation.
export function canRetainWatchReading(row,result,cost,now){
  if(!result||row.lastOutcome||result.marketClosed||result.feedStale||
    !Number.isFinite(result.latestCloseAt)||result.latestCloseAt>now||
    now>=watchRefreshAt(row.plan,result))return false;
  const checked=currentWatchResult(row,result,cost,now);
  return tradeWatchBucket(checked)==='confirmed'&&Boolean(checked.levels);
}
const watchIssueLabels={
  offline:['Offline; no new data checked','Çevrimdışı; yeni veri kontrol edilmedi'],
  timeout:['Price source timed out','Fiyat kaynağı zaman aşımına uğradı'],
  limited:['Price source limited requests','Fiyat kaynağı istekleri sınırladı'],
  forbidden:['Price source denied access','Fiyat kaynağı erişimi reddetti'],
  server:['Price source returned an error','Fiyat kaynağı hata döndürdü'],
  network:['Could not reach the price source','Fiyat kaynağına bağlanılamadı'],
  'wrong-source':['Returned source did not match the saved one','Dönen kaynak kayıtlı kaynakla eşleşmedi'],
  'no-candles':['Source returned no usable candles','Kaynak kullanılabilir mum döndürmedi'],
  'conflicting-candles':['Source returned conflicting candle prices','Kaynak çelişkili mum fiyatları döndürdü'],
};
function watchFailureReason(error){
  const message=String(error?.message??'');
  if(error?.name==='TimeoutError')return 'timeout';
  if(/^HTTP 429\b/.test(message))return 'limited';
  if(/^HTTP (?:401|403)\b/.test(message))return 'forbidden';
  if(/^HTTP 5\d\d\b/.test(message))return 'server';
  if(message==='Market response identity mismatch')return 'wrong-source';
  if(message==='No candles'||message==='No closed candles')return 'no-candles';
  if(message==='Conflicting closed candles')return 'conflicting-candles';
  if(/failed to fetch|network error|load failed|offline/i.test(message))return 'network';
  return null;
}
function watchFeedIssueText(issue,phrase){return Object.hasOwn(watchIssueLabels,issue)?phrase(...watchIssueLabels[issue]):'';}

export async function readTradeWatchStatuses(rows,load,signal,{now=()=>Date.now()/1000,costBps=0,onLane,onLimited}={}) {
  const groups=new Map();
  for(const row of rows.filter(row=>!row.lastOutcome).slice(0,tradeWatchMax)){
    const p=row.plan,key=lane(p);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(row);
  }
  const scope=[...groups.values()],output=new Map();
  for(let i=0;i<scope.length;i+=3) {
    signal?.throwIfAborted();
    await Promise.all(scope.slice(i,i+3).map(async group=>{
      const p=group[0].plan,laneOutput=new Map();
      const unavailable=(issue,checkedAt=Math.floor(now()))=>{
        for(const row of group)laneOutput.set(row.key,endedUnknown(row.plan,checkedAt)??{status:'unavailable',issue,checkedAt});
      };
      try {
        const data=await withinRequestBudget([signal],9000,request=>load(p.symbol,p.interval,request));
        if(!data){unavailable('no-candles');return;}
        if(data.source!==p.source){unavailable('wrong-source');return;}
        if(!Array.isArray(data.series)){unavailable('no-candles');return;}
        const receivedAt=now(),checkedAt=Math.floor(receivedAt);
        const cadence=Number(p.interval)*60;
        const closed=data.series.filter(row=>row[0]+cadence<=checkedAt);
        const latest=Number(closed.at(-1)?.[0])+cadence;
        const feedStale=!Number.isFinite(latest)||checkedAt-latest>Math.max(900,cadence*2.5);
        const feed=describeTradeFeedContext({bars:closed.slice(-24),symbol:p.symbol,interval:p.interval,
          source:p.source,providerState:data.providerState,now:receivedAt});
        const marketClosed=feed.kind==='closed';
        let higherRequest;
        for(const row of group){
          if(isAdaptive(row)){
            const ended=endedUnknown(row.plan,checkedAt);
            if(ended){laneOutput.set(row.key,ended);continue;}
            let context={symbol:p.symbol,interval:p.interval,source:p.source,view:'bars',state:'ready',
              feedPaused:feedStale||feed.kind!=='ready'};
            const baseline={canStudy:true,fresh:!context.feedPaused,viewingHistory:false,status:'unavailable'};
            let observation=adaptiveObservation(row.plan,context,closed,{now:checkedAt,cost:costBps,baseline});
            const nativeInterval=nativeAdaptiveInterval(context);
            if(observation?.kind==='no-context'&&nativeInterval){
              try{
                // The second timeframe gets its own bounded request. It does not
                // inherit the time already spent reading the main candles.
                higherRequest??=withinRequestBudget([signal],9000,active=>load(p.symbol,nativeInterval,active));
                const h=await higherRequest;
                if(h?.source===p.source&&Array.isArray(h.series)){
                  context={...context,nativeAdaptive:{symbol:p.symbol,interval:nativeInterval,source:p.source,series:h.series}};
                  observation=adaptiveObservation(row.plan,context,closed,{now:checkedAt,cost:costBps,baseline});
                }
              }catch(error){
                if(signal?.aborted)throw error;
                if(watchFailureReason(error)==='limited')onLimited?.();
              }
            }
            const touch=observation?.modelTouch;
            const observed=touch?savedOutcome({status:'model-'+touch.kind,checkedAt,outcomeTime:touch.time,
              triggerTime:touch.confirmationTime},row.plan,'adaptive'):null;
            laneOutput.set(row.key,observed??adaptiveWatchResult(observation,{checkedAt,latestCloseAt:latest,costBps,marketClosed,feedStale:feedStale&&!marketClosed}));continue;
          }
          const read=followFrozenTrade(row.plan,closed.filter(candle=>candle[0]<windowEnd(row.plan)),{now:checkedAt});
          const result={...read,checkedAt,feedStale:feedStale&&!marketClosed,marketClosed,
            latestCloseAt:latest,lastClose:closed.at(-1)?.[4],fresh:!feedStale&&feed.kind==='ready'};
          laneOutput.set(row.key,endedUnknown(row.plan,checkedAt,read)??tradeWatchEntry(row.plan,result,costBps));
        }
      } catch(error) {
        if(signal?.aborted)throw error;
        const issue=watchFailureReason(error);
        if(issue==='limited')onLimited?.();
        unavailable(issue);
      } finally {
        if(!signal?.aborted&&laneOutput.size){
          for(const [key,result] of laneOutput)output.set(key,result);
          onLane?.(laneOutput);
        }
      }
    }));
  }
  return output;
}

export function standardWatchReference(plan,result,{phrase,price}){
  if(result?.entryReady&&result.levels&&tradeWatchBucket(result)==='confirmed')
    return chartEntryLine(result,plan,{phrase,price});
  if(result?.fresh===true&&['waiting','retested'].includes(result.status))
    return chartEntryLine({reason:result.status},plan,{phrase,price});
  return '';
}

const labels={
  waiting:['Waiting for close','Kapanış bekleniyor'],retested:['Retest seen · waiting for close','Geri çekilme görüldü · kapanış bekleniyor'],
  active:['Confirmed close','Kapanışla teyit edildi'],cancelled:['Invalidated before confirmation','Teyitten önce geçersiz'],
  gap:['Missing candles · result unknown','Mum boşluğu · sonuç bilinmiyor'],
  ambiguous:['Sequence cannot be verified','Sıra doğrulanamadı'],unavailable:['Matching source not available','Eşleşen veri kaynağına ulaşılamadı'],
  expired:['Window ended without confirmation','Süre doldu · teyit yok'],unresolved:['Window ended without an exit','Süre doldu · hedef veya geçersizlik yok'],
  'ended-unknown':['Window ended · outcome unknown','Süre doldu · sonuç bilinmiyor'],
  'model-target':['Model target touched · not a fill','Model hedefe değdi · gerçekleşen emir değil'],
  'model-stop':['Model stop touched · not a fill','Model stopa değdi · gerçekleşen emir değil'],
  target:['Target observed after confirmation','Teyit sonrası hedef görüldü'],stop:['Invalidation observed after confirmation','Teyit sonrası geçersizlik görüldü'],
};
export function mountTradeWatch(doc,{phrase,anchor,host,load,openChart,formatPrice,formatTime,currentCost=()=>0,onCount=()=>{},onChange=()=>{}}={}) {
  const el=(tag,cls)=>{const n=doc.createElement(tag);if(cls)n.className=cls;return n;};
  const tab=el('button','trade-watch-tab'), heading=el('p','trade-desk-meta');
  const refreshButton=el('button'), status=el('p','trade-desk-status');
  const list=el('div','trade-desk-results'), notice=el('p','trade-desk-note');
  const emptyActions=el('div','trade-watch-actions'),pendingLink=el('button'),reviewLink=el('button'),historyLink=el('button');
  pendingLink.type=reviewLink.type=historyLink.type='button';
  emptyActions.append(pendingLink,reviewLink,historyLink);
  const store=createTradeWatchStore();
  let readJob=null, timer=null,current=new Map(), completed=new Set(), shown=false, persistWarning=false, note='';
  tab.type=refreshButton.type='button';status.setAttribute('role','status');
  const tools=el('div','trade-watch-tools'), filter=el('select');
  const filters=[['confirmed','Current entry references','Güncel giriş referansları'],['pending','Pending','Bekleyenler'],
    ['review','Not currently eligible','Girişe uygun değil'],['finished','History','Bitenler · Geçmiş']];
  for(const [value] of filters){const option=el('option');option.value=value;filter.append(option);}
  const selectedOption=el('option');selectedOption.value='selected';
  let selectedKey=null,lastFilter='confirmed',visibleOpenKeys=new Set();
  const queuedKeys=new Set();
  let startingOpenKeys=new Set(), addedReadAfter=0;
  function exactSaved(plan,mode){
    return Boolean(plan&&store.read().some(row=>row.key===fingerprint(plan,mode)));
  }
  function showSaved(plan,mode){
    const key=plan&&fingerprint(plan,mode);
    if(!shown||!key||!store.read().some(row=>row.key===key))return false;
    if(filter.value!=='selected')lastFilter=filter.value;
    selectedKey=key;filter.append(selectedOption);filter.value='selected';render();
    focusVisibleWatch('record:'+key);
    return true;
  }
  function focusVisibleWatch(id){
    const target=[...list.querySelectorAll('[data-watch-action]')].find(n=>n.dataset.watchAction===id);
    if(target){target.focus({preventScroll:true});target.scrollIntoView({block:'center'});}
  }
  tools.append(filter,refreshButton);host.append(heading,tools,status,emptyActions,list,notice);
  filter.addEventListener('change',()=>{
    if(filter.value!=='selected'){lastFilter=filter.value;selectedKey=null;selectedOption.remove();}
    render();
  });
  const choose=value=>{filter.value=value;filter.focus({preventScroll:true});render();};
  pendingLink.addEventListener('click',()=>choose('pending'));
  reviewLink.addEventListener('click',()=>choose('review'));
  historyLink.addEventListener('click',()=>choose('finished'));
  anchor.append(tab);host.hidden=true;
  function render(rows=store.read()){
    visibleOpenKeys=new Set(rows.filter(row=>!row.lastOutcome).map(row=>row.key));
    const openCount=visibleOpenKeys.size;
    onCount(openCount);
    tab.textContent=phrase('Watch list','Takip listesi')+' ('+openCount+')';
    tab.setAttribute('aria-pressed',String(shown));
    if(!shown)return;
    const focused=doc.activeElement, focusedId=focused?.dataset.watchAction;
    filter.setAttribute('aria-label',phrase('Filter saved scenarios','Takiptekileri filtrele'));
    const now=Math.floor(Date.now()/1000),cost=currentCost();
    const resultFor=row=>{
      const reading=current.get(row.key);
      if(readJob&&reading&&!completed.has(row.key)&&!canRetainWatchReading(row,reading,cost,now))return row.lastOutcome??null;
      return currentWatchResult(row,reading,cost,now);
    };
    const bucketFor=row=>tradeWatchBucket(resultFor(row));
    if(selectedKey&&!rows.some(row=>row.key===selectedKey)){
      selectedKey=null;filter.value=lastFilter;selectedOption.remove();
    }
    selectedOption.textContent=phrase('Selected record','Seçili kayıt');
    const visible=rows.filter(row=>filter.value==='selected'?row.key===selectedKey:bucketFor(row)===filter.value);
    const counts={confirmed:0,pending:0,review:0,finished:0};
    for(const row of rows)counts[bucketFor(row)]++;
    filters.forEach(([value,en,tr],i)=>{
      filter.options[i].textContent=phrase(en,tr)+' ('+counts[value]+')';
    });
    emptyActions.hidden=filter.value!=='confirmed'||Boolean(visible.length)||!(counts.pending+counts.review+counts.finished);
    pendingLink.hidden=!counts.pending;reviewLink.hidden=!counts.review;historyLink.hidden=!counts.finished;
    pendingLink.textContent=phrase('Pending','Bekleyenler')+' ('+counts.pending+')';
    reviewLink.textContent=phrase('Not currently eligible','Girişe uygun değil')+' ('+counts.review+')';
    historyLink.textContent=phrase('History','Geçmiş')+' ('+counts.finished+')';
    host.dataset.watchEmpty=String(!rows.length);
    filter.disabled=!rows.length;
    tools.hidden=!rows.length;
    heading.hidden=!rows.length;
    heading.textContent=phrase('A confirmed scenario is not an executed order.','Teyitli senaryo, gerçekleşmiş emir değildir.');
    refreshButton.textContent=phrase('Check statuses','Durumları güncelle');
    // Keep the focused control in the tab order while a read is pending.
    // Native disabling is only for the state with nothing left to refresh.
    refreshButton.disabled=!openCount;
    refreshButton.setAttribute('aria-disabled',String(!openCount||Boolean(readJob)));
    status.textContent=!rows.length?phrase('No saved scenarios. Save one from Results.','Takip listesi boş. Sonuçlar’dan bir senaryoyu takibe alabilirsin.'):
      readJob?phrase('Checking saved scenarios…','Kayıtlı senaryolar kontrol ediliyor…'):note;
    notice.textContent=persistWarning?phrase('Changes may be session-only. Export a workspace backup before reloading.',
      'Bazı değişiklikler yalnız bu oturumda. Yenilemeden önce çalışma alanı yedeği al.'):'';
    if(!readJob&&rows.length&&!visible.length)status.textContent=filter.value==='confirmed'?
      phrase('No fresh confirmed setup.','Güncel ve teyitli senaryo yok.'):
      phrase('No saved scenarios in this view.','Bu filtrede kayıt yok.');
    list.replaceChildren();
    for(const row of visible){
      const {plan}=row, result=resultFor(row);
      const card=el('article','trade-desk-card'), title=el('h3'), meta=el('p','trade-desk-meta'), s=el('p'), levels=el('p'), buttons=el('div','trade-watch-actions');
      const price=n=>formatPrice(n,plan.symbol,n);
      title.tabIndex=-1;title.dataset.watchAction='record:'+row.key;
      title.textContent=plan.symbol+' · '+(plan.direction>0?phrase('Upside','Yükseliş'):phrase('Downside','Düşüş'));
      const minutes=({5:phrase('5 min','5 dk'),60:phrase('1 hour','1 sa'),240:phrase('4 hours','4 sa')})[plan.interval];
      meta.textContent=[minutes,plan.source,isAdaptive(row)?phrase('Adaptive','Uyarlamalı'):phrase('Standard','Standart'),formatTime(plan.closedAt)].join(' · ');
      const standardPending=!isAdaptive(row)&&result?.fresh===true&&['waiting','retested'].includes(result.status);
      const feedLabel=result?.marketClosed?phrase('Source reports market closed','Kaynak piyasayı kapalı bildiriyor'):
        result?.feedStale?phrase('Source data are old','Kaynak verisi eski'):'';
      s.textContent=standardPending?'':result?(watchFeedIssueText(result.issue,phrase)||
        (['waiting','retested','unavailable'].includes(result.status)?feedLabel:'')||
        phrase(...(labels[result.status]||['No verified status','Doğrulanmış durum yok']))):
        phrase('Not checked yet','Henüz kontrol edilmedi');
      if(modelStatuses.has(result?.status))s.textContent+=' · '+formatTime(result.outcomeTime);
      if(Number.isFinite(result?.triggerPrice))s.textContent+=' · '+phrase('Confirmation ','Teyit kapanışı ')+price(result.triggerPrice);
      if(!isAdaptive(row)&&result?.status==='active'&&!result.entryReady){
        const reason={
          window:['Entry window ended','Giriş süresi doldu'],
          reverted:['Price closed back inside the trigger','Fiyat tetiğin içine geri kapandı'],
          risk:['Reward no longer covers risk after costs','Masraf sonrası hedef mesafesi riski karşılamıyor'],
          feed:['Fresh, consecutive candles required','Güncel ve kesintisiz mumlar gerekiyor'],
        }[result.entryReason]??['No current entry reference','Güncel giriş referansı yok'];
        s.textContent+=' · '+phrase(...reason);
      }
      if(result?.entryReady&&Number.isFinite(result.entryRatio)){
        const ratio=new Intl.NumberFormat(phrase('en-US','tr-TR'),{minimumFractionDigits:2,maximumFractionDigits:2}).format(result.entryRatio);
        s.textContent+=' · '+phrase('Net reward / risk ','Masraf sonrası getiri / risk ')+ratio+'R';
      }
      if(result?.marketClosed&&!row.lastOutcome&&!s.textContent.includes(feedLabel))s.textContent+=' · '+phrase('Market closed','Piyasa kapalı');
      if(result?.feedStale&&!row.lastOutcome&&!s.textContent.includes(feedLabel))s.textContent+=' · '+phrase('Source data are old','Kaynak verisi eski');
      if(result?.checkedAt)s.textContent+=(s.textContent?' · ':'')+(result.issue?phrase('Last attempt ','Son deneme '):phrase('Last checked ','Son kontrol ')) + formatTime(result.checkedAt);
      levels.textContent=isAdaptive(row)?(result?.adaptive?(
        result.observation.kind==='cost-changed'?phrase('Costs changed. Check again.','Masraf ayarı değişti. Yeniden kontrol et.'):
          adaptiveDisplayMessage({...adaptiveReferenceDisplay(result.observation),levels:result.levels},{phrase,price})
      ):phrase('Adaptive watch · open the chart to verify the original setup.','Uyarlamalı takip · asıl kurulumu doğrulamak için grafiği aç.')):
        standardWatchReference(plan,result,{phrase,price});
      levels.hidden=!levels.textContent;
      if(isAdaptive(row)&&result?.adaptive){
        const trial=result.observation.trial;
        if(trial==='managed'&&result.levels)s.textContent=phrase('Model exit management, not a new entry','Model çıkış yönetimi, yeni giriş değil');
        else if(trial==='target'||trial==='stop')s.textContent=trial==='target'?
          phrase('Model target observed in this check','Bu kontrolde model hedefi görüldü'):
          phrase('Model stop observed in this check','Bu kontrolde model stopu görüldü');
      }
      const graph=el('button'),remove=el('button');
      card.dataset.watchState=tradeWatchBucket(result);
      const finished=tradeWatchBucket(result)==='finished';
      graph.type=remove.type='button';graph.textContent=finished?phrase('View market only','Yalnız piyasayı aç'):phrase('Open chart','Grafiği aç');
      graph.dataset.watchAction='open:'+row.key;remove.dataset.watchAction='remove:'+row.key;
      graph.setAttribute('aria-label',(finished?phrase('View market only: ','Yalnız piyasayı aç: '):
        phrase('Open chart for ','Grafiği aç: '))+plan.symbol);
      remove.textContent=phrase('Remove','Listeden çıkar');
      remove.setAttribute('aria-label',phrase('Remove from watch list: ','Takipten çıkar: ')+plan.symbol);
      graph.addEventListener('click',()=>openChart(plan,row.displayMode??'standard',{finished,key:row.key}));remove.addEventListener('click',()=>{
        persistWarning=!store.remove(row.key);current.delete(row.key);note='';render();
      });
      s.hidden=!s.textContent;
      buttons.append(graph,remove);card.append(title,meta,levels,s,buttons);list.append(card);
    }
    if(focusedId&&!focused.isConnected){
      const replacement=[...list.querySelectorAll('[data-watch-action]')].find(n=>n.dataset.watchAction===focusedId);
      (replacement||(!filter.disabled?filter:tab)).focus({preventScroll:true});
    }else if(((focused===filter&&filter.disabled)||(focused===refreshButton&&refreshButton.disabled)||
      (emptyActions.contains(focused)&&(emptyActions.hidden||focused.hidden)))&&
      (doc.activeElement===focused||doc.activeElement===doc.body)){
      (filter.disabled?tab:filter).focus({preventScroll:true});
    }
  }
  let retainedTimer=null;
  function cancel(){readJob?.abort();readJob=null;clearTimeout(timer);timer=null;clearTimeout(retainedTimer);retainedTimer=null;}
  function duringCheck(request){
    clearTimeout(retainedTimer);retainedTimer=null;
    if(request!==readJob||request.signal.aborted)return;
    if(!shown||doc.hidden||doc.defaultView?.navigator.onLine===false){suspend();return;}
    const nowMs=Date.now(),now=Math.floor(nowMs/1000),cost=currentCost();
    let next=Infinity;
    for(const row of store.read()){
      const reading=current.get(row.key);
      if(!reading)continue;
      if(!completed.has(row.key)&&!canRetainWatchReading(row,reading,cost,now)){current.delete(row.key);continue;}
      const checked=currentWatchResult(row,reading,cost,now);
      if(!checked?.levels&&!(checked?.fresh===true&&['waiting','retested'].includes(checked.status)))continue;
      next=Math.min(next,watchRefreshAt(row.plan,reading)*1000);
    }
    if(Number.isFinite(next))retainedTimer=setTimeout(()=>duringCheck(request),Math.max(1,next-nowMs));
    render();
  }
  function suspend(){
    cancel();queuedKeys.clear();current=new Map();
    if(shown&&doc.defaultView?.navigator.onLine===false){
      const now=Date.now(),checkedAt=Math.floor(now/1000);
      let next=Infinity;
      for(const row of store.read()){
        if(row.lastOutcome)continue;
        const ended=endedUnknown(row.plan,checkedAt);
        current.set(row.key,ended??{status:'unavailable',issue:'offline'});
        if(!ended)next=Math.min(next,windowEnd(row.plan)*1000);
      }
      persistWarning=!store.record(current)||persistWarning;
      if(!doc.hidden&&Number.isFinite(next))timer=setTimeout(suspend,Math.min(60000,Math.max(250,next-now)));
    }
    if(shown)render();
  }
  async function check(only=null, allowFollowUp=true){
    cancel();
    const active=store.read().filter(row=>!row.lastOutcome);
    const rows=only?active.filter(row=>only.has(row.key)):active;
    queuedKeys.clear();
    if(!shown||doc.hidden||doc.defaultView?.navigator.onLine===false){suspend();return;}
    if(!rows.length){render();return;}
    startingOpenKeys=new Set(active.map(row=>row.key));
    const request=readJob=new AbortController();
    completed=only?new Set([...current.keys()].filter(key=>!only.has(key))):new Set();
    note='';duringCheck(request);
    try {
      const output=await readTradeWatchStatuses(rows,load,request.signal,{costBps:currentCost(),onLimited:()=>{
        if(request===readJob&&!request.signal.aborted)addedReadAfter=Math.max(addedReadAfter,Date.now()+60000);
      },onLane:lane=>{
        if(request!==readJob||request.signal.aborted)return;
        for(const [key,result] of lane){completed.add(key);current.set(key,result);}
        // A finished lane must survive closing the panel while another lane
        // is still waiting on its provider. Only validated outcomes persist.
        persistWarning=!store.record(lane)||persistWarning;
        duringCheck(request);
      }});
      if(request!==readJob||request.signal.aborted)return;
      if(!only)current=output;
      persistWarning=!store.record(output)||persistWarning;
      note=phrase('Status check finished. No orders are placed.','Durum kontrolü tamamlandı. Emir gönderilmez.');
    } catch {if(request!==readJob||request.signal.aborted)return;
      if(only)for(const {key} of rows)current.delete(key);
      else current=new Map();
      note=phrase('Status check interrupted.','Durum kontrolü kesildi.');
    }
    if(request===readJob){readJob=null;clearTimeout(retainedTimer);retainedTimer=null;}
    const latest=store.read();
    const followUp=new Set(latest.filter(row=>!row.lastOutcome&&queuedKeys.has(row.key)).map(row=>row.key));
    queuedKeys.clear();
    if(allowFollowUp&&followUp.size&&shown&&!doc.hidden&&doc.defaultView?.navigator.onLine!==false&&Date.now()>=addedReadAfter){
      // An in-flight check owns its original snapshot. Only new, still-saved rows get one extra read.
      void check(followUp,false);
      return;
    }
    render(latest);
    if(shown&&latest.some(row=>!row.lastOutcome)){
      const now=Date.now();
      let wait=60000;
      for(const row of latest){
        const {plan,key,lastOutcome}=row;
        if(lastOutcome)continue;
        wait=Math.min(wait,Math.max(250,windowEnd(plan)*1000-now));
        const r=currentWatchResult(row,current.get(key),currentCost(),Math.floor(now/1000));
        if(!r?.levels&&!(r?.fresh===true&&['waiting','retested'].includes(r.status)))continue;
        const deadline=watchRefreshAt(plan,r);
        if(Number.isFinite(deadline))wait=Math.min(wait,Math.max(250,deadline*1000-now));
      }
      timer=setTimeout(()=>void check(),wait);
    }
  }
  refreshButton.addEventListener('click',()=>{
    if(readJob||refreshButton.disabled)return;
    void check();
  });
  tab.addEventListener('click',()=>onChange(!shown));
  doc.addEventListener('visibilitychange',()=>{if(shown)(doc.hidden?suspend():void check());});
  doc.defaultView?.addEventListener('offline',()=>{if(shown)suspend();});
  doc.defaultView?.addEventListener('online',()=>{if(shown)void check();});
  doc.defaultView?.addEventListener('storage',event=>{
    if(event.key!==null&&![tradeWatchKey,priorTradeWatchKey,legacyTradeWatchKey].includes(event.key))return;
    try {if(event.storageArea!==doc.defaultView.localStorage)return;} catch{return;}
    renderSavedChanges();
  });
  function renderSavedChanges(){
    const rows=store.read();
    const known=readJob?startingOpenKeys:visibleOpenKeys;
    const added=rows.filter(row=>!row.lastOutcome&&!known.has(row.key));
    render(rows);
    if(!added.length||!shown||doc.hidden||doc.defaultView?.navigator.onLine===false)return;
    if(readJob){
      for(const row of added)queuedKeys.add(row.key);
    }else if(Date.now()>=addedReadAfter){
      void check(new Set(added.map(row=>row.key)));
    }else if(timer===null){
      // No regular timer exists if the prior set was removed during a limited check.
      timer=setTimeout(()=>void check(),Math.max(250,addedReadAfter-Date.now()));
    }
  }
  function show(enabled){
    if(shown===enabled)return;
    shown=enabled;host.hidden=!shown;
    if(shown&&!(selectedKey&&filter.value==='selected')&&!filters.some(([value])=>value===filter.value))filter.value='confirmed';
    if(!shown)suspend();
    render();
    if(shown)void check();
  }
  function add(plan,mode){
    const r=store.add(plan,undefined,mode);
    if(r.kind==='session')persistWarning=true;
    renderSavedChanges();return r.kind;
  }
  render();
  function restore(items,expectedSnapshot){
    const result=store.restore(items,expectedSnapshot);if(result.session)persistWarning=true;
    renderSavedChanges();return result;
  }
  return {render,show,add,state:store.state,cancel,restore,snapshot:store.read,backupSnapshot:store.backupSnapshot,exactSaved,showSaved, filter};
}
