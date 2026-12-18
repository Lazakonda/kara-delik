import {readCandleDirectionQuestion} from './adam-candle-statistics.js?v=99492';
import {readAdamStreakQuestion} from './adam-streak-study.js?v=99493';
import {marketSearchKey} from './market-search.js?v=99445';
function command(text){
  const count=readCandleDirectionQuestion(text);
  if(count)return {count,streak:null};
  const streak=readAdamStreakQuestion(text);
  return streak?{count:null,streak}:null;
}
export function readScopedAdamStatistic(value,instruments){
  if(typeof value!=='string'||value.length>180||!Array.isArray(instruments))return null;
  const input=value.trim(),direct=command(input);
  if(direct)return {kind:'active',...direct};
  for(const split of input.matchAll(/[,:]\s*|\s+/g)){
    const prefix=input.slice(0,split.index).trim().replace(/[,:]$/,'').trim();
    if(!prefix||prefix.length>50||!/^[\p{L}\p{N} /&.-]+$/u.test(prefix))continue;
    const query=command(input.slice(split.index+split[0].length));
    if(!query)continue;
    const key=marketSearchKey(prefix);if(!key)continue;
    if(['adam','bana','lutfen','please'].includes(key))return {kind:'active',...query};
    const exact=instruments.filter(item=>[item?.name,item?.code].some(name=>
      typeof name==='string'&&marketSearchKey(name)===key));
    const choices=exact.length?exact:instruments.filter(item=>Array.isArray(item?.aliases)&&item.aliases.some(
      alias=>typeof alias==='string'&&marketSearchKey(alias)===key));
    if(choices.length!==1)return {kind:choices.length?'ambiguous':'unknown',prefix,
      choices:choices.slice(0,3).map(item=>item.name),...query};
    return {kind:'named',symbol:choices[0].name,...query};
  }
  return null;
}
