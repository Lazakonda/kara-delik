import {contextRisk,inspectPriorWindow} from './adam-scenario-context.js?v=99958';
import {rsiText} from './adam-rsi-display.js?v=99988';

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
    default:return p.wickUp&&p.wickDown?t('both wicks outside, close inside','iki fitil dışarıda, kapanış içeride'):
      p.wickUp?t('wick above roof, close inside','fitil çatı üstünde, kapanış içeride'):
      p.wickDown?t('wick below floor, close inside','fitil zemin altında, kapanış içeride'):t('inside','kanal içinde');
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
      (rsi!==null?' · RSI14 '+rsiText(rsi,t):'')];
  if(higher)details.push(period(higher.minutes,t)+' · '+time(higher.at)+' · SMA20 '+price(higher.sma));
  else details.push(t('No complete higher timeframe comparison.','Üst periyot için yeterli tam mum yok.'));
  const zones=[];
  for(const scope of ['main','sub']){
    const pair=fx?.levels.filter(z=>z.scope===scope);
    if(!pair?.length)continue;
    const state=fx.channels[scope],z=pair[0];
    const title='FX · '+(scope==='main'?t('Main','Ana'):t('Local','Ara'))+' '+period(z.minutes,t);
    const provisional=state.side&&pair.some(level=>!level.confirmed&&level.role===(state.side==='up'?'roof':'floor'));
    zones.push(title+' · '+phaseName(state,t)+(provisional?t(' · single touch',' · tek temas'):''));
    if(state.frozen)details.push(title+t(' · pre-break range · close ',' · kırılım öncesi kanal · kapanış ')+(state.age+1)+'/12');
    details.push(title+' · '+phaseName(state,t)+(state.breakAt?' · '+time(state.breakAt):'')+
      (state.retestAt?t(' · retest ',' · geri test ')+time(state.retestAt):'')+
      (state.returnAt?t(' · return ',' · dönüş ')+time(state.returnAt):''));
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
  if(out.status==='revised'){
    const why=out.sourceReason==='source-unmatched'||out.sourceReason==='source-changed'&&Number.isSafeInteger(out.sourceAt)?
      auditDataCopy({reason:out.sourceReason,at:out.sourceAt},step,{time,t}):
      t('The loaded source candles do not match the saved window.','Yüklü kaynak mumlar kayıtlı pencereyle eşleşmiyor.');
    return t('Previous scenario · ','Önceki taslak · ')+why+' '+
      t('The outcome could not be verified.','Sonuç doğrulanamadı.');
  }
  const msg={
    waiting:['no qualifying close yet','henüz tetiklenmedi'],
    active:['trigger close observed, no exit observed','tetik kapanışı var, çıkış görülmedi'],
    target:['TP touched after trigger','tetikten sonra TP görüldü'],
    stop:['SL touched after trigger','tetikten sonra SL görüldü'],
    ambiguous:['sequence uncertain, no result assigned','sıralama belirsiz, sonuç sayılmadı'],
    cancelled:['stop touched before confirmation','teyitten önce stop görüldü, taslak iptal'],
    expired:['expired without trigger','tetiklenmeden süresi doldu'],
    unresolved:['observation ended without an exit','izleme süresi içinde çıkış görülmedi'],
    gap:['missing candles, outcome unknown','eksik mum var, sonuç belirsiz']
  }[out.status];
  if(!msg)return '';
  const at=out.outcomeTime??out.triggerTime;
  return t('Previous scenario · ','Önceki taslak · ')+t(...msg)+(Number.isFinite(at)?' · '+time(at+step):'');
}

