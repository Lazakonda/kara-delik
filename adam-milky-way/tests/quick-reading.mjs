import assert from 'node:assert/strict';
import { parseQuickReading, parseQuickCommand, mountQuickReading } from '../src/quick-reading.js';

const names = ['XAU/USD','XAG/USD','BTC/USD','ETH/USD','EUR/JPY','USD/TRY','EUR/TRY','NVDA','Natural Gas','NASDAQ 100 CFD'];
const instruments = names.map(name => ({ name, code: name.replace('/',''), aliases: name === 'Natural Gas' ? ['Doğal Gaz'] : [] }));
function read(value, name, interval) {
  const result = parseQuickReading(value, instruments);
  assert.equal(result.instrument?.name, name, value);
  assert.equal(result.interval, interval, value);
}
read('Altın 4 saatlik', 'XAU/USD', '240');
read('  XAUUSDm H1  ', 'XAU/USD', '60');
read('  XAU / USD H1  ', 'XAU/USD', '60');
read('BTC/USD 5 dk', 'BTC/USD', '5');
read('EURJPY', 'EUR/JPY', '60');
read('dolar', 'USD/TRY', '60');
read('NVDA', 'NVDA', '60');
read('euro', 'EUR/TRY', '60');
read('Doğal Gaz 4 hours', 'Natural Gas', '240');
for (const [input,error] of [['', 'empty'],['merhaba','unknown'],['FOO/USD','unknown'],['LTCUSD','unknown'],
  ['EURJPY ile BTC','multiple'],['XAUUSD M15','timeframe'],['XAUUSD M1','timeframe'],['XAUUSD H1 H4','timeframe']]) {
  assert.equal(parseQuickReading(input,instruments).error,error,input);
}
const parse = input => parseQuickCommand(input,instruments);
assert.deepEqual(parse('Altın H4'),{type:'read',instrument:instruments[0],interval:'240'});
assert.deepEqual(parse('altını gümüş ile H4 kıyasla'),{type:'compare',instruments:instruments.slice(0,2),interval:'240'});
assert.deepEqual(parse('Gold and BTC: where do they diverge on H1?'),
  {type:'compare',instruments:[instruments[0],instruments[2]],interval:'60',topic:'divergence'});
assert.deepEqual(parse('Görsel XAUUSD H4'),{type:'image-scope',instrument:instruments[0],interval:'240'});
assert.deepEqual(parse('Görsel Altın M1'),{type:'image-scope',instrument:instruments[0],interval:'1'});
assert.deepEqual(parse('Resim ekle'),{type:'upload'});
for (const [input,expected] of [
  ['Arşivi aç','archive'], ['Günlük','journal'], ['Geçmiş testini aç','backtest'], ['Ayarlar','settings'],
  ['Samanyolu','catalog'], ['Open Atlas','catalog'], ['Mum tekrarını aç','replay'], ['risk ayarları','analysis'],
  ['kıyaslama ayarları','pair'], ['CSV yükle','files'], ['Çizim araçları','drawing'], ['full chart','drawing'],
]) assert.deepEqual(parse(input),{type:'panel',panel:expected},input);
for (const [input,expected] of [
  ['Grafikleri kıyasla','compare'], ['Nerede ayrışıyorlar?','divergence'], ['Özetle','summary'],
  ['Görseli incele','image'], ['Görsel ince ayar','image'], ['Image details','image'], ['Grafiği göster','graph'],
]) assert.deepEqual(parse(input),{type:'followup',topic:expected},input);
assert.deepEqual(parse('PaneLi Kapat'),{type:'home'});
assert.deepEqual(parse('terminali kilitle'),{type:'lock'});
assert.deepEqual(parse('dili değiştir'),{type:'language'});
assert.deepEqual(parse('İngilizceye geç'),{type:'language',language:'en'});
assert.deepEqual(parse('switch to Turkish'),{type:'language',language:'tr'});
assert.deepEqual(parse('Sessiz mod'),{type:'motion',enabled:false});
assert.deepEqual(parse('Hareketi durdur'),{type:'motion',enabled:false});
assert.deepEqual(parse('Hareketi başlat'),{type:'motion',enabled:true});
for (const [input,error] of [
  ['Altın M1','timeframe'],['XAUUSD ile EURJPY M1','timeframe'],['BTC H1 ile Altın H4','timeframe'],
  ['Altın ve BTC ve ETH','multiple'],['FOO/USD ile BTC','unknown'], ['Altın ve bilinmeyen','comparison'],
  ['bana bir şiir yaz','unknown'],
]) assert.deepEqual(parse(input),{error},input);

// Exercise the actual mount against the DOM surface it uses. No real user state.
class Node {
  constructor(tagName) { this.tagName=tagName; this.attrs={}; this.childNodes=[]; this.events={}; this.value=''; this.textContent=''; }
  append(...nodes) { this.childNodes.push(...nodes); }
  before(node) { this.inserted=node; }
  replaceChildren(...nodes) { this.childNodes=nodes; }
  setAttribute(key,value) { this.attrs[key]=value; }
  addEventListener(event,f) { this.events[event]=f; }
  focus() { document.activeElement=this; }
}
const terminal=new Node('main'), drawer=new Node('dialog'), classList=new Set();
classList.toggle=(name,on)=>on ? classList.add(name) : classList.delete(name);
classList.contains=classList.has.bind(classList);
globalThis.document={createElement:tag=>new Node(tag),body:{classList}};
globalThis.window={scrollTo(){}};
globalThis.location={hash:''};
let requests=[], selections=[], inspected=0;
const quick=mountQuickReading({terminal,drawer,read:value=>requests.push(value),file:item=>selections.push(item),inspect:()=>++inspected});
const section=terminal.inserted, [form,result]=section.childNodes, [attach,input,send]=form.childNodes;
assert.deepEqual(section.childNodes.map(n=>n.tagName),['form','div']); // no logo, title or nav
assert.deepEqual(form.childNodes.map(n=>n.tagName),['button','input','button']);
assert.equal(result.hidden,true);
assert(classList.has('quick-mode'));
quick.refresh((_,tr)=>tr);
assert.equal(input.attrs['aria-label'],'Grafik komutu yaz');
assert.equal(attach.textContent,'+');
assert.equal(send.attrs['aria-label'],'Komutu gönder');
let prevented=false;
form.events.submit({preventDefault(){prevented=true}});
assert(prevented);
assert.equal(requests.length,0);
quick.setInput('  Altın H4  ',true);
assert.equal(document.activeElement,input);
form.events.submit({preventDefault(){}});
assert.deepEqual(requests,['Altın H4']);
attach.events.click();
assert.equal(selections.length,1);
const screenshot={type:'image/png'};
form.events.paste({clipboardData:{files:[{type:'text/plain'},screenshot]},preventDefault(){}});
assert.equal(selections[1],screenshot);
quick.show('fixture read','Grafiği incele');
assert.equal(result.hidden,false);
assert.equal(result.childNodes[0].attrs.role,'status');
assert.equal(result.childNodes[0].textContent,'fixture read');
result.childNodes[2].events.click();
assert(!classList.has('quick-mode'));
assert.equal(inspected,1);
quick.resultMount.append(new Node('canvas'));
quick.show();
assert.equal(result.hidden,false); // rich content can stand alone
quick.clearResult();
assert.equal(result.hidden,true);
assert.equal(quick.getResultMount(),quick.resultMount);
console.log('Quick command parser and single-prompt DOM tests passed.');
