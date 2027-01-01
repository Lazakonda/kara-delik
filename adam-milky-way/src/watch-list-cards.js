import {groupWatchEntries,watchLinePath,watchChangeBadge} from './watch-evidence-ui.js?v=99961';
const SVG='http://www.w3.org/2000/svg';

export function renderWatchListCards(host,{rows,active,makeButton,formatPrice,formatTime,phrase,locale='tr-TR'}){
 const doc=host.ownerDocument,fragment=doc.createDocumentFragment();
 const make=(tag,cls,text)=>{
  const e=doc.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;
 };
 const format=(n,row)=>Number.isFinite(n)?formatPrice(n,row.symbol):'—';
 const symbolFocus=host.contains(doc.activeElement)?doc.activeElement?.dataset?.watchSymbol:null;
 const selected=(rows??[]).find(row=>row.symbol===active);
 if(rows?.length){
  const heading=make('p','mw-watch-heading');
  heading.append(make('span','',phrase('Symbol','Sembol')),make('span','',phrase('Last · Day %','Son · Gün %')));
  heading.setAttribute('aria-hidden','true');fragment.append(heading);
 }
 let restore=null;
 for(const group of groupWatchEntries(rows,{active,locale})){
  const section=make('section','mw-watch-group');
  section.dataset.watchGroup='';
  const title=make('h4','mw-watch-category',group.category||phrase('Watchlist','İzleme listesi'));
  title.append(make('small','',String(group.entries.length)));section.append(title);
  for(const row of group.entries){
   const button=makeButton(row);if(!button)continue;
   button.dataset.watchSymbol=row.symbol;
   button.dataset.watchCode=row.code||'';button.dataset.watchAlias=row.alias||'';
   // Keep alternate names searchable as separate fields, not in the spoken label.
   const names=row.item?.aliases;
   if(Array.isArray(names))button.dataset.watchAlternates=names
    .filter(name=>typeof name==='string'&&name&&name!==row.alias).join('\n');
   const symbol=make('span','mw-watch-symbol'),label=make('strong','',row.symbol);
   const originalBadge=button.querySelector('.market-symbol-badge');if(originalBadge)symbol.append(originalBadge);
   const labelWrap=make('span','');labelWrap.append(label);
   if(row.alias)labelWrap.append(make('small','',row.alias));
   symbol.append(labelWrap);
   const plot=doc.createElementNS(SVG,'svg');plot.setAttribute('class','mw-watch-spark');plot.setAttribute('viewBox','0 0 56 18');
   plot.setAttribute('aria-hidden','true');plot.setAttribute('focusable','false');
   const paths=watchLinePath(row.sparkline);
   for(const shape of paths){
    const line=doc.createElementNS(SVG,'path');line.setAttribute('d',shape);
    line.setAttribute('fill','none');line.setAttribute('stroke','currentColor');line.setAttribute('stroke-width','1.4');plot.append(line);
   }
   const numbers=make('span','mw-watch-numbers');
   const change=watchChangeBadge(row.evidence,{locale});
   const value=make('strong','',format(row.evidence?.value,row));const move=make('small','',change.text);move.dataset.change=change.side;
   if(Number.isFinite(row.evidence?.at))value.title=[row.evidence.provider,formatTime(row.evidence.at)].filter(Boolean).join(' · ');
   numbers.append(value,move);
   const freshness=row.evidence?.status==='older'?phrase('Older','Eski'):row.evidence?.status==='closed'?phrase('Closed','Kapalı'):
    row.evidence?.kind==='closed-candle'?phrase('Close','Kapanış'):
    row.evidence?.kind==='quote'&&row.evidence.status==='unknown'?phrase('Session unknown','Seans belirsiz'):'';
   if(freshness)numbers.append(make('small','mw-watch-freshness',freshness));
   button.classList.add('mw-watch-row');
   button.setAttribute('aria-label',[row.symbol,row.alias,value.textContent,change.side==='missing'?'':move.textContent,freshness].filter(Boolean).join(' · '));
   button.replaceChildren(symbol,plot,numbers);
   if(symbolFocus===row.symbol)restore=button;
   section.append(button);
  }
  fragment.append(section);
 }
 if(selected?.evidence&&Number.isFinite(selected.evidence.value)){
  const evidence=selected.evidence,summary=make('section','mw-watch-overview');
  summary.dataset.watchSummary=selected.symbol;
  summary.setAttribute('aria-label',phrase('Selected symbol summary','Seçili sembol özeti'));
  const quoteSource=evidence.kind==='quote'?phrase('Quote','Kotasyon'):phrase('Closed candle','Kapanmış mum');
  const state=evidence.status==='older'?phrase('Older value','Eski veri'):evidence.status==='closed'?phrase('Market closed','Piyasa kapalı'):
   evidence.kind==='quote'&&evidence.status==='unknown'?phrase('Session unknown','Seans belirsiz'):'';
  summary.append(make('strong','',selected.symbol),make('b','',format(evidence.value,selected)),
    make('small','',[quoteSource,evidence.provider,Number.isFinite(evidence.at)?formatTime(evidence.at):'',state].filter(Boolean).join(' · ')));
  if(evidence.day){
   const details=make('dl','');
   for(const [key,en,tr] of [['open','Open','Açılış'],['high','High','En yüksek'],['low','Low','En düşük'],['volume','Volume','Hacim']]){
    const value=evidence.day[key];if(!Number.isFinite(value))continue;
    details.append(make('dt','',phrase(en,tr)),make('dd','',key==='volume'?new Intl.NumberFormat(locale).format(value):format(value,selected)));
   }
   summary.append(details);
  }
  fragment.append(summary);
 }
 host.replaceChildren(fragment);restore?.focus({preventScroll:true});
}
