import {followFrozenTrade,freezeTradePlan} from './trade-follow.js?v=89';

export const tradeWatchKey='adam-scenario-watch-v1';
export const tradeWatchMax=12;
export const tradeWatchHistoryMax=12;
const maxRows=tradeWatchMax+tradeWatchHistoryMax;
const lane=p=>JSON.stringify([p.symbol,p.interval,p.source]);
const resolved=new Set(['cancelled','expired','unresolved','stop','target']);
const maxStamp=253402300799;
const stamp=n=>Number.isSafeInteger(n)&&n>0&&n<=maxStamp;
const fingerprint=p=>JSON.stringify([p.ruleVersion,p.symbol,p.interval,p.source,p.mode,p.closedAt,p.horizon,p.entry,p.stop,p.target,p.direction]);
function normalized(plan) {
  if(typeof plan?.symbol!=='string'||!plan.symbol.trim()||plan.symbol.length>64||
    !stamp(plan.closedAt))return null;
  const candidate=freezeTradePlan(plan.symbol,plan.interval,plan,plan.horizon);
  return candidate&&candidate.ruleVersion===plan.ruleVersion?candidate:null;
}
function settledOutcome(raw,plan) {
  if(!raw||!resolved.has(raw.status)||!stamp(raw.checkedAt)||!stamp(raw.outcomeTime)||
    raw.outcomeTime<plan.closedAt||raw.checkedAt<raw.outcomeTime||!Number.isInteger(raw.observed)||
    raw.observed<1||raw.observed>plan.horizon)return null;
  const triggerTime=stamp(raw.triggerTime)&&raw.triggerTime>=plan.closedAt&&raw.triggerTime<=raw.outcomeTime?raw.triggerTime:null;
  const triggerPrice=triggerTime&&Number.isFinite(raw.triggerPrice)&&
    plan.direction*(raw.triggerPrice-plan.entry)>0&&plan.direction*(plan.target-raw.triggerPrice)>0?raw.triggerPrice:null;
  if(['stop','target','unresolved'].includes(raw.status)&&(triggerTime===null||triggerPrice===null))return null;
  return {status:raw.status,checkedAt:raw.checkedAt,outcomeTime:raw.outcomeTime,triggerTime,triggerPrice,observed:raw.observed};
}
export function readTradeWatch(raw) {
  let root;
  try {if(typeof raw!=='string'||raw.length>64000)return [];root=JSON.parse(raw);}catch{return [];}
  if(root?.version!==1||!Array.isArray(root.items))return [];
  return compactTradeWatch(validatedRows(root.items));
}
function validatedRows(items) {
  const seen=new Set(),rows=[];
  for(const item of items.slice(0,maxRows)){
    const plan=normalized(item?.plan);
    if(!plan||!stamp(item?.savedAt)||item.savedAt<plan.closedAt)continue;
    const key=fingerprint(plan);
    if(seen.has(key))continue;
    seen.add(key);rows.push({key,plan,savedAt:item.savedAt,lastOutcome:settledOutcome(item.lastOutcome,plan)});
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
  if(result?.feedStale||result?.marketClosed)return 'review';
  if(result?.status==='active')return 'confirmed';
  if(result?.status==='waiting'||result?.status==='retested'||!result)return 'pending';
  return 'review';
}

export function createTradeWatchStore(getStorage=()=>globalThis.localStorage) {
  let memory=[], writesBlocked=false, diskBaseline;
  function read() {
    if(writesBlocked)return memory;
    try {
      const storage=getStorage();if(!storage)return memory;
      const raw=storage.getItem(tradeWatchKey);
      diskBaseline=raw;memory=readTradeWatch(raw);return memory;
    } catch {return memory;}
  }
  function write(rows) {
    rows=compactTradeWatch(rows);
    memory=rows;
    try {
      const storage=getStorage();
      if(!storage)throw Error('storage');
      // Never overwrite another tab's changes with a previously failed in-memory write.
      if(diskBaseline===undefined||storage.getItem(tradeWatchKey)!==diskBaseline)throw Error('storage-changed');
      const text=JSON.stringify({version:1,items:rows});
      storage.setItem(tradeWatchKey,text);
      diskBaseline=text;writesBlocked=false;
      return true;
    } catch {writesBlocked=true;return false;}
  }
  function add(plan,savedAt=Math.floor(Date.now()/1000)) {
    plan=normalized(plan);
    if(!plan||!stamp(savedAt)||savedAt<plan.closedAt)return {kind:'invalid'};
    const rows=read(),key=fingerprint(plan);
    const exact=rows.find(row=>row.key===key);
    if(exact)return {kind:exact.lastOutcome?'finished':'exists',key};
    const followed=rows.find(row=>!row.lastOutcome&&lane(row.plan)===lane(plan));
    if(followed)return {kind:'exists',key:followed.key};
    if(rows.filter(row=>!row.lastOutcome).length>=tradeWatchMax)return {kind:'full'};
    const persisted=write([{key,plan,savedAt,lastOutcome:null},...rows]);
    return {kind:persisted?'saved':'session',key};
  }
  function remove(key) {return write(read().filter(row=>row.key!==key));}
  function record(settled) {
    const rows=read();
    let changed=false;
    const next=rows.map(row=>{
      const outcome=settledOutcome(settled.get(row.key),row.plan);
      if(!outcome||row.lastOutcome)return row;
      changed=true;return {...row,lastOutcome:outcome};
    });
    return changed?write(next):true;
  }
  function restore(incoming) {
    const rows=read(), known=new Set(rows.map(row=>row.key)), next=[...rows];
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
    if(added&&!write(next))return {added:0,session:added,kept,full};
    return {added,session:0,kept,full};
  }
  function state(plan){
    const clean=normalized(plan);
    if(!clean)return null;
    const rows=read();
    const query=fingerprint(clean), exact=rows.find(row=>row.key===query);
    if(exact?.lastOutcome)return 'finished';
    return rows.some(row=>!row.lastOutcome&&lane(row.plan)===lane(clean))?'watching':null;
  }
  return {read,add,remove,record,restore,state};
}
export async function readTradeWatchStatuses(rows,load,signal,{now=()=>Date.now()/1000}={}) {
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
      const p=group[0].plan;
      try {
        const deadline=AbortSignal.timeout(9000);
        const request=signal?AbortSignal.any([signal,deadline]):deadline;
        const data=await load(p.symbol,p.interval,request);
        request.throwIfAborted();
        if(data?.source!==p.source||!Array.isArray(data.series))throw Error('source');
        const checkedAt=Math.floor(now());
        const cadence=Number(p.interval)*60;
        const closed=data.series.filter(row=>row[0]+cadence<=checkedAt);
        const latest=Number(closed.at(-1)?.[0])+cadence;
        const feedStale=!Number.isFinite(latest)||checkedAt-latest>Math.max(900,cadence*2.5);
        const marketClosed=data.providerState?.kind==='closed';
        for(const row of group)output.set(row.key,{
          ...followFrozenTrade(row.plan,closed,{now:checkedAt}),checkedAt,feedStale,marketClosed,
        });
      } catch(error) {
        if(signal?.aborted)throw error;
        for(const row of group)output.set(row.key,{status:'unavailable'});
      }
    }));
  }
  return output;
}

