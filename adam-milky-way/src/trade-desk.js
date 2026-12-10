import {scenarioFor} from './market.js?v=67';

export const tradeProfiles=Object.freeze({
  fast:Object.freeze({interval:'5',modes:Object.freeze(['range-up','range-down','breakout','pullback']),
    labels:['Quick scan','Kısa vadeli'], detail:['5 min · breakout and pullback','5 dk · kırılım ve geri çekilme']}),
  intraday:Object.freeze({interval:'60',modes:Object.freeze(['breakout','pullback']),
    labels:['Intraday','Gün içi'],detail:['1 hour · breakout and pullback','1 sa · kırılım ve geri çekilme']}),
  swing:Object.freeze({interval:'240',modes:Object.freeze(['pullback','breakout']),
    labels:['Swing','Birkaç günlük'],detail:['4 hours · pullback and trend','4 sa · geri çekilme ve trend']}),
});
const publicSource=new Set(['Kraken','biquote']);
const sourceOf=r=>publicSource.has(r?.source)?r.source:'';
function validBar(row) {
  if(!Array.isArray(row)||row.length<5||!row.slice(0,5).every(Number.isFinite))return false;
  const [t,o,h,l,c]=row;
  return t>0&&Number.isSafeInteger(t)&&h>=Math.max(o,c,l)&&l<=Math.min(o,c,h);
}

export function assessTradeCandidate(result,style,now=Date.now()/1000) {
  const profile=Object.hasOwn(tradeProfiles,style)?tradeProfiles[style]:null;
  const source=sourceOf(result);
  if(!profile||!source||!Array.isArray(result.series)||!Number.isFinite(now))return {kind:'unavailable'};
  const step=Number(profile.interval)*60;
  const bars=result.series.slice(-24);
  const closedAt=validBar(bars.at(-1))?bars.at(-1)[0]+step:null;
  if(closedAt===null||closedAt>now||bars.length<24||bars.some((bar,i)=>
    !validBar(bar)||bar[0]+step>now||i>0&&bar[0]<=bars[i-1][0]))return {kind:'insufficient',source};
  const common={source,closedAt};
  if(now-closedAt>Math.max(900,step*2.5))return {kind:'stale',...common};
  // Do not build an apparent short-term structure around missing candles.
  if(bars.some((bar,i)=>i>0&&bar[0]-bars[i-1][0]!==step))return {kind:'gap',...common};
  const plans=profile.modes.map(mode=>scenarioFor(bars,mode)).filter(plan=>plan?.setup&&
    [plan.entry,plan.stop,plan.target,plan.atr,plan.distance,plan.ratio].every(Number.isFinite)&&
    (plan.direction===1||plan.direction===-1)&&plan.atr>0&&
    (plan.target-plan.entry)*plan.direction>0&&(plan.entry-plan.stop)*plan.direction>0);
  const plan=plans.sort((a,b)=>a.distance/a.atr-b.distance/b.atr)[0];
  return plan?{kind:'scenario',...common,direction:plan.direction,mode:plan.mode,
    entry:plan.entry,stop:plan.stop,target:plan.target,ratio:plan.ratio}:{kind:'none',...common};
}

export const tradeScanPageSize=24;

export function tradeScanUniverse(symbols) {
  return [...new Set(symbols.filter(s=>typeof s==='string'&&s.length>0&&s.length<65))];
}

const delayForBatch=(ms,signal)=>new Promise((resolve,reject)=>{
  if(signal?.aborted){reject(signal.reason);return;}
  const abort=()=>{clearTimeout(id);signal.removeEventListener('abort',abort);reject(signal.reason);};
  const id=setTimeout(()=>{signal?.removeEventListener('abort',abort);resolve();},ms);
  signal?.addEventListener('abort',abort,{once:true});
});

export async function scanTradeDesk(style,symbols,load,signal,
  {now=()=>Date.now()/1000,timeout=9000,limit=4,pace=330,onProgress}={}) {
  if(!Object.hasOwn(tradeProfiles,style))return [];
  const scope=tradeScanUniverse(symbols).slice(0,Math.max(1,Math.min(tradeScanPageSize,Number(limit)||4)));
  let done=0;
  const interval=tradeProfiles[style].interval;
  const rows=[];
  onProgress?.(done,scope.length);
  for(let i=0;i<scope.length;i+=4){
    signal?.throwIfAborted();
    const group=await Promise.all(scope.slice(i,i+4).map(async symbol=>{
      try {
        signal?.throwIfAborted();
        const deadline=AbortSignal.timeout(timeout);
        const request=signal?AbortSignal.any([signal,deadline]):deadline;
        const row=await load(symbol,interval,request);
        request.throwIfAborted();
        return {symbol,interval,...assessTradeCandidate(row,style,now())};
      } catch(error) {
        if(signal?.aborted)throw error;
        return {symbol,interval,kind:'unavailable'};
      } finally {
        if(!signal?.aborted)onProgress?.(++done,scope.length);
      }
    }));
    rows.push(...group);
    if(i+4<scope.length&&pace>0)await delayForBatch(pace,signal);
  }
  return rows.sort((a,b)=>Number(b.kind==='scenario')-Number(a.kind==='scenario'));
}

