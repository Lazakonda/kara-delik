import assert from 'node:assert/strict';
import {scanCoverage,scanCoverageCopy,scanResultHeadline,scanDataBreakdown} from '../src/trade-desk.js';
const tr=(_en,localized)=>localized,en=english=>english;
const rows=[
 ...Array.from({length:4},(_,i)=>({symbol:'F'+i,kind:'none'})),
 ...Array.from({length:147},(_,i)=>({symbol:'S'+i,kind:'stale'})),
 ...Array.from({length:16},(_,i)=>({symbol:'G'+i,kind:'gap'})),
];
assert.deepEqual(scanDataBreakdown(rows),[['stale',147],['candles',16]]);
const copy=scanCoverageCopy(scanCoverage(rows,167),tr);
assert.equal(copy.headline,'167 sembolden yalnızca 4 tanesi değerlendirildi');
assert.match(copy.emptyTop,/^Değerlendirilen 4 sembolde.*Kalan 163 sembol için sonuç yok\.$/);
assert.match(copy.emptyAll,/^Değerlendirilen 4 sembolde.*Kalan 163 sembol için sonuç yok\.$/);
const partial=scanCoverageCopy(scanCoverage(rows.slice(0,4),167),tr);
assert.match(partial.emptyTop,/Tarama tamamlanmadı/);
const none=scanCoverageCopy(scanCoverage([],167),tr);
assert.match(none.emptyTop,/Hiçbir sembol değerlendirilemedi/);
const all=scanCoverageCopy(scanCoverage(rows.slice(0,4),4),en);
assert.equal(all.headline,'');
assert.match(all.emptyTop,/among the 4 assessed symbols\.$/);
assert.doesNotMatch(all.emptyTop,/other/);
console.log('Exact 4/167 reproduction and complete, incomplete, or zero-assessed scan copy.');

const title=(rows,total,hasShortlist=false,lang=tr)=>scanResultHeadline(scanCoverage(rows,total),{hasShortlist},lang);
assert.equal(title([],167),'Henüz değerlendirme sonucu yok');
assert.equal(title(rows.slice(4),163),'Henüz değerlendirme sonucu yok');
assert.equal(title(rows.slice(0,4),167),'Henüz ilk 10 sonucu yok; tarama eksik');
assert.equal(title(rows,167),'Değerlendirilen piyasalarda ilk 10 sonucu yok');
assert.equal(title(rows.slice(0,4),167,true),'Geçici kısa liste');
assert.equal(title(rows,167,true,en),'Current shortlist');
