import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readAdamLayerCommand,readGreyZoneQuestion,readLiquidityLayerCommand} from '../src/adam-layer-command.js';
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
// Match the drawing route used in chat. The optional confirmation belongs
// only to the bare preview, never to a command copied from a drawing example.
const start=src.indexOf('function directAdamDraw('),end=src.indexOf('function runAdamDirectDraw(',start);
assert(start>0&&end>start);
const direct=runInNewContext(src.slice(start,end)+';directAdamDraw',{readAdamLayerCommand});
const sections=[...page.matchAll(/<section [^>]*aria-labelledby="start-(en|tr)">([\s\S]*?)<\/section>/g)];
assert.deepEqual(sections.map(m=>m[1]),['en','tr']);
for(const [,lang,body] of sections){
  const tr=lang==='tr';
  const eq=[...body.matchAll(/<li><code>([^<]+)<\/code><p>([^<]+)<\/p><\/li>/g)]
    .filter(([,command])=>readLiquidityLayerCommand(command)?.id==='liquidity');
  assert.equal(eq.length,1);
  const grey=body.match(/<dt><code>([^<]+)<\/code><\/dt><dd>([^<]+)<p>([\s\S]*?)<\/p><\/dd>/);
  assert(grey,'keep direct drawing and optional preview steps separate');
  for(const [id,[,command,description]] of [['liquidity',eq[0]],['reaction',grey]]){
    const request=readLiquidityLayerCommand(command);
    assert.deepEqual(request,{id,enabled:true});
    assert.deepEqual(direct(command,request),request,command);
    assert.match(description,tr?/doğrudan/:/directly/);
    assert.doesNotMatch(description,/apply|uygula/i);
  }
  const preview=grey[3].match(/<kbd>([^<]+)<\/kbd>/)?.[1];
  assert.equal(preview,tr?'gri':'Grey zones');
  const pending=readLiquidityLayerCommand(preview);
  assert.deepEqual(pending,{id:'reaction',enabled:true});
  assert.equal(direct(preview,pending),null);
  assert.match(grey[3],tr?/Önizleme.*Katman değişikliğini uygula/:/preview.*Apply layer change/);
  assert.equal((body.match(/Katman değişikliğini uygula|Apply layer change/g)||[]).length,1);
}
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

// Check the two cuts of the same illustrative series against the shipped detector.
// Ranges 1–6 are off-screen; bar 15 must not leak into the "before" chart.
const {reactionZones}=await import('../src/reaction-zones.js');
const tapes=[...page.matchAll(/<div class="tape" aria-hidden="true" data-closed="(\d+)">([\s\S]*?)<\/div>\s*<p class="chart-foot">/g)];
assert.deepEqual(tapes.map(m=>Number(m[1])),[12,15]);
let prefix;
for(const [,cut,html] of tapes){
  const bars=Array.from({length:6},(_,i)=>[(i+1)*60,103,104,102,103]);
  for(const [,i,o,h,l,c] of html.matchAll(/--bar:(\d+);--o:([\d.]+);--h:([\d.]+);--l:([\d.]+);--c:([\d.]+)/g)){
    assert.equal(+i,bars.length+1);
    bars.push([+i*60,+o,+h,+l,+c]);
  }
  assert.equal(bars.length,+cut);
  if(prefix)assert.deepEqual(bars.slice(0,prefix.length),prefix);
  prefix=bars;
  const [z]=reactionZones(bars,+cut,60,(+cut+1)*60).zones;
  assert.deepEqual([z.lower,z.formed,z.bottom,z.mid,z.top],[true,11,100,100.5,101]);
  assert.match(html,/class="zone"/);
  const tips=[...html.matchAll(/class="tip" style="--bar:(\d+);--price:([\d.]+)"/g)].map(m=>[+m[1],+m[2]]);
  assert.equal(z.arrow,+cut===12?null:14);
  assert.deepEqual(tips,z.arrow===null?[]:[[z.arrow+1,z.tip]]);
  if(+cut===15)assert.deepEqual(bars.at(-1).slice(1),[103,103.2,100.1,102]);
}
assert.match(page,/\.tape \.zone\{[^}]*linear-gradient\(/);
assert.match(page,/blue dot/);
assert.match(page,/mavi nokta/);
assert.doesNotMatch(page,/grey dot|gri nokta/);
assert.match(page,/When does the blue arrow appear\?/);
assert.match(page,/Mavi ok ne zaman çıkar\?/);
console.log('Illustrative reaction: fixed band at 12 closes, dot and arrow only at close 15.');