export function splitTradeCandidates(rows){
  return { candidates:rows.filter(r=>r.kind==='scenario'), other:rows.filter(r=>r.kind!=='scenario') };
}

function element(doc,tag,cls) {
  const el=doc.createElement(tag);if(cls)el.className=cls;return el;
}
const directions={
  'range-up':['Range break above','Bant üstü kırılım'],
  'range-down':['Range break below','Bant altı kırılım'],
  pullback:['Pullback','Geri çekilme'],
  breakout:['Trend breakout','Trend kırılımı'],
};
const messages={
  stale:['Latest closed candle is too old','Son kapanmış mum eski'],
  gap:['Recent candle history has gaps','Son mum dizisinde boşluk var'],
  insufficient:['Not enough confirmed closed candles','Yeterli kapanmış mum yok'],
  unavailable:['Public market data unavailable','Piyasa verisine ulaşılamadı'],
  none:['No qualifying scenario yet','Şu an koşulları sağlayan senaryo yok'],
};
export function mountTradeDesk(doc,{anchor,phrase,symbols,otherSymbols=()=>[],load,openChart,formatPrice,formatTime}={}) {
  const dial=element(doc,'dialog','trade-desk');dial.id='trade-desk';
  const top=element(doc,'header','trade-desk-header');
  const heading=element(doc,'h2');heading.id='trade-desk-title';dial.setAttribute('aria-labelledby',heading.id);
  const skip=element(doc,'button');skip.type='button';
  const openButton=element(doc,'button','trade-desk-launch');openButton.type='button';openButton.setAttribute('aria-haspopup','dialog');
  anchor?.after(openButton);
  const intro=element(doc,'p','trade-desk-intro');
  const row=element(doc,'div','trade-desk-profiles');
  const state=element(doc,'p','trade-desk-status');state.setAttribute('role','status');
  state.setAttribute('aria-live','polite');
  const toolbar=element(doc,'div','trade-desk-expand');
  const expand=element(doc,'button');expand.type='button';
  const results=element(doc,'div','trade-desk-results');
  const noCases=element(doc,'p','trade-desk-meta');
  const rejected=element(doc,'details','trade-desk-rejected');
  const rejectionHeading=element(doc,'summary');
  const outside=element(doc,'div','trade-desk-results');
  rejected.append(rejectionHeading,outside);toolbar.append(expand);
  const foot=element(doc,'p','trade-desk-note');
  const controls=Object.entries(tradeProfiles).map(([id,profile])=>{
    const control=element(doc,'button');control.type='button';
    const title=element(doc,'strong'),detail=element(doc,'span');
    control.append(title,detail);row.append(control);
    control.addEventListener('click',()=>void start(id));
    return {id,profile,control,title,detail};
  });
  top.append(heading,skip);dial.append(top,intro,row,toolbar,state,noCases,results,rejected,foot);doc.body.append(dial);
  let job=null, phase='select', style='', rows=[], progress=[0,0];
  let remaining=[];
  expand.addEventListener('click',()=>{if(style&&remaining.length)void start(style,true);});
  function clearJob(){job?.abort();job=null;}
  function open(){
    if(dial.open||doc.querySelector('dialog[open]'))return false;
    dial.showModal();return true;
  }
  skip.addEventListener('click',()=>dial.close());
  openButton.addEventListener('click',open);
  dial.addEventListener('close',()=>{
    clearJob();phase='select';style='';rows=[];remaining=[];progress=[0,0];refresh();
  });

  function refresh(){
    openButton.textContent=phrase('Trade desk','İşlem masası');
    heading.textContent=phrase('What kind of trade are you looking for today?','Bugün hangi tarz işlem arıyorsun?');
    skip.textContent=phrase('Skip to chart','Grafiğe geç');
    intro.textContent=phrase('Pick a style. Start with the active chart and favourite markets, then scan the rest in batches.',
      'Tarzını seç. Önce açık grafiği ve favorileri, sonra istersen diğer piyasaları tara.');
    for(const {id,profile,control,title,detail} of controls){
      control.setAttribute('aria-pressed',String(id===style));title.textContent=phrase(...profile.labels);
      detail.textContent=phrase(...profile.detail);
    }
    foot.textContent=phrase('Based on closed candles, not a live execution quote. A trigger is not a filled trade. Nothing here sends an order.',
      'Kapanmış mumlara dayanır; anlık işlem fiyatı değildir. Tetik, gerçekleşmiş işlem demek değildir. Buradan emir gönderilmez.');
    const {candidates,other}=splitTradeCandidates(rows);
    toolbar.hidden=!style||remaining.length===0;
    expand.disabled=phase==='loading';
    expand.textContent=phrase('Scan other markets','Diğer piyasaları tara')+' · '+Math.min(tradeScanPageSize,remaining.length);
    updateSummary();
    results.setAttribute('aria-busy',String(phase==='loading'));
    results.replaceChildren();outside.replaceChildren();
    rejected.hidden=other.length===0;
    rejectionHeading.textContent=phrase('No scenario or unavailable','Senaryo yok veya veri alınamadı')+' ('+other.length+')';
    noCases.hidden=phase!=='ready'||Boolean(candidates.length);
    noCases.textContent=phrase('No qualifying scenario. You can scan the next group if available.',
      'Koşulları sağlayan senaryo yok. İstersen sıradaki piyasaları tara.');
    for(const data of [...candidates,...other]) {
      const item=element(doc,'article','trade-desk-card');
      item.dataset.kind=data.kind;
      const title=element(doc,'h3'),meta=element(doc,'p','trade-desk-meta'),text=element(doc,'p'),go=element(doc,'button');
      title.textContent=data.symbol;
      meta.textContent=[data.interval+phrase(' min',' dk'),data.source,data.closedAt&&formatTime(data.closedAt)].filter(Boolean).join(' · ');
      go.type='button';go.textContent=phrase('Open chart','Grafiği aç');
      go.setAttribute('aria-label',phrase('Open chart for ','Grafiği aç: ')+data.symbol);
      go.addEventListener('click',()=>{
        dial.close();
        openChart(data.symbol,data.interval,data.mode);
      });
      if(data.kind==='scenario') {
        text.textContent=(data.direction>0?phrase('Upside scenario','Yükseliş senaryosu'):phrase('Downside scenario','Düşüş senaryosu'))+
          ' · '+phrase(...directions[data.mode]);
        const marks=element(doc,'dl');
        [
          [data.mode==='pullback'?phrase('Retest area','Geri çekilme bölgesi'):phrase('Trigger level','Tetik seviyesi'),data.entry],
          [phrase('Invalidation','Geçersizlik'),data.stop],[phrase('Scenario target','Senaryo hedefi'),data.target],
        ].forEach(([name,value])=>{
          const box=element(doc,'div'),term=element(doc,'dt'),def=element(doc,'dd');
          term.textContent=name;def.textContent=formatPrice(value,data.symbol,value);box.append(term,def);marks.append(box);
        });
        item.append(title,meta,text,marks,go);
      } else {
        text.textContent=phrase(...(messages[data.kind]||messages.unavailable));
        item.append(title,meta,text,go);
      }
      (data.kind==='scenario'?results:outside).append(item);
    }
  }
  function updateSummary(){
    const count=rows.filter(r=>r.kind==='scenario').length;
    const summary=phase==='loading'?phrase('Checking closed candles','Kapanmış mumlar taranıyor')+
      ' · '+progress[0]+'/'+progress[1]:
      phase==='ready'?phrase(count+' scenarios across '+rows.length+' checked markets.',
        rows.length+' taranan piyasada '+count+' koşullu senaryo.'):'';
    state.textContent=summary;
  }
  async function start(id,additional=false){
    clearJob();
    const controller=job=new AbortController();
    style=id;
    if(!additional){
      rows=[];rejected.open=false;
      const focus=tradeScanUniverse(symbols()).slice(0,4);
      remaining=tradeScanUniverse(otherSymbols()).filter(name=>!focus.includes(name));
    }
    const scope=additional?remaining.slice(0,tradeScanPageSize):tradeScanUniverse(symbols()).slice(0,4);
    phase='loading';progress=[0,scope.length];refresh();
    let reply=[];
    try {
      reply=await scanTradeDesk(id,scope,load,controller.signal,{limit:additional?tradeScanPageSize:4,onProgress:(done,total)=>{
        if(job!==controller)return;
        progress=[done,total];updateSummary();
      }});
    } catch {
      if(job!==controller||!dial.open||controller.signal.aborted)return;
      reply=scope.map(symbol=>({symbol,interval:tradeProfiles[id].interval,kind:'unavailable'}));
    }
    if(job!==controller||!dial.open||controller.signal.aborted)return;
    if(additional)remaining=remaining.slice(scope.length);
    rows=[...rows,...reply];phase='ready';job=null;refresh();
  }
  refresh();
  return {open,refresh};
}
