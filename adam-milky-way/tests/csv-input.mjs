import assert from 'node:assert/strict';
import { csvRecords, readCsvBytes } from '../src/csv-input.js';
import { parseImportedCsv, parseCsvFile } from '../src/csv-import.js';
const bytes = text => new TextEncoder().encode(text).buffer;
const ascii='timestamp,open,high,low,close,notes\n1704067200,100,102,99,101,"mt5, note with ; and\nline two"';
const {records,delimiter}=csvRecords(ascii);
assert.equal(delimiter,',');
assert.equal(records[1][5],'mt5, note with ; and\nline two');
assert.equal(parseImportedCsv(bytes(ascii),1,['',''],false).series[0][4],101);
const mt5='"<DATE>";"<TIME>";"<OPEN>";"<HIGH>";"<LOW>";"<CLOSE>";"NOTE"\r\n2024.01.01;03:00;100,25;102,25;99,75;101,25;"üç\tseans"';
for(const encoding of ['utf16le','utf16be']){
 const all=Buffer.from('\uFEFF'+mt5,'utf16le');if(encoding==='utf16be')all.swap16();
 const buffer=Uint8Array.from(all).buffer;
 assert.equal(readCsvBytes(buffer),mt5);
 assert.throws(()=>parseImportedCsv(buffer,1,['',''],false), /broker/);
 assert.throws(()=>parseImportedCsv(buffer,1,['Demo',''],false), /timezone/);
 assert.deepEqual(parseImportedCsv(buffer,1,['Demo','+03:00'],false).series,[[1704067200,100.25,102.25,99.75,101.25]]);
}
assert.throws(()=>readCsvBytes(Uint8Array.from([0x80]).buffer), /encoding/);
assert.throws(()=>csvRecords('a,b\n1,"unterminated'),/quotes/);
assert.throws(()=>csvRecords('a,b\n1,2\n3,4',2),/size/);
assert.equal(csvRecords('"a\tinside";b;c\n"x,inside";y;z').delimiter,';');
assert.equal((await parseCsvFile({ arrayBuffer:async()=>bytes(ascii) },1,['',''],false)).series.length,1);
let stopped=0;
globalThis.Worker=class {
 constructor(url,{type}){ assert(url.pathname.endsWith('/csv-worker.js'));assert.equal(type,'module'); }
 terminate(){stopped++;}
 postMessage(message,transfer) {
  assert.equal(message.buffer,transfer[0]);
  this.onmessage({data:{ok:true,value:parseImportedCsv(message.buffer,message.interval,message.inputs,message.archive)}});
 }
};
assert.equal((await parseCsvFile({ arrayBuffer:async()=>bytes(ascii) },1,['',''],false)).series[0][4],101);
assert.equal(stopped,1);
delete globalThis.Worker;
console.log('Vendored Papa Parse: CSV quotes, BOM, Turkish decimals, original MT5 UTC rules and worker transfer passed.');
