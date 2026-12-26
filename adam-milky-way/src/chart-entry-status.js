import {measuredCloseRequirement} from './scenario-plan-view.js?v=99342';
import {confirmedChartDecision} from './confirmed-chart-levels.js?v=99896';

const completed=new Set(['target','stop','unresolved','cancelled','expired']);
export function chartEntryStatus(input){
  const {plan,read,report,cost,matching,hasBars,view,isReplay,offset,state,online,follow,feedReady}=input;
  const no=reason=>({reason,levels:null});
  if(view!=='bars'||isReplay)return no('history');
  if(state==='loading')return no('loading');
  if(!hasBars||state!=='ready')return no('no-data');
  if(offset)return no('history');
  if(!online)return no('offline');
  if(!follow)return no('paused');
  if(!feedReady)return no('feed');
  if(!plan||!matching)return no(read?.status==='source-mismatch'?'source-mismatch':'no-scenario');
  if(!read)return no('checking');
  if(completed.has(read.status))return no('finished');
  if(['gap','ambiguous','source-mismatch'].includes(read.status))return no(read.status);
  if(['waiting','retested'].includes(read.status))return no(read.status);
  return confirmedChartDecision(plan,read,report,cost);
}
export const chartEntryCopy={
  history:['Return to the latest market candles for current levels.','Güncel seviyeler için son piyasa mumlarına dön.'],
  loading:['Market candles are loading.','Piyasa mumları yükleniyor.'],
  'no-data':['No market candles are available.','Piyasa mumlarına ulaşılamadı.'],
  offline:['No current levels while offline.','Çevrimdışıyken güncel seviye gösterilmez.'],
  paused:['Turn on automatic refresh to check current levels.','Güncel seviyeler için otomatik yenilemeyi aç.'],
  feed:['Fresh, consecutive candles from the original source are required.','Aynı kaynaktan güncel ve ardışık mumlar gerekiyor.'],
  'no-scenario':['No selected setup has been confirmed on this chart.','Bu grafikte doğrulanmış bir senaryo yok.'],
  checking:['Checking the selected plan against current candles.','Seçili plan güncel mumlarla kontrol ediliyor.'],
  finished:['This setup ended. Its levels are not a new entry.','Bu senaryo sona erdi; seviyeleri yeni giriş sayılmaz.'],
  gap:['A candle is missing after the trigger. Outcome is unknown.','Tetikten sonraki dizide mum eksik; sonuç bilinmiyor.'],
  ambiguous:['The candle does not establish which level was reached first.','Mum hangi seviyeye önce değildiğini doğrulamıyor.'],
  'source-mismatch':['The current chart uses a different source.','Açık grafik farklı bir kaynaktan geliyor.'],
  waiting:['Waiting for confirmation by a closed candle.','Teyit için uygun mum kapanışı bekleniyor.'],
  retested:['Retest seen; waiting for a later directional close.','Geri çekilme görüldü; sonraki yönlü kapanış bekleniyor.'],
  window:['Confirmation is too old for a new entry.','Teyit eski kaldı; yeni giriş süresi doldu.'],
  reverted:['Price closed back inside the trigger.','Fiyat tetiğin içine geri kapandı.'],
  risk:['After costs, remaining reward falls short of risk.','Masraf sonrası kalan hedef mesafesi riski karşılamıyor.'],
  invalid:['The plan or its price levels could not be verified.','Plan veya seviyeleri doğrulanamadı.'],
  'not-confirmed':['The trigger is not confirmed.','Tetik teyit edilmedi.'],
};
// Use the chart's actual decision, never a second signal calculation.
export function chartEntryLine(decision,plan,{phrase=en=>en,price=String}={}){
  const levels=decision?.levels;
  if(levels)return 'Entry '+price(levels.entry)+' · TP '+price(levels.target)+' · SL '+price(levels.stop)+
    ' · '+phrase('closing reference, not an order','kapanış referansı, emir değil');
  const reason=decision?.reason;
  const direction=plan?.direction;
  let copy=chartEntryCopy[reason]??chartEntryCopy.invalid;
  if(['waiting','retested'].includes(reason)&&[1,-1].includes(direction)&&Number.isFinite(plan.entry)){
    const level=price(plan.entry);
    if(reason==='waiting'&&plan.mode==='pullback')copy=[
      'First, a closed candle must show a retest of '+level+'; a separate candle must then confirm the direction.',
      'Kapanmış mum önce '+level+' seviyesini geri test etmeli, ardından ayrı bir mum yönü teyit etmeli.'
    ];
    else if(direction===1)copy=[
      'Waiting for a bullish candle to close above '+level+'.',
      level+' üzerinde bir yükseliş mumu kapanışı bekleniyor.'
    ];
    else copy=[
      'Waiting for a bearish candle to close below '+level+'.',
      level+' altında bir düşüş mumu kapanışı bekleniyor.'
    ];
  }
  const label=['loading','checking'].includes(reason)?phrase('Entry check: ','Giriş kontrolü: '):
    reason==='history'?phrase('Current entry: ','Güncel giriş: '):phrase('Why no entry? ','Neden giriş yok? ');
  const retest=reason==='retested'&&[1,-1].includes(direction)&&Number.isFinite(plan.entry)?
    phrase('Retest observed on a closed candle. ','Geri test kapanmış mumda görüldü. '):'';
  const strength=['waiting','retested'].includes(reason)?measuredCloseRequirement(plan,phrase):'';
  return label+retest+[phrase(...copy),strength].filter(Boolean).join(' ');
}

