import assert from 'node:assert/strict';
import {isAdamSpiderDraw} from '../src/adam-spider-command.js';
for(const phrase of ['Örümcekle çiz','Örümcek ile çiz','Grafiği örümcekle çizer misin','Örümcek çizsin','EUR/USD grafiğini örümcekle çiz','Draw with Spider'])assert(isAdamSpiderDraw(phrase),phrase);
for(const phrase of ['Örümcekle çiz yok','Örümcekle çizme','Örümcek nasıl çiziyor?','Örümcekle çiz?','Örümceği kapat','Grafiği çiz','Örümcekle çiz istemiyorum',''])assert(!isAdamSpiderDraw(phrase),phrase);