const labels={
  waiting:['Waiting for close','Kapanış bekleniyor'],retested:['Retest seen · waiting for close','Geri çekilme görüldü · kapanış bekleniyor'],
  active:['Confirmed close','Kapanışla teyit edildi'],cancelled:['Invalidated before confirmation','Teyitten önce geçersiz'],
  gap:['Missing candles · result unknown','Mum boşluğu · sonuç bilinmiyor'],
  ambiguous:['Sequence cannot be verified','Sıra doğrulanamadı'],unavailable:['Matching source not available','Eşleşen veri kaynağına ulaşılamadı'],
  expired:['Window ended without confirmation','Süre doldu · teyit yok'],unresolved:['Window ended without an exit','Süre doldu · hedef veya geçersizlik yok'],
  target:['Target observed after confirmation','Teyit sonrası hedef görüldü'],stop:['Invalidation observed after confirmation','Teyit sonrası geçersizlik görüldü'],
};
export function mountTradeWatch(doc,{phrase,anchor,host,load,openChart,formatPrice,formatTime,onCount=()=>{},onChange=()=>{}}={}) {
  const el=(tag,cls)=>{const n=doc.createElement(tag);if(cls)n.className=cls;return n;};
  const tab=el('button','trade-watch-tab'), heading=el('p','trade-desk-meta');
  const refreshButton=el('button'), status=el('p','trade-desk-status');
  const list=el('div','trade-desk-results'), notice=el('p','trade-desk-note');
  const emptyActions=el('div','trade-watch-actions'),pendingLink=el('button'),reviewLink=el('button');
  pendingLink.type=reviewLink.type='button';
  emptyActions.append(pendingLink,reviewLink);
  const store=createTradeWatchStore();
  let readJob=null, timer=null,current=new Map(), shown=false, persistWarning=false, note='';
  tab.type=refreshButton.type='button';status.setAttribute('role','status');
  const tools=el('div','trade-watch-tools'), filter=el('select');
  const filters=[['confirmed','Confirmed setups','Teyitli senaryolar'],['pending','Pending','Bekleyenler'],
    ['review','Unverified','Doğrulanamayanlar'],['finished','History','Bitenler · Geçmiş']];
  for(const [value] of filters){const option=el('option');option.value=value;filter.append(option);}
  tools.append(filter,refreshButton);host.append(heading,tools,status,emptyActions,list,notice);
  filter.addEventListener('change',render);
  const choose=value=>{filter.value=value;filter.focus({preventScroll:true});render();};
  pendingLink.addEventListener('click',()=>choose('pending'));
  reviewLink.addEventListener('click',()=>choose('review'));
  anchor.append(tab);host.hidden=true;
  function render(){
    const rows=store.read();
    const openCount=rows.filter(row=>!row.lastOutcome).length;
    onCount(openCount);
    tab.textContent=phrase('Watch list','Takip listesi')+' ('+openCount+')';
    tab.setAttribute('aria-pressed',String(shown));
    if(!shown)return;
    filter.setAttribute('aria-label',phrase('Filter saved scenarios','Takiptekileri filtrele'));
    const resultFor=row=>row.lastOutcome||current.get(row.key);
    const bucketFor=row=>tradeWatchBucket(resultFor(row));
    const visible=rows.filter(row=>bucketFor(row)===filter.value);
    const counts={confirmed:0,pending:0,review:0,finished:0};
    for(const row of rows)counts[bucketFor(row)]++;
    filters.forEach(([value,en,tr],i)=>{
      filter.options[i].textContent=phrase(en,tr)+' ('+counts[value]+')';
    });
    emptyActions.hidden=Boolean(readJob)||filter.value!=='confirmed'||Boolean(visible.length)||!(counts.pending+counts.review);
    pendingLink.hidden=!counts.pending;reviewLink.hidden=!counts.review;
    pendingLink.textContent=phrase('Pending','Bekleyenler')+' ('+counts.pending+')';
    reviewLink.textContent=phrase('Unverified','Doğrulanamayanlar')+' ('+counts.review+')';
    filter.disabled=!rows.length;
    heading.textContent=phrase('Only fresh confirmations from the original source appear here by default. Confirmation is not a fill or an order.',
      'İlk ekranda yalnız asıl kaynağın güncel mumlarıyla teyitli senaryolar görünür. Teyit, gerçekleşen işlem veya emir değildir.');
    refreshButton.textContent=phrase('Check statuses','Durumları güncelle');
    refreshButton.disabled=!openCount||Boolean(readJob);
    status.textContent=readJob?phrase('Checking saved scenarios…','Kayıtlı senaryolar kontrol ediliyor…'):note||
      (!rows.length?phrase('No saved scenario. Use “Watch” on a candidate.','Kayıtlı senaryo yok. Aday kartından “Takibe al”ı seç.'):'');
    notice.textContent=persistWarning?phrase('Changes may be session-only. Export a workspace backup before reloading.',
      'Bazı değişiklikler yalnız bu oturumda. Yenilemeden önce çalışma alanı yedeği al.'):'';
    if(!readJob&&rows.length&&!visible.length)status.textContent=filter.value==='confirmed'?
      phrase('No fresh confirmed setup.','Güncel ve teyitli senaryo yok.'):
      phrase('No saved scenarios in this view.','Bu filtrede kayıt yok.');
    const focused=doc.activeElement, focusedId=focused?.dataset.watchAction;
    list.replaceChildren();
    for(const row of visible){
      const {plan}=row, result=row.lastOutcome||current.get(row.key);
      const card=el('article','trade-desk-card'), title=el('h3'), meta=el('p','trade-desk-meta'), s=el('p'), levels=el('p'), buttons=el('div','trade-watch-actions');
      const price=n=>formatPrice(n,plan.symbol,n);
      title.textContent=plan.symbol+' · '+(plan.direction>0?phrase('Upside','Yükseliş'):phrase('Downside','Düşüş'));
      const minutes=({5:phrase('5 min','5 dk'),60:phrase('1 hour','1 sa'),240:phrase('4 hours','4 sa')})[plan.interval];
      meta.textContent=[minutes,plan.source,formatTime(plan.closedAt)].join(' · ');
      s.textContent=result?phrase(...(labels[result.status]||['No verified status','Doğrulanmış durum yok'])):
        phrase('Not checked yet','Henüz kontrol edilmedi');
      if(Number.isFinite(result?.triggerPrice))s.textContent+=' · '+phrase('Confirmation ','Teyit kapanışı ')+price(result.triggerPrice);
      if(result?.marketClosed&&!row.lastOutcome)s.textContent+=' · '+phrase('Market closed','Piyasa kapalı');
      if(result?.feedStale&&!row.lastOutcome)s.textContent+=' · '+phrase('Source data are old','Kaynak verisi eski');
      if(result?.checkedAt)s.textContent+=' · '+phrase('Last checked ','Son kontrol ') + formatTime(result.checkedAt);
      levels.textContent=phrase('Trigger ','Tetik ')+price(plan.entry)+' · '+phrase('Invalidation ','Geçersizlik ')+price(plan.stop)+' · '+phrase('Target ','Hedef ')+price(plan.target);
      const graph=el('button'),remove=el('button');
      card.dataset.watchState=tradeWatchBucket(result);
      graph.type=remove.type='button';graph.textContent=phrase('Open chart','Grafiği aç');
      graph.dataset.watchAction='open:'+row.key;remove.dataset.watchAction='remove:'+row.key;
      graph.setAttribute('aria-label',phrase('Open chart for ','Grafiği aç: ')+plan.symbol);
      remove.textContent=phrase('Remove','Listeden çıkar');
      remove.setAttribute('aria-label',phrase('Remove from watch list: ','Takipten çıkar: ')+plan.symbol);
      graph.addEventListener('click',()=>openChart(plan));remove.addEventListener('click',()=>{
        persistWarning=!store.remove(row.key);current.delete(row.key);note='';render();
      });
      buttons.append(graph,remove);card.append(title,meta,s,levels,buttons);list.append(card);
    }
    if(focusedId&&!focused.isConnected){
      const replacement=[...list.querySelectorAll('[data-watch-action]')].find(n=>n.dataset.watchAction===focusedId);
      (replacement||(!filter.disabled?filter:tab)).focus({preventScroll:true});
    }
  }
  function cancel(){readJob?.abort();readJob=null;clearTimeout(timer);timer=null;}
  function suspend(){
    cancel();current=new Map();
    if(doc.defaultView?.navigator.onLine===false){
      for(const row of store.read())if(!row.lastOutcome)current.set(row.key,{status:'unavailable'});
    }
    if(shown)render();
  }
  async function check(){
    cancel();const rows=store.read();
    if(!shown||doc.hidden||doc.defaultView?.navigator.onLine===false){suspend();return;}
    if(rows.every(row=>row.lastOutcome)){render();return;}
    const request=readJob=new AbortController();current=new Map();note='';render();
    try {
      const output=await readTradeWatchStatuses(rows,load,request.signal);
      if(request!==readJob||request.signal.aborted)return;
      current=output;persistWarning=!store.record(output)||persistWarning;
      note=phrase('Status check finished. No orders are placed.','Durum kontrolü tamamlandı. Emir gönderilmez.');
    } catch {if(request!==readJob||request.signal.aborted)return;
      note=phrase('Status check interrupted.','Durum kontrolü kesildi.');
    }
    if(request===readJob)readJob=null;
    render();
    if(shown&&store.read().some(row=>!row.lastOutcome))timer=setTimeout(()=>void check(),60000);
  }
  refreshButton.addEventListener('click',()=>void check());
  tab.addEventListener('click',()=>onChange(!shown));
  doc.addEventListener('visibilitychange',()=>{if(shown)(doc.hidden?suspend():void check());});
  doc.defaultView?.addEventListener('offline',()=>{if(shown)suspend();});
  doc.defaultView?.addEventListener('online',()=>{if(shown)void check();});
  function show(enabled){
    if(shown===enabled)return;
    shown=enabled;host.hidden=!shown;
    if(shown)filter.value='confirmed';
    if(!shown)suspend();
    render();
    if(shown)void check();
  }
  function add(plan){
    const r=store.add(plan);
    if(r.kind==='session')persistWarning=true;
    render();return r.kind;
  }
  render();
  function restore(items){
    const result=store.restore(items);if(result.session)persistWarning=true;
    render();return result;
  }
  return {render,show,add,state:store.state,cancel,restore,snapshot:store.read};
}
