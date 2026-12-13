// Keep frozen results visibly separate from today's chart and current settings.
export function mountWorkshopContextCard(target) {
  const doc=target.ownerDocument;
  const el=(tag,cls='')=>Object.assign(doc.createElement(tag),{className:cls});
  const card=el('section','workshop-context-card'), heading=el('h3');
  const columns=el('dl','workshop-context-grid');
  const label=el('p','workshop-context-note');
  card.append(heading,columns,label);
  target.before(card);
  let prior='';
  return ({report,input,stale=false,imported=false,phrase,time})=>{
    card.hidden=!report;
    if(!report)return;
    const kind=imported?'imported':stale?'previous':'same';
    const title=imported?phrase('Report from a local file','Yerel dosyadan açılan rapor'):
      stale?phrase('Previous report · inputs changed','Önceki rapor · girdiler değişti'):
      phrase('Report matches the current inputs','Rapor güncel girdilerle eşleşiyor');
    const source=report.source, filters=report.settings, current=input.settings;
    const line=(symbol,origin,interval,count)=>
      [symbol,origin,interval&&String(interval)+phrase(' min',' dk'),
        Number.isFinite(count)?count+phrase(' candles',' mum'):''].filter(Boolean).join(' · ');
    const end=(value,cost)=>[Number.isFinite(value)?phrase('Replay cutoff: ','Tekrar sınırı: ')+time(value):'',
      Number.isFinite(cost)?cost+phrase(' bp costs',' bp masraf'):''].filter(Boolean).join(' · ');
    const rows=[
      [phrase('Report data','Raporun verisi'),line(source.symbol,source.broker||source.provider,source.intervalMinutes,report.input.candles),
        end(report.input.replayCutoff,filters.cost?.total)],
      [phrase('Current inputs','Şu anki girdiler'),line(current.symbol,current.broker||current.source,current.interval,input.size.candles),
        end(current.cutoff,current.cost?.total)],
    ];
    const note=kind==='same'?'':phrase(
      'The numbers below belong to the saved report. Run a new test to use the current inputs.',
      'Aşağıdaki sayılar kayıtlı rapora ait. Şu anki girdiler için yeni bir test çalıştır.');
    const key=JSON.stringify([kind,title,rows,note]);
    if(key===prior)return;
    prior=key;card.dataset.kind=kind;heading.textContent=title;label.textContent=note;label.hidden=!note;
    columns.replaceChildren(...rows.map(([name,value,details])=>{
      const group=el('div'),dt=el('dt'),dd=el('dd'),small=el('small');
      dt.textContent=name;dd.textContent=value;small.textContent=details;
      group.append(dt,dd);if(details)group.append(small);
      return group;
    }));
  };
}