// Describe only the bar identified by a verified audit; do not reevaluate
// whether the setup qualified or infer the order of prices inside a candle.
export function auditEvidenceCopy(previous,out,closed,{t,question}){
  if(out?.status==='revised')return ''; // The shared outcome copy already states why.
  if(out?.status==='gap')return t('The closed candles needed to check the draft are not continuous or not loaded.','Taslağı izlemek için gereken kapanmış mumlar eksik veya kesintili.');
  if(out?.status!=='ambiguous')return out&&question!=='reason'?
    t('The available outcome record did not flag this overlap.','Eldeki sonuç kaydı bu çakışmayı göstermiyor.'):'';
  const plan=previous?.selection?.levels;
  const bar=closed.find(b=>b[0]===out.outcomeTime);
  if(!previous?.scan?.window?.length||!bar||![1,-1].includes(plan?.direction))return '';
  const [,open,high,low,close]=bar;
  const d=plan.direction,stop=d*((d===1?low:high)-plan.stop)<=0;
  const target=d*((d===1?high:low)-plan.target)>=0;
  const before=out.triggerTime===null;
  const beyondStop=d*(open-plan.stop)<0,beyondTarget=d*(open-plan.target)>0;
  const lines=[];
  if(before&&stop){
    lines.push(t('The same candle touched the stop and would otherwise have confirmed the trigger at its close.','Aynı mum stopa temas etti ve kapanışı tetik için gereken koşulları da sağladı.'));
    if(target)lines.push(t('Its range also includes the target, but no trigger was confirmed.','Mum hedefe de temas etti, ancak tetik teyidi sayılmadı.'));
  }else if(before&&target){
    lines.push(d*(close-plan.target)>=0?
      t('The candidate trigger candle closed at or beyond the target.','Tetik adayı olan mum hedefte veya hedefin ötesinde kapandı.'):
      t('The candidate trigger candle also touched the target. That is not a verified touch after confirmation.','Tetik adayı olan mum hedefe de temas etti. Bu, teyitten sonra gerçekleşmiş bir hedef teması sayılmaz.'));
  }else if(!before&&out.triggerTime<out.outcomeTime){
    if(stop&&target)lines.push(t('After the trigger close, one candle touched both the stop and the target.','Tetik kapanışından sonra aynı mum hem stopa hem hedefe temas etti.'));
    if(beyondStop||beyondTarget)lines.push(beyondStop?
      t('The candle opened beyond the stop.','Mum stop seviyesinin ötesinde açıldı.'):
      t('The candle opened beyond the target.','Mum hedef seviyesinin ötesinde açıldı.'));
  }
  if(!lines.length)return '';
  if((question==='trigger-stop'&&!(before&&stop))||(question==='both-exits'&&!(stop&&target)))
    lines.unshift(t('The record does not show that specific overlap.','Kayıt, sorduğun çakışmayı göstermiyor.'));
  lines.push(t('These are candle observations, not an intrabar sequence or a confirmed execution.','Kapanmış mum verisinden olayların sırası veya gerçekleşen emir doğrulanamaz.'));
  return lines.join(' ');
}

// This is the saved candle budget, not a live watcher or a wall-clock expiry.
export function auditWindowCopy(previous,out,closed,step,{time,t}){
  const anchor=previous?.closeTime,horizon=previous?.scan?.horizon;
  if(![6,12,24,48].includes(horizon)||!Number.isSafeInteger(anchor)||!Number.isSafeInteger(step)||step<=0)
    return t('No verifiable observation window is saved for this draft.','Bu taslak için doğrulanabilir bir izleme süresi kayıtlı değil.');
  const lines=[t('Saved observation window: ','Kayıtlı izleme süresi: ')+horizon+
    t(' closed candles after the draft.',' kapanmış mum (taslağın kapanışından sonra).')];
  if(!previous.scan.window?.length||['gap','revised','invalid'].includes(out?.status)){
    lines.push(t('I cannot verify progress or expiry from the available candles.','Eldeki mumlarla ilerlemeyi ya da sürenin dolduğunu doğrulayamıyorum.'));
    return lines.join(' ');
  }
  const terminal=['cancelled','target','stop','ambiguous','expired','unresolved'].includes(out?.status);
  const checked=terminal?(out.outcomeTime-anchor)/step:
    Math.min(horizon,closed.filter(b=>b[0]>anchor).length);
  if(!Number.isSafeInteger(checked)||checked<0||checked>horizon)
    return lines.concat(t('Verified progress is unavailable.','Doğrulanmış ilerleme bilgisi yok.')).join(' ');
  lines.push(t('Verified candles: ','Doğrulanmış mum: ')+checked+'/'+horizon+'.');
  if(out?.status==='expired'||out?.status==='unresolved'){
    lines.push(t('The full window elapsed on verified closed candles.','İzleme süresi doğrulanmış mum kapanışlarıyla doldu.'));
  }else if(terminal){
    lines.push(checked<horizon?
      t('The observation ended before the full window elapsed.','İzleme, mum sınırı dolmadan sona erdi.'):
      t('An outcome was recorded on the last observation candle.','Son izleme mumunda bir sonuç durumu kaydedildi.'));
  }else{
    lines.push(t('Candles still needed to reach the saved limit: ','Kayıtlı sınıra ulaşmak için kalan mum: ')+(horizon-checked)+'.');
    lines.push(t('Expected last close if data is continuous: ','Veri kesintisiz gelirse son izleme kapanışı: ')+time(anchor+(horizon+1)*step)+'.');
  }
  return lines.join(' ');
}

