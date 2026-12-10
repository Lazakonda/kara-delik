const fields=['open','high','low','close'];
const symbolKey=symbol=>String(symbol??'').trim().toUpperCase().replace(/[^A-Z0-9]/g,'');
const copper=symbol=>['XCUUSD','COPPERUSDT'].includes(symbolKey(symbol));

function closedBars(rows,cadence,now){
  const keyed=new Map(),conflicts=new Set();
  let invalid=0,open=0;
  for(const row of Array.isArray(rows)?rows:[]){
    if(!Array.isArray(row)||row.length<5||!Number.isSafeInteger(row[0])||row[0]<=0||
      !row.slice(1,5).every(Number.isFinite)||row[2]<Math.max(row[1],row[4])||
      row[3]>Math.min(row[1],row[4])){
      invalid++;continue;
    }
    if(row[0]+cadence>now){open++;continue;}
    const prior=keyed.get(row[0]);
    if(prior&&prior.slice(1,5).some((x,i)=>x!==row[i+1]))conflicts.add(row[0]);
    keyed.set(row[0],row);
  }
  for(const time of conflicts)keyed.delete(time);
  const entries=[...keyed.values()].sort((a,b)=>a[0]-b[0]);
  return {keyed,entries,invalid:invalid+conflicts.size,open};
}

export function compareBrokerBars(broker,publicBars,{symbol,interval,limit=24,now=Date.now()/1000,unitsConfirmed=false}={}){
  const minutes=Number(interval);
  if(![5,60,240].includes(minutes))return {kind:'unsupported',rows:[]};
  const cadence=minutes*60;
  const local=closedBars(broker,cadence,now),external=closedBars(publicBars,cadence,now);
  const range=side=>side.entries.length?[side.entries[0][0]+cadence,side.entries.at(-1)[0]+cadence]:null;
  const coverage={local:range(local),public:range(external),localTotal:local.entries.length,publicTotal:external.entries.length,
    excluded:local.invalid+external.invalid,open:local.open+external.open,localInWindow:0,publicInWindow:0,matched:0};
  if(!coverage.local||!coverage.public)return {kind:'no-closed-data',rows:[],coverage};
  const left=Math.max(coverage.local[0],coverage.public[0]);
  const right=Math.min(coverage.local[1],coverage.public[1]);
  if(left>right)return {kind:'disjoint',rows:[],coverage};
  const inWindow=row=>row[0]+cadence>=left&&row[0]+cadence<=right;
  const keys=local.entries.filter(inWindow);
  coverage.localInWindow=keys.length;
  coverage.publicInWindow=external.entries.filter(inWindow).length;
  const matches=keys.flatMap(bar=>external.keyed.has(bar[0])?[[bar,external.keyed.get(bar[0])]]:[]);
  coverage.matched=matches.length;
  if(!matches.length)return {kind:'no-overlap',rows:[],coverage};
  const scaleUnverified=copper(symbol);
  const cap=Number.isSafeInteger(limit)&&limit>0?Math.min(limit,120):24;
  const rows=matches.slice(-cap).map(([own,ref])=>{
    const delta=own.slice(1,5).map((price,i)=>price-ref[i+1]);
    const valid=delta.every(Number.isFinite)&&unitsConfirmed&&!scaleUnverified;
    return {closedAt:own[0]+cadence,broker:own[4],public:ref[4],difference:valid?delta[3]:null,
      exact:valid?delta.every(value=>value===0):null,
      differences:valid?Object.fromEntries(fields.map((key,i)=>[key,delta[i]])):null};
  });
  const measurable=rows.every(row=>row.exact!==null);
  return {kind:scaleUnverified?'unverified-scale':!unitsConfirmed?'unverified-units':!measurable?'unverified-numeric':'ready',rows,coverage,
    exact:measurable?rows.filter(row=>row.exact).length:null,
    closeEqual:measurable?rows.filter(row=>row.difference===0).length:null};
}

function element(tag, className) {
  const node=document.createElement(tag);
  if(className)node.className=className;
  return node;
}

