import assert from 'node:assert/strict';
import { createLocalWorkspaceStatus, describeLocalWorkspaceStatus } from '../src/local-workspace-status.js';

const tr = (_,turkish) => turkish;
const journal = facts => describeLocalWorkspaceStatus('journal', facts, tr);
const archive = facts => describeLocalWorkspaceStatus('archive', facts, tr);

assert.match(journal({status:'loading',journalCount:0,paperCount:0}),/kontrol ediliyor/);
assert.doesNotMatch(journal({status:'loading',journalCount:0,paperCount:0}),/0|boş|kayıt yok/);
assert.doesNotMatch(journal({status:'error',visibleCount:0,filtered:true}),/filtrelere uyan/);
assert.match(journal({status:'error'}),/kontrol edilemedi/);
assert.match(journal({status:'ready',journalCount:0,paperCount:0}),/JSON yedeğini geri yükle/);
assert.doesNotMatch(journal({status:'ready',journalCount:0}),/deneme kararı kaydet/);
assert.doesNotMatch(journal({status:'ready',journalCount:'0'}),/0 günlük kaydı/);
assert.doesNotMatch(journal({status:'ready',journalCount:-1}),/-1 günlük kaydı/);
assert.match(journal({status:'ready',journalCount:9,paperCount:2,visibleCount:0,filtered:true}),/9 günlük kaydı · 2 deneme kararı.*Bu filtrelere uyan kayıt yok/);
assert.match(journal({status:'ready',journalCount:5,paperCount:2,visibleCount:3,filtered:true}),/Görünen: 3/);
assert.doesNotMatch(journal({status:'ready',journalCount:5,visibleCount:3,filtered:false}),/Görünen:/);
assert.match(archive({status:'ready',archiveCount:3,candleCount:721,symbol:'XAU/USD',interval:'1',broker:'Demo'}),
  /3 yerel arşiv · XAU\/USD · 1 dk · Demo: 721 kapanmış mum/);
assert.match(archive({status:'ready',archiveCount:0,candleCount:0}),/Yüklü mum yok.*CSV/);
assert.doesNotMatch(archive({status:'ready',symbol:'XAU/USD'}),/Yüklü mum yok|0 .*mum/);
assert.match(archive({status:'ready',archiveCount:4,candleCount:0,symbol:'XAU/USD',filtered:true}),/4 yerel arşiv.*Seçime uyan mum yok/);
assert.match(archive({status:'ready',candleCount:20,sessionOnly:true}),/Yalnızca bu oturumda/);
assert.doesNotMatch(archive({status:'ready',candleCount:20,sessionOnly:true}),/bulut eşitlemesi yok/);
assert.match(archive({status:'unavailable',archiveCount:0,candleCount:0}),/Yerel arşiv kontrol edilemedi/);
assert.match(describeLocalWorkspaceStatus('archive',{status:'loading'}),/Checking the local archive/);

function testAnchor(tagName, options) {
  const anchor = {
    tagName, parentNode:{}, ownerDocument:{ createElement: tag => ({tag, textContent:'',
      attrs:{}, setAttribute(key,value){ this.attrs[key]=value; } }) },
    after(element){this.next=element;}, before(element){this.previous=element;},
  };
  const update = createLocalWorkspaceStatus(anchor, options);
  return [anchor, update];
}
const [summary, uk] = testAnchor('SUMMARY',{kind:'archive',after:false});
assert(summary.next?.hidden);
assert.equal(summary.previous,undefined); // summary remains first in its details
assert.equal(summary.next.attrs.role,'status');
assert.equal(summary.next.attrs['aria-atomic'],'true');
uk({status:'loading',archiveCount:0},tr);
assert.equal(summary.next.hidden,false);
assert.match(summary.next.textContent,/kontrol ediliyor/);
uk({status:'ready',archiveCount:1,candleCount:20},tr);
assert.match(summary.next.textContent,/1 yerel arşiv.*20 kapanmış mum/);
const [heading] = testAnchor('H2',{after:false});
assert(heading.previous);
assert.doesNotThrow(()=>createLocalWorkspaceStatus(null)({status:'loading'},tr));
console.log('Local Journal/Archive status passes known counts, loading and failure, filter emptiness, session-only text, and accessible mounting.');
