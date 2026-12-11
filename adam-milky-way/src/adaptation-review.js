import {scenarioRegime,contextualScenario} from './scenario-regime.js?v=99127';
import {scenarioExecutionMath} from './scenario-execution-math.js?v=99126';

const frame={5:3600,60:14400,240:86400};
const minimum=30;
function periodEligible(cases,cost){
  let costRejected=0,confirmed=0,unresolved=0,net=0,resolved=0,targets=0;
  for(const c of cases){
    if(!Number.isFinite(c.triggerPrice)){
      // Some windows have no knowable confirmation, e.g. a gap before any
      // trigger. Count separately, not as wins/losses.
      if(['gap','ambiguous'].includes(c.outcome))unresolved++;
      continue;
    }
    confirmed++;
    const risk=scenarioExecutionMath(c,c.triggerPrice,cost);
    if(!risk?.passes){costRejected++;continue;}
    if(!Number.isFinite(c.grossR)||!(c.initialRisk>0)){unresolved++;continue;}
    const result=c.grossR-risk.cost/c.initialRisk;
    if(!Number.isFinite(result)){unresolved++;continue;}
    resolved++;targets+=Number(c.outcome==='target');net+=result;
  }
  const viable=resolved>=minimum&&unresolved/(resolved+unresolved)<.25;
  return {setups:cases.length,confirmed,costRejected,resolved,targets,unresolved,meanNet:viable?net/resolved:null};
}

export function reviewAdaptation(data,settings,collectCases){
  const minutes=settings.cadence/60,upper=frame[minutes];
  if(!upper)return null;
  if(data.length<24*upper/settings.cadence+settings.horizon)return {kind:'short',upper};
  // Cache by closed upper bucket. The next bucket and any bars after the
  // decision may exist in the archive, but cannot enter this context.
  const cached=new Map();
  const at=index=>{
    const cutoff=data[index][0]+settings.cadence,key=Math.floor(cutoff/upper)*upper;
    if(!cached.has(key))cached.set(key,scenarioRegime(data,minutes,key));
    return cached.get(key);
  };
  // Both policies require a known mode, same instrument and time range.
  // Each reserves its own nonoverlapping windows; counts need not match.
  const baseline=collectCases(data,{...settings,acceptPlan:(_plan,index)=>Boolean(at(index))}).cases;
  const adaptive=collectCases(data,{...settings,acceptPlan:(plan,index)=>contextualScenario(plan,at(index))==='matches'}).cases;
  const fixed=periodEligible(baseline,settings.cost.total),adapted=periodEligible(adaptive,settings.cost.total);
  return {kind:!cached.size?'no-setups':!Array.from(cached.values()).some(Boolean)?'no-context':
      fixed.meanNet===null||adapted.meanNet===null?'limited':'comparison',
    upper,fixed,adapted,minimum};
}

export function renderAdaptationReview(target,result,{phrase,format,element}){
  if(!result)return;
  const panel=element('details');
  panel.className='panel review-period research-method';
  panel.append(element('summary',phrase('Market adaptation test','Piyasa uyarlaması testi')));
  panel.append(element('p',phrase('Same archive and costs; compare the selected scenario type in both rules. The adaptive rule skips setups that do not fit the higher-timeframe mode. Live entries stay unchanged.',
    'Aynı arşiv ve masrafla seçili senaryo türü iki kuralla sınanır. Uyarlamalı kural üst zaman dilimine uymayan adayları atlar. Canlı giriş değişmez.')));
  if(result.kind==='no-setups'){
    panel.append(element('p',phrase('No setups of the selected type in the separate later period.',
      'Ayrı test döneminde seçili türe ait kurulum bulunmadı.')));
  }else if(['short','no-context'].includes(result.kind)){
    panel.append(element('p',phrase('Not enough consecutive higher-timeframe candles in the separate later period.',
      'Kurulumları kıyaslamak için yeterli ardışık üst zaman dilimi mumu yok.')));
  }else{
    const frame={3600:'H1',14400:'H4',86400:'D1'}[result.upper];
    panel.append(element('p',phrase('Separate later 30% · context: ','Ayrı son %30 · üst zaman dilimi: ')+frame));
    for(const [row,name] of [[result.fixed,phrase('Fixed','Sabit')],[result.adapted,phrase('Adaptive','Uyarlamalı')]]){
      panel.append(element('p',name+': '+row.setups+phrase(' setups · ',' kurulum · ')+row.costRejected+
        phrase(' cost/risk rejected · ',' masraf/risk nedeniyle elendi · ')+row.resolved+
        phrase(' resolved · ',' net sonuç · ')+row.unresolved+phrase(' unresolved · ',' belirsiz · ')+
        phrase('mean after costs: ','masraf sonrası ortalama: ')+(row.meanNet===null?'—':format(row.meanNet)+' R')));
    }
    if(result.kind==='limited')panel.append(element('p',phrase('No reliable comparison: too few clear outcomes or too much uncertainty.',
      'Güvenilir kıyas yok: net sonuç az veya belirsizlik fazla.')));
    panel.append(element('p',phrase('R is risk per setup, not account return. Neither result predicts this trade.',
      'R, kurulum başına risk birimidir; hesap getirisi değildir. Bu sonuçlar güncel işlemi tahmin etmez.')));
  }
  target.append(panel);
}
