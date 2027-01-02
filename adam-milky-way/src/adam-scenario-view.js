import {reactionZones} from './reaction-zones.js?v=100063';
import {liquidityZones} from './liquidity-zones.js?v=99974';
import {depthCopy} from './adam-chart-depth.js?v=99958';
import {contextCopy,auditCopy} from './adam-context-copy.js?v=99988';
import {ruleName,netRatio,recipes,draftBoundary} from './adam-scenario-study.js?v=99958';

import {scenarioRuleVersion,validBar} from './market.js?v=99958';
import {describeBreakEvidence} from './adam-break-evidence.js?v=99469';
import {describeFvgEvidence} from './adam-fvg-evidence.js?v=99543';
import {measuredPatterns} from './scenario-structures.js?v=99184';

// The wording of a chart reading isn't a startup dependency. A failed static
// import poisons the whole module graph for this document, even after a 503
// clears. Load the same pinned local copy separately; only its URL may retry.
const copyURL=new URL('./adam-reading-copy.js?v=99988',import.meta.url);
let readingCopy=null,copyPending=true;
const copyStarted=Date.now();
async function loadReadingCopy(onFirstRetry){
  const delays=[400,1300];
  for(let attempt=0;attempt<=delays.length;attempt++){
    const url=new URL(copyURL);
    if(attempt)url.searchParams.set('copyRetry',String(attempt));
    try{
      // Only the exact local URL can supply the module. Reuse the first
      // request's outcome so even a failed warmup consumes attempt zero.
      if(attempt===0){
        const warm=globalThis.document?.getElementById?.('adam-entry-status')?.readingWarm;
        if(warm?.href===url.href){
          const result=await warm.settled;
          if(!result?.ok)throw result?.error;
        }
      }
      const mod=await import(url.href);
      if(typeof mod.describeReading==='function'&&typeof mod.readingAnswer==='function')readingCopy=mod;
      break;
    }catch(error){
      // Never re-execute a module which downloaded but threw, or retry a
      // missing file. Without HTTP timing, only recognize a failed fetch.
      let status;
      try{status=globalThis.performance?.getEntriesByName?.(url.href,'resource')?.at(-1)?.responseStatus;}catch{}
      const transient=status?[408,500,502,503,504].includes(status):
        error instanceof TypeError&&/failed to fetch dynamically imported module|error loading dynamically imported module|importing a module script failed/i.test(error.message);
      if(!transient||attempt===delays.length)break;
      // Even the earliest retry is outside the startup budget. Let the
      // chart mount now while this same request chain recovers in the background.
      if(attempt===0)onFirstRetry();
      await new Promise(resolve=>setTimeout(resolve,delays[attempt]));
    }
  }
  copyPending=false;
}
// Bound the first wait even on a hanging connection. A late response may
// improve future replies, but must never re-run a study or replay a command.
let copyTimer;
await new Promise((resolve,reject)=>{
  copyTimer=setTimeout(resolve,300);
  loadReadingCopy(resolve).then(resolve,reject);
});
clearTimeout(copyTimer);

const reasons={
  ready:['eligible','uygun'],trend:['mixed structure','yapı karışık'],range:['no range','yatay bant yok'],
  'no-sweep':['no reclaim','süpürme teyitsiz'],'trigger-side':['passed trigger','tetik geçildi'],
  distance:['too far','tetik uzak'],'wide-stop':['wide stop','stop mesafesi fazla'],cost:['cost or risk','maliyet veya risk'],
  room:['not enough room','hedef alanı dar'],'trend-conflict':['against trend','trende ters'],
  'stop-side':['close at or beyond the stop before entry','tetik gelmeden kapanış stop sınırında veya ötesinde'],
  'stops-only':['only stops in at least five resolved historical cases','en az beş net geçmiş sonucun tamamı stop'],
  'opposing-structure':['higher trend and swings both oppose the setup','üst zaman eğilimi ve tepe-dip yapısı birlikte ters yönde'],
  'fx-room':['less than 1.5 net reward/risk before the FX zone','ilk teyitli FX bölgesine kadar net getiri/risk 1,50 altında'],
  'structural-tie':['tied','çelişkili yapı'],volatility:['flat','oynaklık yok']
};
const reason=(id,t)=>t(...(reasons[id]??['not qualified','koşullar eksik']));
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const side=(d,t)=>d>0?t('↑ Long','↑ Long'):d<0?t('↓ Short','↓ Short'):t('Neutral','Nötr');
const round=(n,t)=>n.toFixed(2).replace('.',t('.',','));
const official=new Set(['adaptive','supported','technical']);

// Only the site's current, unexpired chart decision can supply a confirmed entry.
// A ranked research threshold is a separate, explicitly conditional drawing.
export function scenarioSelection(scan,gate){
  const hold={kind:'hold',levels:null};
  if(!gate?.ready)return hold;
  if(gate.status==='managed')return {...hold,kind:'managed'};
  if(official.has(gate.status)){
    const l=gate.levels;
    if(!l||l.management||!(gate.until>gate.now))return hold;
    const direction=Math.sign(l.target-l.entry),levels={entry:l.entry,target:l.target,stop:l.stop,direction};
    // Only metadata attached to the actual confirmed levels may be retained.
    // The separate research candidate cannot explain a confirmed chart decision.
    if(['atr','swing'].includes(l.stopBasis))levels.stopBasis=l.stopBasis;
    if(['swing','projection'].includes(l.targetBasis))levels.targetBasis=l.targetBasis;
    const ratio=netRatio(levels,scan.cost);
    if(!ratio||ratio<1||direction*(scan.last-l.stop)<=0||direction*(l.target-scan.last)<=0)return hold;
    return {kind:'confirmed',mode:gate.mode,levels,ratio};
  }
  if(gate.levels||!scan.choice||['cost-impossible','risk','gap','candle-gap','source-mismatch','ambiguous'].includes(gate.status))return hold;
  const row=scan.choice;
  if(draftBoundary(row.plan,scan.last)||!(netRatio(row.plan,scan.cost)>=1.5))return hold;
  return {kind:'conditional',mode:row.mode,levels:row.plan,ratio:row.ratio};
}

// Compare recorded data independently of the preference revision. That
// revision includes both the price data and the cost setting.
function reviewDataState(previous,current){
  if(previous.closeTime!==current.closeTime||previous.scope!==current.scope||!previous.scope)return 'unknown';
  const a=previous.scan?.window,b=current.scan?.window;
  if(Array.isArray(a)&&Array.isArray(b)&&a.length&&a.length===b.length&&
    a.every((row,i)=>validBar(row)&&validBar(b[i])&&row[0]===b[i][0])&&
    a.some((row,i)=>row.slice(1,5).some((value,k)=>value!==b[i][k+1])))return 'revised';
  return Number.isSafeInteger(previous.dataRevision)&&previous.dataRevision>=0&&
    current.dataRevision===previous.dataRevision?'same':'unknown';
}

// A review explains the delta between two analyses, not a fresh order.
export function studyReviewAnswer(previous,current,{price,time,t}){
  const a=previous.selection,b=current.selection;
  const before=a.levels,after=b.levels;
  const fresh=current.closeTime>previous.closeTime;
  const data=reviewDataState(previous,current);
  const oldScan=previous.scan,newScan=current.scan;
  const costChanged=Number.isFinite(oldScan?.cost)&&Number.isFinite(newScan?.cost)&&oldScan.cost!==newScan.cost;
  const sameEvaluation=Number.isSafeInteger(oldScan?.horizon)&&oldScan.horizon>0&&oldScan.horizon===newScan?.horizon&&
    typeof previous.levelMode==='string'&&previous.levelMode!==''&&previous.levelMode===current.levelMode;
  const costOnly=data==='same'&&costChanged&&sameEvaluation;
  const stamp=fresh?t('New close','Yeni kapanış'):data==='revised'?
    t('Same close, different recorded candles','Aynı kapanış, kaynak mum kaydı farklı'):t('Same close','Aynı kapanış');
  const header=t('Rechecked','Yeniden kontrol ettim')+' · '+stamp;
  const columns=[
    ['entry',t('Entry threshold','Giriş eşiği')],['stop','SL'],['target','TP'],
  ];
  const changes=before&&after?columns.flatMap(([key,label])=>{
    if(![before[key],after[key]].every(Number.isFinite))return [];
    const old=price(before[key]),next=price(after[key]);
    return old===next?[]:[label+' '+old+' → '+next];
  }):[];
  let verdict;
  if(!after&&current.audit?.status==='cancelled')verdict=t(
    'No new entry. The cancelled draft is not a signal in the opposite direction.',
    'Yeni giriş yok. İptal edilen taslak ters yönde sinyal değildir.');
  else if(!after)verdict=before?t('Previous plan no longer qualifies. Do not treat its levels as current.',
    'Önceki plan artık koşulları karşılamıyor. Eski seviyeler güncel değil.'):t('Still no qualifying entry.','Hâlâ koşulları karşılayan giriş yok.');
  else if(costOnly&&!before)verdict=t('A setup qualifies under the updated settings. No new market confirmation.',
    'Güncellenen ayarla bir taslak koşulları karşılıyor. Yeni piyasa teyidi yok.');
  else if(!before)verdict=t('A new scenario appeared. Its confirmation status is below.','Yeni bir senaryo oluştu. Teyit durumu aşağıda.');
  else if(before.direction!==after.direction)verdict=costOnly?
    t('The recalculation selected a different direction; this is not a market reversal.',
      'Yeniden hesaplama farklı yön seçti. Bu, piyasada yön değişimi teyidi değil.'):
    t('Direction reversed. The other direction was evaluated separately; do not use the old levels.',
      'Yön değişti. Ters yön ayrı değerlendirildi; eski seviyeleri kullanma.');
  else if(a.mode!==b.mode)verdict=t('Same direction, different setup.','Yön aynı, senaryo değişti.');
  else if(changes.length)verdict=t('Same direction, revised levels.','Yön aynı, seviyeler değişti.');
  else verdict=t('Direction and displayed levels unchanged.','Yön ve görünen seviyeler aynı.');
  if(!costOnly&&before&&after&&a.kind!==b.kind)verdict+=' '+(b.kind==='confirmed'?
    t('The current chart now confirms it.','Güncel grafik teyit veriyor.'):
    t('The confirmation is no longer valid.','Teyit artık geçerli değil.'));
  const step=Number(current.period)*60;
  const validCloseTimes=Number.isFinite(step)&&step>0&&
    [previous.closeTime,current.closeTime].every(Number.isFinite);
  const closeNote=validCloseTimes?t('Candle close: ','Mum kapanışı: ')+time(previous.closeTime+step)+
    (fresh?' → '+time(current.closeTime+step):''):'';
  const settings=[];
  if(costChanged)
    settings.push(t('Cost ','Maliyet ')+round(oldScan.cost,t)+' → '+round(newScan.cost,t)+t(' bps',' baz puan'));
  if(Number.isFinite(oldScan?.horizon)&&Number.isFinite(newScan?.horizon)&&oldScan.horizon!==newScan.horizon)
    settings.push(t('Evaluation window ','Değerlendirme süresi ')+oldScan.horizon+' → '+newScan.horizon+t(' bars',' mum'));
  return {
    text:[header,auditCopy(current.audit,step,{time,t}),costOnly?t(
      'The closed candle data is unchanged. The recorded cost assumption changed; no new trigger or drawing.',
      'Kapanmış mum verisi aynı; maliyet varsayımı değişti. Yeni tetik veya çizim yok.'):
      costChanged&&!fresh?t('The cost assumption also changed. This is not a new candle confirmation.',
        'Maliyet varsayımı da değişti. Bu, yeni mum teyidi değil.'):'',verdict,changes.join(' · '),!fresh?t('No new closed candle since the previous analysis.',
      'Önceki analizden beri yeni mum kapanmadı.'):''].filter(Boolean).join('\n'),
    details:[closeNote,...settings].filter(Boolean).join('\n'),
    costOnly,
  };
}

const hardGateReasons={
  'cost-impossible':['The target does not cover risk after estimated costs.','Hedef, maliyet varsayımına göre riski karşılamıyor.'],
  risk:['The chart risk rules did not pass.','Grafiğin risk koşulları karşılanmadı.'],
  gap:['The data needed for an entry has a gap.','Giriş için gereken veride boşluk var.'],
  'candle-gap':['Continuity of the required closed candles was not verified.','Gereken kapanmış mumların kesintisiz olduğu doğrulanmadı.'],
  'source-mismatch':['The required candles do not match the chart source.','Gereken mumlar grafik kaynağıyla eşleşmiyor.'],
  ambiguous:['The chart could not verify a clear entry decision.','Grafik net bir giriş kararı doğrulayamadı.']
};

