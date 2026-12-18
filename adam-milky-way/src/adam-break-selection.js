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
export function currentPinnedAdamBreak(pin,snapshot){
 if(!pin?.scope||!pin.key||pin.scope!==snapshot?.scope||pin.cutoff!==snapshot.result?.cutoff||!Array.isArray(snapshot.result?.rows))return null;
 const matches=snapshot.result.rows.filter(row=>rowKey(row)===pin.key);
 return matches.length===1?matches[0]:null;
}
