import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {beginJournalRestore,chooseRestoreScope} from '../src/restore-scope.js';
class Drawer extends EventTarget {open=true;}
const drawer=new Drawer();let journal=true;
const scope=beginJournalRestore(drawer,()=>journal);
assert.equal(scope.current(),true);
journal=false;assert.equal(scope.current(),false);
journal=true;drawer.open=false;assert.equal(scope.current(),false);
drawer.dispatchEvent(new Event('close'));drawer.open=true;
assert.equal(scope.current(),false);
assert.equal(await chooseRestoreScope(null,[],String,{signal:scope.signal}),null);
const confirmed=beginJournalRestore(drawer,()=>journal);confirmed.dispose();
drawer.dispatchEvent(new Event('close'));assert.equal(confirmed.signal.aborted,false);
const source=await readFile(new URL('../src/observatory.js',import.meta.url),'utf8');
assert.match(source,/parseWorkspaceBackup\(await readRestorePreview\(restore,\(\)=>file.text\(\)\)\);\s*if\(!restore.current\(\)\)return;/);
assert.match(source,/chooseRestoreScope\(document,groups,phrase,\{signal:restore.signal\}\);\s*if\(!scope\|\|!restore.current\(\)\)return;/);
assert.match(source,/parseJournalBackup\(await readRestorePreview\(restore,\(\)=>file.text\(\)\)\);\s*if\(!restore.current\(\)\)return;/);
console.log('Journal and workspace file reads respect the source panel; a confirmed write is not interrupted by navigation.');