function studyHoldReason(s,t,gateStatus){
  if(Object.hasOwn(hardGateReasons,gateStatus))return t(...hardGateReasons[gateStatus]);
  if(!s.choice&&!s.split){
    const losses=s.rows?.find(row=>row.reason==='stops-only');
    if(losses)return ruleName(losses.mode,t)+' · '+losses.past.stop+t(' stops, no targets in resolved cases',' stop, net sonuçlarda hedef yok');
    const veto=s.rows?.find(row=>['opposing-structure','fx-room','stop-side'].includes(row.reason));
    if(veto)return ruleName(veto.mode,t)+' · '+reason(veto.reason,t);
  }
  if(s.split)return t('Opposing setups scored too closely.','İki yönün puanları birbirine çok yakın.');
  const bias=s.trace?.find(r=>r.trend)?.trend??0;
  const blocked=bias&&s.trace.find(r=>r.mode===(bias<0?'push-down':'push-up'));
  if(blocked?.reason&&blocked.reason!=='ready')return reason(blocked.reason,t);
  // A neutral chart may still have one common exclusion. Never choose a
  // direction (or invent a trigger price) to explain that exclusion.
  const filtered=Array.isArray(s.rows)?s.rows.filter(r=>r.score===null):[];
  const common=filtered[0]?.reason;
  return common&&Object.hasOwn(reasons,common)&&common!=='ready'&&filtered.every(r=>r.reason===common)?
    reason(common,t):'';
}

export function studyFreshnessAnswer(study,{period,scope,revision,key,ready,lastClosed,gateNote,t}){
  const step=Number(study?.period)*60;
  if(!study?.symbol||!study?.provider||!Number.isSafeInteger(step)||step<=0||
    !Number.isSafeInteger(study.closeTime)||study.closeTime<=0||study.scan?.at!==study.closeTime+step||
    ![study.scope,study.revision,study.key,scope,revision,key].every(value=>typeof value==='string'&&value.length>0)||
    !Number.isSafeInteger(Number(period))||Number(period)<=0||typeof ready!=='boolean')
    return t('I could not verify the saved plan state.','Kayıtlı planın durumunu doğrulayamadım.');
  const result=[study.symbol+' · '+study.period+t('m',' dk')+' · '+study.provider],reasons=[];
  const samePeriod=String(period)===String(study.period);
  if(!samePeriod)reasons.push(t('The displayed interval differs: ','Görüntülenen zaman dilimi farklı: ')+
    study.period+t('m',' dk')+' → '+period+t('m',' dk'));
  if(samePeriod&&Number.isSafeInteger(lastClosed)&&lastClosed>0&&lastClosed!==study.closeTime){
    reasons.push(lastClosed>study.closeTime?
      t('There is a later verified closed candle.','Sonraki doğrulanmış mum kapanışı mevcut.'):
      t('The loaded closed history ends earlier than the saved plan.','Yüklü kapanmış geçmiş, kayıtlı plandan önce bitiyor.'));
  }
  if(study.scope!==scope)reasons.push(t('The chart identity differs from the saved plan.','Grafik kapsamı kayıtlı plandan farklı.'));
  if(study.revision!==revision)reasons.push(t('The recorded data or settings revision differs.',
    'Kayıtlı veri ya da ayar revizyonu farklı.'));
  if(study.key!==key)reasons.push(t('The checked decision state differs.','Kontrol edilen karar durumu farklı.'));
  if(!ready)reasons.push(t('Current chart readiness is not verified.','Grafiğin güncel veriye hazır olduğu doğrulanmadı.')+
    (gateNote?' '+gateNote:''));
  if(reasons.length)result.push(t('Observed differences or blockers:','Gözlenen farklar veya engeller:'),...reasons.map(x=>'• '+x));
  else result.push(t('No difference requiring a past-reference label was found.',
    'Geçmiş referans olarak etiketlemeyi gerektiren fark bulamadım.'));
  result.push(t('This is not an entry confirmation or a new analysis.',
    'Bu, giriş teyidi veya yeni analiz değildir.'));
  return result.join('\n');
}

export function studyClosedAgeAnswer(study,bars,{now,t}){
  const step=Number(study?.period)*60,anchor=study?.closeTime;
  const invalid=()=>t('I could not verify the saved candle sequence.','Kayıtlı mum dizisini doğrulayamadım.');
  if(!study?.symbol||!study?.provider||!Number.isSafeInteger(step)||step<=0||
    !Number.isSafeInteger(anchor)||anchor<=0||study.scan?.at!==anchor+step||
    !Number.isFinite(now)||anchor+step>now||!Array.isArray(bars))return invalid();
  let found=false,last=0,count=0,gaps=0;
  for(const row of bars){
    const time=row?.[0];
    if(!Number.isSafeInteger(time)||time<=last||time>now||time>8.64e12)return invalid();
    const earlier=last;last=time;
    if(time<anchor||time+step>now)continue;
    const [,open,high,low,close]=row;
    if(![open,high,low,close].every(Number.isFinite)||high<Math.max(open,close)||low>Math.min(open,close))return invalid();
    if(time===anchor){found=true;continue;}
    if(!found)continue;
    count++;if(time-earlier!==step)gaps++;
  }
  if(!found)return t('The source candle is not in the loaded closed history; I cannot count from it.',
    'Kaynak mum yüklü kapanmış geçmişte bulunmuyor; ondan itibaren sayamam.');
  return [
    study.symbol+' · '+study.period+t('m',' dk')+' · '+study.provider,
    t('Verified loaded candle closes after the plan: ','Plandan sonraki yüklü doğrulanmış mum kapanışı: ')+count,
    gaps?t('There are gaps: ','Zaman kopukluğu var: ')+gaps+
      t('; this count is limited to loaded records, not the total elapsed candles.',
        '; bu sayı yalnız yüklü kayıtları gösterir, geçen tüm mumları değil.'):null,
    !count?t('No later closed candle is loaded.','Sonraki kapanmış mum yüklü değil.'):null,
    t('The forming candle is excluded. This is not a validity confirmation or a new analysis.',
      'Oluşan mum hariç. Bu, planın geçerlilik teyidi veya yeni analiz değildir.')
  ].filter(Boolean).join('\n');
}

export function studySourceAnswer(study,{currentPeriod,current, t}){
  const period=Number(study?.period),step=period*60,closing=study?.scan?.at,visible=Number(currentPeriod);
  if(!study||!study.symbol||!study.provider||!Number.isSafeInteger(step)||step<=0||
    !Number.isSafeInteger(study.closeTime)||study.closeTime<=0||!Number.isSafeInteger(closing)||
    closing!==study.closeTime+step||closing>8.64e12||
    !Number.isSafeInteger(visible)||visible<=0)
    return t('The source of the saved plan could not be verified.','Kayıtlı planın kaynağını doğrulayamadım.');
  const same=period===visible;
  return [
    t('Plan source: ','Planın kaynağı: ')+study.symbol+' · '+period+t('m',' dk')+' · '+study.provider,
    t('Last candle close used: ','Dayandığı son mum kapanışı: ')+new Date(closing*1000).toISOString().slice(0,16).replace('T',' ')+' UTC',
    t('Displayed interval: ','Görüntülenen zaman dilimi: ')+visible+t('m',' dk'),
    !same?t('Different interval; the saved plan is a past reference, not a new signal.',
      'Zaman dilimi farklı; kayıtlı plan geçmiş referanstır, yeni sinyal değildir.'):
      current?t('The saved plan belongs to the current chart and checked data state.',
        'Kayıtlı plan mevcut grafik ve kontrol edilmiş veri durumuna ait.'):
        t('The saved plan is a past reference; its current validity is unverified.',
          'Kayıtlı plan geçmiş referanstır; güncel geçerliliği doğrulanmadı.'),
    t('No new analysis was run.','Yeni analiz yapmadım.')
  ].join('\n');
}

// A short receipt for the saved decision, not a present trade recommendation.
export function studyRecapAnswer(study,{currentPeriod,current,price,t}){
  const step=Number(study?.period)*60,at=study?.scan?.at;
  if(!study?.symbol||!study?.provider||!Number.isSafeInteger(step)||step<=0||
    !Number.isSafeInteger(study.closeTime)||study.closeTime<=0||!Number.isSafeInteger(at)||
    at!==study.closeTime+step||at>8.64e12)
    return t('I could not verify the source of the saved summary.','Kayıtlı özetin kaynağını doğrulayamadım.');
  const h=t('Saved plan summary: ','Kayıtlı plan özeti: ')+study.symbol+' · '+study.period+t('m',' dk')+' · '+study.provider;
  const stamp=t('Source candle close: ','Kaynak mum kapanışı: ')+new Date(at*1000).toISOString().slice(0,16).replace('T',' ')+' UTC';
  const historical=String(currentPeriod)!==String(study.period)?
    t('Different chart interval. This is a past reference, not a new signal.','Grafiğin zaman dilimi farklı. Bu, geçmiş referans; yeni sinyal değil.'):
    !current?t('Past reference; current validity was not checked.','Geçmiş referans; güncel geçerliliği kontrol edilmedi.'):
      t('Saved decision; no new analysis was run.','Bu, kayıtlı karar; yeni analiz yapmadım.');
  const p=study.selection,l=p?.levels,known=['confirmed','conditional'].includes(p?.kind);
  const valid=known&&[1,-1].includes(l?.direction)&&[l.entry,l.stop,l.target].every(n=>Number.isFinite(n)&&n>0)&&
    l.direction*(l.entry-l.stop)>0&&l.direction*(l.target-l.entry)>0;
  let summary;
  if(valid)summary=[
    p.kind==='conditional'?t('Conditional draft; entry was not confirmed.','Koşullu taslak; giriş teyit edilmemişti.'):
      t('The chart recorded confirmation; this is not an executed order.','Grafik teyidi kaydedilmişti; gerçekleşen emir değil.'),
    side(l.direction,t)+' · '+t('Entry: ','Giriş: ')+price(l.entry)+' · '+t('Stop: ','Stop: ')+price(l.stop)+' · '+t('Target: ','Hedef: ')+price(l.target)
  ].join('\n');
  else if(p?.kind==='managed')summary=t('The chart was following an existing plan; no new entry levels were recorded.',
    'Grafik mevcut planı izliyordu; yeni giriş seviyesi kaydedilmedi.');
  else if(p?.kind==='hold'){
    const why=Array.isArray(study.scan.trace)?studyHoldReason(study.scan,t,study.gateStatus):'';
    summary=t('The saved decision was to wait; no qualifying levels were recorded.','Kayıtlı karar beklemekti; uygun seviye kaydedilmedi.')+(why?' '+why:'');
  }else summary=t('There is no complete, verifiable set of levels in the record.','Kayıtta doğrulanabilir bir giriş, stop ve hedef seti yok.');
  return [h,stamp,historical,summary].join('\n');
}

export function studyEvidenceAnswer(study,{t}){
  const scan=study.scan,step=Number(study.period)*60;
  if(!scan||!Number.isSafeInteger(step)||step<1||!Number.isSafeInteger(study.closeTime)||
    scan.at!==study.closeTime+step||Math.abs(scan.at)>8.64e12||
    ![scan.inputBars,scan.scanned,scan.tests,scan.skipped].every(v=>Number.isSafeInteger(v)&&v>=0)||
    scan.inputBars<24||scan.scanned<1||scan.scanned+scan.skipped!==scan.inputBars-23||scan.tests<scan.scanned)
    return t('The evidence for the previous decision could not be verified.','Önceki kararın veri dayanağını doğrulayamadım.');
  const lastClose=new Date(scan.at*1000).toISOString().slice(0,16).replace('T',' ')+' UTC';
  return [
    study.symbol+' · '+study.period+t('m',' dk')+' · '+study.provider,
    t('Last candle close used in this decision: ','Kararın dayandığı son mum kapanışı: ')+lastClose,
    scan.inputBars+t(' closed candles in the input',' kapanmış mum veri setinde')+' · '+
      scan.scanned+t(' overlapping 24-candle windows checked',' adet 24 mumluk pencere incelendi')+' · '+
      scan.tests+t(' rule checks',' kural kontrolü'),
    scan.skipped?scan.skipped+t(' windows skipped due to candle gaps.',' pencere, eksik mum nedeniyle atlandı.'):''
  ].filter(Boolean).join('\n');
}

export function studyDecisionReason(study,{price,t}){
  const s=study.scan,p=study.selection,l=p.levels;
  let detail;
  if(p.kind==='conditional'&&study.stopTouched===true){
    detail=t(
      'A stop touch was recorded before confirmation, so the draft is paused. To check its status again, recheck with a closed candle. This is not an entry confirmation.',
      'Teyitten önce stop sınırına temas kaydedildi; taslak duraklatıldı. Durumunu öğrenmek için kapanmış mumla yeniden kontrol et. Bu bir giriş teyidi değil.');
  }else if(p.kind==='conditional'&&l&&[1,-1].includes(l.direction)&&Number.isFinite(l.entry)&&l.entry>0){
    const required=p.mode==='pullback'?t('Retest and then a separate close','Geri test ve ardından ayrı bir mum kapanışı'):
      t('A candle close','Bir mum kapanışı');
    detail=t('Entry had not been confirmed. Required: ','Giriş teyit edilmemişti. Eksik koşul: ')+required+
      (l.direction>0?' > ':' < ')+price(l.entry)+'.';
    detail+=' '+triggerQualityCopy(l,t);
  }else if(p.kind==='read'){
    detail=t('The saved result was a chart reading, not an entry assessment.',
      'Kayıtlı sonuç bir grafik okumasıydı; giriş kararı vermedim.');
  }else if(p.kind==='managed'){
    detail=t('The chart was tracking an existing plan instead of proposing a new entry.',
      'Grafik, yeni giriş önermek yerine mevcut planı izliyordu.');
  }else if(p.kind==='confirmed'){
    detail=t('That analysis had a confirmed entry, not a wait decision.',
      'Bu analizde bekleme kararı yoktu; giriş teyitliydi.');
  }else{
    const why=studyHoldReason(s,t,study.gateStatus);
    detail=t('No qualifying entry was found.','Kontrollerden geçen bir giriş yoktu.')+(why?' '+why:'')+' '+
      t('No verified entry level was recorded to follow.','Takip edilecek doğrulanmış giriş seviyesi kaydedilmedi.');
  }
  return detail;
}

