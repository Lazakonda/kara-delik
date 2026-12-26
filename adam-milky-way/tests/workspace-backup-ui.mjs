import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { labelLocalBackup, mountLocalBackupShortcut } from '../src/workspace-backup-ui.js';

const keys = ['heading','journalTitle','workspaceTitle','journalNote','workspaceNote','transferNote',
  'journalExport','journalImport','workspaceExport','workspaceImport'];
const nodes = Object.fromEntries(keys.map(key => [key,{}]));
const en = english => english, tr = (_,turkish) => turkish;
labelLocalBackup(nodes,en);
assert.equal(nodes.journalTitle.textContent,'Journal only');
assert.match(nodes.workspaceNote.textContent,/candle archives, watched scenarios.*review settings/);
assert.match(nodes.workspaceNote.textContent,/scanner pause.*stay in this browser/);
assert.match(nodes.transferNote.textContent,/matching restore button.*keeps existing.*not encrypted/);
assert.match(nodes.transferNote.textContent,/screenshots, connection keys and passwords are not included/);
labelLocalBackup(nodes,tr);
assert.equal(nodes.workspaceTitle.textContent,'Tüm çalışma alanı');
assert.match(nodes.workspaceNote.textContent,/inceleme ayarları.*Samanyolu.*bu tarayıcıda kalır/);
assert.match(nodes.transferNote.textContent,/diğer cihaza.*mevcut kayıtları korur.*şifreli değildir/);
assert.notEqual(nodes.workspaceImport.textContent,nodes.journalImport.textContent);

const createNode = tag => ({
  tag, children: [], listeners: new Map(),
  append(node) { this.children.push(node); },
  addEventListener(type, handle) { this.listeners.set(type,handle); },
});
const anchor = createNode('section');
anchor.ownerDocument = {createElement:createNode};
let opens = 0;
const refresh = mountLocalBackupShortcut(anchor,{open:()=>{opens++;},phrase:en});
assert.equal(anchor.children.length,1);
const button = anchor.children[0].children[0];
assert.equal(button.type,'button');
assert.equal(button.textContent,'Backup / transfer');
assert.equal(opens,0);
refresh(tr);
assert.equal(button.textContent,'Yedekle / taşı');
assert.equal(opens,0);
button.listeners.get('click')();
assert.equal(opens,1);
assert.doesNotThrow(()=>mountLocalBackupShortcut(null)(en));

// Source wiring: both alternate entries point to the same disclosure, not a
// duplicate file picker or a second set of import/export operations.
const app = readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
assert.match(app,/list\.before\(root, filterPanel\)/);
assert.match(app,/mountLocalBackupShortcut\(archiveHeader, \{ open: openDeviceBackup, phrase \}\)/);
assert.match(app,/tradeDesk\.close\(\); openDeviceBackup\(\)/);
assert.match(app,/heading\.parentElement\.open = true;\s*heading\.focus\(\)/);
assert.match(app,/root\.append\(heading, transferNote, journalTitle, journalNote, controls, workspaceTitle, workspaceNote, workspaceControls, status\)/);
const guard = app.indexOf("throw new Error('workspace-session-archive')");
const write = app.indexOf('await restoreArchiveEntries(entries,entries.length?archiveCheck:undefined)',guard);
assert(guard > 0 && write > guard);
assert.match(app.slice(write),/if\s*\(!archives\.get\(key\)\?\.memoryOnly\)\s*archives\.delete\(key\)/);
assert.match(app,/const scope=await chooseRestoreScope\(document,groups,phrase,\{signal:restore.signal\}\);\s*if\(!scope\|\|!restore.current\(\)\)return;/);
assert.match(app,/const entries=scope.has\('archives'\)\?fileEntries:\[\]/);
assert.match(app,/if\(scope.has\('journal'\)\)applyJournalRestore\(plan\)/);
console.log('Local backup UX: EN/TR scope, click-only alternate entries, one focused shared panel, and separated operations.');

const workspaceExportCode=app.slice(app.indexOf('function installWorkspaceBackup'),app.indexOf('imports.register(workspaceImport)'));
assert.match(workspaceExportCode,/tradeDesk\.watchBackupSnapshot\(\)[\s\S]*download\.click\(\)/);
assert.doesNotMatch(workspaceExportCode,/tradeDesk\.watchSnapshot\(/);
assert.match(workspaceExportCode,/watch-backup-session[\s\S]*kaydedilememiş takip değişiklikleri/);
assert.match(workspaceExportCode,/watch-backup-unavailable[\s\S]*Kayıtlı takip listesi okunamadı/);
