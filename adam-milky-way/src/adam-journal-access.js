import {validateJournalEntry,validatePaperEntry} from './journal-backup.js?v=99898';

export function readAdamJournalAccess(text,normalize){
 if(typeof text!=='string'||text.length>130)return null;
 const t=normalize(text).replace(/^(?:(?:adam|lutfen) )+/,'').replace(/ lutfen$/,'');
 if(/^(?:tum (?:yerel )?(?:islem )?gunlugu(?:nu)? (?:json )?yedekle|back up (?:the )?entire (?:local )?journal)$/.test(t))return {kind:'backup'};
 if(/^(?:(?:islem )?gunlugu(?:nu)? (?:yedekle|disa aktar)|gunluk yedegi indir|(?:bu )?sembolun gunlugunu yedekle)$/.test(t))return {kind:'clarify'};
 if(/^(?:(?:bu|acik|aktif) (?:sembolun|grafigin) (?:islem )?gunlugu(?:nu|nu goster|nu listele)?|(?:islem )?gunluk kayitlarimi listele|show (?:this|the) chart journal)$/.test(t))return {kind:'list',limit:5};
 const m=/^(?:(?:bu|acik|aktif) sembolun )?son (\d{1,3}) (?:islem )?gunluk kaydini listele$/.exec(t);
 if(!m)return null;
 const limit=Number(m[1]);
 return limit>=1&&limit<=20&&!/[-−+]\s*\d/u.test(text)?{kind:'list',limit}:{kind:'limit'};
}

export function adamJournalRows(entries,paper,symbol,limit){
 if(!Array.isArray(entries)||!Array.isArray(paper)||typeof symbol!=='string'||!symbol||
    !Number.isInteger(limit)||limit<1||limit>20)return null;
 const rows=[];
 for(const raw of entries){
   if(raw?.symbol!==symbol)continue;
   const entry=validateJournalEntry(raw);
   if(entry)rows.push({kind:entry.origin==='image'?'image':'scenario',time:entry.time,
     interval:entry.interval,side:entry.side,mode:entry.mode});
 }
 for(const raw of paper){
   if(raw?.symbol!==symbol)continue;
   const entry=validatePaperEntry(raw);
   if(entry)rows.push({kind:'paper',time:entry.time,interval:entry.interval+'m',decision:entry.decision});
 }
 rows.sort((a,b)=>b.time-a.time);
 return {total:rows.length,rows:rows.slice(0,limit)};
}
