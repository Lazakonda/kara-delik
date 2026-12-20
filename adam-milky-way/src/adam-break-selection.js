const normalize=value=>String(value??'').toLocaleLowerCase('tr').replace(/ı/g,'i')
 .normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
export function readAdamBreakRow(value){
 const text=normalize(value);
 const match=/^([1-3]) (kirilim(?: i|i)?|bos(?: u)?|choch(?: u)?) (?:(?:mumuna) git|(?:grafikte) goster)$/.exec(text) ??
  /^focus (break|bos|choch) ([1-3])$/.exec(text);
 if(!match)return null;
 const index=Number.isFinite(Number(match[1]))?Number(match[1]):Number(match[2]);
 const label=Number.isFinite(Number(match[1]))?match[2]:match[1];
 return {index,kind:label.startsWith('bos')?'BOS':label.startsWith('choch')?'CHoCH':null};
}
const rowKey=row=>row&&['BOS','CHoCH'].includes(row.kind)&&['up','down'].includes(row.side)&&
 [row.level,row.closedAt,row.previousClose,row.close].every(Number.isFinite)&&Number.isSafeInteger(row.closedAt)&&row.closedAt>0?
 JSON.stringify([row.kind,row.side,row.level,row.closedAt,row.previousClose,row.close]):null;
export function pinAdamBreakRow(snapshot,pick){
 if(!snapshot?.scope||!Number.isSafeInteger(snapshot.result?.cutoff)||![1,2,3].includes(pick?.index))return null;
 const row=snapshot.result.rows?.[pick.index-1],key=rowKey(row);
 if(!key||pick.kind&&pick.kind!==row.kind)return null;
 return Object.freeze({scope:snapshot.scope,cutoff:snapshot.result.cutoff,key});
}
export function pinAdamFocusedBreak(scope,openAt,row){
 const key=rowKey(row);
 if(typeof scope!=='string'||!scope||!Number.isSafeInteger(openAt)||openAt<0||!key||openAt>=row.closedAt)return null;
 return Object.freeze({scope,openAt,key});
}
export function currentPinnedAdamBreak(pin,snapshot){
 if(!pin?.scope||!pin.key||pin.scope!==snapshot?.scope||pin.cutoff!==snapshot.result?.cutoff||!Array.isArray(snapshot.result?.rows))return null;
 const matches=snapshot.result.rows.filter(row=>rowKey(row)===pin.key);
 return matches.length===1?matches[0]:null;
}

export function readAdamBreakConfirmation(value){
 const text=normalize(value).replace(/^(?:(?:adam|lutfen|peki ya|peki|ya) )+/,'');
 const tr=/^(?:(?:bu|o|son) )?(kirilim|bos|choch) (?:(?:mum )?kapanisla )?(?:teyitli|onayli|dogrulanmis) mi(?: yoksa (?:sadece )?fitil mi)?$/.exec(text);
 const en=/^was (?:this|the) (break|bos|choch) confirmed(?: by (?:a|the) close| or just a wick)?$/.exec(text);
 const label=(tr??en)?.[1];
 return label?{selected:true,confirmation:true,kind:label==='bos'?'BOS':label==='choch'?'CHoCH':null}:null;
}

export function readAdamBreakExplanation(value,{hasFocus=false}={}){
 const confirmation=readAdamBreakConfirmation(value);
 if(confirmation)return confirmation;
 const text=normalize(value).replace(/^(?:peki ya|peki|ya) /,'');
 const named=/^(?:(?:bu|o) )?(?:kirilim|bos|choch) (.+)$/.exec(text);
 const followup=/^(?:nasil teyit edildi|kaniti ne|hangi mumda(?: oldu)?|fitil mi kapanis mi|kapanis teyitli mi|mum kapanisi var mi|teyit var mi)$/;
 if((named&&followup.test(named[1]))||(hasFocus&&followup.test(text)))return {selected:true};
 if(/^(?:bu kirilim nasil teyit edildi|bu kirilimin kaniti ne|bu kirilim hangi mumda(?: oldu)?|which candle confirmed this break|how was this break confirmed)$/.test(text))return {selected:true};
 const match=/^(?:([1-3]) (kirilim|bos|choch) nasil teyit edildi|explain (break|bos|choch) ([1-3]))$/.exec(text);
 if(!match)return null;
 const kind=match[2]??match[3];
 return {index:Number(match[1]??match[4]),kind:kind==='bos'?'BOS':kind==='choch'?'CHoCH':null};
}
export function formatAdamBreakExplanation(row,{phrase=en=>en,price=String,time=String}={}){
 if(!rowKey(row))return null;
 const up=row.side==='up';
 if(up?(row.previousClose>row.level||row.close<=row.level):(row.previousClose<row.level||row.close>=row.level))return null;
 return [
  row.kind+' · '+(up?phrase('Up','Yukarı'):phrase('Down','Aşağı'))+' · '+time(row.closedAt),
  phrase('Broken level: ','Kırılan seviye: ')+price(row.level),
  phrase('Previous close: ','Önceki kapanış: ')+price(row.previousClose),
  phrase('Confirming close: ','Teyit kapanışı: ')+price(row.close),
  up?phrase('The previous close was at or below the level; the confirming candle closed above it.',
   'Önceki kapanış seviyede veya altındaydı; teyit mumu seviyenin üstünde kapandı.'):
   phrase('The previous close was at or above the level; the confirming candle closed below it.',
   'Önceki kapanış seviyede veya üstündeydi; teyit mumu seviyenin altında kapandı.'),
  phrase('A wick alone does not count. This is historical evidence, not a forecast.',
   'Fitil tek başına teyit sayılmaz. Bu, geçmiş bir gözlemdir; tahmin değildir.')
 ];
}

export function recheckAdamFocusedBreak(pin,scope,rows){
 if(!pin?.key||!pin.scope||pin.scope!==scope||!Array.isArray(rows))return null;
 const matches=rows.filter(row=>rowKey(row)===pin.key);
 return matches.length===1?matches[0]:null;
}
