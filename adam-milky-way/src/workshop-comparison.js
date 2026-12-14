import {reviewCostContext} from './review-settings.js?v=99278';

const same=(a,b,keys)=>keys.every(key=>a?.[key]===b?.[key]);
const validHash=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);
const countsKeys=['target','stop','open','ambiguous','gap','untriggered'];
const modeSet=new Set(['breakout','pullback','range-up','range-down']);
export const workshopModes=Object.freeze([...modeSet]);
const namedMode=(value,primary)=>modeSet.has(value)&&value!==primary?value:'';
export const optionalWorkshopMode=namedMode;
const freezes=o=>{
  if(o&&typeof o==='object'&&!Object.isFrozen(o)){for(const v of Object.values(o))freezes(v);Object.freeze(o);}
  return o;
};
const quotes=(a,b)=>same(a,b,['symbol','provider','broker','intervalMinutes','timestampBasis']);
const costs=(a,b)=>same(a,b,['total','split','spread','fee','slippage','specified']);
const dates=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((value,i)=>value===b[i]);
const periodMatch=(a,b)=>Boolean(a&&b&&a.candles===b.candles&&dates(a.dates,b.dates));
function snapshotPeriod(p){
  const n=x=>Number.isSafeInteger(x)&&x>=0?x:0;
  return {dates:p.dates.slice(),candles:n(p.candles),total:n(p.total),resolved:n(p.resolved),unresolved:n(p.unresolvable),
    counts:Object.fromEntries(countsKeys.map(key=>[key,n(p.counts?.[key])])),
    meanNet:Number.isFinite(p.meanNet)?p.meanNet:null,drawdown:Number.isFinite(p.maxDrawdown)?p.maxDrawdown:null};
}
function sharedResolvedWindows(a,b){
  const seen=new Set();
  const key=r=>Number.isFinite(r?.netR)&&Number.isSafeInteger(r.start)&&Number.isSafeInteger(r.finish)&&r.finish>=r.start?
    r.start+':'+r.finish:null;
  for(const r of Array.isArray(a)?a:[]){const id=key(r);if(id)seen.add(id);}
  let total=0;
  for(const r of Array.isArray(b)?b:[]){const id=key(r);if(id&&seen.delete(id))total++;}
  return total;
}
// Identical input is verified with a candle hash and the normalized assumptions.
// Models are not ranked and no return is filled in when a case cannot be resolved.
export function compareWorkshopReports(a,b){
  const x=a?.input,y=b?.input,s=a?.settings,t=b?.settings,e=a?.periods,f=b?.periods;
  if(!a||!b||!namedMode(t?.mode,s?.mode)||!modeSet.has(s?.mode)||!a.version||!a.ruleVersion||
    a.version!==b.version||a.ruleVersion!==b.ruleVersion||
    !x||!y||!validHash(x.sha256)||x.sha256!==y.sha256||!dates(x.dates,y.dates)||
    !same(x,y,['candles','cap','replayCutoff'])||!quotes(a.source,b.source)||
    !same(s,t,['horizon','cadence','lookback','splitEarlierPercent','outcomeWindows','riskUnit'])||
    !costs(s?.cost,t?.cost)||!periodMatch(e?.earlier,f?.earlier)||!periodMatch(e?.later,f?.later))return null;
  const leg=report=>({mode:report.settings.mode,earlier:snapshotPeriod(report.periods.earlier),later:snapshotPeriod(report.periods.later)});
  const first=leg(a),second=leg(b);
  return freezes({
    schema:'adam-workshop-comparison-1',createdAt:a.createdAt,ruleVersion:a.ruleVersion,
    source:{...a.source},input:{...x,dates:x.dates.slice()},
    settings:{horizon:s.horizon,splitEarlierPercent:s.splitEarlierPercent,cost:{...s.cost}},
    first,second,sharedResolvedLater:sharedResolvedWindows(e.later.cases,f.later.cases),
    smallLaterSample:Math.min(first.later.resolved,second.later.resolved)<20,
  });
}

