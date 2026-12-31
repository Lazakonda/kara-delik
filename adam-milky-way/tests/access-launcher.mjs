import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomBytes, createCipheriv, pbkdf2Sync } from 'node:crypto';

const source = file => readFileSync(new URL('../src/' + file, import.meta.url), 'utf8');
const moduleUrl = s => 'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
const release = moduleUrl(source('release.js'));
const motion = moduleUrl(source('motion-preference.js'));
const index = readFileSync(new URL('../index.html', import.meta.url),'utf8');
const version = index.match(/src\/access\.js\?v=(\d+)/)[1];
const clear = '<!doctype html><html><head><link href="src/observatory.css?v=31" rel="stylesheet"><script type="module" src="./src/observatory.js?v=31"></script></head><body><h1>Fixture</h1></body></html>';
const password = randomBytes(20).toString('hex');
const salt = randomBytes(16), iv = randomBytes(12);
const aes = createCipheriv('aes-256-gcm',pbkdf2Sync(password,salt,600000,32,'sha256'),iv);
const ciphertext = Buffer.concat([aes.update(clear),aes.final(),aes.getAuthTag()]);
let fetched = 0, openedOversizedBody=false;
const fixturePayload={format:1,salt:salt.toString('base64'),iv:iv.toString('base64'),ciphertext:ciphertext.toString('base64')};
globalThis.fetch = async (url) => {
  assert.equal(new URL(url).pathname,'/src/terminal.v31.enc.json');
  fetched++;
  if(fetched===1)return {ok:true,headers:new Headers({'Content-Length':String(1024*1024+1)}),
    json:async()=>{openedOversizedBody=true;return fixturePayload;},
    get body(){openedOversizedBody=true;return new Response(JSON.stringify(fixturePayload)).body;}};
  return new Response(JSON.stringify(fixturePayload),{headers:{'Content-Type':'application/json'}});
};

class Node {
  listeners = new Map();
  attrs = new Map();
  setAttribute(key,value){this.attrs.set(key,value);}
  removeAttribute(key){this.attrs.delete(key);}
  addEventListener(name,fn){this.listeners.set(name,fn);}
  focus(){this.focused=true;}
}
const elements = new Map(['access-form','access-password','access-submit','access-reveal','access-language','access-status','access-preview'].map(id=>[id,new Node()]));
const input = elements.get('access-password');
input.type = 'password';
let written, labelPasses=0;
globalThis.document = {
  documentElement: {},
  querySelectorAll: () => {labelPasses++;return [];},
  getElementById: id => elements.get(id),
  open(){this.opened=true;},
  write(html){assert(this.opened);written=html;},
  close(){this.closed=true;},
};
globalThis.location = {hash:''};
const {readTerminalJson} = await import(moduleUrl((source('access.js')+'\nexport {readTerminalJson};').replace(/'\.\/motion-preference\.js\?v=\d+'/, "'"+motion+"'").replace(/'\.\/release\.js\?v=\d+'/,"'"+release+"'").replaceAll('import.meta.url',"'https://fixture.example/src/access.js'")));
const raw = new TextEncoder().encode('{"language":"Türkçe"}');
const pieces = [raw.slice(0,15),raw.slice(15)];
const streamResponse = new Response(new ReadableStream({start(controller){
  for(const piece of pieces)controller.enqueue(piece);
  controller.close();
}}));
assert.deepEqual(await readTerminalJson(streamResponse,raw.length),{language:'Türkçe'});
let cancelled=false;
const smallInvalid = new Response(new ReadableStream({start(controller){
  controller.enqueue(new Uint8Array([123,34,97]));controller.enqueue(new Uint8Array([34,125]));
},cancel(){cancelled=true;}}));
await assert.rejects(readTerminalJson(smallInvalid,4),/too large/);
assert.equal(cancelled,true,'crossing a small test budget cancels the unfinished stream');
await assert.rejects(readTerminalJson(new Response('{not JSON')),SyntaxError);
const submit = elements.get('access-form').listeners.get('submit');
elements.get('access-language').listeners.get('click')();
assert.equal(elements.get('access-preview').attrs.get('href'),'preview.html#turkce',
  'Turkish entry must take the visitor directly to the Turkish help');
elements.get('access-language').listeners.get('click')();
assert.equal(elements.get('access-preview').attrs.get('href'),'preview.html');
elements.get('access-language').listeners.get('click')();
input.value=password;
await submit({preventDefault(){}});
assert.equal(openedOversizedBody,false,'oversized announced response must not enter parsing');
assert.equal(written,undefined);
assert.equal(elements.get('access-status').textContent,'Terminal yüklenemedi. Bağlantını kontrol edip tekrar dene.');
assert.equal(input.attrs.has('aria-invalid'),false);
input.value = 'incorrect';
assert.equal(fetched,1);
const beforeEdit=labelPasses;
input.listeners.get('input')();
assert.equal(elements.get('access-status').textContent,'','edit clears the prior load error');
assert.equal(elements.get('access-status').attrs.get('data-state'),'');
assert.equal(labelPasses,beforeEdit,'edits should not rebuild the translated labels');
assert.equal(fetched,2,'typing warms only the encrypted payload');
assert.equal(written,undefined);
await submit({preventDefault(){}});
assert.equal(written,undefined);
assert.equal(input.attrs.get('aria-invalid'),'true');
assert.equal(elements.get('access-status').textContent,'Parola yanlış.');
input.value = password;
input.listeners.get('input')();
assert.equal(input.attrs.has('aria-invalid'),false);
assert.equal(elements.get('access-status').textContent,'');
assert.equal(labelPasses,beforeEdit,'submit and error should update the status only');
await submit({preventDefault(){}});
assert.equal(fetched,2);
assert(document.closed);
assert.equal(input.value,'');
assert(written.includes('src/observatory.js?v='+version));
assert(written.includes('src/observatory.css?v='+version));
assert.match(written, /^<!doctype html><html data-adam-starting>/);
assert(written.indexOf('id="adam-entry-style"') < written.indexOf('observatory.css'));
assert(written.indexOf('id="adam-entry-wait"') < written.indexOf('<h1>Fixture'));
assert(written.includes('Yükleniyor…') && written.includes('Giriş ekranına dön'));
assert(!written.includes(password));
console.log('Access launcher: bounded terminal stream before parsing, rejects invalid or oversized replies, survives retry, and preserves authentication and versioned entry assets.');
