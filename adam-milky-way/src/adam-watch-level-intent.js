const norm=input=>String(input??'').toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD')
 .replace(/\p{M}/gu,'').replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ')
 .replace(/\bgafikte\b/g,'grafikte').replace(/\bgrafikde\b/g,'grafikte');
export function readAdamWatchLevelIntent(input){
 const text=norm(input).replace(/^(?:adam |lutfen )+/,'').replace(/ (?:lutfen|misin|musun)$/,'');
 if(/\b(?:emir|islem|alarm|sil|kaldir|gosterme\w*|cizme\w*|nedir|ne demek|stop|giris|tp|sl)\b/.test(text))return null;
 const short=/^(?:bu grafikte )?(cati(?: ve zemin| zemin)?|zemin(?: ve cati| cati)?|tetik(?: noktasi| seviyesi)?)(?: (?:ne|kac|kacta|seviyesi kac|seviyeleri ne))?$/.exec(text);
 if(short){
   const topic=short[1],trigger=topic.startsWith('tetik');
   const roles=trigger||topic.includes('cati')&&topic.includes('zemin')?['roof','floor']:
     topic.startsWith('cati')?['roof']:['floor'];
   return {roles,trigger,wantsChart:false};
 }
 if(!/\b(?:neresi|nerede|nerde|hangi|goster|gosterir|isaretle|ciz)\b/.test(text))return null;
 // This exact drawing shorthand means channel boundaries, never a trade plan.
 if(/^(?:(?:grafikte|grafige) )?(?:cizgilerini ciz|kanal(?:in)? cizgilerini (?:ciz|goster)|kanali (?:ciz|isaretle))$/.test(text))
   return {roles:['roof','floor'],trigger:false,wantsChart:true};
 const roof=/\b(?:cati|catinin|catiyi)\b/.test(text),floor=/\b(?:zemin|zeminin|zemini)\b/.test(text);
 const trigger=/\b(?:tetik|tetigi|tetikler|tetikleri|tetiklerini)\b/.test(text);
 if(!roof&&!floor&&!trigger)return null;
 return {roles:roof===floor?['roof','floor']:roof?['roof']:['floor'],trigger,
   wantsChart:/\b(?:grafikte|grafige|isaretle|ciz)\b/.test(text)||/^(?:tetik noktalarini|tetikleri) goster$/.test(text)};
}
