import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../src/scan-review.js', import.meta.url), 'utf8');
const { scanNextStep, createScanReview } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
const ready = { bodies: 30, structure: true, axis: 'auto', resolvedIdentity: true };
const cases = [
  [{upload:'reading'}, ['loading',null]], [{upload:'error'}, ['failed','replace']],
  [{selection:true}, ['selecting','crop']], [{calibration:true}, ['calibrating','calibrate']],
  [{bodies:0}, ['candles','crop']], [{structure:false}, ['candles','crop']],
  [{axis:'reading'}, ['scaling',null]], [{axis:'missing'}, ['no-scale','calibrate']],
  [{match:'searching'}, ['matching',null]], [{match:'match'}, ['matched','match-review']],
  [{unsupported:true}, ['unsupported','review']], [{monochrome:true}, ['mono','review']],
  [{resolvedIdentity:false}, ['no-identity','identity']], [{match:'no-data'}, ['no-data','match']], [{match:'no-data',minutes:'1'}, ['no-data-m1','archive']],
  [{match:'insufficient'}, ['no-sequence','crop']], [{match:'ambiguous'}, ['several','review']],
  [{match:'context-conflict'}, ['context-conflict','review']], [{match:'none'}, ['no-match','review']], [{}, ['estimated','match']],
];
for (const [state, expected] of cases) assert.deepEqual(scanNextStep({ ...ready, ...state }), expected);
console.log('Screenshot review states passed:', cases.length);


class TestNode {
  constructor(tag) { this.tag = tag; this.children = []; this.attributes = {}; this.dataset = {}; this.listeners = {}; }
  append(...children) { this.children.push(...children); }
  before(child) { this.beforeNode = child; }
  setAttribute(key, value) { this.attributes[key] = value; }
  addEventListener(key, handler) { this.listeners[key] = handler; }
}
globalThis.document = { createElement: tag => new TestNode(tag) };
const anchor = new TestNode('div');
anchor.parentNode = {};
const upload = new TestNode('button');
upload.classList = { add() {} };
let action;
const render = createScanReview(anchor, upload, name => { action = name; });
const card = anchor.beforeNode;
const details = card.children[5];
const [summary, facts, legend, moreActions] = details.children;
const inspect = moreActions.children[1];
const levels = moreActions.children[3];
const exportReading = moreActions.children[4];
const primary = card.children[4].children[0];
const tr = (_, turkish) => turkish;
render({ ...ready, visible:true, traces:32, inspection:false }, tr);
assert.equal(summary.textContent, 'Okuma ayrıntıları');
assert.equal(details.tag, 'details');
assert.notEqual(details.open, true);
assert.equal(primary.textContent,'Geçmişte ara');
const jump=card.children[4].children[1];
assert.equal(jump.hidden,false,'image is reachable without the details drawer');
assert.equal(jump.textContent,'Görseli grafikte aç');
jump.listeners.click();assert.equal(action,'jump');
assert.equal(facts.children.length,5,'diagnostic facts are not removed');
details.open=true;
assert.equal(inspect.textContent, 'Algılanan mumları aç');
assert.equal(inspect.hidden, false);
assert.equal(legend.hidden, true);
inspect.listeners.click();
assert.equal(action, 'inspection');
render({ ...ready, visible:true, traces:32, inspection:true, gapCount:2, inspectionRange:['2.100', '1.900'] }, tr);
assert.equal(inspect.hidden, true);
assert.equal(legend.hidden, false);
assert.match(legend.textContent, /Turkuaz.*2\.100.*sarı.*kanıtlamaz/);
render({ ...ready, visible:true, traces:32, inspection:true, upload:'reading' }, tr);
assert.equal(inspect.hidden, true);
assert.equal(legend.hidden, true);
assert.equal(details.hidden,true);
render({visible:false},tr);
assert.equal(details.open,false);
render({ ...ready, visible:true, axis:'missing' },tr);
assert.equal(primary.textContent,'İki fiyatı işaretle','recovery stays visible without opening details');
assert.equal(jump.hidden,true,'do not draw attention away from scale recovery');
assert.match(card.children[3].textContent,/iki fiyat işaretle/);
render({ visible:true, upload:'error', uploadError:'Görsel çok büyük' },tr);
assert.equal(primary.textContent,'Başka görsel seç');
assert.equal(card.children[3].textContent,'Görsel çok büyük');
render({...ready,visible:true,geometric:{direction:'down',count:31,range:[42,53]},prettyPrice:price=>String(price)},tr);
assert.equal(card.children[2].hidden,false);
assert.match(card.children[2].textContent,/tepe ve dipler düşüyor.*31 görünen mum.*yaklaşık fiyat aralığı 42–53/);
render({...ready,visible:true,upload:'reading',uploadError:'Örümcek mum izlerini okuyor…'},tr);
assert.equal(card.children[2].hidden,true);
assert.equal(card.children[3].textContent,'Örümcek mum izlerini okuyor…');
render({...ready,visible:true,observedLines:2,imageLinesVisible:true,detectedLayer:true},tr);
assert.equal(levels.textContent,'Tepe ve dip çizgilerini gizle');
levels.listeners.click();assert.equal(action,'levels');
render({...ready,visible:true,observedLines:2,imageLinesVisible:true,detectedLayer:false},tr);
assert.equal(levels.textContent,'Tepe ve dip çizgilerini göster');
render({...ready,visible:true,canExport:true,match:'match',matchContextCheck:'consistent',matchContextCount:12},tr);
assert.equal(primary.textContent,'Kıyaslama grafiğini aç');
assert.match(card.children[3].textContent,/12 önceki mum/);
assert.equal(exportReading.hidden,false);
exportReading.listeners.click();
assert.equal(action,'export-reading');
render({...ready,visible:true,match:'context-conflict'},tr);
assert.match(card.children[3].textContent,/Tarih seçilmedi/);
assert.equal(exportReading.hidden,true);
console.log('Screenshot inspection, overlay toggle, verified-context status and text-only export controls passed.');