// Only auditPrior can confirm a trigger. Rejoin its receipt to an exact
// observed source candle and keep the model's reference separate from a fill.
export function auditTriggerCopy(previous,out,closed,step,{time,price,t,whyPending=false,bodyOnly=false,wickClose=false,clearance=false,now=null}){
  const unknown=t('I could not verify the trigger candle.','Tetik mumunu doğrulayamadım.');
  const plan=previous?.selection?.levels;
  if(!previous?.scan?.window?.length||!Number.isFinite(plan?.entry))return unknown;
  const status=auditCopy(out,step,{time,t});
  if(['gap','revised'].includes(out?.status))return status;
  if(!out)return closed.at(-1)?.[0]===previous.closeTime?
    t('No later closed candle is available to check the trigger.','Tetiği kontrol etmek için taslaktan sonraki kapanmış mum henüz yok.'):unknown;
  if(wickClose||clearance){
    if(!['waiting','expired','cancelled','active','stop','target','ambiguous','unresolved'].includes(out.status)||
       !Number.isFinite(now)||![1,-1].includes(plan.direction))return unknown;
    const check=inspectPriorWindow(previous,closed,step,now);
    if(check.reason!=='ready'||!check.sourceKnown)return unknown;
    const bar=(out.outcomeTime==null?check.forward.at(-1):check.forward.find(b=>b[0]===out.outcomeTime));
    if(!bar)return unknown;
    const [at,open,high,low,close]=bar,long=plan.direction===1;
    if(clearance){
      const margin=plan.direction*(close-plan.entry);
      if(!Object.hasOwn(plan,'pattern')||!Number.isFinite(plan.minClearance)||plan.minClearance<=0)
        return t('This draft has no recorded numeric clearance minimum.','Bu taslakta sayısal kapanış payı alt sınırı kayıtlı değil.');
      const n=new Intl.NumberFormat(t('en-US','tr-TR'),{maximumSignificantDigits:8,useGrouping:false});
      const shortfall=plan.minClearance-margin;
      const finding=shortfall<=0?t('The clearance condition was met; other conditions are separate.',
        'Kapanış payı koşulu karşılandı; diğer teyit koşulları ayrı.'):
        t('Amount short: ','Eksik pay: ')+n.format(shortfall)+t(' price units.',' fiyat birimi.');
      return t('Checked candle close time: ','İncelenen mumun kapanış saati: ')+time(at+step)+'\n'+
        t('Observed directional clearance: ','Ölçülen yönlü kapanış payı: ')+n.format(margin)+' · '+
        t('Saved minimum: ','Kayıtlı alt sınır: ')+n.format(plan.minClearance)+'. '+
        (margin<=0?t('The close did not move beyond the entry threshold. ','Kapanış giriş eşiğini aşmadı. '):'')+
        finding+' '+t('This is not proof of execution.','Bu bir gerçekleşen emir kanıtı değil.');
    }

    const wickEnd=long?high:low,bodyEdge=long?Math.max(open,close):Math.min(open,close);
    const side=plan.direction,beyond=(n)=>side*(n-plan.entry);
    const wick=beyond(wickEnd)<0?t('The price extreme did not reach the threshold.','Mumun uç fiyatı eşiğe ulaşmadı.'):
      beyond(wickEnd)===0?t('The price extreme touched but did not cross the threshold.','Mumun uç fiyatı eşiğe değdi ama aşmadı.'):
      beyond(bodyEdge)<=0?t('The wick crossed the threshold, but the body stayed on its original side or at the level.','Fitil eşiği geçti, gövde eşiğin ötesine geçmedi.'):
      t('The candle body also extended beyond the threshold.','Mumun gövdesi de eşiğin ötesine geçti.');
    const closeSide=beyond(close)>0?t('The close was beyond the threshold in the plan direction.','Kapanış plan yönünde eşiğin ötesinde.'):
      beyond(close)===0?t('The candle closed exactly at the threshold.','Mum tam eşikte kapandı.'):
      t('The close stayed on the near side of the threshold.','Kapanış eşiğin gerisinde kaldı.');
    return t('Last closed candle checked for the draft: ','Taslak için incelenen son mumun kapanış saati: ')+time(at+step)+'\n'+
      (long?t('High: ','En yüksek: '):t('Low: ','En düşük: '))+price(wickEnd)+' · '+t('Close: ','Kapanış: ')+price(close)+
      ' · '+t('Entry threshold: ','Giriş eşiği: ')+price(plan.entry)+'. '+wick+' '+closeSide+' '+
      t('These levels alone do not establish confirmation or execution.','Bu seviyeler tek başına teyit ya da gerçekleşen emir anlamına gelmez.');
  }
  if(out.triggerTime===null){
    if(out.status==='ambiguous')return t('The would-be trigger candle was ambiguous, so it was not counted as confirmed.','Tetik adayı mum belirsiz olduğu için teyit sayılmadı.');
    if(whyPending&&['waiting','expired'].includes(out.status)){
      const check=inspectPriorWindow(previous,closed,step,now),bar=check.forward?.at(-1);
      if(!check.sourceKnown||!bar||!Number.isFinite(now)||![1,-1].includes(plan.direction))return unknown;
      const [at,open,,,close]=bar,side=plan.direction;
      const beyond=side*(close-plan.entry),body=side*(close-open);
      const reasons=[];
      if(beyond<=0)reasons.push(t('The close did not go past the entry threshold.','Kapanış giriş eşiğini aşmadı.'));
      if(body<=0)reasons.push(t('The body did not close in the planned direction.','Mum gövdesi plan yönünde kapanmadı.'));
      if(Object.hasOwn(plan,'pattern')){
        if(beyond>0&&beyond<plan.minClearance)reasons.push(t('The close cleared the threshold by too little.','Kapanış eşiği aştı ama gereken payı bırakmadı.'));
        if(body>0&&body<plan.minBody)reasons.push(t('The directional body was smaller than required.','Plan yönündeki mum gövdesi gereken büyüklüğe ulaşmadı.'));
      }
      if(plan.mode==='pullback'&&(!Number.isSafeInteger(out.retestTime)||out.retestTime>=at))
        reasons.push(t('There was no separate earlier retest.','Daha önce ayrı bir mumda geri test yoktu.'));
      if(!reasons.length)return status+' '+unknown;
      const bodyBlocked=body<=0||(Object.hasOwn(plan,'pattern')&&body<plan.minBody);
      const comparison=bodyOnly?(bodyBlocked?(reasons.length===1?
        t('Yes. The body was the only missing condition on this candle.','Evet. Bu mumda eksik kalan tek koşul gövdeydi.'):
        t('No. Other conditions also failed.','Hayır. Gövde dışında da karşılanmayan koşullar vardı.')):
        t('No. The body met its requirement; another condition failed.','Hayır. Gövde kendi koşulunu karşıladı; başka bir koşul eksikti.'))+'\n':'';
      return status+'\n'+comparison+t('Last checked close: ','Son incelenen kapanış: ')+price(close)+' · '+time(at+step)+' · '+
        t('Planned entry threshold: ','Planlanan giriş eşiği: ')+price(plan.entry)+'. '+reasons.join(' ');
    }
    if(['waiting','expired','cancelled'].includes(out.status))return status;
    return unknown;
  }
  if(!['active','stop','target','ambiguous','unresolved'].includes(out.status)||
     !Number.isSafeInteger(out.triggerTime)||out.triggerTime<=previous.closeTime||
     !Number.isFinite(out.triggerPrice))return unknown;
  const candle=closed.find(bar=>bar[0]===out.triggerTime);
  if(!candle||candle[4]!==out.triggerPrice)return unknown;
  return t('Trigger candle closed at: ','Tetik mumunun kapanış saati: ')+time(out.triggerTime+step)+'\n'+
    t('Observed trigger close: ','Gözlenen tetik kapanışı: ')+price(out.triggerPrice)+' · '+
    t('Planned entry: ','Planlanan giriş: ')+price(plan.entry)+'.\n'+
    t('This is candle evidence, not an executed order or fill price.','Bu, mum verisi; gerçekleşen emir veya işlem fiyatı değil.')+
    (out.status==='ambiguous'?'\n'+t('The later exit remains ambiguous.','Sonraki çıkışın sonucu belirsiz.'):'');
}

