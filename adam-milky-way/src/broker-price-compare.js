const sameBar = (one,two) => one.slice(1,5).every((value,field)=>value===two[field+1]);

export function compareBrokerBars(broker,publicBars,{symbol,interval,limit=24}={}){
  const minutes=Number(interval);
  if(![5,60,240].includes(minutes))return {kind:'unsupported',rows:[]};
  const publicByTime=new Map(publicBars.map(bar=>[bar[0],bar]));
  const matches=broker.flatMap(bar=>publicByTime.has(bar[0])?[[bar,publicByTime.get(bar[0])]]:[]).slice(-limit);
  if(!matches.length)return {kind:'no-overlap',rows:[]};
  const scaleUnverified=['XCU/USD','COPPERUSDT'].includes(symbol);
  const rows=matches.map(([local,external])=>{
    const difference=local[4]-external[4];
    const exact=sameBar(local,external);
    return { closedAt:local[0]+minutes*60, broker:local[4], public:external[4], difference:scaleUnverified?null:difference,
      exact:scaleUnverified?null:exact };
  });
  return {kind:scaleUnverified?'unverified-scale':'ready',rows,exact:scaleUnverified?null:rows.filter(row=>row.exact).length};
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
  panel.append(summary,note,button,status,scroll);
  anchor.after(panel);
  let scope=null,job=null,result=null,provider='',state='idle';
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
    scroll.hidden=!result?.rows.length;
    const reason=!supported?phrase('No public feed for this timeframe. Your local archive is still displayed.','Bu zaman dilimi için halka açık veri yok. Yerel arşiv grafikte kalır.'):
      state==='error'?phrase('Public data unavailable. Your local chart is unchanged.','Piyasa verisi alınamadı. Yerel grafiğin değişmedi.'):
      result?.kind==='no-overlap'?phrase('No matching UTC candle times. Check symbol, timeframe and broker time offset.','UTC mum saatleri kesişmedi. Sembolü, zaman dilimini ve aracı kurum saat farkını kontrol et.'):
      result?.kind==='unverified-scale'?phrase('Matched closing times, but copper units are not confirmed. Values are shown without a difference.','Kapanış saatleri eşleşti; bakırın birimleri teyitli değil. Fiyatlar fark hesaplanmadan gösteriliyor.'):
      result?.kind==='ready'?provider+' · '+result.rows.length+phrase(' shared candles; ', ' ortak mum; ')+result.exact+phrase(' had identical OHLC.',' mumda açılış, tepe, dip ve kapanış aynı.'):'';
    if(status.textContent!==reason)status.textContent=reason;
    const labels=[phrase('Closed UTC','Kapanış UTC'),phrase('CSV close','CSV kapanışı'),provider||phrase('Public close','Piyasa kapanışı'),phrase('CSV − public','CSV − piyasa')];
    [...headers.cells].forEach((cell,i)=>cell.textContent=labels[i]);
    body.replaceChildren(...(result?.rows??[]).slice(-8).reverse().map(row=>{
      const tr=element('tr');
      const values=[time(row.closedAt),format(row.broker),format(row.public),row.difference===null?'—':format(row.difference)];
      values.forEach(label=>{const td=element('td');td.textContent=label;tr.append(td);});
      return tr;
    }));
  }
  function reset(){
    job?.abort();
    job=null; result=null; provider=''; state='idle';
  }
  button.addEventListener('click',async()=>{
    if(!scope||state==='loading'||![5,60,240].includes(Number(scope.interval)))return;
    const selected=scope;
    const controller=job=new AbortController();
    state='loading'; render();
    try{
      const data=await load({symbol:selected.symbol,interval:selected.interval},controller.signal);
      if(job!==controller||scope!==selected)return;
      provider=data.source;
      result=compareBrokerBars(selected.series,data.series,selected);
      state='ready';
    }catch{
      if(job!==controller||scope!==selected)return;
      result=null;state='error';
    }finally{
      if(job===controller){job=null;render();}
    }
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
