import assert from 'node:assert/strict';
import {isAdamHelp,adamHelpLines} from '../src/adam-help.js';
for(const q of ['Yardım','Komutlar','Adam, neler yapabilirsin?','ne yaparsın','neler yapabiliyorsun','what can you do?'])assert.equal(isAdamHelp(q),true,q);
for(const q of ['FVG nedir?','Neler yapabilirsin XAUUSD al','Backtest et','Pine kodu yaz','Yapma','Yardımla grafikte çiz'])assert.equal(isAdamHelp(q),false,q);
assert(adamHelpLines().some(line=>line.includes('geçici')));
assert(!adamHelpLines().some(line=>line.includes('görüntüyü analiz')));
console.log('Capability help: focused requests only, current local functionality, no upload or order promise.');