export function studyWaitingReason(study,{price,time,t}){
  const head=study.symbol+' · '+study.period+t('m',' dk')+' · '+study.provider;
  const stamp=t('For the decision at the last analyzed close: ','Son incelediğim kapanıştaki karar: ')+
    time(study.closeTime+Number(study.period)*60);
  return [head,stamp,studyDecisionReason(study,{price,t}),t('I only explained the saved decision; no new analysis or drawing.',
    'Yalnız kayıtlı kararı açıkladım; yeni analiz veya çizim yapmadım.')].join('\n');
}

function recordedScenarioRows(scan){
  const rows=scan?.rows;
  return Array.isArray(rows)&&rows.length===recipes.length&&
    recipes.every(([mode])=>rows.filter(row=>row?.mode===mode).length===1)&&
    rows.every(row=>row?.score===null||Number.isFinite(row?.score))?rows:null;
}

export function studyFilteredOptions(study,{t}){
  const rows=recordedScenarioRows(study.scan);
  const heading=study.symbol+' · '+study.period+t('m',' dk')+' · '+study.provider;
  if(!rows)return heading+'\n'+t('The options in the recorded comparison could not be verified.',
    'Kayıtlı karşılaştırmadaki seçenekleri doğrulayamadım.');
  const filtered=rows.filter(row=>row.score===null);
  if(!filtered.length)return heading+'\n'+t('No scenarios were filtered out in that comparison.',
    'Bu karşılaştırmada filtreden elenen senaryo yok.');
  return [heading,t('Filtered out in the last comparison: ','Son karşılaştırmada filtreden elenenler: ')+filtered.length,
    ...filtered.map(row=>ruleName(row.mode,t)+' · '+(row.reason!=='ready'&&Object.hasOwn(reasons,row.reason)?
      reason(row.reason,t):t('reason not recorded','gerekçe kayıtlı değil')))].join('\n');
}

export function studyScoredAlternatives(study,{t}){
  const scan=study.scan,rows=recordedScenarioRows(scan);
  const heading=study.symbol+' · '+study.period+t('m',' dk')+' · '+study.provider;
  const scored=rows?.filter(row=>Number.isFinite(row.score));
  if(!rows||typeof scan.split!=='boolean'||(scan.split?
    scan.choice!==null||scored.length<2:
    scored.length?scan.choice!==scored[0]:scan.choice!==null))
    return heading+'\n'+t('The recorded ranking could not be verified.','Kayıtlı sıralamayı doğrulayamadım.');
  const rest=scored.filter(row=>row!==scan.choice);
  const basis=study.selection?.kind==='confirmed'?t('The chart’s confirmed entry is separate from this ranking.',
    'Grafiğin teyitli girişi bu sıralamadan ayrı.'):'';
  const title=scan.split?t('Scores were close across opposing directions; the scan selected no winner.',
    'Zıt yönlerin puanları yakındı; tarama birinci seçmedi.'):
    rest.length?t('Scored but not selected in the last comparison: ','Son karşılaştırmada puan alıp seçilmeyenler: ')+rest.length:
    t('There were no other scored scenarios in the last comparison.','Son karşılaştırmada başka puanlı senaryo yok.');
  return [heading,title,basis,...rest.map(row=>ruleName(row.mode,t)+' · '+round(row.score,t)+t(' pts',' puan')),
    rest.length?t('Ranking points do not represent probability.','Sıralama puanları olasılık göstermez.'):''].filter(Boolean).join('\n');
}

// Compare the saved conditional threshold with its verified closing candle.
export function studyTriggerDistanceAnswer(study,row,{now,price,t}){
  const p=study.selection,l=p?.levels,s=study.scan;
  const head=study.symbol+' · '+study.period+t('m',' dk')+' · '+study.provider;
  if(p?.kind!=='conditional')return head+'\n'+t('There is no pending conditional threshold in this decision.',
    'Bu kararda bekleyen koşullu tetik yok.');
  const step=Number(study.period)*60,anchor=study.closeTime,closing=anchor+step;
  const saved=s?.window?.at(-1);
  const invalid=()=>head+'\n'+t('I could not verify the saved threshold and closing candle.',
    'Kayıtlı tetik ile kaynak mum kapanışını doğrulayamadım.');
  if(!l||![1,-1].includes(l.direction)||![l.entry,l.stop,l.target].every(n=>Number.isFinite(n)&&n>0)||
    !(l.direction*(l.entry-l.stop)>0&&l.direction*(l.target-l.entry)>0)||
    !Number.isSafeInteger(step)||step<=0||!Number.isSafeInteger(anchor)||anchor<=0||
    !Number.isSafeInteger(closing)||closing>8.64e12||s?.at!==closing||!Number.isFinite(now)||closing>now||
    !Array.isArray(row)||row.length<5||row[0]!==anchor||row[4]!==s?.last||
    !row.slice(1,5).every(n=>Number.isFinite(n)&&n>0)||
    row[2]<Math.max(row[1],row[4])||row[3]>Math.min(row[1],row[4])||
    !Array.isArray(saved)||!row.slice(0,5).every((n,i)=>saved[i]===n))return invalid();
  const remaining=l.direction*(l.entry-s.last),distance=Math.abs(remaining),multiple=distance/s.atr;
  const verdict=remaining>0?t('Distance remaining: ','Tetiğe kalan fiyat mesafesi: ')+price(distance):
    remaining===0?t('The close equals the threshold.','Kapanış tam tetik eşiğinde.'):
      t('The close is beyond the threshold by: ','Kapanış tetik eşiğini şu fiyat mesafesiyle aşmış: ')+price(distance);
  const atr=Number.isFinite(s.atr)&&s.atr>0&&Number.isFinite(multiple)?
    t('Distance in ATR: approximately ','ATR cinsinden mesafe: yaklaşık ')+round(multiple,t)+' ATR':
    t('No valid recorded ATR; ATR distance unavailable.','Geçerli kayıtlı ATR yok; ATR mesafesini doğrulayamıyorum.');
  return [head,side(l.direction,t)+' · '+t('Conditional draft','Koşullu taslak'),
    t('Source candle close: ','Kaynak mum kapanışı: ')+new Date(closing*1000).toISOString().slice(0,16).replace('T',' ')+' UTC',
    t('Close price: ','Kapanış fiyatı: ')+price(s.last)+' · '+t('Entry threshold: ','Giriş eşiği: ')+price(l.entry),
    verdict,atr,t('Threshold proximity or crossing does not confirm entry; the setup rules still apply. No new analysis was run.',
      'Eşiğe yaklaşmak veya eşiği aşmak giriş teyidi değildir; senaryonun kuralları geçerli. Yeni analiz yapmadım.')].join('\n');
}

// Interpret only the basis explicitly recorded by the corresponding model.
function levelBasisCopy(l,part,t){
  if(part==='stop')return t('Stop basis: ','Stop gerekçesi: ')+
    (l.stopBasis==='swing'?t('observed price swing (high/low).','gözlenen fiyat salınımı (tepe/dip).'):
      l.stopBasis==='atr'?t('ATR-based volatility floor.','ATR tabanlı oynaklık mesafesi.'):
      t('not recorded.','kayıtlı değil.'));
  return t('Target basis: ','Hedef gerekçesi: ')+
    (l.targetBasis==='swing'?t('observed price barrier.','gözlenen fiyat bariyeri.'):
      l.targetBasis==='projection'?t('calculated projection, not an observed price level.','hesaplanan izdüşüm; gözlenen bir fiyat seviyesi değil.'):
      t('not recorded.','kayıtlı değil.'));
}

export function studyLevelBasisAnswer(study,{part='both',price,t}){
  const p=study.selection,l=p?.levels;
  const head=study.symbol+' · '+study.period+t('m',' dk')+' · '+study.provider;
  if(!['conditional','confirmed'].includes(p?.kind)||!l||
    ![1,-1].includes(l.direction)||![l.entry,l.stop,l.target].every(n=>Number.isFinite(n)&&n>0)||
    !(l.direction*(l.entry-l.stop)>0&&l.direction*(l.target-l.entry)>0))
    return head+'\n'+t('No verified plan levels to explain.','Açıklanabilecek doğrulanmış plan seviyesi yok.');
  const parts=part==='stop'||part==='target'?[part]:['stop','target'];
  return [head,p.kind==='conditional'?t('Conditional draft; entry not confirmed.','Koşullu taslak; giriş teyit edilmedi.'):
    t('Recorded chart confirmation; not a filled order.','Kayıtlı grafik teyidi; gerçekleşen emir değil.'),
    ...parts.map(field=>(field==='stop'?'SL ':'TP ')+price(l[field])+' · '+levelBasisCopy(l,field,t)),
    t('This is the stored basis, not a new analysis.','Bu kayıtlı gerekçedir; yeni analiz yapmadım.')].join('\n');
}

// Report the recorded plan's price geometry; cost is the scan's basis-point assumption.
export function studyRiskDistanceAnswer(study,{price,t}){
  const p=study.selection,l=p?.levels;
  const head=study.symbol+' · '+study.period+t('m',' dk')+' · '+study.provider;
  const none=t('No verified entry/stop/target distances are recorded for this decision.',
    'Bu karar için doğrulanmış giriş, stop ve hedef mesafeleri yok.');
  if(!['conditional','confirmed'].includes(p?.kind)||!l||
    ![1,-1].includes(l.direction)||![l.entry,l.stop,l.target].every(n=>Number.isFinite(n)&&n>0))
    return head+'\n'+none;
  const risk=l.direction*(l.entry-l.stop),reward=l.direction*(l.target-l.entry),gross=reward/risk;
  if(!(risk>0&&reward>0&&Number.isFinite(gross)&&gross>0))
    return head+'\n'+none;
  const cost=study.scan?.cost,known=Number.isFinite(cost)&&cost>=0;
  const net=known?netRatio(l,cost):null;
  const detail=known?
    t('Recorded cost assumption: ','Kayıtlı maliyet varsayımı: ')+String(cost)+t(' basis points.',' baz puan.')+'\n'+
      (Number.isFinite(net)&&net>0?t('Net reward/risk: ','Net ödül/risk: ')+round(net,t)+'R':
        t('No positive net reward/risk is verifiable under that assumption.','Bu varsayım altında pozitif net ödül/risk doğrulanamıyor.')):
    t('No valid recorded cost; net ratio cannot be verified.','Geçerli kayıtlı maliyet yok; net oranı doğrulayamıyorum.');
  return [head,p.kind==='conditional'?t('Conditional draft; entry not confirmed.','Koşullu taslak; giriş teyit edilmedi.'):
    t('Recorded chart confirmation; not a filled order.','Kayıtlı grafik teyidi; gerçekleşen emir değil.'),
    side(l.direction,t),t('Entry–stop price distance: ','Giriş-stop fiyat mesafesi: ')+price(risk),
    t('Entry–target price distance: ','Giriş-hedef fiyat mesafesi: ')+price(reward),
    t('Gross reward/risk: ','Brüt ödül/risk: ')+round(gross,t)+'R',detail,
    t('Ratios describe levels, not probability or guaranteed profit. No new analysis was run.',
      'Oranlar seviyeleri anlatır, olasılık veya kâr garantisi değildir. Yeni analiz yapmadım.')].join('\n');
}

function triggerQualityCopy(l,t){
  const directional=l.direction===1?
    t('The candle must close above both its open and the entry threshold.','Mum hem açılışının hem giriş eşiğinin üstünde kapanmalı.'):
    t('The candle must close below both its open and the entry threshold.','Mum hem açılışının hem giriş eşiğinin altında kapanmalı.');
  const wick=t('A wick alone does not qualify.','Fitil tek başına teyit sayılmaz.');
  if(!Object.hasOwn(l,'pattern'))return [directional,wick,t('No numeric body or clearance minimum is recorded for this rule.',
    'Bu kuralda kayıtlı sayısal gövde veya kapanış payı alt sınırı yok.')].join(' ');
  if(l.ruleVersion!==scenarioRuleVersion||!Object.hasOwn(measuredPatterns,l.pattern)||
    ![l.minBody,l.minClearance].every(n=>Number.isFinite(n)&&n>0))
    return t('The recorded pattern thresholds could not be verified.','Kayıtlı formasyon eşiklerini doğrulayamadım.');
  const fmt=new Intl.NumberFormat(t('en-US','tr-TR'),{maximumSignificantDigits:8,useGrouping:false});
  return [directional,wick,t('Minimum body: ','Asgari mum gövdesi: ')+fmt.format(l.minBody)+
    t(' · Minimum close beyond trigger: ',' · Tetiği aşan asgari kapanış payı: ')+fmt.format(l.minClearance)+
    t(' (price units).',' (fiyat birimi).')].join(' ');
}

