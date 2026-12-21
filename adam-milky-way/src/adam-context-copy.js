import {contextRisk} from './adam-scenario-context.js?v=99673';

const direction=(d,t)=>d===1?t('up','yukarı'):d===-1?t('down','aşağı'):t('flat','yatay');
const period=(n,t)=>n%1440===0?n/1440+t('d',' gün'):n%60===0?n/60+t('h',' sa'):n+t('m',' dk');
const structureName=(d,t)=>d===1?t('Higher highs and lows','Tepeler ve dipler yükseliyor'):
  d===-1?t('Lower highs and lows','Tepeler ve dipler düşüyor'):
  d===0?t('Mixed swings','Tepe ve dip yönleri karışık'):t('Insufficient pivots','Yeterli dönüş noktası yok');
const zoneName=(z,t)=>(z.scope==='main'?t('Main','Ana'):t('Local','Ara'))+' '+(z.role==='roof'?t('roof','çatı'):t('floor','zemin'));
function phaseName(p,t){
  const side=p.side==='up'?t('above roof','çatı üstü'):t('below floor','zemin altı');
  switch(p.phase){
    case 'held':return side+t(' · retest held',' · geri test korundu');
    case 'broken':return side+t(' · waiting for retest',' · geri test bekleniyor');
    case 'returned':return t('back inside','kanala döndü');
    default:return t('inside','kanal içinde');
  }
}
export function contextCopy(scan,selection,{price,time,t}){
  const ctx=scan.context;
  if(!ctx)return {summary:'',details:[],risks:[],fx:[]};
  const {higher,structure,breakSide,fx,rsi,sma20,sma50,last}=ctx;
  const at=direction(scan.trace.find(r=>r.trend)?.trend??0,t);
  const band=breakSide===1?t('Closed above prior 20 highs','Kapanış önceki 20 mumun üstünde'):
    breakSide===-1?t('Closed below prior 20 lows','Kapanış önceki 20 mumun altında'):t('Inside prior 20-bar range','Kapanış önceki 20 mumun bandında');
  const summary=structureName(structure,t)+(higher?' · '+period(higher.minutes,t)+' SMA20 '+direction(higher.trend,t):'');
  const details=[summary,band+' · '+price(ctx.low)+' – '+price(ctx.high),
    'SMA20 '+price(sma20)+' '+at+(sma50!==null?' · SMA50 '+price(sma50):'')+
      (rsi!==null?' · RSI14 '+rsi.toFixed(1).replace('.',t('.',',')):'')];
  if(higher)details.push(period(higher.minutes,t)+' · '+time(higher.at)+' · SMA20 '+price(higher.sma));
  else details.push(t('No complete higher timeframe comparison.','Üst periyot için yeterli tam mum yok.'));
  const zones=[];
  for(const scope of ['main','sub']){
    const pair=fx?.levels.filter(z=>z.scope===scope);
    if(!pair?.length)continue;
    const state=fx.channels[scope],z=pair[0];
    const title='FX · '+(scope==='main'?t('Main','Ana'):t('Local','Ara'))+' '+period(z.minutes,t);
    zones.push(title+' · '+phaseName(state,t));
    details.push(title+' · '+phaseName(state,t)+(state.breakAt?' · '+time(state.breakAt):'')+
      (state.retestAt?' → '+time(state.retestAt):''));
    for(const level of pair){
      const limits=[level.price,level.inner].sort((a,b)=>a-b).map(v=>price(v));
      details.push(zoneName(level,t)+' '+[...new Set(limits)].join(' – ')+' · '+
        (level.confirmed?level.touches+t(' touches',' temas'):t('single touch, provisional','tek temas, geçici'))+
        ' · Δ '+price(Math.abs(last-level.price)));
    }
  }
  const risks=[];
  if(selection?.levels){
    const {counter,mixed,barrier}=contextRisk(ctx,selection.levels);
    if(barrier)risks.push(t('FX zone before TP','TP yolunda FX bölgesi')+' · '+zoneName(barrier,t)+' '+price(barrier.price));
    if(counter)risks.push(t('Higher trend opposes the plan','Üst periyot plana ters'));
    if(mixed)risks.push(t('Swing structure opposes the plan','Tepe ve dipler plana ters'));
    if(risks.length)details.push(...risks);
  }
  return {summary,details,risks,fx:zones,band};
}
export function auditCopy(out,step,{time,t}){
  if(!out)return '';
  const msg={
    waiting:['no qualifying close yet','henüz tetiklenmedi'],
    active:['trigger close observed, no exit observed','tetik kapanışı var, çıkış görülmedi'],
    target:['TP touched after trigger','tetikten sonra TP görüldü'],
    stop:['SL touched after trigger','tetikten sonra SL görüldü'],
    ambiguous:['sequence uncertain, no result assigned','sıralama belirsiz, sonuç sayılmadı'],
    cancelled:['stop touched before confirmation','teyitten önce stop görüldü, taslak iptal'],
    expired:['expired without trigger','tetiklenmeden süresi doldu'],
    unresolved:['observation ended without an exit','izleme süresi içinde çıkış görülmedi'],
    revised:['source bars changed, outcome unknown','kaynak mumlar değişti, sonuç belirsiz'],
    gap:['missing candles, outcome unknown','eksik mum var, sonuç belirsiz']
  }[out.status];
  if(!msg)return '';
  const at=out.outcomeTime??out.triggerTime;
  return t('Previous scenario · ','Önceki taslak · ')+t(...msg)+(Number.isFinite(at)?' · '+time(at+step):'');
}
