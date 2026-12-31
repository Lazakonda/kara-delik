import assert from 'node:assert/strict';
import {prepareTerminalBoot,finishTerminalBoot,releaseVersion} from '../src/release.js';
const html='<!doctype html><html lang="en"><head><title>App</title><script type="module" src="src/observatory.js?v=31"></script></head><body class="legacy"><main>Legacy UI</main></body></html>';
const boot=prepareTerminalBoot(html,{turkish:true,timeout:0});
assert.match(boot,/^<!doctype html><html data-adam-starting lang="en"><head><style/);
assert.match(boot,/#adam-entry-wait\)\{visibility:hidden!important;opacity:0!important/);
assert(boot.includes('Yükleniyor…'));
assert(boot.includes('Grafik yüklenemedi'));
assert(boot.includes('src/observatory.js?v='+releaseVersion));
assert.match(boot,/\}, 500\);/);
assert.equal(prepareTerminalBoot(boot),boot);
assert(!prepareTerminalBoot('<p>Fixture</p>').includes('data-adam-starting'));
let unmasked=false, removed=[];
finishTerminalBoot({documentElement:{removeAttribute(name){assert.equal(name,'data-adam-starting');unmasked=true;}},
getElementById(id){return {remove(){removed.push(id);}}}});
assert(unmasked);assert.deepEqual(removed,['adam-entry-wait','adam-entry-style']);
console.log('Protected shell is dark before legacy rendering; ready only after the chart, retries if the module cannot start.');

const { terminalLanguage } = await import('../src/release.js');
assert.equal(terminalLanguage(null,'tr-TR'),'tr');
assert.equal(terminalLanguage('en','tr-TR'),'en');
assert.equal(terminalLanguage('tr','en-GB'),'tr');
assert.equal(terminalLanguage(null,'en-GB'),'en');

// The three reviewed styles start in parallel, but cannot block the status script.
const pageWith=links=>html.replace('<title>App</title>',links);
const sheet='<link rel="stylesheet" href="src/observatory.css?v=31">';
const ready=prepareTerminalBoot(pageWith(sheet));
for(const name of ['observatory','classic-quality','mission-shell']){
 const href='src/'+name+'.css?v='+releaseVersion;
 const preload='<link rel="preload" as="style" href="'+href+'">';
 const link='<link rel="stylesheet" href="'+href+'">';
 assert(ready.includes(preload)&&ready.indexOf(preload)<ready.indexOf('</head>'));
 assert(ready.indexOf(link)>ready.indexOf('id="adam-entry-retry"'));
 assert(ready.indexOf(link)<ready.indexOf('<main>'));
}
assert.equal(prepareTerminalBoot(ready),ready);
for(const other of ['<!--'+sheet+'-->','<script>const example='+JSON.stringify(sheet)+'</script>',
 '<template>'+sheet+'</template>',sheet+'<style>main{color:red}</style>',
 '<link rel="stylesheet" href="https://example.invalid/src/observatory.css">',
 '<link rel="stylesheet" href="src/observatory.css" media="print">']){
 const check=prepareTerminalBoot(pageWith(other));
 assert(!check.includes('as="style" href="src/observatory.css'));
 assert(!check.slice(check.indexOf('<body')).includes('href="src/observatory.css'));
}

// The optional warm request must use exactly the URL consumed by the reader.
const {readFileSync}=await import('node:fs');
const reader=readFileSync(new URL('../src/adam-scenario-view.js',import.meta.url),'utf8');
const path=reader.match(/const copyURL=new URL\('\.\/(adam-reading-copy\.js\?v=\d+)'/)[1];
const warmBoot=prepareTerminalBoot(html,{warm:{bundle:{chartAliases:[],chartHints:[]}}});
assert(warmBoot.includes("new URL('src/"+path+"',location.href)"));
assert(warmBoot.indexOf('type="importmap"')<warmBoot.indexOf('import(href)'));
