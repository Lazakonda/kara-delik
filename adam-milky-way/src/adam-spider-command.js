import {marketSearchKey} from './market-search.js?v=99631';

// Explicit affirmative drawing commands only: questions and negations do not draw.
export function isAdamSpiderDraw(input) {
  const words=String(input??'').split(/[^\p{L}\p{N}]+/u).map(marketSearchKey).filter(Boolean);
  const spider=words.some(word=>['orumcek','orumcekle','orumcegi','orumcegin','spider'].includes(word));
  if(!spider || /[?？]/.test(input) ||
    words.some(word=>/^(?:cizme|gosterme|isaretleme|yapma|kapat|sil|temizle)/.test(word)||
      ['degil','isteme','istemiyorum','dont','not','no','nasil','neden','why','how','yok','var','mi','mu'].includes(word)))return false;
  return words.some(word=>['ciz','cizer','cizsin','cizdir','goster','gostersin','isaretle','draw','plot','show'].includes(word));
}
