import assert from 'node:assert/strict';
import {prepareTerminalBoot,finishTerminalBoot,releaseVersion} from '../src/release.js';
const html='<!doctype html><html lang="en"><head><title>App</title><script type="module" src="src/observatory.js?v=31"></script></head><body class="legacy"><main>Legacy UI</main></body></html>';
const boot=prepareTerminalBoot(html,{turkish:true,timeout:0});
assert.match(boot,/^<!doctype html><html data-adam-starting lang="en"><head><style/);
assert.match(boot,/#adam-entry-wait\)\{visibility:hidden!important;opacity:0!important/);
assert(boot.includes('Grafik açılıyor…'));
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
