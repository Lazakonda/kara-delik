import {readBreakoutContext} from './breakout-context.js?v=99214';
import {summarizeResearchCases} from './research-review.js?v=99896';

// Counterfactual review only. Each filter sees exactly the same pre-existing
// setup windows as its reference; skipping never creates a replacement slot.
export function auditBreakoutFilters(candles,cases,minutes,costBps){
  if(Number(minutes)!==5||!Array.isArray(candles)||!Array.isArray(cases)||!Number.isFinite(costBps))return null;
  const groups={failed:{base:[],keep:[]},session:{base:[],keep:[]}};
  const lookup=new Map(candles.map((b,i)=>[b[0],i]));
  for(const row of cases){
    if(![1,-1].includes(row?.direction)||!Number.isSafeInteger(row.anchor))continue;
    const index=lookup.get(row.anchor);
    if(index===undefined||index<2||row.start!==row.anchor+300)continue;
    const cutoff=row.anchor+300, recent=[0,1,2].map(offset=>{
      const anchor=row.anchor-offset*300;
      if(candles[index-offset]?.[0]!==anchor)return null;
      return readBreakoutContext(candles,5,cutoff-offset*300);
    });
    const [current]=recent;
    const side=row.direction===1?'up':'down';
    if(recent.every(r=>r?.bandState)){
      const bin=groups.failed;
      bin.base.push(row);
      if(!recent.some(r=>r.bandState==='returned-'+side||r.bandState==='wick-'+side||r.bandState==='two-sided'))bin.keep.push(row);
    }
    if(current?.sessionState){
      const bin=groups.session, close=candles[index][4];
      bin.base.push(row);
      if(row.direction===1?close>current.session.upper:close<current.session.lower)bin.keep.push(row);
    }
  }
  return Object.fromEntries(Object.entries(groups).map(([key,{base,keep}])=>[key,{
    unavailable:cases.length-base.length,skipped:base.length-keep.length,
    reference:summarizeResearchCases(base,costBps),filtered:summarizeResearchCases(keep,costBps),
  }]));
}

export function appendBreakoutFilterAudit(target,result,{phrase=en=>en,cost,format=String}={}){
  if(!result)return;
  const doc=target.ownerDocument,make=(tag,text)=>Object.assign(doc.createElement(tag),{textContent:text});
  const panel=make('details','');panel.className='panel review-period breakout-filter-audit';
  panel.append(make('summary',phrase('Compare 5-minute filters · later period','5 dk filtre kıyası · sonraki dönem')));
  panel.append(make('p',phrase(
    'Each filter is compared with the current rule in exactly the same original setup windows. No replacement setups. Assumed round-trip cost: ',
    'Her filtre mevcut kuralla birebir aynı kurulum pencerelerinde kıyaslanır. Atlanan yerden yeni kurulum seçilmez. Varsayılan gidiş-dönüş masrafı: ')+cost+' bp.'));
  const value=n=>Number.isFinite(n)?format(n)+'R':'—';
  const line=(name,x)=>name+': '+x.total+phrase(' setups · ',' kurulum · ')+x.resolved+phrase(' resolved · ',' sonuçlandı · ')+
    x.unresolvable+phrase(' open/unknown · ',' açık/belirsiz · ')+
    phrase('resolved-case net mean ','sonuçlananlarda net ortalama ')+value(x.meanNet)+' · '+
    phrase('resolved-case drawdown ','sonuçlananlarda düşüş ')+value(x.maxDrawdown);
  for(const [key,name] of [['failed',phrase('Avoid a recent failed or rejected break','Son 3 kapanışta sahte kırılım veya fitil reddi filtresi')],
    ['session',phrase('Close outside the UTC band','00:00–06:00 UTC bandı dışı kapanış')]]){
    const row=result[key],card=make('section','');
    card.append(make('h4',name),make('p',line(phrase('Matching reference','Eşleşen referans'),row.reference)),
      make('p',line(phrase('With filter','Filtre ile'),row.filtered)),
      make('p',row.skipped+phrase(' skipped by filter · ',' filtreyle atlandı · ')+row.unavailable+
        phrase(' not comparable', ' kıyaslanamadı')));
    if(Math.min(row.reference.resolved,row.filtered.resolved)<20)
      card.append(make('p',phrase('Too few resolved cases to judge the filter.','Filtreyi değerlendirmek için sonuçlanan örnek yetersiz.')));
    panel.append(card);
  }
  panel.append(make('p',phrase(
    'Research only. Open or ambiguous outcomes are not included in mean or drawdown. No signal or trade is changed.',
    'Yalnızca araştırma. Açık ve belirsiz sonuçlar ortalamaya veya düşüşe yazılmaz. Canlı senaryo ve emirler değişmez.')));
  target.append(panel);
}
