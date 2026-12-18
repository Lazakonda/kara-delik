import {marketSearchKey} from './market-search.js?v=99445';

export function adamChartStudy(input,previous=null){
 const words=String(input??'').split(/[^\p{L}\p{N}]+/u).map(marketSearchKey).filter(Boolean);
 const text=words.join(' ');
 if(words.some(w=>/^(?:cizme|isaretleme|gosterme|yapma|kapat|sil|temizle)/.test(w))||
   /\b(?:olmasin|degil|istemiyorum|dont|do not|nedir|ne demek|what is)\b/.test(text))return null;
 const types=[
  /\b(?:fvg|fair value gap)\b/.test(text)?'fvg':null,
  /\b(?:kirilim|kirilma|breakout|structure break|bos|choch)\b/.test(text)?'breaks':null,
 ].filter(Boolean);
 if(types.length>1)return 'ambiguous';
 if(types.length)return types[0];
 return /^(?:bu\s+)?(?:nerede|nerde)(?:\s+olmus)?$/.test(text)?previous:null;
}
export function pickAdamStudyMark(marks,study,bars){
 if(!['fvg','breaks'].includes(study)||!Array.isArray(marks)||!Array.isArray(bars))return null;
 return marks.filter(([type,y,,start,low,end])=>type===study&&Number.isFinite(y)&&
   Number.isInteger(start)&&Boolean(bars[start])&&(study==='fvg'?
     Number.isFinite(low)&&low<y&&Boolean(bars[start+2]):
     Number.isInteger(end)&&end>=start&&Boolean(bars[end])))
 .sort((a,b)=>(b[5]??b[3]+2)-(a[5]??a[3]+2))[0]??null;
}
