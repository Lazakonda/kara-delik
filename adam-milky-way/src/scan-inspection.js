// Screen positions only: a gap is not proof of missing market data.
export function scanGaps(points, candles) {
  const xs = points.flatMap(([x], i) => candles[i] && Number.isFinite(x) ? [x] : []).sort((a, b) => a - b);
  if (xs.length < 16) return [];
  const distances = xs.slice(1).map((x, i) => x - xs[i]).filter(x => x > 0).sort((a, b) => a - b);
  if (distances.length < 15) return [];
  const spacing = distances[Math.floor(distances.length / 2)];
  const threshold = Math.max(spacing * 4.5, 0.012);
  return xs.slice(1).flatMap((x, i) => x - xs[i] >= threshold ? [[xs[i], x]] : []);
}

export function inspectionGuides(scale, anchors = []) {
  if (anchors.length === 1) return [{ y: anchors[0], pending: true }];
  if (!scale) return anchors.map(y => ({ y, pending: true }));
  if (!scale.side) return [{ y: scale.top, price: scale.upper }, { y: scale.bottom, price: scale.lower }];
  return scale.ticks ?? [{ y: scale.top, price: scale.upper }, { y: scale.bottom, price: scale.lower }];
}

export function drawScanInspection(context, bounds, gaps, guides, side) {
  const [left, top, width, height] = bounds;
  context.save();
  context.strokeStyle = '#ffc55d';
  context.fillStyle = '#ffc55d33';
  context.lineWidth = 1;
  for (const [a, b] of gaps) {
    const x = left + a * width, span = (b - a) * width, y = top + height - 10;
    context.fillRect(x, y - 3, span, 6);
    context.beginPath();
    context.moveTo(x, y - 5);
    context.lineTo(x, y);
    context.lineTo(x + span, y);
    context.lineTo(x + span, y - 5);
    context.stroke();
  }
  context.strokeStyle = '#91fff3';
  for (const { y, pending } of guides) {
    const at = top + y * height;
    const span = pending || !side ? width : Math.min(24, width * .10);
    const x = side === 'left' || span === width ? left : left + width - span;
    context.setLineDash(span === width ? [5, 4] : []);
    context.beginPath();
    context.moveTo(x, at);
    context.lineTo(x + span, at);
    context.stroke();
  }
  context.restore();
}
