import {scenarioFor} from './market.js?v=67';

export const tradeProfiles=Object.freeze({
  fast:Object.freeze({interval:'5',modes:Object.freeze(['range-up','range-down','breakout']),
    labels:['Quick scan','Kısa vadeli'], detail:['5 min · range and momentum','5 dk · bant ve momentum']}),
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

export async function scanTradeDesk(style,symbols,load,signal,{now=()=>Date.now()/1000,timeout=9000}={}) {
  if(!Object.hasOwn(tradeProfiles,style))return [];
  const unique=[...new Set(symbols.filter(s=>typeof s==='string'&&s.length>0&&s.length<65))].slice(0,4);
  const tasks=unique.map(async symbol=>{
    const interval=tradeProfiles[style].interval;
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
    }
  });
  const rows=await Promise.all(tasks);
  return rows.sort((a,b)=>Number(b.kind==='scenario')-Number(a.kind==='scenario'));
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
export function mountTradeDesk(doc,{anchor,phrase,symbols,load,openChart,formatPrice,formatTime}={}) {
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
  const results=element(doc,'div','trade-desk-results');
  const foot=element(doc,'p','trade-desk-note');
  const controls=Object.entries(tradeProfiles).map(([id,profile])=>{
    const control=element(doc,'button');control.type='button';
    const title=element(doc,'strong'),detail=element(doc,'span');
    control.append(title,detail);row.append(control);
    control.addEventListener('click',()=>void start(id));
    return {id,profile,control,title,detail};
  });
  top.append(heading,skip);dial.append(top,intro,row,state,results,foot);doc.body.append(dial);
  let job=null, phase='select', style='', rows=[];
  function clearJob(){job?.abort();job=null;}
  function open(){
    if(dial.open||doc.querySelector('dialog[open]'))return false;
    dial.showModal();return true;
  }
  skip.addEventListener('click',()=>dial.close());
  openButton.addEventListener('click',open);
  dial.addEventListener('close',()=>{
    clearJob();phase='select';style='';rows=[];refresh();
  });

  function refresh(){
    openButton.textContent=phrase('Trade desk','İşlem masası');
    heading.textContent=phrase('What kind of trade are you looking for today?','Bugün hangi tarz işlem arıyorsun?');
    skip.textContent=phrase('Skip to chart','Grafiğe geç');
    intro.textContent=phrase('Compare conditional scenarios from up to four markets. Pick a timeframe to start.',
      'Dört piyasaya kadar koşullu senaryoları karşılaştır. Başlamak için tarzını seç.');
    for(const {id,profile,control,title,detail} of controls){
      control.setAttribute('aria-pressed',String(id===style));title.textContent=phrase(...profile.labels);
      detail.textContent=phrase(...profile.detail);
    }
    foot.textContent=phrase('Based on closed candles, not a live execution quote. A trigger is not a filled trade. Nothing here sends an order.',
      'Kapanmış mumlara dayanır; anlık işlem fiyatı değildir. Tetik, gerçekleşmiş işlem demek değildir. Buradan emir gönderilmez.');
    const count=rows.filter(r=>r.kind==='scenario').length;
    const summary=phase==='loading'?phrase('Checking closed candles…','Kapanmış mumlar taranıyor…'):
      phase==='ready'?phrase(count+' of '+rows.length+' markets have a scenario.',rows.length+' piyasanın '+count+' tanesinde koşullu senaryo var.'):'';
    state.textContent=summary;
    results.setAttribute('aria-busy',String(phase==='loading'));
    results.replaceChildren();
    if(phase!=='ready')return;
    for(const data of rows) {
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
      results.append(item);
    }
  }
  async function start(id){
    clearJob();
    const controller=job=new AbortController();
    style=id;phase='loading';rows=[];refresh();
    try {
      // Use the same public OHLC feed as the chart; cap independent scan work.
      const reply=await scanTradeDesk(id,symbols(),load,controller.signal);
      if(job!==controller||!dial.open||controller.signal.aborted)return;
      rows=reply;phase='ready';
    } catch {
      if(job!==controller||!dial.open||controller.signal.aborted)return;
      rows=[...new Set(symbols())].slice(0,4).map(symbol=>({symbol,interval:tradeProfiles[id].interval,kind:'unavailable'}));
      phase='ready';
    }
    if(job===controller)job=null;
    refresh();
  }
  refresh();
  return {open,refresh};
}
