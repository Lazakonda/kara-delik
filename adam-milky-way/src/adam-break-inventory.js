import {describeBreakEvidence} from './adam-break-evidence.js?v=99469';
const normalize=value=>String(value??'').toLocaleLowerCase('tr').replace(/ı/g,'i')
 .normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
export function isAdamMultiBreakInventory(input){
 const text=normalize(input);
 return /^(?:son \d+ (?:bos|choch|kirilim)|(?:list |show )?(?:the )?last \d+ (?:bos|choch|structure breaks?|breaks?))/.test(text);
}
export function readAdamBreakInventory(input){
 const s=normalize(input);
 const tr=/^son ([1-3]) (bos(?: u| lari)?|choch(?: u| lari)?|kirilim(?: i| lari|i|lari)?) (?:listele|goster)$/.exec(s);
 const en=/^(?:list |show )?(?:the )?last ([1-3]) (bos|choch|structure breaks?|breaks?)$/.exec(s);
 const match=tr??en;
 if(!match)return null;
 return {count:Number(match[1]),kind:match[2].startsWith('bos')?'BOS':match[2].startsWith('choch')?'CHoCH':null};
}
export function verifiedAdamBreakInventory(marks,bars,{end,cadence,now,request}={}){
 if(!Array.isArray(marks)||!Array.isArray(bars)||!Number.isSafeInteger(end)||end<1||end>bars.length||
   !Number.isSafeInteger(cadence)||cadence<=0||!Number.isFinite(now)||![1,2,3].includes(request?.count)||
   ![null,'BOS','CHoCH'].includes(request?.kind))return null;
 const current=bars[end-1]?.[0],cutoff=current+cadence;
 if(!Number.isSafeInteger(current)||current<=0||!Number.isSafeInteger(cutoff)||cutoff>now)return null;
 const rows=[],seen=new Set();
 const ordered=marks.filter(mark=>Array.isArray(mark)&&mark[0]==='breaks'&&Number.isSafeInteger(mark[5])&&mark[5]>=0&&mark[5]<end)
   .sort((a,b)=>b[5]-a[5]);
 for(const mark of ordered){
   const evidence=describeBreakEvidence(mark,bars,cadence);
   if(!evidence||!Number.isSafeInteger(evidence.closedAt)||evidence.closedAt<=0||evidence.closedAt>cutoff||
      request.kind&&evidence.kind!==request.kind)continue;
   const key=JSON.stringify([evidence.kind,evidence.side,evidence.closedAt,evidence.level]);
   if(seen.has(key))continue;
   rows.push(evidence);seen.add(key);
   if(rows.length>=request.count)break;
 }
 return {cutoff,rows,requested:request.count,kind:request.kind};
}
export function formatAdamBreakInventory(result,{phrase=en=>en,price=String,time=String}={}){
 if(!result)return null;
 const kind=result.kind??phrase('Structure breaks','Yapı kırılımları');
 const lines=[kind+' · '+result.rows.length+'/'+result.requested+' · '+phrase('Visible close: ','Görünen kapanış: ')+time(result.cutoff)];
 if(!result.rows.length)lines.push(phrase('No matching verified break in this view.','Bu görünümde doğrulanmış eşleşen kırılım yok.'));
 for(const [index,row] of result.rows.entries()){
   lines.push([(index+1)+') '+row.kind, row.side==='up'?phrase('Up','Yukarı'):phrase('Down','Aşağı'),
     phrase('Level: ','Seviye: ')+price(row.level),time(row.closedAt)].join(' · '));
 }
 lines.push(phrase('List only; no marks were changed.','Yalnızca liste; grafikteki işaretler değiştirilmedi.'));
 return lines;
}
