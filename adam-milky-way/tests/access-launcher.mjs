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
let fetched = 0;
globalThis.fetch = async (url) => {
  assert.equal(new URL(url).pathname,'/src/terminal.v31.enc.json');
  fetched++;
  return {ok:true,json:async()=>({format:1,salt:salt.toString('base64'),iv:iv.toString('base64'),ciphertext:ciphertext.toString('base64')})};
};

class Node {
  listeners = new Map();
  attrs = new Map();
  setAttribute(key,value){this.attrs.set(key,value);}
  removeAttribute(key){this.attrs.delete(key);}
  addEventListener(name,fn){this.listeners.set(name,fn);}
  focus(){this.focused=true;}
}
const elements = new Map(['access-form','access-password','access-submit','access-reveal','access-language','access-status'].map(id=>[id,new Node()]));
const input = elements.get('access-password');
input.type = 'password';
let written;
globalThis.document = {
  documentElement: {},
  querySelectorAll: () => [],
  getElementById: id => elements.get(id),
  open(){this.opened=true;},
  write(html){assert(this.opened);written=html;},
  close(){this.closed=true;},
};
globalThis.location = {hash:''};
await import(moduleUrl(source('access.js').replace(/'\.\/motion-preference\.js\?v=\d+'/, "'"+motion+"'").replace(/'\.\/release\.js\?v=\d+'/,"'"+release+"'").replaceAll('import.meta.url',"'https://fixture.example/src/access.js'")));
const submit = elements.get('access-form').listeners.get('submit');
elements.get('access-language').listeners.get('click')();
input.value = 'incorrect';
assert.equal(fetched,0);
input.listeners.get('input')();
assert.equal(fetched,1,'typing warms only the encrypted payload');
assert.equal(written,undefined);
await submit({preventDefault(){}});
assert.equal(written,undefined);
assert.equal(input.attrs.get('aria-invalid'),'true');
assert.equal(elements.get('access-status').textContent,'Parola yanlış.');
input.value = password;
await submit({preventDefault(){}});
assert.equal(fetched,1);
assert(document.closed);
assert.equal(input.value,'');
assert(written.includes('src/observatory.js?v='+version));
assert(written.includes('src/observatory.css?v='+version));
assert.match(written, /^<!doctype html><html data-adam-starting>/);
assert(written.indexOf('id="adam-entry-style"') < written.indexOf('observatory.css'));
assert(written.indexOf('id="adam-entry-wait"') < written.indexOf('<h1>Fixture'));
assert(written.includes('Grafik açılıyor…') && written.includes('Giriş ekranına dön'));
assert(!written.includes(password));
console.log('Access launcher: restored Turkish UI, rejected bad fixture password, unlocked valid fixture and versioned both entry assets.');
