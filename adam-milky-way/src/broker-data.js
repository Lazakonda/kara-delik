const field = value => value.trim().replace(/^"|"$/g, '');
const header = value => field(value).toLowerCase().replace(/[\s<>_-]/g, '');
export const isLiveInterval = value => ['5', '60', '240'].includes(String(value));

export function parseBrokerOffset(value) {
  const normalized = String(value).trim().toUpperCase().replace(/^UTC\s*/, '');
  if (normalized === 'Z' || normalized === '0') return 0;
  const match = normalized.match(/^([+-])(\d{1,2})(?::?(\d{2}))?$/);
  if (!match) throw new Error('timezone');
  const hours = Number(match[2]), minutes = Number(match[3] || 0);
  if (minutes > 59 || hours > 14 || (hours === 14 && minutes)) throw new Error('timezone');
  return (match[1] === '-' ? -1 : 1) * (hours * 60 + minutes);
}

export function normalizeBroker(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
}

export function brokerArchiveKey(symbol, interval, broker) {
  const label = normalizeBroker(broker);
  return label ? symbol + '|' + interval + '|broker:' + encodeURIComponent(label) : symbol + '|' + interval;
}

function datedTimestamp(raw, time, offset) {
  if (!time && /^\d{9,13}$/.test(raw)) return Number(raw) / (raw.length > 10 ? 1000 : 1);
  const input = (raw + (time ? ' ' + time : '')).replace(/^(\d{4})[./](\d\d)[./](\d\d)/, '$1-$2-$3');
  const match = input.match(/^(\d{4})-(\d\d)-(\d\d)[T ](\d\d):(\d\d)(?::(\d\d))?(?:\.\d+)?(Z|[+-]\d\d:?\d\d)?$/i);
  if (!match) return NaN;
  const [,year,month,day,hour,minute,second='0',tz] = match;
  const parts = [year,month,day,hour,minute,second].map(Number);
  const timestamp = Date.UTC(parts[0],parts[1]-1,...parts.slice(2));
  const check = new Date(timestamp);
  if ([check.getUTCFullYear(),check.getUTCMonth()+1,check.getUTCDate(),check.getUTCHours(),check.getUTCMinutes(),check.getUTCSeconds()]
      .some((value,index)=>value!==parts[index])) return NaN;
  return timestamp / 1000 - (tz ? parseBrokerOffset(tz) : offset) * 60;
}

export function parseBrokerCsv(text, interval, { offset = 0, minimum = 1, coverage = .5, now = Date.now() / 1000 } = {}) {
  const step = Number(interval) * 60;
  if (!Number.isInteger(step) || step <= 0) throw new Error('interval');
  if (!Number.isInteger(offset) || Math.abs(offset) > 840) throw new Error('timezone');
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).map((line, i) => [line, i+1]).filter(([line])=>line.trim());
  if (!lines.length) throw new Error('short');
  if (lines.length > 160001) throw new Error('size');
  const first = lines[0][0];
  const delimiter = first.includes('\t') ? '\t' : first.includes(';') ? ';' : ',';
  const columns = first.split(delimiter).map(header);
  const isHeader = columns.some(value => ['time','date','timestamp','datetime','opentime','open','close'].includes(value));
  const date = isHeader ? columns.indexOf('date') : -1;
  const hhmm = date >= 0 ? columns.indexOf('time') : -1;
  const datetime = isHeader ? columns.findIndex(c=>['time','date','timestamp','datetime','opentime'].includes(c)) : 0;
  const mtHeaderless = !isHeader && /^\s*"?\d{4}[./-]\d\d[./-]\d\d"?\s*$/.test(first.split(delimiter)[0]) &&
    /^\s*"?\d\d:\d\d/.test(first.split(delimiter)[1] ?? '');
  const ohlc = isHeader ? ['open','high','low','close'].map(key=>columns.indexOf(key)) : mtHeaderless ? [2,3,4,5] : [1,2,3,4];
  if (datetime < 0 || ohlc.includes(-1)) throw new Error('columns');
  const seen = new Map();
  let duplicate = 0, openRows = 0;
  for (const [line, row] of lines.slice(isHeader ? 1 : 0)) {
    const fields = line.split(delimiter).map(field);
    const fail = code => { throw Object.assign(new Error(code), { row }); };
    let stamp;
    try {
      stamp = datedTimestamp(fields[date >= 0 ? date : datetime] || '', fields[mtHeaderless ? 1 : hhmm] || '', offset);
    } catch { fail('row'); }
    const ohlcValues = ohlc.map(i => {
      const raw = fields[i] || '';
      const value = delimiter === ',' ? raw : raw.replace(',', '.');
      return /^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) ? Number(value) : NaN;
    });
    const [open,high,low,close] = ohlcValues;
    if (!Number.isFinite(stamp) || stamp <= 0 || stamp > now || !ohlcValues.every(Number.isFinite) ||
        high < Math.max(open,close) || low > Math.min(open,close)) fail('row');
    if (stamp + step > now) { openRows++; continue; }
    const previous = seen.get(stamp);
    if (previous) {
      if (ohlcValues.some((value,i)=>previous[i+1]!==value)) fail('duplicate');
      duplicate++;
      continue;
    }
    seen.set(stamp,[stamp,...ohlcValues]);
  }
  const series = [...seen.values()].sort((a,b)=>a[0]-b[0]);
  if (series.length < minimum) throw new Error('short');
  let gaps = 0, missing = 0, consecutive = 0;
  for (let i=1;i<series.length;i++) {
    const slots = (series[i][0]-series[i-1][0])/step;
    if (!Number.isInteger(slots) || slots < 1) throw new Error('interval');
    if (slots === 1) consecutive++;
    else { gaps++; missing += slots-1; }
  }
  if (consecutive < (series.length-1)*coverage) throw new Error('interval');
  return {series, quality:{count:series.length, first:series[0][0], last:series.at(-1)[0], gaps, missing, duplicate, openRows}};
}