// Only describe the next *scheduled* candle slot, not a prediction.
export function pendingEntryExplanation(plan,read,reason,{phrase=en=>en,price=String,time=String}={}){
  const span=Number(plan?.interval)*60;
  if(![300,3600,14400].includes(span)||!['waiting','retested'].includes(reason)||
    ![1,-1].includes(plan.direction)||!Number.isFinite(plan.entry))return null;
  const condition=plan.direction===1?
    phrase('a rising candle close above ','bir yükseliş mumunun şu seviyenin üstünde kapanması: '):
    phrase('a falling candle close below ','bir düşüş mumunun şu seviyenin altında kapanması: ');
  const level=price(plan.entry);
  const behavior=plan.mode==='pullback'&&reason==='waiting'?
    phrase('Retest the level first: ','Önce fiyatın şu seviyeye geri değmesi gerekiyor: ')+level+'. '+
      phrase('Then wait for ','Sonra ')+condition+level+'.':
    phrase('Waiting for ','Beklenen teyit: ')+condition+level+'.';
  const observed=read?.observed;
  const next=Number.isSafeInteger(observed)&&observed>=0&&observed<plan.horizon&&Number.isSafeInteger(plan.closedAt)?
    plan.closedAt+(observed+1)*span:null;
  const cadenceText=!next?'':read.checkedAt<next?
    ' '+phrase('Next scheduled close: ','Bir sonraki planlı kapanış: ')+time(next)+'.':
    ' '+phrase('The next close has not arrived from the source yet.','Sıradaki kapanış henüz veri kaynağından gelmedi.');
  const strength=measuredCloseRequirement(plan,phrase);
  return behavior+(strength?' '+strength:'')+cadenceText+' '+phrase('The open candle is not confirmation.','Açık mum teyit sayılmaz.');
}

export function chartTriggerLabel(reason,phrase=en=>en,plan=null){
  if(reason==='waiting'&&plan?.mode==='pullback')return phrase('Waiting for a retest','Geri test bekleniyor');
  if(reason==='retested')return phrase('Retest · next close needed','Geri test · kapanış bekleniyor');
  if(reason==='finished'||reason==='window')return phrase('Past trigger','Geçmiş tetik');
  if(reason==='risk'||reason==='reverted')return phrase('Trigger · no current entry','Tetik · güncel giriş yok');
  if(['feed','offline','paused','gap','ambiguous','source-mismatch','no-data','loading','checking','invalid'].includes(reason))
    return phrase('Trigger · not verified','Tetik · doğrulanmadı');
  return phrase('Trigger · confirmation pending','Tetik · teyit bekleniyor');
}

export function selectRecentChartPlan(matches,mode,explicit=false){
  const list=Array.isArray(matches)?matches:[];
  return list.find(({plan})=>plan?.mode===mode)?.plan??(explicit?null:list[0]?.plan??null);
}
