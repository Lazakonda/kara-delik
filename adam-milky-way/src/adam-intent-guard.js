import {refersToAdamChartTopic} from './adam-chart-reference.js?v=99663';
const normalize=text=>text.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'')
  .split(/[^\p{L}\p{N}]+/u).filter(Boolean).join(' ');
const definition=/\b(?:nedir|ne demek|acikla|anlat|define|explain|what is)\b/;
const tooled=[
 ['execution',/\b(?:emir|emri|pozisyon|order|position)\b/,/\b(?:gonder|ver|ac|kapat|iptal et|submit|place|execute|cancel|close|open)\b/],
 ['pine',/\b(?:pine(?: script)?|pinescript)\b/,/\b(?:yaz|uret|olustur|aktar|calistir|derle|generate|write|run|compile|import)\b/],
 ['backtest',/\b(?:backtest|geri test|strateji testi|strategy test)\b/,/\b(?:et|yap|calistir|baslat|run|start|test)\b/],
 ['file',/\b(?:dosya|pdf|csv|file)\b/,/\b(?:ekle|yukle|aktar|import|attach|upload)\b/],
 ['voice',/\b(?:sesli|sesle|mikrofon|microphone|voice)\b/,/\b(?:anlat|oku|ac|dinle|konus|read|listen|enable|speak)\b/],
];
export function guardedAdamIntent(input,{previousStudy=null}={}){
 if(typeof input!=='string')return null;
 const text=normalize(input);
 const negation=/\b(?:cizme|isaretleme|gosterme|yapma|dont|do not)\b/;
 const chart=/\b(?:fvg|bos|choch|kirilim(?:i|da)?|orumcek(?:le)?|grafik|grafige|grafigi|grafikte|chart|draw|plot)\b/;
 if(negation.test(text)&&(chart.test(text)||/^(?:cizme|isaretleme|gosterme)$/.test(text))&&!definition.test(text))return 'no-drawing';
 if(!definition.test(text)||/\bsesli anlat\b/.test(text)){
  for(const [kind,subject,action] of tooled)if(subject.test(text)&&action.test(text))return kind;
 }
 if(!previousStudy&&refersToAdamChartTopic(input))return 'clarify-study';
 return null;
}