export function studyTriggerQualityAnswer(study,{t}){
  const p=study.selection,l=p?.levels;
  const head=study.symbol+' · '+study.period+t('m',' dk')+' · '+study.provider;
  if(p?.kind!=='conditional'||!l||![1,-1].includes(l.direction)||
    ![l.entry,l.stop,l.target].every(n=>Number.isFinite(n)&&n>0)||
    !(l.direction*(l.entry-l.stop)>0&&l.direction*(l.target-l.entry)>0))
    return head+'\n'+t('No verified pending conditional trigger.','Doğrulanmış, bekleyen koşullu tetik yok.');
  return [head,triggerQualityCopy(l,t),p.mode==='pullback'?
    t('A separate prior retest is required.','Önce ayrı bir mumda geri test gerekir.'):null,
    t('These are saved requirements, not confirmation from a new candle.',
      'Bunlar kayıtlı koşullar; yeni bir mum için teyit vermedim.')].filter(Boolean).join('\n');
}

export function studyInvalidation(study,{price,t}){
  const p=study.selection,l=p?.levels;
  const head=study.symbol+' · '+study.period+t('m',' dk')+' · '+study.provider;
  const stopSide=l?.direction===1?'≤':l?.direction===-1?'≥':null;
  const ordered=stopSide&&[l.entry,l.stop].every(n=>Number.isFinite(n)&&n>0)&&l.direction*(l.entry-l.stop)>0&&
    price(l.entry)!==price(l.stop);
  let detail;
  if(p?.kind==='conditional'&&ordered){
    const trigger=l.direction===1?'>':'<';
    const required=p.mode==='pullback'?t('Retest, then a separate candle close','Geri test ve ardından ayrı bir mum kapanışı'):
      t('A candle close','Bir mum kapanışı');
    detail=t('Required to confirm the draft: ','Taslağın teyit koşulu: ')+required+' '+trigger+' '+price(l.entry)+'. '+triggerQualityCopy(l,t)+'\n'+
      t('Before confirmation, a price touch at the stop invalidates the draft: ',
        'Teyitten önce fiyat stop seviyesine ulaşırsa taslak geçersiz olur: ')+stopSide+' '+price(l.stop)+'.';
    if(study.stopTouched===true)detail+='\n'+t(
      'A touch at the stop boundary was already recorded before confirmation. The draft is paused pending a closed-candle review; this is not a new confirmation.',
      'Daha önce stop sınırına temas kaydedildi. Taslak, kapanmış mumla yeniden kontrol edilene kadar duraklatıldı; bu yeni teyit değil.');
  }else if(p?.kind==='hold'){
    detail=t('There was no qualifying draft, so there is no invalidation level to show.',
      'Koşulları karşılayan taslak yoktu; gösterilecek geçersizlik seviyesi yok.');
  }else{
    detail=t('No verified pre-entry invalidation rule is recorded for this decision.',
      'Bu karar için doğrulanmış bir giriş öncesi geçersizlik kuralı kayıtlı değil.');
  }
  return head+'\n'+detail;
}

function layeredRead(base,depth,reading,heading,lens,env){
  if(!depth)return base;
  const {price,t}=env;
  const d=depthCopy(depth,env);
  const zones=d.levels.length?d.levels:[t('No repeated pivot zone found.','Tekrarlanan dönüş bölgesi bulunamadı.')];
  let lines;
  if(lens==='full'||lens==='visible'){
    lines=[heading,reading?.status,d.counts,d.continuity,d.spread,d.movement,d.split,
      d.volatility,reading?.event,reading?.live?reading.action:'',reading?.live?reading.check:'',...d.levels,
      t('Close ','Kapanış ')+price(depth.close)+(reading?' · '+reading.rsi:'')];
  }else if(lens==='reactions'){
    lines=[heading,d.counts,d.continuity,...zones,reading?.event,t('Close ','Kapanış ')+price(depth.close)];
  }else if(lens==='pace'){
    lines=[heading,d.continuity,d.movement,d.split,d.volatility||
      t('Need 26 consecutive bars and a non-zero baseline.','26 kesintisiz mum ve sıfırdan büyük eski oynaklık gerekir.'),reading?.pressure];
  }else if(!lens||lens==='trend'){
    const summary=d.continuity||d.split||(!lens?d.counts:'');
    lines=lens?[base.text,summary]:[base.text,summary,
      d.volatility||reading?.pressure,
      reading?.live&&reading.check!==reading.action?reading.check:'',
      ...d.levels.filter(Boolean).slice(0,2)];
  }else if(lens==='levels')lines=[base.text,...d.levels];
  const details=[...d.notes,base.details].filter(Boolean).join('\n');
  return {text:lines?lines.filter(Boolean).join('\n'):base.text,details};
}

// Observe the same closed prefix as the scenario. This is not a ninth
// ranking rule: its marker can neither activate a draft nor move its levels.
export function planGreyContext(rows,scan,step,now){
  if(!Array.isArray(rows)||!Array.isArray(scan?.window)||scan.window.length!==24||
     !Number.isSafeInteger(step)||step<1||!Number.isFinite(now)||!Number.isSafeInteger(scan.at)||
     scan.at>now||now-scan.at>step+120||Math.min(720,rows.length)!==scan.inputBars||
     rows.at(-1)?.[0]+step!==scan.at||rows.at(-1)?.[4]!==scan.last||
     !scan.window.every((b,i)=>validBar(b)&&b.every((v,j)=>rows.at(i-24)?.[j]===v)))return null;
  const {zones,count}=reactionZones(rows,rows.length,step,now);
  const last=rows.length-1;
  const areas=zones.map(z=>{
    let hit=null;
    if(z.touch!==null)for(let i=last;i>=z.touch;i--){
      const [,o,h,l,c]=rows[i];
      if(l>z.top||h<z.bottom)continue;
      const reached=z.lower?l<=z.mid:h>=z.mid;
      const back=z.lower?c>z.mid:c<z.mid;
      const wick=z.lower?Math.min(o,c)-l:h-Math.max(o,c);
      hit={at:rows[i][0]+step,age:last-i,mid:reached,back,wick:wick>=(h-l)*.2};
      break;
    }
    return {low:z.bottom,high:z.top,mid:z.mid,lower:z.lower,tests:z.tests,hit,
      ambiguous:!!z.ambiguous,expired:z.touch!==null&&last-z.touch>2,
      marker:z.arrow===null?null:rows[z.arrow][0]+step};
  });
  return {at:scan.at,step,count,areas};
}

function planGreyCopy(context,scan,plan,{interval,gate,price,time,t}){
  if(!context||context.at!==scan.at||context.step!==Number(interval)*60||!gate?.ready||
     ['source-mismatch','ambiguous','gap','candle-gap'].includes(gate.status))return null;
  const {areas,count,at}=context;
  const title=t('Grey zone · ','Gri bölge · ');
  if(count<12)return {text:title+t('Not enough consecutive closes: ','Ardışık kapanış yetersiz: ')+count+'/12.'};
  if(!areas.length)return {text:title+t('No active area at this close.','Bu kapanışta aktif alan yok.')};
  const levels=plan.levels;
  const lines=areas.map(z=>{
    const test=z.hit, fresh=z.marker===at, current=test?.at===at;
    const side=z.lower?t('Lower','Alt'):t('Upper','Üst');
    const direction=z.lower?1:-1;
    const barrier=levels&&direction!==levels.direction&&
      (z.lower?z.high>=levels.target&&z.low<=levels.entry:z.low<=levels.target&&z.high>=levels.entry);
    const note=barrier?t('The entry-to-target range intersects this area.','Giriş ile hedef arasında bu alan var.'):'';
    let state;
    if(z.ambiguous)state=t('Both areas touched in one candle. Order unknown.','Bir mum iki alanı da test etti. Sıra belirsiz.');
    else if(!test)state=t('Untested.','Henüz test edilmedi.');
    else if(fresh){
      const turn=z.lower?t('Upward rejection at close.','Kapanışta yukarı dönüş.'):t('Downward rejection at close.','Kapanışta aşağı dönüş.');
      state=turn+(levels?(direction===levels.direction?t(' Same direction as the plan.',' Planla aynı yönde.'):
        t(' Opposes the plan.',' Planla ters yönde.')):'');
    }else if(z.marker){
      state=current?(z.tests>1?t('Retest. No new marker.','Tekrar test. Yeni işaret yok.'):
        t('Same test. No new marker.','Aynı test sürüyor. Yeni işaret yok.')):
        t('Earlier rejection, no new marker.','Önceki dönüş. Yeni işaret yok.');
    }else state=z.expired?t('Test window closed without confirmation.','Test süresi doldu, dönüş teyit edilmedi.'):
      t('Touched, no rejection close yet.','Temas var, dönüş kapanışı yok.');
    const why=!test||z.ambiguous||z.marker===test.at?'':!test.mid?
      t('Last touch missed the midpoint.','Son temas orta çizgiye ulaşmadı.'):!test.back?
      t('No close back across the midpoint on the last touch.','Son temasta mum orta çizginin öteki tarafına dönerek kapanmadı.'):!test.wick?
      t('The rejection wick was below 20% of the range.','Dönüş fitili mum aralığının %20’sinden kısa.'):'';
    const span=[price(z.low),price(z.mid),price(z.high)];
    const bounds=new Set(span).size===3?span[0]+' – '+span[2]+t(' · Mid ',' · Orta ')+span[1]:'';
    const tests=z.tests?t('Tests: ','Test: ')+z.tests:'';
    const detail=[side,bounds,tests,test?t('Last touch: ','Son temas: ')+time(test.at):'',
      z.marker?t('Rejection close: ','Dönüş kapanışı: ')+time(z.marker):'',state,why,note].filter(Boolean).join(' · ');
    return {priority:(current?10:0)+(barrier?4:0)+(test?2:0),when:test?.at??0,
      summary:[side,state,note].filter(Boolean).join(' · '),detail};
  }).sort((a,b)=>b.priority-a.priority||b.when-a.when);
  const text=title+lines[0].summary;
  const details=[...lines.map(l=>l.detail),t('Grey areas: closed bars only. Consecutive touches count once. Not an entry confirmation.',
    'Gri alanlar: yalnız kapanmış mumlar. Art arda temaslar tek test sayılır. Giriş teyidi değildir.')].join('\n');
  return {text,details};
}

