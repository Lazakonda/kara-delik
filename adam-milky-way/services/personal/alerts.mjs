import { createHash } from 'node:crypto';
import { cleanTradeWatchItems, readTradeWatchStatuses, tradeWatchMax } from '../../src/trade-watch.js';
import { validBar } from '../../src/market.js';

const terminal = new Set(['target','stop','cancelled','expired','unresolved']);
const waiting = new Set(['waiting','retested']);
const states = new Set(['active',...terminal,...waiting]);
const unavailable = new Set(['offline','unavailable','stale','paused','error','disconnected','closed']);
const epoch = n => Number.isSafeInteger(n) && n>0 && n<=253402300799;
const keyFor = key => createHash('sha256').update(key).digest('base64url');
const privateText = {
  tr:{title:'ADAM · Senaryo takibi',body:'Bir takip kaydı güncellendi. Ayrıntıları görmek için ADAM’ı aç.'},
  en:{title:'ADAM · Scenario watch',body:'A watched scenario changed. Open ADAM to see details.'},
};
function restore(raw) {
  if(raw?.version!==1 || !Array.isArray(raw.rows) || raw.rows.length>tradeWatchMax) return new Map();
  return new Map(raw.rows.flatMap(row=>{
    if(!/^[\w-]{43}$/.test(row?.id??'')||!epoch(row.checkedAt)||!states.has(row.status)||
      typeof row.activeSeen!=='boolean'||typeof row.terminalSeen!=='boolean')return [];
    return [[row.id,row]];
  }));
}
function verifyClose(row,result,now) {
  if(!result||result.feedStale!==false||result.marketClosed||!states.has(result.status)||
    !epoch(result.checkedAt)||result.checkedAt>now||result.checkedAt<row.savedAt||
    !Number.isInteger(result.observed)||result.observed<0||result.observed>row.plan.horizon) return null;
  if(waiting.has(result.status))return {status:result.status,closedAt:null};
  const cadence=Number(row.plan.interval)*60;
  const selected=result.status==='active'?result.triggerTime:result.outcomeTime;
  const {closedAt:anchor}=row.plan;
  const index=(selected-anchor)/cadence;
  if(!epoch(selected)||!Number.isInteger(index)||index<0||index>=result.observed||
    selected+cadence>result.checkedAt)return null;
  if(['active','target','stop','unresolved'].includes(result.status)){
    const trigger=(result.triggerTime-anchor)/cadence;
    if(!epoch(result.triggerTime)||!Number.isInteger(trigger)||trigger<0||trigger>index||
      (['target','stop'].includes(result.status)&&trigger===index)||!Number.isFinite(result.triggerPrice)||
      row.plan.direction*(result.triggerPrice-row.plan.entry)<=0||
      row.plan.direction*(row.plan.target-result.triggerPrice)<=0)return null;
  }
  return {status:result.status,closedAt:selected+cadence};
}

/**
 * One engine per subscription (serialize runs). persist(next) MUST durably
 * record this subscription's snapshot before resolving; return false to
 * decline a stale/revoked claim. A runner that can use multiple processes
 * must use an atomic revision check or a single writer. No user keys go into
 * snapshots. This is at-most-once, not guaranteed delivery.
 */
export function createAlertEngine({load,send,persist,now=()=>Date.now()/1000,maxEventAgeSeconds=900}={}) {
  if(![load,send,persist,now].every(fn=>typeof fn==='function'))throw Error('alert-config');
  const maxAge=Number.isInteger(maxEventAgeSeconds)&&maxEventAgeSeconds>=60&&maxEventAgeSeconds<=3600?maxEventAgeSeconds:900;
  let running=false;
  async function verifiedLoad(symbol,interval,signal){
    const data=await load(symbol,interval,signal);
    const {series}=data??{};
    if(data?.offline===true||data?.stale===true||unavailable.has(data?.providerState?.kind)||
      !Array.isArray(series)||series.length>720||!series.length)throw Error('feed-unavailable');
    for(let i=0;i<series.length;i++)if(!validBar(series[i])||(i&&series[i][0]<=series[i-1][0]))throw Error('feed-invalid');
    return data;
  }
  async function poll({items,subscription,snapshot,signal,locale='tr'}={}) {
    const result={snapshot:snapshot??{version:1,rows:[]},sent:0,failed:0,gone:false,skipped:null};
    if(!subscription||signal?.aborted||running){
      return {...result,skipped:!subscription?'unsubscribed':signal?.aborted?'aborted':'busy'};
    }
    running=true;
    try {
      let rows;
      try {rows=cleanTradeWatchItems(items).filter(r=>!r.lastOutcome&&r.displayMode!=='adaptive').slice(0,tradeWatchMax);}catch {
        return {...result,skipped:'invalid-watch'};
      }
      signal?.throwIfAborted();
      const current=restore(snapshot);
      const statuses=await readTradeWatchStatuses(rows,verifiedLoad,signal,{now});
      const activeIds=new Set(rows.map(row=>keyFor(row.key)));
      for(const id of current.keys())if(!activeIds.has(id))current.delete(id);
      const queue=[];
      for(const row of rows){
        const value=statuses.get(row.key);
        const reading=verifyClose(row,value,Math.floor(now()));
        if(!reading)continue; // Last valid baseline survives unavailable data.
        const id=keyFor(row.key),old=current.get(id);
        if(old&&value.checkedAt<=old.checkedAt)continue;
        const stage=reading.status==='active'?'active':terminal.has(reading.status)?'terminal':null;
        const unseen=stage==='active'?!old?.activeSeen&&!old?.terminalSeen:stage==='terminal'?!old?.terminalSeen:false;
        if(old&&unseen&&reading.closedAt>row.savedAt&&value.checkedAt-reading.closedAt<=maxAge)queue.push({id,stage});
        current.set(id,{id,status:reading.status,checkedAt:value.checkedAt,
          activeSeen:Boolean(old?.activeSeen)||stage==='active',
          terminalSeen:Boolean(old?.terminalSeen)||stage==='terminal'});
      }
      const next={version:1,rows:[...current.values()]};
      signal?.throwIfAborted();
      if(await persist(next)===false)return {...result,skipped:'revoked'};
      result.snapshot=next;
      // Persist all claims at once before any send. An ambiguous provider
      // response or process interruption can't cause duplicate push messages.
      for(const event of queue){
        signal?.throwIfAborted();
        const text=locale==='en'?privateText.en:privateText.tr;
        const tag=keyFor(event.id+':'+event.stage).slice(0,24);
        try {
          const response=await send({...text,tag},subscription);
          if(response?.status==='gone'||[404,410].includes(response?.statusCode)){result.gone=true;break;}
          if(response?.status==='failed'||Number(response?.statusCode)>=400)result.failed++;
          else result.sent++;
        } catch(error) {
          if([404,410].includes(error?.statusCode)){result.gone=true;break;}
          result.failed++;
        }
      }
      return result;
    } catch (error) {
      return {...result,skipped:signal?.aborted?'aborted':'persistence-or-read-failed'};
    } finally {running=false;}
  }
  return {poll};
}
