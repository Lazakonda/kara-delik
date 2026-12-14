import {reviewCostContext} from './review-settings.js?v=99278';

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
  return ({report,input,stale=false,imported=false,run=null,reportSecondMode,currentSecondMode,phrase,time,modeName=x=>x})=>{
    card.hidden=!report&&!run;
    if(card.hidden)return;
    const kind=run?'running':imported?'imported':stale?'previous':'same';
    const title=run?phrase('Test running · input is frozen','Test sürüyor · veri sabit'):imported?phrase('Report from a local file','Yerel dosyadan açılan rapor'):
      stale?phrase('Previous report · inputs changed','Önceki rapor · girdiler değişti'):
      phrase('Report matches the current inputs','Rapor güncel girdilerle eşleşiyor');
    const source=report?.source, filters=report?.settings, current=input.settings;
    const line=(symbol,origin,interval,count)=>
      [symbol,origin,interval&&String(interval)+phrase(' min',' dk'),
        Number.isFinite(count)?count+phrase(' candles',' mum'):''].filter(Boolean).join(' · ');
    const end=(value,cost)=>[Number.isFinite(value)?phrase('Data cutoff: ','Veri sınırı: ')+time(value):'',
      reviewCostContext(cost,phrase)].filter(Boolean).join(' · ');
    const rules=(...names)=>names.filter(Boolean).map(modeName).filter(Boolean).join(' / ');
    const withRules=(names,date,cost)=>[rules(...names),end(date,cost)].filter(Boolean).join(' · ');
    const rows=[];
    if(run){
      const settings=run.settings;
      const scope=settings?line(settings.symbol,settings.broker||settings.source,settings.interval,run.candles):
        phrase('Checking the local test file…','Yerel test dosyası kontrol ediliyor…');
      const details=settings?withRules(run.modes??[settings.mode],settings.cutoff,settings.cost):'';
      rows.push([run.imported?phrase('Local file being tested','Test edilen yerel dosya'):
        phrase('Data being tested','Test edilen veri'),scope,details]);
    }
    if(report)rows.push([run?phrase('Previous report data','Önceki raporun verisi'):phrase('Report data','Raporun verisi'),
      line(source.symbol,source.broker||source.provider,source.intervalMinutes,report.input.candles),
      withRules([filters.mode,reportSecondMode],report.input.replayCutoff,filters.cost)]);
    rows.push([phrase('Current inputs','Şu anki girdiler'),line(current.symbol,current.broker||current.source,current.interval,input.size.candles),
      withRules([current.mode,currentSecondMode],current.cutoff,current.cost)]);
    const note=run?(report?phrase('The numbers below are from the previous report until this test finishes.',
      'Bu test bitene kadar aşağıdaki sayılar önceki rapora ait.'):phrase('Changing the chart does not change this test.',
      'Grafiği değiştirmek bu testi değiştirmez.')):
      kind==='same'?'':phrase('The numbers below belong to the saved report. Run a new test to use the current inputs.',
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