export function studyAnswer(s,p,{greyContext,symbol,interval,source,gate,price,time,t,focus,lens}){
  const evidence=contextCopy(s,focus==='read'?null:p,{price,time,t});
  if(!readingCopy){
    const note=copyPending&&Date.now()-copyStarted<10000?
      t('The detailed reading is loading. Try again in a moment.','Ayrıntılı yorum yükleniyor. Biraz sonra tekrar dene.'):
      t('The detailed reading is unavailable. Reload the page to retry.','Ayrıntılı yorum yüklenemedi. Tekrar denemek için sayfayı yenile.');
    return {text:[symbol+' · '+interval+t('m',' dk')+' · '+source,note,evidence.summary,evidence.band].filter(Boolean).join('\n'),
      details:evidence.details.filter(Boolean).join('\n')};
  }
  const {describeReading,readingAnswer}=readingCopy;
  const reading=describeReading(s,{price,time,t,interval});
  const {levels:l,kind}=p, confirmed=kind==='confirmed',name=ruleName(p.mode,t);
  const intro=symbol+' · '+interval+t('m',' dk')+' · ';
  if(focus==='read'&&reading){
    const heading=intro+t('Closed bars','Kapanmış mumlar'),env={price,time,t};
    const base=readingAnswer(s,reading,evidence,heading,source,lens,env);
    return layeredRead(base,s.depth,reading,heading,lens,env);
  }
  const summary=s.scanned+t(' windows',' pencere')+' × '+s.rows.length+t(' rules',' kural')+' · '+s.tests+t(' checks',' kontrol');
  const head=kind==='managed'?t('Manage existing plan only','Sadece mevcut planı izle'):
    l?side(l.direction,t)+' · '+(confirmed?t('Confirmed','Teyitli'):t('Conditional','Koşullu')):t('Wait','Bekle');
  const text=[intro+head];
  const bias=s.trace.find(r=>r.trend)?.trend??0;
  const tilt=bias===1?t('up','yukarı'):bias===-1?t('down','aşağı'):t('flat','yatay');
  const trendLine=t('SMA20 bias ','SMA20 eğilimi ')+tilt;
  if(l){
    const above=l.direction===1;
    const condition=(p.mode==='pullback'?t('Retest, then a separate ','Geri test, ardından ayrı bir '):'')+
      (above?t('Bullish close','Yeşil mum kapanışı'):t('Bearish close','Kırmızı mum kapanışı'));
    text.push(name+' · '+t('Net reward/risk ','Net getiri/risk ')+round(p.ratio,t));
    const facts=[trendLine];
    const ctx=s.context;
    if(ctx?.higher)facts.push(ctx.higher.minutes+t('m ',' dk ')+(ctx.higher.trend===0?t('flat','yatay'):
      ctx.higher.trend===l.direction?t('aligned','uyumlu'):t('opposed','ters')));
    if(ctx?.structure)facts.push(ctx.structure===l.direction?t('swings aligned','tepe-dip uyumlu'):t('swings opposed','tepe-dip ters'));
    if(!confirmed)facts.push(round(s.choice.distance,t)+t(' ATR to trigger',' ATR mesafe'));
    text.push(facts.join(' · '));
    text.push((confirmed?t('Entry ','Giriş '):t('Entry test · ','Giriş koşulu · ')+condition+(above?' > ':' < '))+price(l.entry));
    text.push((confirmed?'':t('Scenario · ','Taslak · '))+'TP '+price(l.target)+'   SL '+price(l.stop));
    if(!confirmed){
      text.push(t('Unconfirmed: a wick through the entry threshold is not enough.',
        'Teyit bekleniyor: giriş eşiğini fitille aşmak yeterli değil.'));
      text.push(t('A stop touch invalidates the draft before confirmation: price ','Teyitten önce SL’ye temas taslağı geçersiz kılar: fiyat ')+
        (above?'≤ ':'≥ ')+price(l.stop)+t('.',' olursa.'));
      const h=s.choice.past,n=h.hit+h.stop;
      text.push(t('Base rule history · ','Kural geçmişi · ')+(n?
        h.hit+t(' targets, ',' hedef, ')+h.stop+t(' stops',' stop'):t('no clear outcomes','net sonuç yok'))+
        (n<5?t(' · insufficient evidence',' · örnek yetersiz'):h.net<=0?t(' · net result not positive',' · toplam net sonuç pozitif değil'):''));
    }
    else text.push(t('Valid until ','Geçerlilik sonu ')+time(gate.until));
  }else{
    text.push(kind==='managed'?t('No new entry.','Yeni giriş yok.'):s.split?
      t('Opposing setups scored too closely.','İki yönün puanları birbirine çok yakın.'):
      t('No qualifying entry after the checks.','Kontrollerden geçen bir giriş yok.'));
    const why=kind==='hold'&&(!s.split||Object.hasOwn(hardGateReasons,gate.status))?studyHoldReason(s,t,gate.status):'';
    text.push(trendLine+(why?' · '+why:''));
    // A market observation is not an entry. Keep levels out of the answer
    // when the decision has no qualified setup.
    const watchable=!s.split&&!['gap','candle-gap','source-mismatch','ambiguous'].includes(gate.status);
    const condition=watchable&&reading?.live&&(reading.check||reading.action);
    if(condition&&kind!=='managed')text.push(t('Watching · ','Takip koşulu · ')+condition);
    if(kind!=='managed')text.push(t('No entry, stop or target issued.','Giriş, stop veya hedef vermedim.'));
  }
  const planLines=text.length;
  const grey=focus!=='read'&&planGreyCopy(greyContext,s,p,{interval,gate,price,time,t});
  if(grey)text.push(grey.text);
  if(evidence.risks.length)text.push(t('Risk · ','Risk · ')+evidence.risks[0]);
  if(reading&&l&&focus!=='fx'){
    if(s.reading.bias==='mixed'&&!evidence.risks.length)
      text.push(t('Conflict · ','Çelişki · ')+reading.direction);
    else if(s.reading.recent?.phase==='lost'||s.reading.event==='both')
      text.push(s.reading.event==='both'?reading.event:reading.action);
  }
  if(focus==='fx'){
    const fx=s.context?.fx;
    if(l&&fx){
      const breaks=fx.levels.filter(z=>{const ev=fx.channels?.[z.scope];
        return z.confirmed&&['broken','held'].includes(ev?.phase)&&z.role===(ev.side==='up'?'roof':'floor');});
      const opposite=breaks.some(z=>(z.role==='roof'?1:-1)!==l.direction);
      const mixed=opposite&&breaks.some(z=>(z.role==='roof'?1:-1)===l.direction);
      const comment=mixed?t('Main and local FX breaks disagree.','Ana ve ara FX kırılımları ters yönde.'):
        opposite?t('An FX break opposes this direction.','Bu yöne ters bir FX kırılımı var.'):
        breaks.length?t('FX break in the same direction.','FX kırılımı aynı yönde.'):
        t('No independent FX break confirmation.','FX kırılım teyidi yok.');
      text.push(comment);
    }
    text.push(...(evidence.fx.length?evidence.fx:[t('No measurable FX band.','Ölçülebilir FX bandı yok.')]));
  }
  if(focus==='explain'){
    if(l&&!confirmed)text.push(t('Selected · ','Seçilen · ')+ruleName(s.choice.mode,t)+' · '+round(s.choice.score,t)+t(' pts',' puan'));
    if(confirmed)text.push(t('The chart model confirmed this entry independently of the ranking.','Girişi grafik modeli teyit etti. Sıralama ayrı hesaplanır.'));
    text.push(evidence.summary,evidence.band);
    const other=l&&s.rows.find(r=>r.direction===-l.direction&&r.score!==null);
    if(l)text.push(other?t('Opposite setup · ','Ters senaryo · ')+ruleName(other.mode,t)+' · '+round(other.score,t)+t(' pts',' puan'):
      t('No opposing setup passed the filters.','Ters yönde filtreleri geçen senaryo yok.'));
  }
  text.push(summary);
  const details=[source+' · '+time(s.at),gate.note,
    t('Last close ','Son kapanış ')+price(s.last)+' · ATR 14 '+price(s.atr),
    t('Cost ','Maliyet ')+s.cost+t(' bps',' baz puan')+' · '+s.horizon+t(' bars forward',' mum izleme')+
      (s.skipped?t(' · skipped gaps ',' · kesintili pencere ')+s.skipped:'')];
  if(grey?.details)details.push(grey.details);
  details.push(...evidence.details);
  if(!l&&s.low&&s.high)details.push(t('20-bar range ','20 mumluk bant ')+price(s.low[3])+' – '+price(s.high[2]));
  if(reading)details.push(...reading.details.filter(line=>!details.includes(line)));
  if(focus==='read'){
    return {text:[intro+t('Closed bars','Kapanmış mumlar'),evidence.summary,evidence.band,
      evidence.details[2],...evidence.fx].filter(Boolean).join('\n'),details:details.join('\n')};
  }
  if(confirmed){
    details.push(t('Confirmed levels come from the chart model. The comparison below is separate.',
      'Teyitli seviyeler grafik modelinden gelir. Aşağıdaki karşılaştırma ayrı bir çalışmadır.'));
    details.push(levelBasisCopy(l,'stop',t)+' · '+levelBasisCopy(l,'target',t));
  }
  else if(l){
    const c=s.choice,dir=c.trend>0?t('up','yukarı'):c.trend<0?t('down','aşağı'):t('flat','yatay');
    details.push(t('Highest eligible score · SMA20 ','En yüksek uygun puan · SMA20 ')+dir+
      t(' · distance ',' · tetiğe ')+round(c.distance,t)+' ATR');
    details.push(levelBasisCopy(l,'stop',t)+' · '+levelBasisCopy(l,'target',t));
    details.push(t('A close in the proposed direction is required. Touching SL first cancels the idea.',
      'Kapanış önerilen yönde olmalı. Önce SL görülürse taslak geçersiz olur.'));
    details.push(t('Same rule and direction · ','Aynı kural ve yön · ')+c.past.tested+t(' windows · ',' pencere · ')+
      c.past.miss+t(' untriggered · ',' tetiksiz · ')+c.past.unclear+t(' inconclusive · ',' belirsiz · ')+c.past.open+t(' open',' açık'));
    if(c.past.hit+c.past.stop<5)details.push(t('Fewer than five clear historical outcomes. History added no weight.',
      'Beşten az net geçmiş sonuç var. Geçmişe puan vermedim.'));
    details.push(triggerQualityCopy(l,t));
  }
  details.push(t('I exclude a draft if every resolved case for that rule and direction hit the stop, with at least five such cases.',
    'Aynı kural ve yönde en az beş net sonuç varsa ve hepsi stopla bittiyse taslağı elerim.'));
  details.push(t('Ranking uses net reward/risk, trend, pressure, distance, structure and a capped historical contribution. Scores are not probabilities.',
    'Puanlama net getiri/risk, eğilim, mum baskısı, mesafe, yapı ve sınırlı geçmiş katkısını kullanır. Puanlar olasılık göstermez.'));
  details.push(t('Draft filters · stop on the wrong side of the close, opposing swings plus higher trend, or less than 1.5 net reward/risk before a confirmed FX zone.',
    'Taslak eleme ölçütleri · kapanışın stop sınırına ulaşması, üst eğilimle tepe-dip yapısının birlikte ters olması veya teyitli FX bölgesine kadar net getiri/riskin 1,50 altında kalması.'));
  details.push(t('Research penalties · opposing higher trend 0.16, swing conflict 0.08, confirmed FX zone on path 0.20. History evaluates base rules.',
    'Puan kesintisi · ters üst eğilim 0,16, ters tepe ve dip yapısı 0,08, hedef yolunda çok temaslı FX bölgesi 0,20. Geçmiş testler temel kuralları ölçer.'));
  for(const row of s.rows){
    const label=ruleName(row.mode,t),hist=row.past;
    details.push(label+' · '+(row.score===null?reason(row.reason,t):
      side(row.direction,t)+' · '+round(row.score,t)+t(' pts',' puan')+
      (row.friction?.penalty?t(' (penalty ',' (kesinti ')+round(row.friction.penalty,t)+')':'')+
      (hist.tested?' · TP '+hist.hit+' / SL '+hist.stop+t(' · inconclusive ',' · belirsiz ')+hist.unclear+
       t(' · open ',' · açık ')+hist.open+t(' · untriggered ',' · tetiksiz ')+hist.miss:t(' · no completed sample',' · tamamlanmış örnek yok'))));
  }
  details.push(t('Past tests use disjoint forward windows for each rule and side. No order was submitted. Results are not guaranteed.',
    'Her kural ve yön için çakışmayan izleme aralıkları kullanıldı. Emir gönderilmedi. Geçmiş sonuçlar geleceği garanti etmez.'));
  if(l&&(focus==='explain'||focus==='fx')){
    // Keep calculation details and all levels available without repeating the whole card.
    const compact=[text[0],...text.slice(planLines,-1)];
    if(focus==='explain')compact.splice(1,0,trendLine+' · '+t('Net reward/risk ','Net getiri/risk ')+round(p.ratio,t));
    return {text:compact.join('\n'),details:[...text.slice(1,planLines),summary,...details].filter(Boolean).join('\n')};
  }
  return {text:text.join('\n'),details:details.filter(Boolean).join('\n')};
}

