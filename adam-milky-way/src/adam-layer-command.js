const key=value=>String(value??'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD')
 .replace(/\p{M}/gu,'').replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ');
export const adamCatalogIndicatorAliases=Object.freeze({
 fib:['fibonacci','fibo'],fvg:['fvg','fair value gap'],ob:['emir blogu','order block','orderblock','ob'],
 structure:['yapi','structure'],breaks:['bos choch','bos','choch'],liquidity:['likidite','liquidity'],
 levels:['giris sl tp katmani','entry sl tp layer'],
 smt:['smt'],density:['fiyat temaslari','temaslar','price touches','touches'],
 channelWatch:['kanal gecisleri','kanallar','channel transitions','channels'],
 sma20:['sma20','sma20 kapanmis mumlar','sma20 closed candles'],sma50:['sma50','sma50 kapanmis mumlar','sma50 closed candles'],
 sweep:['likidite supurmesi','supurme','liquidity sweep','sweeps','sweep'],
 mss:['mss','yapi degisimi mss','market structure shift'],
 gapLife:['fvg durumu','fvg status'],ote:['ote bolgesi','ote zone','ote'],
 sessions:['seanslar ny','seanslar','sessions ny','sessions'],
 gann:['gann fani','gann fan'],prior:['onceki ny araligi','ny araligi','prior ny range','ny range']
});
const aliases=new Map(Object.entries(adamCatalogIndicatorAliases).flatMap(([id,list])=>list.map(name=>[name,id])));
export function readAdamLayerCommand(value){
 const text=key(value).replace(/\bsma (20|50)\b/g,'sma$1').replace(/^(?:(?:adam|lutfen) )+/,'');
 const channel='kanal gecisleri(?:ni| ni)?';
 const show='(?:ciz|goster|isaretle|cizer misin|gosterir misin)';
 if(new RegExp('^(?:grafikte |grafige )?'+channel+' (?:grafikte |grafige )?'+show+'(?: grafikte| grafige)?$').test(text))
   return {id:'channelWatch',enabled:true};
 const tr=/^(?:grafikte )?(.+?) (ac|kapat)$/.exec(text);
 const en=/^turn (on|off) (?:the )?(.+)$/.exec(text);
 if(tr){
   const name=tr[1];
   const candidates=[name,...[' katmanini',' katmani',' yi',' i',' ni','yi','ni','nu','ri','i','u'].filter(x=>name.endsWith(x)).map(x=>name.slice(0,-x.length))];
   const id=candidates.map(x=>aliases.get(x)).find(Boolean);
   if(id)return {id,enabled:tr[2]==='ac'};
 }
 if(en){
   const id=aliases.get(en[2])??aliases.get(en[2].replace(/ layer$/,''));
   if(id)return {id,enabled:en[1]==='on'};
 }
 return null;
}
export function unspecifiedSmaDirection(value){
 const text=key(value),tr=text.match(/^sma(?: yi| katmanini)? (ac|kapat)$/);
 const en=text.match(/^turn (on|off) (?:the )?sma(?: layer)?$/);
 return tr?tr[1]==='ac':en?en[1]==='on':null;
}
export const asksForUnspecifiedSmaLayer=value=>unspecifiedSmaDirection(value)!==null;
export function readSmaChoice(value){
 const result=key(value).match(/^(?:sma ?)?(20|50)$/);
 return result?'sma'+result[1]:null;
}
export function readLayerState(button){
 const value=button?.getAttribute?.('aria-pressed');
 return value==='true'?true:value==='false'?false:null;
}
export function canApplyAdamLayer(plan,current){
 if(!plan||!current||typeof plan.before!=='boolean'||typeof plan.enabled!=='boolean'||plan.before===plan.enabled||
   !Object.hasOwn(adamCatalogIndicatorAliases,plan.id))return false;
 return current.ready===true&&!current.spotlight&&current.scope===plan.scope&&current.before===plan.before&&current.actual===plan.before;
}