// Report the evidence of a modeled exit; a candle cannot prove a fill or an
// intrabar timestamp. Cancellation before a trigger is a different outcome.
export function auditExitCopy(previous,out,closed,step,{time,price,t,requested,duration=false}){
  const cancellationOnly=requested==='cancelled';
  const unknown=cancellationOnly?
    t('I could not verify a stop contact before confirmation.','Teyitten önce stop temasını doğrulayamadım.'):
    duration?t('I could not verify the closed candles between confirmation and contact.',
      'Teyit ile temas arasındaki kapanmış mumları doğrulayamadım.'):
      t('I could not verify an exit candle for this draft.','Bu taslak için çıkış mumunu doğrulayamadım.');
  const plan=previous?.selection?.levels;
  if(!previous?.scan?.window?.length||![1,-1].includes(plan?.direction))return unknown;
  if(!out)return closed.at(-1)?.[0]===previous.closeTime?
    (cancellationOnly?t('No later closed candle is available to check the draft.','Kontrol için taslaktan sonraki kapanmış mum henüz yok.'):
      t('No later closed candle is available to check the exit.','Çıkışı kontrol etmek için taslaktan sonraki kapanmış mum henüz yok.')):unknown;
  if(out.status==='cancelled'){
    const at=out.outcomeTime;
    const bar=Number.isSafeInteger(at)&&at>previous.closeTime?closed.find(b=>b[0]===at):null;
    const values=bar?.slice(1,5),high=plan.direction===-1,extreme=bar?.[high?2:3],level=plan.stop;
    if(out.triggerTime!==null||!Number.isSafeInteger(step)||step<=0||!Number.isSafeInteger(at+step)||
      values?.length!==4||!values.every(Number.isFinite)||bar[2]<Math.max(bar[1],bar[4])||
      bar[3]>Math.min(bar[1],bar[4])||!Number.isFinite(level)||(high?extreme<level:extreme>level))return unknown;
    const status=t('The stop was touched before confirmation; that cancelled the draft and was not an exit.',
      'Stopa teyitten önce temas edildi; taslak iptal oldu, bu bir çıkış sayılmadı.');
    if(requested==='target'||duration)return status;
    return status+'\n'+t('Cancellation candle close: ','İptal mumunun kapanış saati: ')+time(at+step)+'\n'+
      (high?t('Candle high: ','Mumun en yükseği: '):t('Candle low: ','Mumun en düşüğü: '))+price(extreme)+' · '+
      t('Planned stop: ','Planlanan stop: ')+price(level)+'.\n'+
      t('The candle does not show the exact contact time or an executed order.',
        'Mum verisi tam temas anını veya gerçekleşen bir emri göstermez.');
  }
  if(cancellationOnly){
    const status=auditCopy(out,step,{time,t});
    return ['gap','revised','ambiguous'].includes(out.status)?unknown+(status?' '+status:''):
      t('The available record does not show a stop contact before confirmation.',
        'Eldeki kayıt, teyitten önce stop teması göstermiyor.')+(status?' '+status:'');
  }
  if(!['stop','target'].includes(out.status))return auditCopy(out,step,{time,t})||unknown;
  if(!Number.isSafeInteger(out.triggerTime)||out.triggerTime<=previous.closeTime||
     !Number.isSafeInteger(out.outcomeTime)||out.outcomeTime<=out.triggerTime)return unknown;
  const bar=closed.find(b=>b[0]===out.outcomeTime);
  const stop=out.status==='stop',high=stop?plan.direction===-1:plan.direction===1;
  const extreme=bar?.[high?2:3],level=stop?plan.stop:plan.target;
  if(!Number.isFinite(extreme)||!Number.isFinite(level)||(high?extreme<level:extreme>level))return unknown;
  const other=requested!=='either'&&requested!==out.status?
    (stop?t('The draft recorded a stop, not a target.','Taslak hedef değil, stop teması kaydetti.'):
      t('The draft recorded a target, not a stop.','Taslak stop değil, hedef teması kaydetti.'))+'\n':'';
  if(duration){
    if(other)return other.trim();
    if(!Number.isSafeInteger(step)||step<=0)return unknown;
    const first=closed.findIndex(row=>row?.[0]===out.triggerTime);
    const last=closed.findIndex(row=>row?.[0]===out.outcomeTime);
    const count=last-first;
    if(first<0||count<1||count>previous.scan.horizon||!Number.isSafeInteger(out.outcomeTime+step))return unknown;
    const window=closed.slice(first,last+1);
    if(window.some((row,i)=>row?.[0]!==out.triggerTime+i*step||row.length<5||
      !row.slice(1,5).every(Number.isFinite)||row[2]<Math.max(row[1],row[4])||row[3]>Math.min(row[1],row[4])))return unknown;
    return [
      (stop?t('Confirmation to stop contact: ','Teyitten stop temasına: '):
        t('Confirmation to target contact: ','Teyitten hedef temasına: '))+count+(count===1?t(' closed candle.',' kapanmış mum.'):t(' closed candles.',' kapanmış mum.')),
      t('Confirmation close: ','Teyit kapanışı: ')+time(out.triggerTime+step)+' · '+
        t('Contact candle close: ','Temas mumunun kapanışı: ')+time(out.outcomeTime+step),
      t('Excludes the confirmation candle and includes the contact candle. This does not verify an executed order.',
        'Teyit mumu hariç, temas mumu dahil. Bu, gerçekleşen bir emri doğrulamaz.'),
    ].join('\n');
  }
  return other+(stop?t('Stop contact after confirmation','Teyitten sonra stop teması'):
    t('Target contact after confirmation','Teyitten sonra hedef teması'))+' · '+
    t('candle close: ','mum kapanış saati: ')+time(out.outcomeTime+step)+'\n'+
    (high?t('Candle high: ','Mumun en yükseği: '):t('Candle low: ','Mumun en düşüğü: '))+price(extreme)+' · '+
    (stop?t('Planned stop: ','Planlanan stop: '):t('Planned target: ','Planlanan hedef: '))+price(level)+'.\n'+
    t('The exact contact time and executed price cannot be inferred from candle data.','Mum verisi tam temas anını veya gerçekleşen işlem fiyatını göstermez.');
}

