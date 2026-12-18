const norm=input=>String(input??'').toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD')
 .replace(/\p{M}/gu,'').replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ')
 .replace(/\bgafikte\b/g,'grafikte').replace(/\bgrafikde\b/g,'grafikte');
export function readAdamWatchLevelIntent(input){
 const text=norm(input);
 if(/\b(?:emir|islem|alarm|sil|kaldir|gosterme\w*|cizme\w*|nedir|ne demek|stop|giris|tp|sl)\b/.test(text))return null;
 if(!/\b(?:neresi|nerede|nerde|hangi|goster|gosterir|isaretle|ciz)\b/.test(text))return null;
 const roof=/\b(?:cati|catinin|catiyi)\b/.test(text),floor=/\b(?:zemin|zeminin|zemini)\b/.test(text);
 const trigger=/\b(?:tetik|tetigi|tetikler|tetiklerini)\b/.test(text);
 if(!roof&&!floor&&!trigger)return null;
 return {roles:roof===floor?['roof','floor']:roof?['roof']:['floor'],trigger,
   wantsChart:/\b(?:grafikte|grafige|isaretle|ciz)\b/.test(text)};
}