const ink='#7be6df',mint='#4bd3a7',rose='#ff798a',gold='#f2c47c',panel='#171d20';
function tag(c,x,y,label,color,max){
  c.save();c.font='600 11px system-ui';c.textBaseline='middle';c.textAlign='left';
  const w=Math.min(max,c.measureText(label).width+16);
  c.beginPath();c.roundRect(x,y-10,w,20,5);c.fillStyle=panel;c.fill();
  c.strokeStyle=color+'75';c.lineWidth=1;c.stroke();
  c.fillStyle=color;c.fillText(label,x+8,y+.5,Math.max(1,w-16));c.restore();
}
function cursor(c,x,y,L,T,R,B){
  c.save();c.translate(clamp(x,L+2,R-15),clamp(y,T+2,B-19));
  c.fillStyle='#b4fff7';c.shadowColor=ink;c.shadowBlur=9;
  c.beginPath();c.moveTo(0,0);c.lineTo(14,7);c.lineTo(8,9);c.lineTo(5,16);c.closePath();c.fill();
  c.shadowBlur=0;c.lineWidth=1;c.strokeStyle='#103037';c.stroke();
  c.restore();
}
function stroke(c,x,y,x2,y2,color,dash=[]){
  c.beginPath();c.setLineDash(dash);c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.stroke();c.setLineDash([]);
}
export function scenarioFrame(ms,motion,scan,tour=false,full=false){
  const n=scan.trace.length,read=scan.context?980:0,range=1050+read,compare=range+(scan.reading?(tour?1450:780):0);
  if(tour&&ms>=compare){
    const pause=full&&scan.depth?1900:0;
    if(motion&&ms<compare+pause)return {phase:'depth',fraction:(ms-compare)/pause};
    if(motion&&scan.reading?.recent&&ms<compare+pause+1300)
      return {phase:'range',retest:true,fraction:(ms-compare-pause)/1300};
    return {phase:'done',fraction:1};
  }
  const duration=scan.reading?345:440;
  if(!motion||ms>=compare+n*duration+1320)return {phase:'done',fraction:1};
  if(ms<1050)return {phase:'candles',fraction:ms/1050};
  if(ms<range)return {phase:'context',fraction:(ms-1050)/read};
  if(ms<compare)return {phase:'range',fraction:(ms-range)/(compare-range)};
  const index=Math.floor((ms-compare)/duration);
  if(index<n)return {phase:'rule',row:scan.trace[index],index,fraction:((ms-compare)%duration)/duration};
  return {phase:'levels',fraction:(ms-compare-n*duration)/1320};
}
function evidencePass(c,ctx,bars,x,y,t,box,f){
  const [L,T,R,B]=box,width=R-L;
  const start=bars[0][0],line=ctx.line.filter(p=>p[0]>=start);
  const offset=bars.findIndex(b=>b[0]===line[0]?.[0]);
  if(offset<0)return;
  const smooth=v=>v*v*(3-2*v);
  const p=smooth(clamp(f*1.45))*(line.length-1),i=Math.floor(p);
  const px=x(offset+p),py=y(line[i][1]+(line[Math.min(i+1,line.length-1)][1]-line[i][1])*(p-i));
  c.beginPath();
  for(let j=0;j<=i;j++)c.lineTo(x(offset+j),y(line[j][1]));
  c.lineTo(px,py);c.strokeStyle=ink;c.lineWidth=1.6;c.stroke();
  for(const [time,value] of [...ctx.highs,...ctx.lows]){
    const j=bars.findIndex(b=>b[0]===time);
    if(j<0||j>offset+p)continue;
    c.beginPath();c.arc(x(j),y(value),3.3,0,Math.PI*2);c.strokeStyle=gold;c.stroke();
  }
  const progress=smooth(clamp((f-.45)/.5));
  const zones=ctx.fx?.levels??[];
  for(const z of zones){
    const top=y(Math.max(z.price,z.inner)),bottom=y(Math.min(z.price,z.inner));
    if(top>B||bottom<T)continue;
    const color=z.role==='roof'?rose:mint;
    const from=x(Math.max(0,bars.findIndex(b=>b[0]>=z.start))),end=from+(R-from)*progress;
    c.fillStyle=color+'22';c.fillRect(from,top,end-from,Math.max(1,bottom-top));
    stroke(c,from,y(z.price),end,y(z.price),color,z.confirmed?[]:[3,4]);
  }
  cursor(c,px,py,L,T,R,B);
  tag(c,L+7,T+16,progress&&zones.length?t('FX · price zones','FX · fiyat bölgeleri'):t('SMA20 · swing points','SMA20 · dönüş noktaları'),ink,width-14);
}
// Compare against the twenty PREVIOUS candles, using their exact anchors.
// Only project real, visible bars. Do not interpolate an unseen future price.
// Walk the horizontal level from the historical extreme to the break and
// later retest. Never move the anchor to a newer high/low in this sequence.
function walkBreak(c,scan,bars,x,y,t,price,box,f){
  const b=scan.reading?.recent;
  if(!b)return false;
  const [L,T,R,B]=box,step=scan.at-scan.window.at(-1)[0];
  const index=when=>bars.findIndex(bar=>bar[0]+step===when);
  const start=bars.findIndex(bar=>bar[0]===b.anchor);
  const first=index(b.at),level=y(b.level);
  if(first<0||level<=T||level>=B)return false;
  const at=b.ended??b.tested;
  const finish=at?index(at):bars.length-1;
  if(finish<first)return false;
  const pos=f<.48?clamp(f/.48):clamp((f-.48)/.52);
  const u=pos*pos*(3-2*pos);
  const left=start>=0?x(start):L,broken=x(first);
  const dest=f<.48?left+(broken-left)*u:broken+(x(finish)-broken)*u;
  stroke(c,left,level,dest,level,gold,[4,3]);
  if(f>=.48){
    const v=y(bars[first][4]);
    stroke(c,broken,level,broken,v,ink);
    c.beginPath();c.arc(broken,v,3,0,Math.PI*2);c.strokeStyle=ink;c.stroke();
  }
  if(f>.90&&at){
    c.beginPath();c.arc(x(finish),level,4,0,Math.PI*2);c.strokeStyle=gold;c.stroke();
  }
  const label=f<.48?t('Break','Kırılım'):b.phase==='lost'?t('Lost','Korunmadı'):
    b.phase==='edge'?t('On edge','Sınırda'):b.phase==='held'?t('Retest held','Geri test tuttu'):
    b.phase==='reclaimed'?t('Reclaimed','Geri alındı'):t('Waiting for retest','Geri test bekleniyor');
  tag(c,L+7,T+16,label+' · '+price(b.level),gold,R-L-14);
  cursor(c,dest,level,L,T,R,B);
  return true;
}
function rangePass(c,scan,bars,x,y,t,price,box,f){
  const {band,candle,at}=scan.reading;
  const [L,T,R,B]=box,width=R-L;
  const close=bars.findIndex(b=>b[0]===scan.window.at(-1)[0]);
  if(close<0||!Number.isFinite(at))return false;
  const u=clamp(f*1.5),ease=u*u*(3-2*u),end=x(close);
  const rise=scan.context.breakSide;
  for(const [value,time,colour] of [[band.high,band.highAt,rose],[band.low,band.lowAt,mint]]){
    const v=y(value),i=bars.findIndex(b=>b[0]===time);
    if(v<T||v>B||time>bars[close][0])continue;
    const start=i>=0?x(i):L;
    const dest=start+(end-start)*ease;
    stroke(c,start,v,dest,v,colour,[4,3]);
    if(i>=0){c.beginPath();c.arc(start,v,3,0,Math.PI*2);c.strokeStyle=colour;c.stroke();}
    if(v>T+40&&v<B-12&&Math.abs(y(band.high)-y(band.low))>26&&dest-start>70)
      tag(c,clamp(start,L+4,R-90),v,price(value),colour,Math.min(102,dest-start));
  }
  const cur=y(candle.close);
  if(cur>=T&&cur<=B){
    stroke(c,end,T+30,end,B,ink+'55',[3,4]);
    c.beginPath();c.arc(end,cur,4+2*Math.sin(f*Math.PI),0,Math.PI*2);c.strokeStyle=ink;c.stroke();
    cursor(c,end,cur,L,T,R,B);
  }
  const state=rise===1?t('Above','Üstünde'):rise===-1?t('Below','Altında'):
    scan.reading.event==='edge'?t('On edge','Sınırda'):t('Inside','İçinde');
  tag(c,L+7,T+16,t('Prior 20 · ','Önceki 20 mum · ')+state,ink,width-14);
  return true;
}
// The pointer retraces real chart coordinates. No generated candles, DOM
// clicks, order actions or hypothetical future price paths.
// This pass annotates the measured band. Draw dots only for matching
// pivot timestamps actually inside the plot. Never shift the viewport.
function paintDepth(c,d,bars,x,y,box,t,price,f){
  const [L,T,R,B]=box;
  if(!d||bars.at(-1)?.[0]+d.step!==d.to)return false;
  const options=d.zones.filter(z=>y(z.hi)>=T&&y(z.lo)<=B);
  if(!options.length){
    tag(c,L+7,T+16,d.n+t(' bars · ',' mum · ')+price(d.low)+' – '+price(d.high),ink,R-L-14);
    return true;
  }
  const track=clamp(f)*options.length;
  const i=Math.min(options.length-1,Math.floor(track)),z=options[i];
  const color=z.side>0?rose:mint;
  const points=z.hits.map(([at,value])=>[bars.findIndex(b=>b[0]===at),value]).filter(([k])=>k>=0);
  const start=z.hits[0][0]<bars[0][0]?L:x(points[0]?.[0]??0);
  const u=clamp((track-i)*1.3),dest=start+(x(bars.length-1)-start)*u*u*(3-2*u);
  const centre=y((z.lo+z.hi)/2);
  c.fillStyle=color+'23';c.fillRect(start,y(z.hi),dest-start,Math.max(1,y(z.lo)-y(z.hi)));
  stroke(c,start,centre,dest,centre,color,[4,3]);
  for(const [k,p] of points){
    if(x(k)>dest)continue;
    c.beginPath();c.arc(x(k),y(p),3.4,0,Math.PI*2);c.strokeStyle=color;c.stroke();
  }
  cursor(c,dest,centre,L,T,R,B);
  const label=z.side>0?t('Resistance','Direnç'):t('Support','Destek');
  tag(c,L+7,T+16,label+' · '+z.hits.length+t(' pivots',' dönüş')+' · '+price(z.lo)+
    (price(z.lo)===price(z.hi)?'':' – '+price(z.hi)),color,R-L-14);
  return true;
}
export function paintScenario(c,study,{box,bars,x,y,t,price}){
  const [L,T,R,B]=box, {scan,selection,frame}=study;
  if(!bars.length||!selection||!frame||R-L<130||B-T<110)return false;
  const {phase,fraction:f,row}=frame, l=selection.levels;
  const width=R-L,first=Math.max(0,bars.length-24),left=x(first),end=R-8;
  c.save();c.beginPath();c.rect(L,T,width,B-T);c.clip();c.lineWidth=1.3;
  if(study.stopTouched){
    tag(c,L+7,T+16,t('Stop touched · wait for close','Stopa temas · kapanışı bekle'),gold,width-14);
  }else if(phase==='candles'){
    const from=Math.max(0,bars.findIndex(b=>b[0]>=scan.samples[0][0]));
    const pos=from+f*(bars.length-1-from),k=Math.floor(pos);
    const y1=y(bars[k][4]),y2=y(bars[Math.min(k+1,bars.length-1)][4]);
    const px=x(pos),py=y1+(pos-k)*(y2-y1);
    c.beginPath();
    for(let i=from;i<=k;i++)c.lineTo(x(i),y(bars[i][4]));
    c.lineTo(px,py);c.strokeStyle=ink+'a8';c.stroke();
    stroke(c,px,T,px,B,ink+'60',[3,4]);
    cursor(c,px,py,L,T,R,B);
    tag(c,L+7,T+16,t('Close review','Kapanışlar')+' · '+(k-from+1)+' / '+(bars.length-from),ink,width-14);
  }else if(phase==='context'){
    evidencePass(c,scan.context,bars,x,y,t,box,f);
  }else if(phase==='depth'){
    const drawn=paintDepth(c,scan.depth,bars,x,y,box,t,price,f);
    c.restore();return drawn;
  }else if(phase==='range'||(study.tour&&phase==='done')){
    const drawn=frame.retest&&walkBreak(c,scan,bars,x,y,t,price,box,f)||
      rangePass(c,scan,bars,x,y,t,price,box,frame.retest||phase==='done'?1:f);
    c.restore();return drawn;
  }else if(phase==='rule'){
    const d=row.direction||1,field=d===1?2:3;
    const count=row.mode.startsWith('push')?6:row.mode.startsWith('sweep')?1:24;
    const tail=bars.slice(-count),pivot=tail.reduce((a,b)=>d*(b[field]-a[field])>=0?b:a);
    const start=x(bars.indexOf(pivot)),sy=y(pivot[field]);
    const level=row.plan?.entry, valid=Number.isFinite(level)&&level>=scan.low[3]-4*scan.atr&&level<=scan.high[2]+4*scan.atr;
    const py=valid?y(level):sy, tx=Math.min(start,left+width*.16);
    const color=row.reason==='ready'?ink:gold;
    const u=clamp((f-.24)/.76),progress=u*u*(3-2*u);
    for(let k=0;k<scan.trace.length;k++){
      const unit=(width-14)/scan.trace.length;
      c.fillStyle=k>frame.index?'#ffffff22':scan.trace[k].reason==='ready'?mint:gold;
      c.fillRect(L+7+unit*k,T+31,(unit-3)*(k===frame.index?f:1),2);
    }
    c.beginPath();c.arc(start,sy,3.5,0,Math.PI*2);c.fillStyle=color;c.fill();
    stroke(c,start,sy,tx,py,color+'88',[2,3]);
    const dest=tx+(end-tx)*progress;
    stroke(c,tx,py,dest,py,color,[5,3]);
    cursor(c,f<.24?start+(tx-start)*f/.24:dest,f<.24?sy+(py-sy)*f/.24:py,L,T,R,B);
    tag(c,L+7,T+16,(frame.index+1)+'/'+scan.trace.length+'   '+ruleName(row.mode,t)+' · '+reason(row.reason,t),color,width-14);
  }else{
    const conditional=selection.kind==='conditional';
    const levels=l?[[l.entry,conditional?t('Trigger','Tetik'):t('Entry','Giriş'),conditional?gold:ink],
      [l.stop,'SL',rose],[l.target,'TP',mint]]:[[scan.high[2],t('High','Tepe'),gold],[scan.low[3],t('Low','Dip'),ink]];
    const start=Math.max(L+5,Math.min(left,R-width*.45));
    const tags=[];
    // Reveal each line first; the corresponding risk/reward band then
    // fades in and the label follows. Keep the final/static plot identical.
    const stages=levels.map((_,i)=>clamp(f*levels.length-i));
    if(l){
      for(const [i,[p,,color]] of levels.entries()){
        if(!i)continue;
        const set=clamp((stages[i]-.78)/.22);
        if(!set)continue;
        const a=clamp(y(l.entry),T,B),b=clamp(y(p),T,B);
        c.save();c.globalAlpha*=set*set*(3-2*set);
        c.fillStyle=color+'14';c.fillRect(start,Math.min(a,b),end-start,Math.abs(a-b));c.restore();
      }
    }
    for(const [i,[p,label,color]] of levels.entries()){
      const step=stages[i],amount=clamp(step/.78);
      if(!amount)continue;
      const glide=amount*amount*(3-2*amount);
      const real=y(p),v=clamp(real,T+2,B-2),dest=start+(end-start)*glide;
      if(v===real)stroke(c,start,v,dest,v,color,study.reference||conditional||!l?[5,4]:[]);
      if(amount<1){
        cursor(c,dest,v,L,T,R,B);
        c.beginPath();c.arc(dest,v,3+amount*6,0,Math.PI*2);c.strokeStyle=color+'99';c.stroke();
      }
      const arrow=real<T?'↑ ':real>B?'↓ ':'';
      if(step===1)tags.push({v,label:arrow+label+'  '+price(p),color});
    }
    const floor=T+44;
    tags.sort((a,b)=>a.v-b.v);
    let prior=floor-23;
    for(const [i,item] of tags.entries()){
      const yy=clamp(item.v,prior+23,B-12-23*(tags.length-i-1));prior=yy;
      const tx=Math.max(L+4,end-Math.min(width-12,135));
      if(Math.abs(yy-item.v)>2)stroke(c,tx-10,item.v,tx,yy,item.color);
      tag(c,tx,yy,item.label,item.color,end-tx);
    }
    const title=study.reference?study.period+t('m · Prior plan · Unverified',' dk · Önceki plan · Teyitsiz'):l?side(l.direction,t)+' · '+(conditional?t('Conditional','Koşullu'):t('Confirmed','Teyitli')):t('Wait · 20 bars','Bekle · 20 mum');
    tag(c,L+7,T+16,title,l&&!conditional&&!study.reference?ink:gold,Math.max(100,width-18));
  }
  c.restore();return true;
}