// Describe the first recorded pullback touch, without counting it as
// confirmation: the audited trigger must be in a distinct later candle.
export function auditRetestCopy(previous,out,closed,step,{time,price,t}){
  const unknown=t('I could not verify a retest candle for this draft.','Bu taslak için geri test mumunu doğrulayamadım.');
  const plan=previous?.selection?.levels;
  if(!previous?.scan?.window?.length||!Number.isFinite(plan?.entry))return unknown;
  if(plan.mode!=='pullback')return t('This draft did not record a separate pullback retest as a requirement.',
    'Bu taslakta ayrı bir geri test koşulu kayıtlı değil.');
  if(['gap','revised'].includes(out?.status))return auditCopy(out,step,{time,t});
  if(!out)return closed.at(-1)?.[0]===previous.closeTime?
    t('No later closed candle is available to verify a retest.','Geri testi doğrulamak için taslaktan sonraki kapanmış mum henüz yok.'):unknown;
  if(out.status==='invalid')return unknown;
  const status=auditCopy(out,step,{time,t});
  const retest=out.retestTime;
  if(retest===null)return [t('No retest touch was recorded within the verified candles.',
    'Doğrulanan mumlarda geri test teması kaydedilmedi.'),status].filter(Boolean).join(' ');
  if(!Number.isSafeInteger(retest)||retest<=previous.closeTime)return unknown;
  const candle=closed.find(b=>b[0]===retest);
  if(!candle||![candle[2],candle[3]].every(Number.isFinite)||candle[3]>plan.entry||candle[2]<plan.entry)return unknown;
  const trigger=out.triggerTime;
  if(trigger!==null&&(!Number.isSafeInteger(trigger)||trigger<=retest||
    !closed.some(b=>b[0]===trigger&&b[4]===out.triggerPrice)))return unknown;
  return [
    t('Retest candle close: ','Geri test mumunun kapanışı: ')+time(retest+step)+' · '+
      t('The candle range touched the entry threshold: ','Mum aralığı giriş eşiğine temas etti: ')+price(plan.entry)+'.',
    trigger!==null?t('A separate confirmation candle closed later: ','Ayrı teyit mumu daha sonra kapandı: ')+time(trigger+step)+'.':
      t('This touch did not by itself confirm entry.','Bu temas tek başına girişi teyit etmedi.'),
    status,
    t('The exact touch time or execution is not known from candles.','Mum verisi kesin temas anını veya gerçekleşen emri göstermez.')
  ].filter(Boolean).join('\n');
}

