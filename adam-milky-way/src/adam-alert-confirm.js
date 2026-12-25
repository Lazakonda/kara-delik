// An explicit, local confirmation, never a generic affirmative or a trade order.
function alertWords(value){
 const raw=String(value??'').trim();
 if(raw.length>75)return '';
 // A question is not permission to set or remove an alarm.
 return raw.normalize('NFKC').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD')
   .replace(/\p{M}/gu,'').replace(/[.!]+$/,'').trim().replace(/\s+/g,' ');
}
export function isAdamAlertRemoval(value){
 return /^(?:(?:bu|acik|aktif|mevcut) (?:fiyat )?alarmi(?:ni)? (?:sil|kaldir|iptal et)|(?:remove|delete|cancel) (?:this|the current) (?:price )?alarm)$/.test(alertWords(value));
}
export function isAdamAlertConfirmation(value){
 const words=alertWords(value);
 return /^(?:bu (?:fiyat )?alarmi(?:ni)? (?:onayla(?: ve kur)?|kur)|confirm (?:this|the) (?:price )?alarm)$/.test(words);
}

export function confirmAdamAlert(q,context,panel,result){
 if(!q?.ticket)return {kind:'missing'};
 if(q.key!==context?.key||q.status!==JSON.stringify(context.status)||context.status?.kind!=='none'||
    result?.kind!=='preview'||JSON.stringify(q.result)!==JSON.stringify(result))return {kind:'changed'};
 return panel?.confirmPreview(context.scope,q.ticket,{...result,asInput:q.request.asInput})??{kind:'changed'};
}
