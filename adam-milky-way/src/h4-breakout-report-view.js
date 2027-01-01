const SVG='http://www.w3.org/2000/svg';
const points=series=>series.every(x=>Number.isFinite(x.value)&&Number.isSafeInteger(x.at));

export function mountH4BreakoutReport({doc,phrase:t,timeLabel}){
  const node=(tag,text)=>{const e=doc.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
  const svg=(tag,attrs)=>{const e=doc.createElementNS(SVG,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));return e;};
  const root=node('section');root.className='adam-five-plot';root.hidden=true;
  root.dataset.adamH4Report='';
  const title=node('h3',t('4h breakout backtest','4 saatlik kırılım geçmiş testi'));
  const description=node('p'),costs=node('p'),warnings=node('p'),data=node('table'),stage=node('div'),legend=node('p');
  stage.className='adam-five-stage';
  const graph=svg('svg',{viewBox:'0 0 360 148',preserveAspectRatio:'none',role:'img','aria-label':t('Cumulative closed-trade profit or loss','Kapanan işlemlerin kümülatif kârı veya zararı')});
  const slider=node('input'),selection=node('output');
  slider.type='range';slider.min='0';slider.step='1';
  slider.setAttribute('aria-label',t('Inspect backtest time','Geçmiş test zamanını incele'));
  stage.append(graph,slider);root.append(title,description,costs,data,legend,stage,selection,warnings);
  let previous=null;
  const locale=t('en-US','tr-TR');
  // Keep the usual rounding for amounts, but never turn small non-zero results into zero.
  // Show model inputs at their supplied precision, independently of display precision.
  function format(n,max=2){
    if(!Number.isFinite(n))return n===Infinity?'∞':'—';
    if(n===0)return '0';
    const magnitude=Math.abs(n),input=max===null;
    if(!input&&magnitude>=10**(-max)&&magnitude<1e10)
      return n.toLocaleString(locale,{maximumFractionDigits:max});
    return n.toLocaleString(locale,{maximumSignificantDigits:input?17:5,
      notation:magnitude<1e-9||magnitude>=1e10?'scientific':'standard'});
  }
  const parameter=n=>format(n,null);
  const pct=n=>Number.isFinite(n)?format(n)+'%':'—';
  const status=(rule,config)=>[t('Capital','Sermaye')+' '+parameter(rule.capital)+' '+rule.currency,
    t('Size','Boyut')+' '+parameter(rule.quantity),
    t('Point multiplier','Puan çarpanı')+' '+parameter(rule.pointValue),
    t('Fee per side','Yön başına komisyon')+' '+parameter(rule.commissionPct)+'%',
    t('Slippage','Fiyat kayması')+' '+rule.slippageTicks+' × '+parameter(rule.tickSize),
    t('Gann spacing','Gann aralıkları')+' '+config.offsets.join(' / ')+' · ±'+config.radius].join(' · ');
  function show(model){
    if(model===previous)return;
    previous=model;
    root.hidden=model?.report?.kind!=='ready';
    graph.replaceChildren();data.replaceChildren();slider.oninput=null;
    if(root.hidden)return;
    const {report:r,symbol,source}=model;
    const {base:a,filtered:b,rules}=r,unit=rules.currency;
    description.textContent=symbol+' · '+t('4h','4 sa')+' · '+source+' · '+timeLabel(r.first)+' – '+timeLabel(r.last);
    costs.textContent=status(rules,r.settings);
    legend.textContent=t('Solid: base · Dashed: Gann filtered','Düz çizgi: temel · Kesik çizgi: Gann filtreli');
    const thead=node('thead'),head=node('tr'),body=node('tbody');
    for(const label of [t('Measure','Ölçüm'),t('Base','Temel'),t('Gann filtered','Gann filtreli')]){
      const cell=node('th',label);cell.scope='col';head.append(cell);
    }
    thead.append(head);data.append(thead,body);
    const money=n=>format(n)+' '+unit;
    for(const [label,value] of [[t('Closed trades','Kapanan işlem'),x=>String(x.trades.length)],
      [t('Win rate','Kazanma oranı'),x=>pct(x.winRate)],[t('Net result','Net sonuç'),x=>money(x.net)],
      [t('Profit factor','Kâr faktörü'),x=>format(x.profitFactor,3)],
      [t('Maximum closed-curve drawdown','Kapanış eğrisi maksimum düşüşü'),x=>money(x.drawdown)+' · '+pct(x.drawdownPct)]]){
      const row=node('tr'),th=node('th',label);th.scope='row';row.append(th,node('td',value(a)),node('td',value(b)));body.append(row);
    }
    warnings.textContent=[
      t('The target is '+parameter(rules.targetPct)+'% above the high of the previous '+rules.lookback+' bars, not the entry price.',
        'Hedef, giriş fiyatının değil, önceki '+rules.lookback+' mumun zirvesinin %'+parameter(rules.targetPct)+' üzerindedir.'),
      t('Time exit: count '+rules.exitBars+' bars from the signal, then exit at the next open.',
        'Sinyalden itibaren '+rules.exitBars+' mum sayılır. Süre dolarsa çıkış bir sonraki açılıştadır.'),
      t('Historical OHLC model, not a broker result or return guarantee. When both levels touch in the same candle, the stop is taken first.',
        'Bu geçmiş OHLC modeli; aracı kurum sonucu veya getiri garantisi değil. Aynı mumda iki seviyeye de temas varsa önce stop sayılır.'),
      t('Candidate signal bars within a time window: ','Zaman penceresine denk gelen kırılım barları: ')+r.withinWindows+'/'+r.candidateBars+'.',
      t('Drawdown percentage is relative to the starting capital.','Azami düşüş yüzdesi başlangıç sermayesine göredir.'),
      (a.ambiguous+b.ambiguous)?t('Same-bar ties, base / filtered: ','Aynı mumdaki çift temas, temel / filtreli: ')+a.ambiguous+' / '+b.ambiguous+'.':'',
      a.open||b.open?t('Open trades are excluded from realized results.','Açık işlemler gerçekleşen sonuca dahil değil.'):'',
      (a.capitalRejected+b.capitalRejected)?t('Skipped for capital, base / filtered: ','Sermaye yetersizliğiyle atlanan, temel / filtreli: ')+a.capitalRejected+' / '+b.capitalRejected+'.':'',
      r.gaps?t('Observed time gaps were not filled: ','Gözlenen zaman boşlukları doldurulmadı: ')+r.gaps+'.':'',
    ].filter(Boolean).join(' ');
    if(!points(a.curve)||!points(b.curve))return;
    const series=[a.curve,b.curve];
    const stamps=[...new Set(series.flatMap(items=>items.map(p=>p.at)))].sort((x,y)=>x-y);
    const values=[0,...series.flatMap(items=>items.map(p=>p.value))];
    const lo=Math.min(...values),hi=Math.max(...values),span=hi-lo;
    legend.textContent+=' · '+t('Curve range: ','Eğri aralığı: ')+(span?format(lo)+' … ':'')+money(hi);
    const first=stamps[0],last=stamps.at(-1);
    const x=at=>10+340*(at-first)/Math.max(1,last-first),y=v=>span>0?132-116*((v-lo)/span):74;
    const zero=y(0),baseTone='#35c4ac',filteredTone='#c6a5f4';
    const defs=svg('defs',{}),fill=svg('linearGradient',{id:'adam-h4-net-fill',x1:'0',x2:'0',y1:16,y2:132,gradientUnits:'userSpaceOnUse'});
    const offset=Math.max(0,Math.min(1,(zero-16)/116));
    for(const [n,c] of [[0,baseTone],[offset,baseTone],[offset,'#e27986'],[1,'#e27986']])
      fill.append(svg('stop',{offset:n,'stop-color':c,'stop-opacity':0.22}));
    defs.append(fill);
    graph.append(defs,svg('line',{x1:10,x2:350,y1:zero,y2:zero,stroke:'#727780','stroke-dasharray':'3 4'}));
    series.forEach((leg,i)=>{
      const coords=leg.map(p=>x(p.at)+','+y(p.value));
      if(i===0)graph.append(svg('polygon',{points:[x(leg[0].at)+','+zero,...coords,x(leg.at(-1).at)+','+zero].join(' '),fill:'url(#adam-h4-net-fill)'}));
      graph.append(svg('polyline',{points:coords.join(' '),fill:'none',stroke:i?filteredTone:baseTone,'stroke-width':2,
        'stroke-dasharray':i?'4 3':'none','vector-effect':'non-scaling-stroke'}));
    });
    const guide=svg('line',{y1:12,y2:135,stroke:'#90949d'});graph.append(guide);
    slider.max=String(stamps.length-1);slider.value=slider.max;
    function inspect(){
      const at=stamps[Number(slider.value)]??last;
      guide.setAttribute('x1',x(at));guide.setAttribute('x2',x(at));
      const recent=leg=>leg.findLast(p=>p.at<=at)?.value??0;
      selection.textContent=timeLabel(at)+' · '+t('Base','Temel')+' '+money(recent(a.curve))+' · '+t('Gann filtered','Gann filtreli')+' '+money(recent(b.curve));
      slider.setAttribute('aria-valuetext',selection.textContent);
    }
    slider.oninput=inspect;inspect();
  }
  return {root,show};
}
