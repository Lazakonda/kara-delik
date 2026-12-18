// An explicit reference, not a catch-all for 'göster' or unknown actions.
const normalize=value=>String(value??'').toLocaleLowerCase('tr').replaceAll('ı','i')
 .normalize('NFD').replace(/\p{M}/gu,'').split(/[^\p{L}\p{N}]+/u).filter(Boolean).join(' ');
const location=/^(?:(?:bu|o|bunun) )?(?:nerede|nerde|hangi mumda)(?: (?:olmus|olusmus))?$/;
const action=/^(?:(?:bunu|onu|sunu) (?:(?:bu )?(?:grafikte|grafige) )?|bu (?:grafikte|grafige) )(?:goster|ciz|isaretle)(?: lutfen)?$/;
const polite=/^(?:bunu|onu|sunu) (?:(?:bu )?(?:grafikte|grafige) )?(?:gosterir misin|cizer misin|isaretler misin)$/;
export function refersToAdamChartTopic(input){
 const text=normalize(input).replace(/^adam /,'');
 return location.test(text)||action.test(text)||polite.test(text);
}
export function previousAdamChartTopic(question,{symbol,interval,source,replayEnd}={}){
 if(!['fvg','breaks'].includes(question?.study)||typeof source!=='string'||!source||
    (replayEnd!==null&&!Number.isInteger(replayEnd)))return null;
 return question.name===symbol&&String(question.interval)===String(interval)&&question.pinnedSource===source&&
  question.pinnedReplay===replayEnd?question.study:null;
}