export function auditDataCopy(check,step,{time,t}){
  const stamp=()=>time(check.at+step);
  const sourceUnknown=t('No source snapshot is saved, so I cannot check whether its values changed.',
    'Kaynak pencere kayıtlı değil; değerlerinin değişip değişmediğini doğrulayamıyorum.');
  switch(check.reason){
    case 'anchor-missing':return t('The draft’s source candle is not loaded. Its close: ',
      'Taslağın dayandığı mum yüklü değil. Kapanışı: ')+stamp()+'.';
    case 'source-unmatched':return t('The loaded source window cannot be matched to the saved candles. A revision is not verified.',
      'Yüklü kaynak pencere, kayıtlı mumlarla eşleştirilemedi. Mum değerlerinin değiştiği doğrulanmadı.');
    case 'source-changed':return t('The loaded values differ from the saved values for the source candle that closed at ',
      'Şu saatte kapanan kaynak mumun yüklü değerleri kayıttan farklı: ')+stamp()+'.';
    case 'invalid-forward':return t('The candles after the draft contain invalid or out-of-order data.',
      'Taslak sonrasındaki mumlarda geçersiz veya sıra dışı veri var.');
    case 'forward-gap':return t('First missing close in the loaded sequence: ',
      'Yüklü dizide eksik ilk mum kapanışı: ')+stamp()+
      t('. Next loaded close: ','. Sonraki yüklü kapanış: ')+time(check.later+step)+'.';
    case 'not-closed':return t('The next candle is not closed yet. Expected close: ',
      'Sıradaki mum henüz kapanmadı. Beklenen kapanış: ')+stamp()+'.';
    case 'no-forward':return t('No later closed candle is loaded. I cannot pinpoint a gap without a later candle.',
      'Sonraki kapanmış mum yüklü değil. Daha ileri bir kayıt olmadan veri boşluğunun yerini doğrulayamıyorum.');
    case 'ready':return t('No gap was found in the loaded outcome candles checked. ',
      'Kontrol edilen sonuç mumlarında veri boşluğu bulunmadı. ')+(check.sourceKnown?
      t('The source window matches its saved snapshot.','Kaynak pencere kayıtlı mumlarla eşleşiyor.'):sourceUnknown);
    default:return t('The saved outcome data could not be checked.','Kayıtlı sonuç verisini doğrulayamadım.');
  }
}

