import {describeFvgEvidence} from './adam-fvg-evidence.js?v=99543';

const words=value=>String(value??'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i')
    .replace(/[^a-z0-9 ]/g,' ').trim().replace(/\s+/g,' ');
export function isMultiFvgRequest(value){
  const key=words(value);
  return /\bfvg(?:s|leri|yi)?\b/.test(key)&&/\b(?:son|last|latest) \d+\b/.test(key);
}
export function readFvgInventory(value){
  const key=words(value);
  const natural=key.replace(/^(?:adam |lutfen |please )+/,'');
  const contact=natural.match(/^son (uc|[1-3]) fvg(?: ?yi listele| ?den)? hangileri (?:doldu|dolmus)$/)||
    natural.match(/^which of the last (three|[1-3]) fvgs? (?:have been filled|were filled)$/);
  if(contact)return {count:/^(?:uc|three)$/.test(contact[1])?3:Number(contact[1]),side:null,contactSummary:true};
  const tr=key.match(/^son (?:([1-3]) )?(?:(yukselis|dusus) )?fvg(?: ?yi| ?leri)?(?: (?:listele|goster))?$/);
  const en=key.match(/^(?:list )?(?:the )?(?:last|latest) (?:([1-3]) )?(?:(bullish|bearish) )?fvgs?$/);
  const match=tr??en;
  if(!match)return null;
  return {count:Number(match[1]??(/(?:listele|fvg ?leri|fvgs)$|^list /.test(key)?3:1)),side:['yukselis','bullish'].includes(match[2])?'up':
    ['dusus','bearish'].includes(match[2])?'down':null};
}

export function verifiedFvgInventory(marks,bars,cadence,request){
  if(!Array.isArray(marks)||!Array.isArray(bars)||!Number.isInteger(cadence)||cadence<1||
    ![1,2,3].includes(request?.count)||![null,'up','down'].includes(request?.side))return [];
  const ordered=marks.filter(mark=>Array.isArray(mark)&&mark[0]==='fvg'&&Number.isInteger(mark[3])&&mark[3]>=0&&mark[3]+2<bars.length)
    .sort((a,b)=>b[3]-a[3]);
  const out=[],seen=new Set();
  for(const mark of ordered){
    const [,upper,,start,lower]=mark;
    const closedAt=bars[start+2]?.[0]+cadence;
    if(!Number.isSafeInteger(closedAt)||closedAt<=0)continue;
    const key=JSON.stringify([closedAt,lower,upper]);
    if(seen.has(key))continue;
    const evidence=describeFvgEvidence(mark,bars,cadence);
    if(!evidence||(request.side&&request.side!==evidence.side))continue;
    seen.add(key);
    out.push({lower,upper,closedAt,evidence});
    if(out.length===request.count)break;
  }
  return out;
}
