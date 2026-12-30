import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {beginJournalRestore,chooseRestoreScope,returnRestoreFocus} from '../src/restore-scope.js';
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
assert.match(source,/parseWorkspaceBackup\(await readRestoreBackupFile\(restore,file\)\);\s*if\(!restore.current\(\)\)return;/);
assert.match(source,/chooseRestoreScope\(document,groups,phrase,\{signal:restore.signal\}\);\s*if\(!scope\|\|!restore.current\(\)\)return;/);
assert.match(source,/parseJournalBackup\(await readRestoreBackupFile\(restore,file\)\);\s*if\(!restore.current\(\)\)return;/);
console.log('Journal and workspace file reads respect the source panel; a confirmed write is not interrupted by navigation.');

let focused=0;
const fake={body:{},documentElement:{}};
const trigger={isConnected:true,disabled:false,focus(options){assert.equal(options.preventScroll,true);focused++;}};
fake.activeElement=fake.body;
returnRestoreFocus(fake,{current:()=>true},trigger);
assert.equal(focused,1);
fake.activeElement={isConnected:true};
returnRestoreFocus(fake,{current:()=>true},trigger);
assert.equal(focused,1,'do not steal focus from an active control');
fake.activeElement=fake.body;
returnRestoreFocus(fake,{current:()=>false},trigger);
assert.equal(focused,1,'leaving the owning panel prevents late focus changes');

// Exercise the production file-change handlers with two ordinary local backup files.
// Hold the first file read open while the other picker delivers a selection.
const restoreModule=await import('../src/restore-scope.js');
for(const first of ['workspace','journal']){
  const starts=[];
  const imports=restoreModule.createBackupImportGate?.();
  const buttons={workspace:{disabled:false},journal:{disabled:false}};
  const flows={};
  for(const kind of Object.keys(buttons)){
    const start=source.indexOf(kind==='workspace'?'function installWorkspaceBackup(':'function installJournalControls(');
    const from=source.indexOf("  picker.addEventListener('change', async () => {",start);
    const to=source.indexOf('\n  });',from)+6;
    assert(from>start&&to>from);
    const picker={value:'selected',files:[{size:24,text(){starts.push(kind);return new Promise(resolve=>{flows[kind].finish=resolve;});}}],
      addEventListener(event,callback){assert.equal(event,'change');flows[kind]={run:callback};}};
    const button=buttons[kind];
    imports?.register(button);
    new Function('picker','workspaceImport','importButton','imports','startJournalRestore','readRestoreBackupFile',
      'maxWorkspaceBackupBytes','maxJournalBytes','parseWorkspaceBackup','parseJournalBackup','returnRestoreFocus','document',
      source.slice(from,to))(picker,button,button,imports,()=>({current:()=>false,dispose(){}}),
      (_scope,file)=>file.text(),100,100,()=>({}),()=>({}),()=>{},{});
  }
  const second=first==='workspace'?'journal':'workspace';
  const pending=flows[first].run();
  const overlapping=flows[second].run();
  try{
    assert.deepEqual(starts,[first],'a second backup must not be read while the first is pending');
    assert.equal(buttons[second].disabled,true);
  }finally{
    flows[first].finish('backup');flows[second].finish?.('backup');
    await Promise.all([pending,overlapping]);
  }
  assert(Object.values(buttons).every(button=>!button.disabled),'cancellation releases both import controls');
  const retry=flows[second].run();
  assert.deepEqual(starts,[first,second],'the other picker works after cancellation');
  flows[second].finish('backup');
  await retry;
}
console.log('Journal and workspace imports cannot overlap; both controls recover after cancellation.');