export function mountWorkshopPairControls(host,onChange,doc=host.ownerDocument){
  const wrapper=doc.createElement('label'),label=doc.createElement('span'),select=doc.createElement('select');
  wrapper.className='workshop-pair-picker';wrapper.append(label,select);
  const save=doc.createElement('button');save.type='button';save.hidden=true;
  select.addEventListener('change',onChange);
  host.append(wrapper,save);
  let optionsStamp='';
  const option=(text,value)=>Object.assign(doc.createElement('option'),{value,textContent:text});
  return {select,save,update({primary,busy,canExport,phrase,setupName}){
    const labels=workshopModes.filter(mode=>mode!==primary).map(mode=>[setupName(mode),mode]);
    const placeholder=phrase('One scenario only','Yalnızca tek senaryo'), stamp=JSON.stringify([labels,placeholder]);
    if(stamp!==optionsStamp){
      const chosen=namedMode(select.value,primary);optionsStamp=stamp;
      select.replaceChildren(option(placeholder,''),...labels.map(([text,value])=>option(text,value)));
      select.value=chosen;
    }
    label.textContent=phrase('Second scenario (optional)','İkinci senaryo (isteğe bağlı)');
    select.disabled=busy;
    save.hidden=!canExport;save.disabled=busy;save.textContent=phrase('Download comparison (JSON)','Karşılaştırmayı indir (JSON)');
  }};
}

export function renderWorkshopPair(target,comparison,{phrase,setupName,element,time,format}){
  if(!comparison)return;
  const t=element;
  const card=t('section');
  card.className='panel workshop-pair';card.setAttribute('aria-label',phrase('Same-data scenario comparison','Aynı veride senaryo karşılaştırması'));
  const {settings,source,input,first,second}=comparison;
  const r=x=>Number.isFinite(x)?format(x)+'R':'—';
  const range=dates=>dates.length?dates.map(time).join(' → '):'—';
  card.append(t('h3',phrase('Two rules, same candles','İki senaryo, aynı mumlar')),
    t('p',[source.symbol,source.broker||source.provider,source.intervalMinutes+phrase(' min',' dk'),
      input.candles+phrase(' candles',' mum'),settings.horizon+phrase(' candle outcome window',' mum sonuç penceresi'),
      reviewCostContext(settings.cost,phrase)].join(' · ')),
    t('p',phrase('Later holdout: ','Sonraki bağımsız dönem: ')+range(first.later.dates)),
    t('p',phrase('Each rule can trigger at different times. Resolved windows shared by both rules: ',
      'Her kural farklı saatlerde tetiklenebilir. İkisinde de sonuçlanan ortak pencere: ')+comparison.sharedResolvedLater));
  const grid=t('div');grid.className='workshop-pair-grid';
  for(const leg of [first,second]){
    const n=leg.later, metrics=t('article');metrics.className='review-period';
    metrics.append(t('h4',setupName(leg.mode)),
      t('p',n.total+phrase(' setups · ',' kurulum · ')+n.resolved+phrase(' resolved · ',' sonuçlanan · ')+n.unresolved+phrase(' unknown',' sonucu belirsiz')),
      t('p',n.counts.target+phrase(' target · ',' hedef · ')+n.counts.stop+phrase(' stop · ',' stop · ')+n.counts.untriggered+phrase(' not triggered',' tetiklenmedi')),
      t('p',phrase('Resolved-case net mean: ','Sonuçlananlarda net ortalama: ')+r(n.meanNet)),
      t('p',phrase('Largest drawdown: ','En büyük düşüş: ')+r(n.drawdown)),
      t('p',phrase('Earlier period: ','Önceki dönem: ')+leg.earlier.resolved+phrase(' resolved · ',' sonuçlanan · ')+r(leg.earlier.meanNet)));
    grid.append(metrics);
  }
  card.append(grid);
  if(comparison.smallLaterSample)card.append(t('p',phrase('At least one rule has fewer than 20 resolved cases in the later period; do not pick a winner.',
    'En az bir kuralın sonraki dönemde 20’den az sonuçlanan örneği var. Bu veriyle üstün kural seçilmez.')));
  card.append(t('p',phrase('R reflects each setup’s initial stop distance, not account return. Historical results are not a forecast.',
    'R, her kurulumun kendi başlangıç stop mesafesine göre ölçülür; hesap getirisi değildir. Geçmiş sonuç tahmin değildir.')));
  target.prepend(card);
}
