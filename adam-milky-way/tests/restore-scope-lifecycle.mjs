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
assert.match(source,/parseWorkspaceBackup\(await readRestorePreview\(restore,\(\)=>file.text\(\)\)\);\s*if\(!restore.current\(\)\)return;/);
assert.match(source,/chooseRestoreScope\(document,groups,phrase,\{signal:restore.signal\}\);\s*if\(!scope\|\|!restore.current\(\)\)return;/);
assert.match(source,/parseJournalBackup\(await readRestorePreview\(restore,\(\)=>file.text\(\)\)\);\s*if\(!restore.current\(\)\)return;/);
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
    new Function('picker','workspaceImport','importButton','imports','startJournalRestore','readRestorePreview',
      'maxWorkspaceBackupBytes','maxJournalBytes','parseWorkspaceBackup','parseJournalBackup','returnRestoreFocus','document',
      source.slice(from,to))(picker,button,button,imports,()=>({current:()=>false,dispose(){}}),
      (_scope,read)=>read(),100,100,()=>({}),()=>({}),()=>{},{});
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