export function recheckReadinessCopy(check,{time,t,closeTime=false,loadedClose=null,pausedDraft=false}){
  const messages={
    offline:['Offline. I cannot check for a new close.','Bağlantı yok; yeni kapanışı doğrulayamıyorum.'],
    paused:['Automatic refresh is paused. No new close is confirmed.','Otomatik yenileme duraklatıldı; yeni kapanış teyit edilmedi.'],
    closed:['The source reports this market is closed. No new closing time is verified.','Kaynak, piyasanın kapalı olduğunu bildiriyor. Yeni kapanış saati doğrulanmadı.'],
    'historical-view':['This is a historical view. Return to the latest candles to check for new data.','Grafik geçmişte. Yeni veriyi kontrol etmek için son mumlara dön.'],
    unavailable:['The previous source evidence is unavailable.','Önceki planın kaynak kanıtını doğrulayamıyorum.'],
    'anchor-missing':['The source candle is not loaded.','Planın dayandığı mum yüklü değil.'],
    'source-unmatched':['The loaded source candles cannot be matched to the saved window.','Yüklü kaynak mumlar kayıtlı pencereyle eşleştirilemedi.'],
    'source-changed':['The source candle values differ from the saved window.','Kaynak mum değerleri kayıtlı pencereden farklı.'],
    gap:['Loaded candles after the plan are not continuous or valid.','Plan sonrası yüklenen mumlar kesintili veya geçersiz.'],
    'not-ready':['The chart does not have fresh, verified data ready for a recheck.','Grafikte yeniden kontrol için hazır, güncel ve doğrulanmış veri yok.'],
    'not-loaded':['A later close is not loaded yet. I cannot confirm whether it arrived at the source.','Sonraki kapanış henüz yüklü değil. Kaynakta gelip gelmediğini doğrulayamıyorum.'],
    forming:['The new candle is still forming. Wait for a verified close.','Yeni mum henüz oluşuyor. Doğrulanmış kapanışı bekle.'],
    'same-close':['The last verified close is still the one used by the plan.','Son doğrulanmış kapanış hâlâ planın dayandığı mum.'],
    'new-close':['A newer verified close is loaded: ','Daha yeni doğrulanmış kapanış yüklü: ']
  };
  const base=t(...(messages[check.reason]??messages.unavailable));
  if(closeTime){
    const verified=Number.isSafeInteger(check.lastClose)?check.lastClose:null;
    const lines=verified===null?[base,t('I could not verify the last close against this plan.',
      'Son kapanışı bu planın kaynak mumlarıyla doğrulayamadım.')]:
      [t('Last verified close: ','Son doğrulanmış kapanış: ')+time(verified)+'.'];
    if(check.reason==='forming')lines.push(base);
    if(Number.isSafeInteger(loadedClose)&&loadedClose!==verified)
      lines.push(t('Last loaded close (not verified for this plan): ','Son yüklü kapanış (bu plan için doğrulanmadı): ')+time(loadedClose)+'.');
    return lines.concat(t('I did not run a new analysis.','Yeni analiz yapmadım.')).join(' ');
  }
  if(pausedDraft&&['same-close','forming','not-loaded'].includes(check.reason)&&Number.isSafeInteger(check.lastClose)){
    return [base,t('Last verified close: ','Son doğrulanmış kapanış: ')+time(check.lastClose)+'.',
      t('The stop touch paused the draft. Wait for a new verified close before rechecking.',
        'Stop teması nedeniyle taslak duraklatıldı. Yeniden kontrol için yeni ve doğrulanmış bir kapanış bekle.'),
      t('I did not run a new analysis.','Yeni analiz yapmadım.')].join(' ');
  }
  return base+(check.reason==='new-close'?time(check.lastClose)+'.':'')+
    (Number.isSafeInteger(check.next)?' '+t('If data continues without interruption, expected next close: ',
      'Veri kesintisiz gelirse beklenen sonraki kapanış: ')+time(check.next)+'.':'')+
    ' '+t('I did not run a new analysis.','Yeni analiz yapmadım.');
}