// An independent return envelope. Each point uses exactly 20 closes ending
// at that point, including the confirmed close; no centered/future samples.
// Recompute locally so dropping an older bar cannot shift a historical label.
function returnEnvelope(rows){
  const points=[];
  for(let i=Math.max(19,rows.length-72);i<rows.length;i++){
    const block=rows.slice(i-19,i+1),anchor=block[0][4];
    const mid=anchor+block.reduce((s,b)=>s+(b[4]-anchor)/20,0);
    const sigma=Math.sqrt(block.reduce((s,b)=>s+(b[4]-mid)**2/20,0));
    const hi=mid+2*sigma,lo=mid-2*sigma,hiInner=mid+1.5*sigma,loInner=mid-1.5*sigma;
    if(!(Number.isFinite(hi)&&hi>hiInner&&hiInner>mid&&mid>loInner&&loInner>lo&&lo>0))continue;
    points.push({at:rows[i][0],mid,hi,lo,hiInner,loInner});
  }
  return points;
}

// A distance comparison at the return close, never a fill, target or P&L.
function returnGeometry(follow,sweep,point){
  if(!point||!sweep||point.at!==follow.at)return null;
  const up=follow.id==='sweep-return-up';
  const wick=sweep[up?3:2],opposite=up?point.hi:point.lo;
  const risk=up?follow.price-wick:wick-follow.price;
  const room=up?opposite-follow.price:follow.price-opposite;
  const ratio=room/risk;
  if(!(risk>0&&room>0&&Number.isFinite(ratio)&&ratio>0))return null;
  return {wick,opposite,ratio};
}

function returnRatio(item,price){
  const g=item.geometry;
  if(!g||!Number.isFinite(g.ratio)||g.ratio<=0||price(item.price)===price(g.wick)||
     price(item.price)===price(g.opposite))return '';
  return g.ratio<.01?'<0.01':g.ratio>=1000?'≥1000':g.ratio.toFixed(2);
}

// A compact, closed-candle-only analysis overlay. Anchors are UTC candle
// opens and genuine prices; no data is written back to the chart or plans.
export function buildAnalysisMarkup(scan,rows,marks=[],{returnBands=false}={}){
  const tail=scan?.window?.at(-1),step=scan?.at-tail?.[0],run=scan?.context?.run;
  if(!Number.isSafeInteger(step)||step<=0||!Number.isInteger(run)||run<24||
    !Array.isArray(rows)||rows.at(-1)?.[0]!==tail[0]||!scan?.reading?.band)return null;
  const from=Math.max(0,rows.length-Math.min(run,720)),verified=rows.slice(from);
  if(verified.length<24||verified.some((b,i)=>!validBar(b)||b[3]<=0||
    !Number.isSafeInteger(b[0])||i>0&&b[0]-verified[i-1][0]!==step))return null;
  const index=new Map(verified.map((b,i)=>[b[0],i+from]));
  const current=verified.at(-1)[0],band=scan.reading.band,out=[];
  function line(id,at,end,p,tagAt=end){
    const first=rows[index.get(at)],endBar=rows[index.get(end)];
    if(!first||!endBar||end<at||!index.has(tagAt)||!Number.isFinite(p)||p<=0)return;
    if(!id.startsWith('range')&&out.some(s=>s.price===p&&s.kind==='line'))return;
    out.push({id,kind:'line',at,end,tagAt,price:p});
  }
  function pin(id,at,p,level=p){
    const b=rows[index.get(at)];
    if(!b||!Number.isFinite(p)||p<b[3]||p>b[2])return;
    out.push({id,kind:'pin',at,end:at,tagAt:at,price:p,level});
  }

  // Reuse the confirmed FX zone prices and the exact chart-period
  // wick timestamps supplied by the FX reader; never re-fit or guess.
  const fx=scan.context.fx, levels=fx?.levels??[];
  function fxBoundary(z){
    if(!z?.confirmed||!['roof','floor'].includes(z.role)||!Array.isArray(z.wicks))return null;
    const field=z.role==='roof'?2:3;
    const at=z.wicks.find(time=>rows[index.get(time)]?.[field]===z.price);
    return at===undefined?null:{z,at};
  }
  const last=verified.at(-1),previous=verified.at(-2),close=last[4];
  const nearest={};
  const evidence=[];
  for(const role of ['floor','roof']){
    const sign=role==='roof'?1:-1;
    const found=levels.filter(z=>z.role===role).map(fxBoundary).filter(Boolean)
      .filter(({z})=>Number.isFinite(z.inner)&&sign*(z.price-close)>=0&&sign*(z.price-z.inner)>=0)
      .map(q=>({...q,distance:Math.max(0,sign*(q.z.inner-close))}))
      .sort((a,b)=>a.distance-b.distance||
        Math.abs(a.z.price-close)-Math.abs(b.z.price-close)||
        (b.z.touches??0)-(a.z.touches??0)||
        Number(b.z.scope==='sub')-Number(a.z.scope==='sub'))[0];
    if(!found)continue;
    const {z,at,distance}=found;
    const id=role==='roof'?'fx-roof':'fx-floor';
    nearest[role]={z,at};
    line(id,at,current,z.price,current);
    const entry=out.at(-1);
    if(entry?.id===id&&z.inner!==z.price)entry.inner=z.inner;
    evidence.push({role,scope:z.scope,touches:z.touches??z.wicks.length,distance});
    const low=Math.min(z.inner,z.price),high=Math.max(z.inner,z.price);
    const overlap=b=>b[3]<=high&&b[2]>=low;
    if(overlap(last)&&!overlap(previous)&&sign*(last[4]-z.price)<=0)
      pin(role==='roof'?'resistance-tested':'support-tested',current,last[4],z.price);
  }

  // Historical tests, breaks and failures remain tied to the exact FX
  // boundary they happened at, even if a different zone is now nearest.
  for(const scope of ['sub','main']){
    const event=fx?.channels?.[scope],side=event?.side;
    const d=side==='up'?1:side==='down'?-1:0;
    const boundary=fxBoundary(levels.find(z=>z.scope===scope&&z.role===(d>0?'roof':'floor')));
    if(!boundary||!d)continue;
    const edge=boundary.z.price;
    function hit(closeAt,kind){
      const at=closeAt-step,b=rows[index.get(at)];
      if(!b)return;
      const price=kind==='fx-test'?edge:b[4];
      const confirmed=kind==='fx-test'?b[3]<=edge&&b[2]>=edge&&d*(b[4]-edge)>0:
        kind==='fx-fail'?d*(b[4]-edge)<=0:d*(b[4]-edge)>0;
      if(confirmed)pin(kind,at,price,edge);
    }
    if(event.phase==='returned'){
      hit(event.returnAt,'fx-fail');hit(event.retestAt,'fx-test');
    }else{
      hit(event.retestAt,'fx-test');hit(event.breakAt,'fx-break');
    }
  }

  // Select the most recent provable BOS/CHoCH and FVG. Validate the
  // underlying actual candles and never copy an analysis mark blindly.
  const recent=marks.filter(m=>Array.isArray(m)).slice().reverse();
  const structure=recent.map(m=>({m,p:describeBreakEvidence(m,rows,step)}))
    .find(({m,p})=>p&&m[3]>=from&&m[5]>=rows.length-25);
  if(structure){
    const {m,p}=structure;
    line(p.kind+(p.side==='up'?'-up':'-down'),rows[m[3]][0],rows[m[5]][0],p.level);
  }
  const breakout=scan.reading.recent;
  if(breakout){
    const stamp=breakout.at-step,first=rows[index.get(breakout.anchor)],b=rows[index.get(stamp)];
    if(first&&b&&(breakout.direction===1?first[2]===breakout.level&&b[4]>breakout.level:
      breakout.direction===-1&&first[3]===breakout.level&&b[4]<breakout.level)){
      const end=[breakout.ended,breakout.tested,breakout.at].find(x=>index.has(x-step))-step;
      line(breakout.direction===1?'break-up':'break-down',breakout.anchor,end,breakout.level,stamp);
      if(index.has(breakout.tested-step))pin('retest',breakout.tested-step,breakout.level);
      const failure=rows[index.get(breakout.ended-step)];
      if(failure&&breakout.phase==='lost')pin('failed-break',failure[0],failure[4],breakout.level);
      else if(!breakout.ended&&index.get(stamp)-from>=20){
        // A range-width projection is contextual, not a trade recommendation.
        const previous=rows.slice(index.get(stamp)-20,index.get(stamp));
        const span=Math.max(...previous.map(v=>v[2]))-Math.min(...previous.map(v=>v[3]));
        const target=breakout.level+breakout.direction*span;
        const observed=rows.slice(index.get(stamp));
        if(span>0&&target>0&&observed.every(v=>breakout.direction*(target-v[breakout.direction>0?2:3])>0))
          line('measured-target',stamp,current,target);
      }
    }
  }
  for(const [id,field,time,p] of [['range-high',2,band.highAt,band.high],['range-low',3,band.lowAt,band.low]]){
    if(rows[index.get(time)]?.[field]===p)line(id,time,current,p,time);
  }
  // Match the reference's 100-bar breakout label only when more than
  // 100 real preceding closed candles exist on THIS chart's interval.
  for(let i=verified.length-1;i>=Math.max(100,verified.length-13);i--){
    const prior=verified.slice(i-100,i),b=verified[i];
    const high=Math.max(...prior.map(x=>x[2])),low=Math.min(...prior.map(x=>x[3]));
    if(b[4]<=high||prior.at(-1)[4]>high)continue;
    pin('high-100',b[0],b[4],high);
    const target=high+(high-low);
    if(target>high)line('measured-target',b[0],current,target);
    for(const next of verified.slice(i+1)){
      const failed=next[4]<=high,hit=target>high&&next[2]>=target;
      if(failed&&hit){pin('ambiguous-exit',next[0],next[4],high);break;}
      if(failed){pin('failed-break',next[0],next[4],high);break;}
      if(hit){pin('target-touched',next[0],target,target);break;}
    }
    break;
  }
  const fvg=recent.map(m=>({m,p:describeFvgEvidence(m,rows,step)}))
    .find(({m,p})=>p?.complete&&p.touch!=='far-edge'&&p.touch!=='unknown'&&m[3]>=rows.length-26&&m[3]>=from);
  if(fvg){
    const {m,p}=fvg,at=rows[m[3]+2][0];
    out.push({id:p.side==='up'?'fvg-up':'fvg-down',kind:'zone',at,end:current,tagAt:at,price:m[1],low:m[4]});
  }
  // In a quiet range, mark the recent confirmed swing in addition to both extremes.
  if(out.length<4){
    const s=[scan.context.highs?.at(-1),scan.context.lows?.at(-1)].filter(Boolean).sort((a,b)=>b[0]-a[0]);
    for(const [time,p] of s){
      if(out.length>=5)break;
      if(!out.some(m=>m.at===time&&m.price===p))pin(rows[index.get(time)]?.[2]===p?'swing-high':'swing-low',time,p);
    }
  }
  // Recalculate the price-based zones from this exact closed-candle proof,
  // not from arbitrary incoming marks. Keep the same formation and terminal
  // timestamps as the native layer, without replacing established FX zones.
  const lifecycleZones=liquidityZones(verified,step);
  // Historical follow-through is a separate observation, not a direction
  // forecast. An overlapping FX band suppresses duplicate fill, not evidence.
  // No later search for a favourable close, no gap or two-sided sweep.
  let follow=null;
  for(const z of lifecycleZones){
    if(z.state!=='swept'||!Number.isInteger(z.end)||z.end+1<verified.length-24||
       z.end+1>=verified.length||z.twoSided)continue;
    const swept=verified[z.end],bar=verified[z.end+1],high=z.side==='high';
    if(bar[1]<swept[3]||bar[1]>swept[2]||(follow&&follow.at>=bar[0]))continue;
    const threshold=high?swept[3]:swept[2];
    const accepted=high?bar[2]<z.bottom&&bar[4]<bar[1]&&bar[4]<threshold:
      bar[3]>z.top&&bar[4]>bar[1]&&bar[4]>threshold;
    if(!accepted)continue;
    follow={id:high?'sweep-return-down':'sweep-return-up',kind:'pin',
      at:bar[0],end:bar[0],tagAt:bar[0],confirmedAt:bar[0]+step,price:bar[4],threshold};
  }
  // Preserve the established FX footprint by showing this study only on
  // explicit requests or for an independently confirmed return.
  const points=returnBands||follow?returnEnvelope(verified):[];
  const bands=points.some((p,i)=>i>0&&p.at-points[i-1].at===step)?points:null;
  if(follow){
    const sweep=rows[index.get(follow.at)-1];
    const geometry=returnGeometry(follow,sweep,points.find(b=>b.at===follow.at));
    if(geometry)follow.geometry=geometry;
  }
  const zones=lifecycleZones.filter(z=>
    (z.end===null||z.end>=verified.length-24)&&
    !Object.values(nearest).some(({z:fx})=>
      z.bottom<=Math.max(fx.inner,fx.price)&&z.top>=Math.min(fx.inner,fx.price)));
  const distance=z=>Math.max(0,z.bottom-close,close-z.top);
  const chosen={};
  for(const [role,side] of [['floor','low'],['roof','high']]){
    const z=zones.filter(z=>z.side===side).sort((a,b)=>
      Number(a.end!==null)-Number(b.end!==null)||distance(a)-distance(b)||b.formed-a.formed)[0];
    if(!z)continue;
    const end=z.end??verified.length-1;
    const tag=z.end??z.visits.at(-1)??z.formed;
    chosen[role]={id:side==='high'?'eqh':'eql',kind:'zone',state:z.state,
      at:verified[z.formed][0],end:verified[end][0],tagAt:verified[tag][0],
      price:z.top,low:z.bottom};
  }
  const lines=['floor','roof'].flatMap(role=>{
    const id=nearest[role]?'fx-'+role:'range-'+(role==='floor'?'low':'high');
    return !nearest[role]&&chosen[role]?[chosen[role]]:out.filter(m=>m.id===id).slice(0,1);
  });
  // If an FX boundary already occupies that side, expose at most one recent
  // lifecycle zone that does not overlap it. A quiet formed zone can wait.
  const lifecycle=Object.values(chosen).filter(item=>!lines.includes(item)&&
    item.state!=='formed'&&item.tagAt>=verified[Math.max(0,verified.length-24)][0])
    .sort((a,b)=>b.tagAt-a.tagAt)[0];

  const highlighted=new Set(['high-100','target-touched','ambiguous-exit']);
  const pins=out.filter(m=>m.kind==='pin');
  if(follow)pins.push(follow);
  const score=m=>highlighted.has(m.id)?4:m.id.endsWith('fail')||m.id==='failed-break'?3:
    m.id.startsWith('fx-')?2:m===follow?1:0;
  pins.sort((a,b)=>score(b)-score(a)||b.at-a.at);
  // For a structure event without an existing event tag, expose its
  // confirmed candle rather than adding a third line.
  for(const item of out.filter(m=>m.kind==='line'&&/^(BOS|CHoCH|break-)/.test(m.id))){
    const b=rows[index.get(item.tagAt)];
    if(b&&!pins.some(p=>p.at===b[0]))pins.push({...item,kind:'pin',at:b[0],end:b[0],price:b[4],level:item.price});
  }
  const distinctPins=pins.filter((p,i,a)=>a.findIndex(q=>q.at===p.at)===i);
  const protectedPins=distinctPins.slice(0,2).filter(p=>highlighted.has(p.id)||p.id==='failed-break'||p.id==='fx-fail');
  const extra=lifecycle&&protectedPins.length<2?[lifecycle]:[];
  const items=[...lines,...extra,...distinctPins.slice(0,Math.min(2,4-lines.length-extra.length))];
  const details=[...out.slice(0,10),...Object.values(chosen)];
  if(follow)details.push(follow);
  return items.length?{items,details,bands,bandCadence:step,proof:verified.map(b=>b.slice(0,5)),evidence,asOf:current+step}:null;
}

