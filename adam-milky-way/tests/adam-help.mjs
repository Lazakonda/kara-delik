import assert from 'node:assert/strict';
import {isAdamHelp,adamHelpLines} from '../src/adam-help.js';
import {readLiquidityLayerCommand} from '../src/adam-layer-command.js';
import {readScenarioRequest} from '../src/adam-scenario-request.js';
import {isAdamHistoricalAnalogs} from '../src/adam-history-summary.js';
import {readAdamVolumeProfile} from '../src/adam-volume-profile.js';
import {adamChatPhrase} from '../src/adam-chat-phrases.js';
import {readFive} from '../src/adam-five.js';

for(const q of ['Yardım','Komutlar','Adam, neler yapabilirsin?','ne yaparsın','neler yapabiliyorsun','what can you do?'])assert.equal(isAdamHelp(q),true,q);
for(const q of ['FVG nedir?','Neler yapabilirsin XAUUSD al','Backtest et','Pine kodu yaz','Yapma','Yardımla grafikte çiz'])assert.equal(isAdamHelp(q),false,q);
assert(adamHelpLines().some(line=>line.includes('geçici')));
assert(!adamHelpLines().some(line=>line.includes('görüntüyü analiz')));
console.log('Capability help: focused requests only, current local functionality, no upload or order promise.');

for(const q of ['Komutlar neler?', 'ADAM hangi komutlar var?', 'Komutları listele',
 'Kısayolları göster','Komutların neler?', 'Hangi komutları kullanabilirim?',
 'What commands are available?', 'List commands', 'Show me the commands', 'What can I ask you?',
 'Show command examples','ADAM, bana kısayolları gösterir misin?', 'KOMUTLARIN NELER?',
 'Lütfen komutları listeler misin?', 'Please list the commands', 'What commands can I use?']){
 assert(isAdamHelp(adamChatPhrase(q)),q);
}
for(const q of [null, 0, '', ' '.repeat(141)+'help','Çizim komutları neler?', 'Mum tekrarı komutları',
 'Grafikte hangi komutlar var?', 'Klavye kısayollarını göster', 'Gri kısayolu ne?',
 'Kısayolları gösterme', 'Komutları listele ve FX çiz', 'Komutları göster, alarm kur',
 'Hangi indikatörler var?', 'ne var', 'Emin misin?', 'Listele', 'Draw VP', 'List drawing commands',
 'List commands and clear the chart', 'Show me the BTC commands','Do not list commands','Help with RSI'])
 assert.equal(isAdamHelp(q),false,String(q));
for(const q of ['Ne yapabilirsin?', 'Neler yapabiliyorsun?', 'New commands'])
 assert.equal(readFive(adamChatPhrase(q))?.action?.kind,'fiveHelp',q);
for(const en of [true,false]){
 const [quick,...details]=adamHelpLines((a,b)=>en?a:b);
 const examples=Array.from(quick.matchAll(/“([^”]+)”/gu),m=>m[1]);
 assert.equal(examples.length,4);
 const [analysis,grey,vp,history]=examples.map(adamChatPhrase);
 assert.equal(readScenarioRequest(analysis,()=>null)?.kind,'scan');
 assert.deepEqual(readLiquidityLayerCommand(grey),{id:'reaction',enabled:true});
 assert.equal(readAdamVolumeProfile(vp),'show');
 assert(isAdamHistoricalAnalogs(history));
 assert.match(quick,en?/verified volume/:/doğrulanmış hacim/);
 assert.match(quick,en?/not a forecast/:/tahmin değil/);
 assert.doesNotMatch(quick,/ADAM \d/);
 for(const extra of ['FVG','EMA','/alarm-durumu','/kirilim-liste'])assert(details.join(' ').includes(extra));
}
console.log('ADAM help: localized shortcuts resolve to four existing commands, no mixed or specialist request captured.');