const {scanEvidenceAtAGlance}=await import('../src/scan-review.js');
const trOverview=(_,tr)=>tr;
const evidence=(data)=>scanEvidenceAtAGlance(data,trOverview);
assert.match(evidence({}),/Sembol okunmadı.*Zaman dilimi okunmadı.*Fiyat ölçeği yok.*Geçmiş veri karşılaştırılmadı/);
assert.match(evidence({symbol:'XAU/USD',manualSymbol:true,candidateMinutes:60,axis:'missing',axisReason:'conflicting-scales',match:'match'}),
  /elle seçildi.*60 dk \(belirsiz\).*Fiyat etiketleri çelişkili.*Doğrulanmış tarih yok/);
assert.match(evidence({symbol:'XAU/USD',minutes:60,axis:'auto',resolvedIdentity:true,match:'match',matchProvenance:'same-source'}),
  /XAU\/USD \(görselden\).*60 dk \(görselden\).*Yaklaşık ölçek.*Geçmiş veri adayı.*tarih doğrulanmadı/i);
assert.match(evidence({symbol:'XAU/USD',manualSymbol:true,minutes:5,manualTime:true,axis:'manual',resolvedIdentity:true,match:'match',matchProvenance:'other-source'}),
  /elle seçildi.*5 dk \(elle seçildi\).*Elle ayarlanan ölçek.*Yalnızca desen benzer.*tarih doğrulanmadı/i);
assert.match(evidence({ambiguousIdentity:true,match:'context-conflict'}),/Sembol belirsiz.*Doğrulanmış tarih yok/);
render({...ready,visible:true,match:'insufficient',matchLimit:'outside-scale',cropped:true,bodies:30,wicks:20},tr);
assert.match(card.children[3].textContent,/art arda 16 tam mum yok/);
assert.equal(primary.textContent,'İki fiyatı işaretle');
assert.match(facts.children[2].children[1].textContent,/seçili alan/);
render({...ready,visible:true,match:'match',olderAnchor:true,matchProvenance:'same-source'},tr);
assert.match(card.children[3].textContent,/daha önceki bir bölümü kullanıyor/);
assert.match(evidence({symbol:'XAU/USD',timeframeReading:'conflict'}),/Zaman dilimleri çelişkili/);
assert.match(evidence({symbol:'XAU/USD',axisReason:'insufficient'}),/Yeterli tutarlı fiyat etiketi yok/);
assert.match(evidence({symbol:'XAU/USD',match:'ambiguous'}),/Birden fazla tarih adayı/);
for (const match of ['no-data','match-error']){
  render({...ready,visible:true,match,matchTimedOut:match==='match-error'},tr);
  assert.equal(primary.textContent,'Geçmiş aramasını yeniden dene');
  primary.listeners.click();assert.equal(action,'match');
  if(match==='match-error') assert.match(card.children[3].textContent,/zaman aşımı.*Görsel değişmedi/);
}
