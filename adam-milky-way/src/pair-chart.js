const chartModule = 'https://cdn.jsdelivr.net/npm/lightweight-charts@5.0.9/dist/lightweight-charts.standalone.production.mjs';

const point = ([time, open, high, low, close]) => ({ time, open, high, low, close });

export function alignedCandles(primary, peer, limit = 120) {
  const available = new Map(peer.map((bar) => [bar[0], bar]));
  const shared = primary.filter((bar) => available.has(bar[0])).slice(-limit);
  return [shared.map(point), shared.map((bar) => point(available.get(bar[0])))];
}

export function pairCoverage(candles, step){
  let gaps=0;
  if(Number.isSafeInteger(step)&&step>0){
    for(let i=1;i<candles.length;i++)if(candles[i].time-candles[i-1].time!==step)gaps++;
  }
  return {matched:candles.length,gaps};
}

export function pairedPriceKey(data, scope){
  // Both panes are short and bounded. Include OHLC for every matched bar,
  // including provider revisions that leave both final candles unchanged.
  return JSON.stringify([scope,data]);
}

export function translatePairRange(previous, next, range) {
  if (!previous.length || !next.length || !Number.isFinite(range?.from) ||
    !Number.isFinite(range?.to) || range.from >= range.to) return null;
  const nextPositions = new Map(next.map(({time},index)=>[time,index]));
  // At the newest edge, preserve the number of visible bars and follow a new
  // close. When studying history, anchor the middle of the viewport instead.
  if (range.to >= previous.length - 1.25 && nextPositions.has(previous.at(-1).time)) {
    const shift = next.length - previous.length;
    return { from:range.from+shift,to:range.to+shift };
  }
  const midpoint=(range.from+range.to)/2;
  let index = Math.max(0, Math.min(previous.length-1, Math.round(midpoint)));
  let nextIndex = nextPositions.get(previous[index].time);
  if(nextIndex===undefined){
    let nearest=Infinity;
    // If backfill or a rolling limit removes the center candle, keep the
    // closest surviving candle that the user could actually see.
    for(let i=Math.max(0,Math.ceil(range.from));i<=Math.min(previous.length-1,Math.floor(range.to));i++){
      const candidate=nextPositions.get(previous[i].time);
      const distance=Math.abs(i-midpoint);
      if(candidate!==undefined&&distance<nearest){index=i;nextIndex=candidate;nearest=distance;}
    }
  }
  if (nextIndex === undefined) return null;
  const shift = nextIndex-index;
  return { from:range.from+shift,to:range.to+shift };
}

export async function createPairCharts(elements, onCursor, library) {
  const { createChart, CandlestickSeries } = library ?? await import(chartModule);
  const panes = elements.map((element) => {
    const chart = createChart(element, {
      autoSize: true,
      layout: { background: { color: 'rgba(0,0,0,0)' }, textColor: '#c5d2e6', attributionLogo: true },
      grid: { vertLines: { color: '#1d2a3d' }, horzLines: { color: '#1d2a3d' } },
      crosshair: { vertLine: { color: '#c8bbfb', labelBackgroundColor: '#31244f' },
        horzLine: { color: '#9fb9da', labelVisible: true, labelBackgroundColor: '#223655' } },
      timeScale: { timeVisible: true, secondsVisible: false, borderColor: '#2b374e' },
      rightPriceScale: { borderColor: '#2b374e', scaleMargins: { top: .12, bottom: .12 } },
      // Vertical gestures scroll the page; horizontal drag and pinch retain chart control.
      handleScroll: { vertTouchDrag: false, horzTouchDrag: true },
      handleScale: { pinch: true },
    });
    const series = chart.addSeries(CandlestickSeries, {
      upColor: '#55dac0', downColor: '#fa889e', borderVisible: false, wickUpColor: '#55dac0', wickDownColor: '#fa889e',
    });
    return { chart, series, prices: new Map(), candles: [] };
  });
  let synchronizing = false, previousScope=null;
  panes.forEach(({ chart }, index) => {
    const other = panes[1 - index];
    chart.subscribeCrosshairMove(({ time }) => {
      if (synchronizing) return;
      synchronizing = true;
      try {
        const closes = panes.map((pane) => pane.prices.get(time));
        if (!closes.every(Number.isFinite)) {
          other.chart.clearCrosshairPosition();
          onCursor(undefined, []);
        } else {
          other.chart.setCrosshairPosition(closes[1-index], time, other.series);
          onCursor(time, closes);
        }
      } finally {
        synchronizing = false;
      }
    });
    chart.timeScale().subscribeVisibleLogicalRangeChange((range) => {
      if (synchronizing || !range || !other.prices.size) return;
      const scale = other.chart.timeScale();
      const current = scale.getVisibleLogicalRange();
      if (current && Math.abs(current.from - range.from) < .01 && Math.abs(current.to - range.to) < .01) return;
      synchronizing = true;
      try {
        scale.setVisibleLogicalRange(range);
      } finally {
        synchronizing = false;
      }
    });
  });
  return {
    setData(data, priceFormatters, scope=null) {
      synchronizing = true;
      try {
        // A shared timestamp does not make a different market/feed the same view.
        const active=elements[0].clientWidth===0&&elements[1].clientWidth>0?1:0;
        const range=scope===previousScope
          ?translatePairRange(panes[active].candles,data[active],panes[active].chart.timeScale().getVisibleLogicalRange()):null;
        previousScope=scope;
        panes.forEach(({ chart, series }, index) => {
          const candles = data[index];
          panes[index].candles = candles;
          panes[index].prices = new Map(candles.map(({ time, close }) => [time, close]));
          chart.applyOptions({ localization: { priceFormatter: priceFormatters[index] } });
          chart.clearCrosshairPosition();
          series.setData(candles);
          const scale = chart.timeScale();
          if (range) scale.setVisibleLogicalRange(range);
          else scale.fitContent();
        });
        onCursor(undefined, []);
      } finally {
        synchronizing = false;
      }
    },
  };
}