export function analysisMarkupCopy(item,_t,price){
  // Candle-attached event labels remain English. Price levels and zones
  // use Turkish so the chart matches the requested mixed-language layout.
  const eventLabel=({
    'sweep-return-down':'EQH Return ↓','sweep-return-up':'EQL Return ↑',
    'range-high':'Range High','range-low':'Range Low',
    'break-up':'Breakout ↑','break-down':'Breakout ↓','retest':'Level Tested',
    'fx-roof':'Near Resistance','fx-floor':'Near Support',
    'fx-test':'Level Tested','fx-break':'Confirmed Breakout','fx-fail':'Failed Breakout',
    'resistance-tested':'Resistance Tested','support-tested':'Support Tested',
    'failed-break':'Failed Breakout','measured-target':'Measured Target',
    'high-100':'100-bar High Breakout','target-touched':'Target Reached',
    'ambiguous-exit':'Both Levels Touched',
    'BOS-up':'BOS ↑','BOS-down':'BOS ↓','CHoCH-up':'CHoCH ↑','CHoCH-down':'CHoCH ↓',
    'fvg-up':'FVG ↑','fvg-down':'FVG ↓','swing-high':'Swing High','swing-low':'Swing Low'
  })[item.id]??'Chart Event';
  const levelLabel=({'range-high':'Bant tepesi','range-low':'Bant dibi','fx-roof':'Yakın direnç',
    'fx-floor':'Yakın destek','measured-target':'Ölçülen hedef','break-up':'Yukarı kırılım','break-down':'Aşağı kırılım',
    'fvg-up':'Yükseliş FVG','fvg-down':'Düşüş FVG','BOS-up':'BOS ↑','BOS-down':'BOS ↓',
    'CHoCH-up':'CHoCH ↑','CHoCH-down':'CHoCH ↓'})[item.id]??'Grafik seviyesi';
  const zoneLabel=item.id==='eqh'||item.id==='eql'?
    item.id.toUpperCase()+({formed:'',retested:' · Retest',swept:' · Sweep',broken:' · Breakout'}[item.state]??''):null;
  const label=zoneLabel??(item.kind==='pin'?eventLabel:levelLabel);
  const start=item.kind==='zone'?item.low:Number.isFinite(item.inner)?Math.min(item.inner,item.price):null;
  const end=Number.isFinite(item.inner)?Math.max(item.inner,item.price):item.level??item.price;
  const ratio=returnRatio(item,price);
  return label+' · '+(start!==null?price(start)+'–':'')+price(end)+(ratio?' · R:R 1:'+ratio:'');
}
const markupLabelStart=.80;
const markupFits=([L,T,R,B])=>R-L>=130&&B-T>=110;

// Only the paint pass may yield a duplicate to a guided band. Never prune
// saved layers, active right-edge extensions, or clipped/partial geometry.
export function overlapsGuidedLiquidity(mark,markup,{box,bars,x,y,firstVisible,progress=1}){
  const [kind,top,label,start,low,end]=mark;
  if(kind!=='liquidity'||!Number.isInteger(start)||!Number.isInteger(end)||end<=start||
    !Number.isFinite(top)||!Number.isFinite(low)||top<=low||!markup?.items?.length||
    !box||!markupFits(box)||!bars?.length||!Number.isFinite(progress))return false;
  const from=start-firstVisible,to=end-firstVisible;
  if(from<0||to>=bars.length||!bars[from]||!bars[to])return false;
  const [L,T,R,B]=box,left=x(from),right=x(to),upper=y(top),lower=y(low);
  // Native fill has a minimum width of 4 px, guided fill 1 px in each axis.
  if(!(left>=L&&right<=R&&right-left>=4&&upper>=T&&lower<=B&&lower-upper>=1))return false;
  return markup.items.some((item,i)=>{
    if(progress*markup.items.length-i<markupLabelStart||item.kind!=='zone'||
      !['eqh','eql'].includes(item.id)||!['swept','broken'].includes(item.state))return false;
    return label===item.id.toUpperCase()+(item.state==='swept'?' · Sweep':' · Breakout')&&
      item.price===top&&item.low===low&&item.at===bars[from][0]&&
      item.end===bars[to][0]&&item.tagAt===item.end;
  });
}
function paintReturnEnvelope(c,bands,lookup,x,y,progress,cadence){
  if(!bands?.length||!(progress>0))return;
  const visible=bands.filter(p=>lookup.has(p.at));
  const end=(visible.length-1)*clamp(progress/.75);
  c.save();
  c.lineWidth=1;
  for(let i=1;i<visible.length&&i-1<end;i++){
    const a=visible[i-1],b=visible[i],from=lookup.get(a.at),to=lookup.get(b.at);
    if(to!==from+1||b.at-a.at!==cadence)continue;
    const f=clamp(end-i+1),x0=x(from),x1=x0+(x(to)-x0)*f;
    if(!Number.isFinite(x0)||!Number.isFinite(x1)||x1<=x0)continue;
    const start=key=>y(a[key]),finish=key=>start(key)+(y(b[key])-start(key))*f;
    for(const [outside,inside,color] of [['hi','hiInner','#f47e90'],['lo','loInner','#54d3ac']]){
      const p=start(outside),q=finish(outside),r=finish(inside),s=start(inside);
      if(![p,q,r,s].every(Number.isFinite))continue;
      c.fillStyle=color+'24';c.beginPath();c.moveTo(x0,p);c.lineTo(x1,q);
      c.lineTo(x1,r);c.lineTo(x0,s);c.closePath();c.fill();
      stroke(c,x0,p,x1,q,color+'ad');
      stroke(c,x0,s,x1,r,color+'72');
    }
    const u=start('mid'),v=finish('mid');
    if(Number.isFinite(u)&&Number.isFinite(v))stroke(c,x0,u,x1,v,'#f0c96e');
  }
  c.restore();
}

export function paintAnalysisMarkup(c,markup,{box,bars,x,y,t,price,progress=1,showBands=true}){
  if(!markup?.items?.length||!bars?.length||!box)return 0;
  const [L,T,R,B]=box;
  if(!markupFits(box))return 0;
  const lookup=new Map(bars.map((b,i)=>[b[0],i])),available=[];
  c.save();c.beginPath();c.rect(L,T,R-L,B-T);c.clip();c.lineWidth=1.3;
  if(showBands)paintReturnEnvelope(c,markup.bands,lookup,x,y,progress,markup.bandCadence);
  for(const [i,item] of markup.items.entries()){
    const p=clamp(progress*markup.items.length-i);
    if(!p||item.end<bars[0][0]||item.at>bars.at(-1)[0])continue;
    const source=lookup.get(item.at),target=lookup.get(item.end),labelAt=lookup.get(item.tagAt);
    const x0=source===undefined?L:x(source),x1=target===undefined?R-5:x(target),v=y(item.price);
    if(!Number.isFinite(v)||v<T||v>B)continue;
    const color=item.id==='eqh'||item.id==='eql'?'#a8afb9':/(?:down|high)$/.test(item.id)?rose:/(?:up|low)$/.test(item.id)?mint:gold;
    const u=clamp(p/.79),ease=u*u*(3-2*u),head=x0+(Math.max(x0,x1)-x0)*ease;
    if(item.kind==='zone'){
      const lower=clamp(y(item.low),T,B);
      c.fillStyle=color+'24';c.fillRect(x0,v,Math.max(1,head-x0),Math.max(1,lower-v));
      stroke(c,x0,lower,head,lower,color,[3,3]);
    }
    if(Number.isFinite(item.inner)){
      const inner=clamp(y(item.inner),T,B);
      c.fillStyle='#bb477935';c.fillRect(x0,Math.min(v,inner),Math.max(1,head-x0),Math.max(1,Math.abs(v-inner)));
    }
    if(item.kind!=='pin')stroke(c,x0,v,head,v,color,item.id.startsWith('range')?[5,4]:[]);
    if(source!==undefined){
      c.fillStyle=item.kind==='pin'?(/fail|ambiguous/.test(item.id)?'#ec86c3':'#79dbf9'):color;c.beginPath();
      if(item.kind==='pin'){
        const up=/(?:up|break$|100$|touched$)/.test(item.id)&&item.id!=='failed-break';
        const direction=up?1:-1;
        const returning=item.id.startsWith('sweep-return-');
        if(returning)c.fillStyle='#c4ccd6';
        const size=returning?ease:1;
        c.moveTo(x0,v);c.lineTo(x0-4*size,v+direction*7*size);c.lineTo(x0+4*size,v+direction*7*size);c.closePath();
      }else c.arc(x0,v,2.8,0,Math.PI*2);
      c.fill();
    }
    if(p<1&&u<1)cursor(c,head,v,L,T,R,B);
    if(p>=markupLabelStart){
      const ratio=returnRatio(item,price),text=analysisMarkupCopy(item,t,price);
      // Reserve the label for the event and ratio, keep prices in Details.
      const copy=ratio?text.split(' · ')[0]+' · R:R 1:'+ratio:text;
      available.push({x:labelAt===undefined?head:x(labelAt),v,copy,color});
    }
  }
  // Pack labels at their real anchors and use short leaders to avoid overlap.
  const labels=[];
  const labelWidth=Math.min(207,R-L-14);
  for(const entry of available){
    const labelX=clamp(entry.x+6,L+5,R-labelWidth-5);
    const near=labels.filter(last=>Math.abs(last.x-labelX)<labelWidth);
    let py=clamp(entry.v-15,T+12,B-12);
    for(const delta of [0,-22,22,-44,44,-66,66]){
      const candidate=clamp(entry.v-15+delta,T+12,B-12);
      if(near.every(last=>Math.abs(last.y-candidate)>=22)){py=candidate;break;}
    }
    if(near.some(last=>Math.abs(last.y-py)<21))continue;
    stroke(c,entry.x,entry.v,labelX,py,entry.color+'75');
    c.save();c.font='650 12px system-ui';c.textAlign='left';c.textBaseline='middle';
    c.lineJoin='round';c.lineWidth=3;c.strokeStyle='#13171cf2';c.fillStyle='#f5f7fa';
    c.strokeText(entry.copy,labelX,py,labelWidth);c.fillText(entry.copy,labelX,py,labelWidth);c.restore();
    labels.push({x:labelX,y:py});
  }
  c.restore();
  return labels.length;
}