const sameScope=(a,b)=>a?.series===b?.series&&a?.symbol===b?.symbol&&a?.interval===b?.interval&&a?.broker===b?.broker;

export function mountBrokerPriceCompare(anchor,{load,phrase,format,time}){
  const panel=element('details','focus-disclosure broker-price-compare');
  const summary=element('summary');
  const note=element('p');
  const evidence=element('p','trade-desk-meta');
  const confirm=element('label','mission-idle-preference');
  const checkbox=element('input'), confirmText=element('span');
  checkbox.type='checkbox';confirm.append(checkbox,confirmText);
  const button=element('button');
  button.type='button';
  const status=element('p');
  status.setAttribute('role','status');
  const scroll=element('div','broker-price-table');
  const table=element('table');
  const headers=table.createTHead().insertRow();
  for(let i=0;i<4;i++){const cell=element('th');cell.scope='col';headers.append(cell);}
  const body=table.createTBody();
  scroll.append(table);
  scroll.tabIndex=0;
  scroll.setAttribute('role','region');
  panel.append(summary,note,button,confirm,status,evidence,scroll);
  anchor.after(panel);
  let scope=null,job=null,result=null,provider='',state='idle',lastData=null;
  function render(){
    panel.hidden=!scope;
    if(!scope)return;
    const { symbol,interval,broker }=scope;
    const supported=[5,60,240].includes(Number(interval));
    summary.textContent=phrase('Compare with public prices','Piyasa verisiyle kıyasla');
    note.textContent=[symbol,interval+phrase('m',' dk'),broker||phrase('Local CSV','Yerel CSV'),phrase('Only the symbol and timeframe are requested. The CSV stays on this device.','Yalnızca sembol ve zaman dilimi sorgulanır. CSV bu cihazda kalır.')].join(' · ');
    button.hidden=!supported;
    button.disabled=state==='loading';
    button.textContent=state==='loading'?phrase('Comparing…','Kıyaslanıyor…'):phrase('Compare closed candles','Kapanmış mumları kıyasla');
    confirm.hidden=!result?.rows.length||copper(symbol);
    confirmText.textContent=phrase('Same instrument and price unit on both sources','İki kaynakta da ürün ve fiyat birimi aynı');
    scroll.hidden=!result?.rows.length;
    scroll.setAttribute('aria-label',phrase('Matched UTC candle prices','Eşleşen UTC mum fiyatları'));
    const counts=result?.coverage;
    const range=(label,dates)=>label+': '+(dates?time(dates[0])+' → '+time(dates[1]):phrase('No closed candles','Kapalı mum yok'));
    evidence.textContent=counts?[
      range(phrase('CSV','CSV'),counts.local),range(provider||phrase('Public feed','Piyasa'),counts.public),
      ...(counts.localInWindow||counts.publicInWindow?[phrase('Matching UTC times: ','Ortak UTC saati: ')+
        counts.matched+phrase(' · in shared window: CSV ',' · ortak dönemde CSV ')+counts.localInWindow+
        phrase(', market ',', piyasa ')+counts.publicInWindow]:[]),
      ...(counts.open?[phrase('Unclosed excluded: ','Kapanmadığı için atlanan: ')+counts.open]:[]),
      ...(counts.excluded?[phrase('Invalid or conflicting timestamps excluded: ','Hatalı veya çakışan satır atlandı: ')+counts.excluded]:[]),
    ].join(' · '):'';
    evidence.hidden=!counts;
    const reason=!supported?phrase('No public feed for this timeframe. Your local archive is still displayed.','Bu zaman dilimi için halka açık veri yok. Yerel arşiv grafikte kalır.'):
      state==='error'?phrase('Public data unavailable. Your local chart is unchanged.','Piyasa verisi alınamadı. Yerel grafiğin değişmedi.'):
      result?.kind==='disjoint'?phrase('These histories cover different dates. Import data in the public date range.','Arşivlerin tarih aralığı farklı. Halka açık verinin kapsadığı tarihlerden veri aktar.'):
      result?.kind==='no-closed-data'?phrase('At least one source has no usable closed candles.','Kaynaklardan en az birinde kullanılabilir kapanmış mum yok.'):
      result?.kind==='unverified-numeric'?phrase('No reliable price differences could be calculated.','Güvenilir fiyat farkı hesaplanamadı.'):
      result?.kind==='no-overlap'?phrase('No matching UTC candle times. Check symbol, timeframe and broker time offset.','UTC mum saatleri kesişmedi. Sembolü, zaman dilimini ve aracı kurum saat farkını kontrol et.'):
      result?.kind==='unverified-scale'&&symbolKey(symbol)==='COPPERUSDT'?
        phrase('This is an aggregate instrument, not the broker copper contract. No differences are calculated.','Bu, bileşik bakır ürünü; broker bakır sözleşmesi değil. Fark hesaplanmaz.'):
      result?.kind==='unverified-units'?phrase('Closing times align. Confirm the instrument and quote unit before comparing prices.','Kapanış saatleri eşleşti. Farkı hesaplamak için ürün ve fiyat biriminin aynı olduğunu doğrula.'):
      result?.kind==='unverified-scale'?phrase('Matched closing times, but copper units are not confirmed. Values are shown without a difference.','Kapanış saatleri eşleşti; bakırın birimleri teyitli değil. Fiyatlar fark hesaplanmadan gösteriliyor.'):
      result?.kind==='ready'?provider+' · '+result.rows.length+phrase(' recent matches inspected; ', ' son eşleşme incelendi; ')+
        result.closeEqual+phrase(' identical closes, ',' aynı kapanış, ')+result.exact+phrase(' identical OHLC. ', ' aynı OHLC. ')+
        phrase('Same timestamp does not establish the same quote basis.','Aynı saat, aynı fiyat türü demek değil.'):'';
    if(status.textContent!==reason)status.textContent=reason;
    const labels=[phrase('Closed UTC','Kapanış UTC'),phrase('CSV close','CSV kapanışı'),provider||phrase('Public close','Piyasa kapanışı'),phrase('OHLC difference · CSV − public','Açılış / tepe / dip / kapanış farkı')];
    [...headers.cells].forEach((cell,i)=>cell.textContent=labels[i]);
    body.replaceChildren(...(result?.rows??[]).slice(-8).reverse().map(row=>{
      const tr=element('tr');
      const values=[time(row.closedAt),format(row.broker),format(row.public),row.differences===null?'—':
        fields.map(name=>format(row.differences[name])).join(' / ')];
      values.forEach(label=>{const td=element('td');td.textContent=label;tr.append(td);});
      return tr;
    }));
  }
  function reset(){
    job?.abort();
    job=null; result=null; lastData=null; provider=''; checkbox.checked=false; state='idle';
  }
  button.addEventListener('click',async()=>{
    if(!scope||state==='loading'||![5,60,240].includes(Number(scope.interval)))return;
    const selected=scope;
    const controller=new AbortController();
    reset();job=controller;state='loading'; render();
    try{
      const data=await load({symbol:selected.symbol,interval:selected.interval},controller.signal);
      if(job!==controller||scope!==selected)return;
      provider=[data.source,data.publicSymbol].filter(Boolean).join(' · ');
      lastData={series:data.series,now:Date.now()/1000};
      result=compareBrokerBars(selected.series,lastData.series,{...selected,now:lastData.now});
      state='ready';
    }catch{
      if(job!==controller||scope!==selected)return;
      result=null;state='error';
    }finally{
      if(job===controller){job=null;render();}
    }
  });
  checkbox.addEventListener('change',()=>{
    if(!scope||!lastData||state!=='ready')return;
    result=compareBrokerBars(scope.series,lastData.series,{...scope,now:lastData.now,unitsConfirmed:checkbox.checked});
    render();
  });
  panel.addEventListener('toggle',()=>{
    if(!panel.open&&job){reset();render();}
  });
  panel.hidden=true;
  return (next)=>{
    if(!sameScope(next,scope)){
      reset();scope=next;panel.open=false;
    }
    render();
  };
}
