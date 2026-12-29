import assert from 'node:assert/strict';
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
for(const forbidden of [/<script\b/i,/<form\b/i,/<iframe\b/i,/\bon\w+=/i,/(?:href|src)="(?:https?:)?\/\//i,/sealed-terminal|access-password|localStorage|sessionStorage/]){
  assert.doesNotMatch(page,forbidden);
}
console.log('Public preview reachable from sign-in, clearly fictional, and isolated from workspace access.');
