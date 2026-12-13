import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const code=await readFile(new URL('../src/observatory.js',import.meta.url),'utf8');
const section=code.slice(code.indexOf('function archiveFileScope()'),code.indexOf('function currentImportScope('));
const fixture=new Function(section.length?'unused':'missing',`
const events={}, controls={}, note={};
let sym='XAU/USD',lens='60',name='A',offset='+00:00',archiveRead=0;
let archiveFilesToPreview=null,archiveFileScopeChanged=false;
const pendingImports={},archives=new Map(),archiveImportTitle={},archiveSourceTitle={},archiveSource={},archiveNote=note;
const phrase=(_,tr)=>tr,currentSymbol=()=>[sym],byId=id=>({value:lens}),archiveKey=()=>[sym,lens,name].join('|');
const bind=id=>({addEventListener(event,fn){events[id]=fn;}});
const archivePreviewButton=controls.preview=bind('preview'),archiveFile=bind('file');
const renderDataImports=()=>labelArchivePicker(),renderHistory=()=>{},clearHistory=()=>{};
const brokerFields=()=>[name,offset],loadArchive=async()=>[],planArchiveImport=()=>({});
const parseCsvFile=async()=>new Promise(r=>{controls.finish=r;});
${section}
return {events,controls,note,pendingImports,scope:(symbol,time)=>{sym=symbol;lens=time;renderDataImports();},offset:value=>offset=value,
  select:()=>events.file({target:{files:[{size:100}],value:'f'}})};
` )();
fixture.select();assert.match(fixture.note.textContent,/XAU\/USD · 60 dk/);
fixture.scope('BTC/USD','60');assert.equal(fixture.controls.preview.hidden,true);
assert.match(fixture.note.textContent,/yeniden seç/);await fixture.events.preview();
assert.equal(fixture.controls.finish,undefined);
fixture.scope('XAU/USD','60');fixture.select();const obsolete=fixture.events.preview();fixture.offset('+03:00');
fixture.controls.finish({series:[]});await obsolete;assert.equal(fixture.pendingImports.archive,null);
const current=fixture.events.preview();fixture.controls.finish({series:[]});await current;
assert.deepEqual(fixture.pendingImports.archive.inputs,['A','+03:00']);
fixture.scope('XAU/USD','240');assert.equal(fixture.controls.preview.hidden,true);
console.log('Staged archive CSV files stay scoped to symbol and timeframe, and a changed offset defeats a pending preview.');
