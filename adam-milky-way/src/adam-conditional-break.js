import {describeBreakEvidence} from './adam-break-evidence.js?v=99469';

// Accept a complete condition, not a keyword or a quoted example.
export function readConditionalBreak(text,normalize,resolve){
 const input=normalize(text).replace(/^(?:(?:adam|lutfen|bana|simdi) )+/,'');
 const match=/^(?:(.+?) (?:bak|ac|gec|kontrol et) (?:ve )?)?(?:(?:son kapanan mumda|bu mumda|son mumda) )?(?:(?:yapi )?kirilim (?:varsa|teyitliyse)|kirdiysa|kirilim teyit edildiyse) (?:grafikte |grafige )?(?:ciz|isaretle)(?: (?:ve |ama )?(?:kirmazsa|kirmadiysa|yoksa|degilse|teyitsizse) (?:neden (?:bekledigini |cizmedigini )?(?:soyle|acikla)|bekle|cizme))?$/.exec(input);
 if(!match)return null;
 let target=null;
 if(match[1]){
   const scope=match[1].replace(/^altina(?: |$)/,'XAU/USD ').replace(/^gumuse(?: |$)/,'XAG/USD ').trim();
   if(!/^(?:bu|acik|mevcut) grafige$/.test(scope)){
     target=resolve(scope+' aç');
     if(!['period','resolved'].includes(target?.kind))return {issue:'market'};
   }
 }
 return {target,steps:[{kind:'conditionalBreak'}]};
}

export function evaluateConditionalBreak(mark,bars,cadence,now){
 const last=bars?.at(-1),previous=bars?.at(-2);
 const valid=row=>Array.isArray(row)&&row.slice(0,5).length===5&&row.slice(0,5).every(Number.isFinite)&&
   row[2]>=Math.max(row[1],row[3],row[4])&&row[3]<=Math.min(row[1],row[2],row[4]);
 if(!Number.isInteger(cadence)||cadence<=0||!Number.isFinite(now)||!valid(last)||!valid(previous)||
    last[0]-previous[0]!==cadence||last[0]+cadence>now||now-last[0]>=3*cadence)return {kind:'no-data'};
 if(!mark||mark[5]!==bars.length-1)return {kind:'not-confirmed'};
 const proof=describeBreakEvidence(mark,bars,cadence);
 return proof?{kind:'confirmed',proof}:{kind:'not-confirmed'};
}
