import { readSpiderIndicators } from './spider-indicators.js?v=75';
const profiles={ balanced:[20,50], faster:[9,21], longer:[50,200] };
const directions={ up:['Upward bias','Yukarı yön ağırlıklı'],down:['Downward bias','Aşağı yön ağırlıklı'],
  mixed:['Conflicting signals','Göstergeler çelişiyor'],neutral:['No clear bias','Belirgin yön yok'] };
export function scenarioIndicatorStatus(result,direction) {
  if(result?.state!=='ready')return 'untested';
  if(result.confluence==='conflict'||(result.confluence==='aligned'&&result.direction!==direction))return 'conflict';
  if(result.confluence==='aligned'&&result.direction===direction)return 'aligned';
  return 'unconfirmed';
}
export function mountSpiderIndicatorView(anchor,phrase,{ readTime,readPrice,onProfile }={}) {
  const make=(tag,className)=>{
    const element=document.createElement(tag);
    if(className)element.className=className; return element;
  };
  const details=make('details','spider-indicators');
  const summary=make('summary');
  const body=make('div','spider-indicator-body');
  const source=make('p','spider-indicator-note');
  const controls=make('label');
  const label=make('span');
  const select=make('select');
  const metrics=make('dl','spider-indicator-metrics');
  const decision=make('p');
  const note=make('p','spider-indicator-note');
  for(const id of Object.keys(profiles)) {
    const option=make('option');option.value=id;select.append(option);
  }
  controls.append(label,select);
  body.append(source,controls,metrics,decision,note);
  details.append(summary,body);
  anchor.after(details);
  let current={},cache=null;
  const val=v=>Number.isFinite(v)?(readPrice?.(v)??String(v)):'—';
  const short=v=>Number.isFinite(v)?v.toFixed(1):'—';
  const metric=(title,value)=>{
    const row=make('div'), dt=make('dt'), dd=make('dd');
    dt.textContent=title;dd.textContent=value;row.append(dt,dd);metrics.append(row);
  };
  function render(ctx=current) {
    current=ctx;
    const { data, retained, size, type, instrument, interval, replay, kind, contextual }=ctx;
    const profile=select.value||'balanced';
    [...select.options].forEach((option,index)=>{
      const [en,tr]=[['Balanced','Dengeli'],['Faster','Hızlı'],['Long trend','Uzun trend']][index];
      option.textContent=phrase(en,tr)+' · '+profiles[option.value].join('/');
    });
    label.textContent=phrase('SMA profile','SMA profili');
    note.textContent=phrase('A scenario comparison, not an order or probability of success. No open candles. ICT signals are specific, rule-based approximations.',
      'Senaryo karşılaştırmasıdır; emir veya başarı olasılığı değildir. Açık mum kullanılmaz. ICT işaretleri belirli kuralların yaklaşık karşılığıdır.');
    details.hidden=type!=='image'&&kind!=='ready';
    summary.textContent=phrase('Spider · Indicator review','Örümcek · Gösterge kontrolü');
    metrics.replaceChildren();
    details.dataset.direction='neutral'; controls.hidden=type==='image';
    decision.textContent='';
    if(type==='image') {
      source.textContent=contextual?phrase('The screenshot has a symbol and timeframe. Open that market chart for indicators on closed candles.',
        'Görselin sembolü ve zaman dilimi belli. Kapalı mumlardan gösterge hesaplamak için o piyasa grafiğini aç.') :
        phrase('A screenshot provides visual evidence only. Read indicators from the matching market chart, not from estimated pixels.',
          'Ekran görüntüsü görsel kanıttır. Göstergeler tahmini piksellerden değil, eşleşen piyasa grafiğinden hesaplanır.');
      return;
    }
    // Key on the immutable data series, visible end and profile. A raw live quote
    // cannot trigger a recalculation using open or future candles.
    if(!cache||cache.retained!==retained||cache.size!==size||cache.profile!==profile||cache.interval!==interval||cache.instrument!==instrument||cache.source!==ctx.source) {
      const [smaFast,smaSlow]=profiles[profile];
      cache={retained,size,profile,interval,instrument,source:ctx.source,
        result:readSpiderIndicators(data,{verified:kind==='ready'&&Boolean(ctx.source),source:ctx.source,
          intervalMinutes:Number(interval),smaFast,smaSlow})};
    }
    const r=cache.result;
    const direction=directions[r.direction]??directions.neutral;
    details.dataset.direction=r.direction??'neutral';
    if(r.state==='ready') summary.textContent+=' · '+phrase(...direction);
    const last=Number.isFinite(r.lastOpen)?readTime?.(r.lastOpen+Number(interval)*60):'';
    source.textContent=[instrument,ctx.source,replay?phrase('As of visible candle','Görünen muma kadar'):phrase('Closed candles','Kapanmış mumlar'),last].filter(Boolean).join(' · ');
    if(r.state!=='ready') {
      decision.textContent=r.state==='short'?phrase('Not enough closed candles for this profile','Bu profil için kapanmış mum sayısı yetersiz')+' ('+r.sample+'/'+r.needed+').':
        phrase('A verified uninterrupted series is needed for a directional reading.','Yön değerlendirmesi için doğrulanmış, kesintisiz bir seri gerekli.');
    } else {
      decision.textContent=({aligned:phrase('Trend and ICT structure agree. Compare the scenario trigger against the next closed candle.',
        'Trend ve ICT yapısı aynı yönde. Senaryo tetiğini sonraki kapanan mumla karşılaştır.'),
        partial:phrase('Only one directional check is clear; there is no confirmation from the other.',
          'Yalnızca bir yön kontrolü belirgin; diğerinden teyit yok.'),
        conflict:phrase('Trend and structure disagree. Do not treat a price level alone as confirmation.',
          'Trend ve yapı çelişiyor. Tek bir fiyat seviyesi teyit sayılmaz.'),
        none:phrase('No directional confluence.','Yön teyidi yok.')})[r.confluence]||'';
    }
    if(r.sma)metric('SMA '+r.sma.fastPeriod+' / '+r.sma.slowPeriod,val(r.sma.fast)+' / '+val(r.sma.slow));
    if(r.ict) {
      const bias=side=>side==='up'?phrase('Up','Yukarı'):side==='down'?phrase('Down','Aşağı'):'—';
      metric(phrase('ICT · Sweep / structure','ICT · Süpürme / yapı'),
        (r.ict.sweep?bias(r.ict.sweep.side)+' @ '+val(r.ict.sweep.level):'—')+' / '+
        (r.ict.structure?bias(r.ict.structure.side)+' @ '+val(r.ict.structure.level):'—'));
    }
    if(r.rsi)metric('RSI '+r.rsi.period,short(r.rsi.value));
    if(r.atr)metric('ATR '+r.atr.period,val(r.atr.value)+(Number.isFinite(r.atr.percent)?' · %'+short(r.atr.percent):''));
    if(r.limitations?.includes('gap-ict-contiguous-only-sma-rsi-atr-use-observed-bars'))
      note.textContent+=' '+phrase('There are gaps: ICT uses only the uninterrupted tail; SMA, RSI and ATR use available bars.',
        'Veride boşluk var: ICT yalnızca kesintisiz son bölümü, SMA, RSI ve ATR mevcut mumları kullanır.');
    return r;
  }
  select.addEventListener('change',()=>{const result=render();onProfile?.(result);});
  return render;
}
