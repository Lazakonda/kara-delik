import {followFrozenTrade,freezeTradePlan} from './trade-follow.js?v=89';

export const tradeWatchKey='adam-scenario-watch-v1';
export const tradeWatchMax=12;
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
  const seen=new Set(),rows=[];
  for(const item of root.items.slice(0,tradeWatchMax*2)){
    const plan=normalized(item?.plan);
    if(!plan||!stamp(item?.savedAt)||item.savedAt<plan.closedAt)continue;
    const key=fingerprint(plan);
    if(seen.has(key))continue;
    seen.add(key);rows.push({key,plan,savedAt:item.savedAt,lastOutcome:settledOutcome(item.lastOutcome,plan)});
    if(rows.length>=tradeWatchMax)break;
  }
  return rows;
}
export function cleanTradeWatchItems(items){
  if(!Array.isArray(items)||items.length>tradeWatchMax)throw Error('trade-watch-format');
  const rows=readTradeWatch(JSON.stringify({version:1,items}));
  if(rows.length!==items.length||items.some((item,i)=>item.lastOutcome!=null&&!rows[i]?.lastOutcome))throw Error('trade-watch-format');
  return rows;
}

export function tradeWatchBucket(result){
  if(resolved.has(result?.status))return 'finished';
  if(result?.feedStale)return 'review';
  if(result?.status==='active')return 'confirmed';
  if(result?.status==='waiting'||result?.status==='retested'||!result)return 'pending';
  return 'review';
}