for(const fail of [false,true]){
  const imports=restoreModule.createBackupImportGate();
  const workspaceImport={disabled:false}, journalImport={disabled:false};
  imports.register(workspaceImport);imports.register(journalImport);
  let startPicker, pendingWrite, acknowledgeWrite, writes=0;
  const started=new Promise(resolve=>{acknowledgeWrite=resolve;});
  const picker={files:[{size:24,text:async()=>'backup'}],addEventListener(_,fn){startPicker=fn;}};
  const start=source.indexOf('function installWorkspaceBackup(');
  const from=source.indexOf("  picker.addEventListener('change', async () => {",start);
  const to=source.indexOf('\n  });',from)+6;
  const dependencies={
    picker,workspaceImport,imports,document:{},maxWorkspaceBackupBytes:100,
    startJournalRestore:()=>({current:()=>true,dispose(){},signal:new AbortController().signal}),
    readRestorePreview:(_,read)=>read(),
    readRestoreBackupFile:(_,file)=>file.text(),
    parseWorkspaceBackup:()=>({journalBackup:{},archives:[]}),
    previewArchiveRestore:async()=>({added:0,conflicts:0}),
    prepareJournalRestore:()=>({merged:{added:1,conflicts:0},paper:{added:0,conflicts:0}}),
    chooseRestoreScope:async()=>new Set(['journal']),
    restoreArchiveEntries:()=>new Promise((resolve,reject)=>{
      pendingWrite=()=>fail?reject(new Error('storage')):resolve({added:0,conflicts:0});
      acknowledgeWrite();
    }),
    restoreWorkspacePreferences:()=>{},applyJournalRestore:()=>{writes++;},returnRestoreFocus:()=>{},
    setJournalBackupStatus:()=>{},renderJournal:()=>{},phrase:en=>en,
  };
  new Function(...Object.keys(dependencies),source.slice(from,to))(...Object.values(dependencies));
  const operation=startPicker();
  await started;
  assert.equal(journalImport.disabled,true,'the confirmed write still holds both pickers');
  assert.equal(imports.acquire(),null);
  pendingWrite();
  await operation;
  assert.equal(writes,fail?0:1);
  assert.equal(workspaceImport.disabled,false);
  assert.equal(journalImport.disabled,false,'both pickers recover on either storage outcome');
}

// Leave the panel while an ordinary local file is still being read.
{
  const read=restoreModule.readRestoreBackupFile;
  const original=globalThis.FileReader;
  let pending,abortCalls=0;
  class LocalReader {
    readyState=0;
    readAsArrayBuffer(){this.readyState=1;pending=this;}
    abort(){this.readyState=2;abortCalls++;this.onabort?.();}
    finish(result){this.readyState=2;this.result=result;this.onload?.();}
  }
  globalThis.FileReader=LocalReader;
  const file={text(){return new Promise(()=>{});}};
  try{
    const owner=new Drawer();
    const leaving=beginJournalRestore(owner,()=>true,{leaveEvent:'journal-preview-leave'});
    const originalRead=read(leaving,file,300);
    owner.dispatchEvent(new Event('journal-preview-leave'));
    await assert.rejects(originalRead,{name:'AbortError'});
    assert.equal(abortCalls,1,'leaving cancels the file reader itself');
    assert.equal(pending.onload,null);
    leaving.dispose();
    const timed=beginJournalRestore(owner,()=>true);
    await assert.rejects(read(timed,file,10),{name:'TimeoutError'});
    assert.equal(abortCalls,2,'deadline cancels the file reader itself');
    timed.dispose();
    const retry=beginJournalRestore(owner,()=>true);
    const retryRead=read(retry,file,300);
    const expected='{"note":"Türkçe ✓"}';
    pending.finish(new TextEncoder().encode(expected).buffer);
    assert.equal(await retryRead,expected);
    assert.equal(pending.onload,null);
    retry.dispose();
  }finally{
    if(original===undefined)delete globalThis.FileReader;
    else globalThis.FileReader=original;
  }
}
console.log('Leaving or timing out a backup preview aborts the local file read; retry preserves UTF-8.');

// FileReader.readAsText silently replaces invalid UTF-8; backup restoration
// must instead refuse the raw bytes rather than change user-provided notes.
{
  const original=globalThis.FileReader;
  class ByteReader {
    readyState=0;
    readAsText(file){this.read(file,true);}
    readAsArrayBuffer(file){this.read(file,false);}
    read(file,text){
      this.readyState=1;
      queueMicrotask(()=>{
        this.readyState=2;
        this.result=text?new TextDecoder().decode(file.bytes):file.bytes.buffer.slice(file.bytes.byteOffset,file.bytes.byteOffset+file.bytes.byteLength);
        this.onload?.();
      });
    }
    abort(){this.readyState=2;this.onabort?.();}
  }
  globalThis.FileReader=ByteReader;
  const makeFile=bytes=>({bytes,size:bytes.byteLength});
  const encode=new TextEncoder();
  const restore=()=>({signal:new AbortController().signal});
  try{
    const corrupted=Uint8Array.from([123,34,110,111,116,101,34,58,34,255,34,125]);
    await assert.rejects(restoreModule.readRestoreBackupFile(restore(),makeFile(corrupted)),/backup-utf8/);
    const text='{"note":"Türkçe ✓ �"}';
    assert.equal(await restoreModule.readRestoreBackupFile(restore(),makeFile(encode.encode(text))),text,'valid replacement character is not rejected');
    const bom=Uint8Array.from([239,187,191,...encode.encode(text)]);
    assert.equal(await restoreModule.readRestoreBackupFile(restore(),makeFile(bom)),text);
  }finally{
    if(original===undefined)delete globalThis.FileReader;
    else globalThis.FileReader=original;
  }
}
console.log('Malformed UTF-8 backup bytes are rejected; valid Turkish, BOM and literal replacement-character notes round-trip.');
