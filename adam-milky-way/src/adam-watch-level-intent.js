const norm=input=>String(input??'').toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD')
 .replace(/\p{M}/gu,'').replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ')
 .replace(/\bgafikte\b/g,'grafikte').replace(/\bgrafikde\b/g,'grafikte');
export function readAdamWatchLevelIntent(input){
 const text=norm(input).replace(/^(?:adam |lutfen )+/,'').replace(/ (?:lutfen|misin|musun)$/,'');
 const scope=/^fx (ana|ara) kanal ciz$/.exec(text);
 if(scope&&typeof input==='string'&&input.length<=80&&!/["'“”‘’«»\x60?;:\n\r]/u.test(input))
   return {kind:'slopedChannel',fx:true,fxPart:scope[1]==='ana'?'main':'sub',roles:['roof','floor'],trigger:false,wantsChart:true};
 if(typeof input==='string'&&input.length<=80&&!/["'“”‘’«»\x60]|[?;:]/u.test(input)&&
   /^(?:draw fx|(?:(?:bu grafikte|bu grafige|buna|grafikte|grafige) )?(?:(?:fx|fx matik|fxmatik)(?: (?:kanal|kanali|kanallari|kanallarini|bolgeleri|kanal cizgilerini))? (?:ciz|goster|isaretle)|(?:sedat kisi(?:s)?al|fx ?matik) (?:gibi|tarzinda) (?:fx |kanali |kanallari |kanal cizgilerini |cati ve zemini )?(?:ciz|goster|isaretle)))$/.test(text))
   return {kind:'slopedChannel',fx:true,roles:['roof','floor'],trigger:false,wantsChart:true};
 // Shortcuts still require a channel qualifier or an explicit drawing verb.
 // Bare “kanal” is not enough to choose between horizontal/current/historical.
 const alias=/^(?:(?:bu grafikte|grafikte|grafige) )?(?:(eski|onceki|son kirilan) kanal(?:i|lar|lari)?(?: (?:ciz|goster|isaretle))?|(egimli|paralel|yukselen|dusen) (?:kanal|ciz)|(?:fx|fx matik|fxmatik) kanal|ciz kanal)$/.exec(text);
 if(alias&&typeof input==='string'&&input.length<=80&&!/["'“”‘’«»\x60]|[?;:]/u.test(input)){
   if(text.endsWith('ciz kanal'))return {roles:['roof','floor'],trigger:false,wantsChart:true};
   return {kind:'slopedChannel',roles:['roof','floor'],trigger:false,wantsChart:true,
     ...(alias[1]?{history:true}:{direction:alias[2]==='yukselen'?'up':alias[2]==='dusen'?'down':null})};
 }
 if(typeof input==='string'&&input.length<=120&&!/["'“”‘’«»\x60]|[?;:]/u.test(input)&&
   /^(?:(?:grafikte|grafige) )?(?:son kirilan (?:egimli )?kanali|(?:eski|onceki) (?:egimli )?(?:kanali|kanallari|kanal cizgilerini)) (?:ciz|goster|isaretle)$/.test(text))
   return {kind:'slopedChannel',roles:['roof','floor'],trigger:false,wantsChart:true,history:true};
 if(typeof input==='string'&&input.length<=130&&!/["'“”‘’«»\x60]|[?;:]/u.test(input)&&
   /^(?:(?:bu grafikte|grafikte|grafige) )?(?:(?:egimli|paralel|yukselen|dusen) kanal(?:i| cizgilerini)?|(?:sedat kisi(?:s)?al|fxmatik) (?:gibi|tarzinda) (?:kanali|kanal cizgilerini|cati ve zemini)) (?:ciz|goster|isaretle)$/.test(text))
   return {kind:'slopedChannel',roles:['roof','floor'],trigger:false,wantsChart:true,
     direction:text.startsWith('yukselen ')||text.includes(' yukselen ')?'up':
       text.startsWith('dusen ')||text.includes(' dusen ')?'down':null};
 if(/\b(?:sedat kisi(?:s)?al|fxmatik|(?:eski|onceki|egimli|paralel|yukselen|dusen) (?:egimli )?kanal\w*)\b/.test(text))return null;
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
