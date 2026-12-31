import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readAdamLayerCommand,readGreyZoneQuestion} from '../src/adam-layer-command.js';
import {readAdamVolumeProfile} from '../src/adam-volume-profile.js';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const gate=read('index.html');
assert.match(gate,/<a\b[^>]*href="preview\.html"[^>]*>See an example analysis<\/a>/);
assert.match(gate,/<input id="access-password" type="password"[^>]+required/);
const page=read('preview.html');
assert.match(page,/<html lang="en">/);
assert.match(page,/<section id="turkce" lang="tr"/);
assert.match(page,/Illustrative data/);
assert.match(page,/Not live market data/);
assert.match(page,/No password, account or payment needed/);
assert.match(page,/<a href="\.\/">Back to sign-in<\/a>/);
assert.match(page,/read-only example/);
assert.match(page,/@container \(max-width:430px\)\s*\{\s*svg text\s*\{font-size:24px/);
assert.match(page,/<code>Look at similar past setups<\/code>/);
assert.match(page,/<code>Geçmişe bak<\/code>/);
assert.match(page,/not a forecast/i);

assert.match(page,/After signing in, open a Kraken BTC\/USD chart/);
assert.match(page,/fewer than 12 closed candles are visible, zoom out/);
assert.match(page,/12’den az kapanmış mum görünüyorsa grafiği uzaklaştır/);
assert.match(page,/<code>Analyze, just write it<\/code>/);
assert.match(page,/<code>Analiz et sadece yaz<\/code>/);
const guide=read('USER-GUIDE.md');
assert.match(guide,/\[Parolasız örnek analizi aç\]\(preview\.html\)/);
assert.match(guide,/En az 12 görünen kapanmış mum ve doğrulanmış hacim gerekir/);
for(const forbidden of [/<script\b/i,/<form\b/i,/<iframe\b/i,/\bon\w+=/i,/(?:href|src)="(?:https?:)?\/\//i,/sealed-terminal|access-password|localStorage|sessionStorage/]){
  assert.doesNotMatch(page,forbidden);
}
// The Turkish launcher goes directly to this fragment. It must not land
// below the only chart or leave a second, English reading in the way.
assert.ok(page.indexOf('<section id="turkce"')<page.indexOf('<figure>'),'Turkish entry must precede the chart');
assert.equal(page.match(/<svg\b/g)?.length,1);
assert.match(page,/aria-labelledby="chart-title" aria-describedby="chart-description"/);
for(const id of ['chart-title','chart-description','turkce']){
  assert.equal(page.split('id="'+id+'"').length-1,1,'unique preview anchor: '+id);
}
assert.match(page,/<a href="preview\.html" lang="en">English<\/a>/);
assert.match(page,/<code>EQH\/EQL çiz<\/code>/);
assert.match(page,/<code>Draw liquidity zones<\/code>/);
assert.match(page,/Katman değişikliğini uygula/);
assert.match(page,/Apply layer change/);
assert.match(page,/not order book data/);
assert.match(page,/emir defteri verisi değildir/);
// Exercise the words a visitor can actually copy, not a second sample list.
const src=read('src/observatory.js');
const a=src.indexOf('function readAdamChartVolumeProfile('),b=src.indexOf('// Resolve the selected candle window',a);
assert(a>0&&b>a);
const profile=runInNewContext(src.slice(a,b)+';readAdamChartVolumeProfile',{readAdamVolumeProfile});
const help=[...page.matchAll(/<details>([\s\S]*?)<\/details>/g)];
assert.equal(help.length,2);
assert.match(page,/<kbd>gri<\/kbd>/);
assert.deepEqual(readAdamLayerCommand('gri'),{id:'reaction',enabled:true});
for(const [,body] of help){
  const commands=[...body.matchAll(/<code>([^<]+)<\/code>/g)].map(m=>m[1]);
  assert.equal(commands.length,3);
  const [draw,arrow,vp]=commands;
  assert.deepEqual(readAdamLayerCommand(draw),{id:'reaction',enabled:true});
  assert.equal(readGreyZoneQuestion(arrow),'detail');
  assert.equal(profile(vp),'status');
  assert.equal(profile(arrow),null);
  for(const question of [arrow,vp])assert.equal(readAdamLayerCommand(question),null);
  for(const q of ['“'+draw+'”',draw+'?',draw+' + VP'])assert.equal(readAdamLayerCommand(q),null);
  assert.equal(profile(vp+' + '+draw),null);
  assert.match(body,/EQH\/EQL/);
  assert.match(body,/not a trade signal|işlem sinyali değildir/);
}
console.log('Public preview reachable from sign-in, clearly fictional, and isolated from workspace access.');
