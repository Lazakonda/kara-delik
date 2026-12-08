const chartModule = 'https://cdn.jsdelivr.net/npm/lightweight-charts@5.0.9/dist/lightweight-charts.standalone.production.mjs';

const point = ([time, open, high, low, close]) => ({ time, open, high, low, close });

export function alignedCandles(primary, peer, limit = 120) {
  const available = new Map(peer.map((bar) => [bar[0], bar]));
  const shared = primary.filter((bar) => available.has(bar[0])).slice(-limit);
  return [shared.map(point), shared.map((bar) => point(available.get(bar[0])))];
}

export async function createPairCharts(elements, onCursor) {
  const { createChart, CandlestickSeries } = await import(chartModule);
  const panes = elements.map((element) => {
    const chart = createChart(element, {
      autoSize: true,
      layout: { background: { color: '#0b1321' }, textColor: '#afbdd3', attributionLogo: false },
      grid: { vertLines: { color: '#1d2a3d' }, horzLines: { color: '#1d2a3d' } },
      crosshair: { vertLine: { color: '#a697d5' }, horzLine: { visible: false, labelVisible: false } },
      timeScale: { timeVisible: true, secondsVisible: false, borderColor: '#2b374e' },
      rightPriceScale: { borderColor: '#2b374e' },
    });
    const series = chart.addSeries(CandlestickSeries, {
      upColor: '#55dac0', downColor: '#fa889e', borderVisible: false, wickUpColor: '#55dac0', wickDownColor: '#fa889e',
    });
    return { chart, series, prices: new Map() };
  });
  let synchronizing = false;
  panes.forEach(({ chart }, index) => {
    const other = panes[1 - index];
    chart.subscribeCrosshairMove(({ time }) => {
      if (synchronizing) return;
      synchronizing = true;
      try {
        const price = other.prices.get(time);
        if (price === undefined) other.chart.clearCrosshairPosition();
        else other.chart.setCrosshairPosition(price, time, other.series);
        onCursor(time, panes.map((pane) => pane.prices.get(time)));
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
    setData(data, priceFormatters) {
      synchronizing = true;
      try {
        panes.forEach(({ chart, series }, index) => {
          const candles = data[index];
          panes[index].prices = new Map(candles.map(({ time, close }) => [time, close]));
          chart.applyOptions({ localization: { priceFormatter: priceFormatters[index] } });
          series.setData(candles);
          chart.timeScale().fitContent();
        });
      } finally {
        synchronizing = false;
      }
    },
  };
}