export function createTradeWatchStore(getStorage=()=>globalThis.localStorage) {
  let memory=[], writesBlocked=false;
  function read() {
    if(writesBlocked)return memory;
    try {
      const storage=getStorage();if(!storage)return memory;
      memory=readTradeWatch(storage.getItem(tradeWatchKey));return memory;
    } catch {return memory;}
  }
  function write(rows) {
    memory=rows;
    try {
      const storage=getStorage();
      if(!storage)throw Error('storage');
      storage.setItem(tradeWatchKey,JSON.stringify({version:1,items:rows}));
      writesBlocked=false;
      return true;
    } catch {writesBlocked=true;return false;}
  }
  function add(plan,savedAt=Math.floor(Date.now()/1000)) {
    plan=normalized(plan);
    if(!plan||!stamp(savedAt)||savedAt<plan.closedAt)return {kind:'invalid'};
    const rows=read(),key=fingerprint(plan);
    if(rows.some(row=>row.key===key))return {kind:'exists',key};
    if(rows.length>=tradeWatchMax)return {kind:'full'};
    const persisted=write([{key,plan,savedAt,lastOutcome:null},...rows]);
    return {kind:persisted?'saved':'session',key};
  }
  function remove(key) {return write(read().filter(row=>row.key!==key));}
  function record(settled) {
    const rows=read();
    let changed=false;
    const next=rows.map(row=>{
      const outcome=settledOutcome(settled.get(row.key),row.plan);
      if(!outcome||row.lastOutcome&&row.lastOutcome.checkedAt>=outcome.checkedAt)return row;
      changed=true;return {...row,lastOutcome:outcome};
    });
    return changed?write(next):true;
  }
  function restore(incoming) {
    const rows=read(), known=new Set(rows.map(row=>row.key)), next=[...rows];
    let added=0, kept=0, full=0;
    for(const row of cleanTradeWatchItems(incoming)){
      if(known.has(row.key)){kept++;continue;}
      if(next.length>=tradeWatchMax){full++;continue;}
      // Keep destination outcomes untouched; import is an additive operation.
      known.add(row.key);next.push(row);added++;
    }
    if(added&&!write(next))return {added:0,session:added,kept,full};
    return {added,session:0,kept,full};
  }
  return {read,add,remove,record,restore};
}
export async function readTradeWatchStatuses(rows,load,signal,{now=()=>Date.now()/1000}={}) {
  const groups=new Map();
  for(const row of rows.slice(0,tradeWatchMax)){
    if(row.lastOutcome)continue;
    const p=row.plan,key=JSON.stringify([p.symbol,p.interval,p.source]);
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
        const latest=Number(data.series.at(-1)?.[0])+cadence;
        const feedStale=!Number.isFinite(latest)||checkedAt-latest>Math.max(900,cadence*2.5);
        for(const row of group)output.set(row.key,{...followFrozenTrade(row.plan,data.series,{now:checkedAt}),checkedAt,feedStale});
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
  const store=createTradeWatchStore();
  let readJob=null, current=new Map(), shown=false, persistWarning=false, note='';
  tab.type=refreshButton.type='button';status.setAttribute('role','status');
  const tools=el('div','trade-watch-tools'), filter=el('select');
  const filters=[['all','All','Tümü'],['pending','Pending','Bekleyen'],['confirmed','Confirmed','Teyitli'],
    ['finished','Finished','Sonuçlanan'],['review','Needs review','Veri kontrolü gerekli']];
  for(const [value] of filters){const option=el('option');option.value=value;filter.append(option);}
  tools.append(filter,refreshButton);host.append(heading,tools,status,list,notice);
  filter.addEventListener('change',render);
  anchor.append(tab);host.hidden=true;
  function render(){
    const rows=store.read();
    onCount(rows.length);
    tab.textContent=phrase('Watch list','Takip listesi')+' ('+rows.length+')';
    tab.setAttribute('aria-pressed',String(shown));
    if(!shown)return;
    filter.setAttribute('aria-label',phrase('Filter saved scenarios','Takiptekileri filtrele'));
    const visible=rows.filter(row=>filter.value==='all'||tradeWatchBucket(row.lastOutcome||current.get(row.key))===filter.value);
    filters.forEach(([value,en,tr],i)=>{
      const count=value==='all'?rows.length:rows.filter(row=>tradeWatchBucket(row.lastOutcome||current.get(row.key))===value).length;
      filter.options[i].textContent=phrase(en,tr)+' ('+count+')';
    });
    filter.disabled=!rows.length;
    heading.textContent=phrase('Saved on this browser. Checks use closed candles from the original source.',
      'Kayıtlar bu tarayıcıda kalır. Durum kontrolü aynı kaynağın kapanmış mumlarını kullanır.');
    refreshButton.textContent=phrase('Check statuses','Durumları güncelle');
    refreshButton.disabled=!rows.length||Boolean(readJob);
    status.textContent=readJob?phrase('Checking saved scenarios…','Kayıtlı senaryolar kontrol ediliyor…'):note||
      (!rows.length?phrase('No saved scenario. Use “Watch” on a candidate.','Kayıtlı senaryo yok. Aday kartından “Takibe al”ı seç.'):'');
    notice.textContent=persistWarning?phrase('Browser storage failed. Changes may disappear on reload.',
      'Tarayıcı kaydedemedi. Değişiklikler sayfa yenilendiğinde kaybolabilir.'):'';
    if(!readJob&&rows.length&&!visible.length)status.textContent=phrase('No saved scenarios in this view.','Bu filtrede kayıt yok.');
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
  function cancel(){readJob?.abort();readJob=null;}
  async function check(){
    cancel();const rows=store.read();if(!rows.length){render();return;}
    const request=readJob=new AbortController();note='';render();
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
  }
  refreshButton.addEventListener('click',()=>void check());
  tab.addEventListener('click',()=>onChange(!shown));
  function has(plan){const clean=normalized(plan);return Boolean(clean&&store.read().some(row=>row.key===fingerprint(clean)));}
  function show(enabled){
    if(shown===enabled)return;
    shown=enabled;host.hidden=!shown;
    if(shown)filter.value='all';
    if(!shown)cancel();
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
  return {render,show,add,has,cancel,restore,snapshot:store.read};
}
