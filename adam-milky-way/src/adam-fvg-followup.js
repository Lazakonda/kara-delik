import {describeFvgEvidence} from './adam-fvg-evidence.js?v=99467';

const filled=new Set(['bu fvg doldu mu','bu fvg dolmuş mu','o fvg doldu mu','fvg doldu mu',
  'did this fvg fill','has this fvg filled','is this fvg filled']);
const contact=new Set(['bu fvg ye temas oldu mu','bu fvg temas aldı mı','bu fvg ye dokundu mu',
  'fiyat bu fvg ye dokundu mu','did price touch this fvg','was this fvg touched']);
export function readAdamFvgFollowup(input){
  const text=String(input??'').toLocaleLowerCase('tr-TR').normalize('NFC')
    .replace(/['’]/gu,' ').replace(/[?!.,]+$/u,'').trim().replace(/\s+/gu,' ');
  return filled.has(text)?'filled':contact.has(text)?'contact':null;
}

const signature=(bars,index)=>JSON.stringify(bars.slice(index,index+3).map(bar=>bar?.slice(0,5)));
export function pinAdamFvgFollowup(scope,mark,bars,cadence){
  const evidence=scope&&describeFvgEvidence(mark,bars,cadence);
  if(!evidence)return null;
  const index=mark[3],first=bars[index][0],third=bars[index+2][0];
  return {scope,first,third,lower:mark[4],upper:mark[1],side:evidence.side,signature:signature(bars,index)};
}

export function recheckAdamFvgFollowup(pin,scope,bars,cadence){
  if(!pin||!scope||pin.scope!==scope||!Array.isArray(bars))return null;
  const index=bars.findIndex(bar=>bar?.[0]===pin.first);
  if(index<0||bars[index+2]?.[0]!==pin.third||signature(bars,index)!==pin.signature)return null;
  const evidence=describeFvgEvidence(['fvg',pin.upper,'FVG',index,pin.lower],bars,cadence);
  return evidence?.side===pin.side?evidence:null;
}
