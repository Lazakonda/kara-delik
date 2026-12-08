import Papa from './vendor/papaparse-5.7.0.js?v=46';

export function readCsvBytes(buffer) {
  const b = new Uint8Array(buffer);
  const codec = b[0] === 255 && b[1] === 254 ? 'utf-16le' :
    b[0] === 254 && b[1] === 255 ? 'utf-16be' : 'utf-8';
  try {
    const text = new TextDecoder(codec, { fatal: true }).decode(b);
    if (text.includes('\0')) throw new Error();
    return text;
  } catch { throw new Error('encoding'); }
}

export function csvRecords(text, limit = 160001) {
  const { data, errors, meta } = Papa.parse(text, {
    delimitersToGuess: [',', ';', '\t'],
    preview: limit + 1,
    skipEmptyLines: 'greedy',
    dynamicTyping: false,
  });
  if (data.length > limit || meta.truncated) throw new Error('size');
  if (errors.some(error => error.type === 'Quotes')) {
    const error = errors.find(item => item.type === 'Quotes');
    throw Object.assign(new Error('quotes'), { row: (error.row ?? 0) + 1 });
  }
  return { delimiter: meta.delimiter, records: data.map(row => row.map(value => value.trim())) };
}

export function csvHasBrokerDates(text) {
  // Format hints only: never infer an actual broker or UTC offset.
  return /^(?:\uFEFF)?\s*"?<DATE>"?\s*[;,\t]/i.test(text) ||
    /^(?:\uFEFF)?\s*"?\d{4}[./]\d\d[./]\d\d"?\s*[;,\t]\s*"?\d\d:\d\d/.test(text);
}
