export const marketSearchKey = value => value.toLowerCase().replaceAll('ı','i').normalize('NFD').replace(/[^a-z0-9]/g,'');
const keys = instrument => [instrument.name,instrument.code].filter(Boolean).map(marketSearchKey);
const aliasKeys = instrument => (instrument.aliases??[]).map(marketSearchKey);
const words = value => value.split(/[^\p{L}\p{N}]+/u).map(marketSearchKey).filter(Boolean);

export function marketSearchMatches(input, instruments) {
  const query=marketSearchKey(input);
  if(!query)return {matches:[],direct:null};
  const ranked=instruments.map(item=>{
    const names=keys(item), aliases=aliasKeys(item);
    const rank=names.includes(query)?0:aliases.includes(query)?1:
      names.some(key=>key.startsWith(query))?2:
      [...names,...aliases,...(item.category??[]).map(marketSearchKey)].some(key=>key.includes(query))?3:4;
    return {item,rank};
  }).filter(x=>x.rank<4).sort((a,b)=>a.rank-b.rank);
  return {matches:ranked.map(({item})=>item),
    direct:ranked.length===1||(ranked[0]?.rank===0&&ranked[1]?.rank!==0)?ranked[0].item:null};
}

export function resolveChartQuestion(input,instruments) {
  // Recognize only whole codes or adjacent three-letter currency components.
  const tokens=words(input), explicit=new Set(tokens), pairTokens=[];
  for(let i=0;i+1<tokens.length;i++){
    if(tokens[i].length>=3&&tokens[i].length<=10&&tokens[i+1].length>=3&&tokens[i+1].length<=4)pairTokens.push(tokens[i]+tokens[i+1]);
  }
  for(const pair of pairTokens)if(instruments.some(item=>keys(item).includes(pair)))explicit.add(pair);
  const exact=instruments.filter(item=>keys(item).some(key=>explicit.has(key)));
  const writtenPairs=[...input.matchAll(/\b([a-z]{3,10})\s*\/\s*([a-z]{3}|usdt|usdc)\b/gi)].map(m=>marketSearchKey(m[1]+m[2]));
  writtenPairs.push(...[...input.matchAll(/\b([a-z]{3,10})\s+(usd|usdt|usdc|eur|gbp|jpy|chf|cad|aud|nzd|try)\b(?!\s+(?:usd|usdt|usdc|eur|gbp|jpy|chf|cad|aud|nzd|try)\b)/gi)].map(m=>marketSearchKey(m[1]+m[2])));
  for(let i=0;i+1<tokens.length;i++){if(/^[a-z]{3,10}$/.test(tokens[i])&&/^(?:usdt|usdc|usd|eur|gbp|jpy|chf|cad|aud|nzd|try)$/.test(tokens[i+1])&&!['for','the','and','with','from','please','show','analyze','analyse','check','give','open','compare','explain','goster','incele','analiz','trade','bana','benim','icin','olan','ile','den','dan','islem'].includes(tokens[i]))writtenPairs.push(tokens[i]+tokens[i+1]);}
  if(writtenPairs.some(pair=>!instruments.some(item=>keys(item).includes(pair))))return {instrument:null,choices:[],unknown:true};
  if(exact.length)return {instrument:exact.length===1?exact[0]:null, choices:exact};
  // Turkish “altında [işlem]” is an asset request here, not a generic alias for “below”.
  if(tokens[0]==='altinda'&&tokens.slice(1,5).some(token=>['islem','long','short','alis','satis','pozisyon'].includes(token))){
    const item=instruments.find(item=>item.name==='XAU/USD');
    if(item)return {instrument:item,choices:[item]};
  }
  if(tokens.includes('otc')&&tokens.some(token=>token==='bakir'||token==='copper')){
    const item=instruments.find(item=>item.name==='XCU/USD');
    if(item)return {instrument:item,choices:[item]};
  }
  // Multi-word names outrank a generic alias only when the full phrase is present.
  if(tokens.some(token=>token==='bakir'||token==='copper')){
    const copper=instruments.filter(item=>['COPPERUSDT','XCU/USD'].includes(item.name));
    if(copper.length>1)return {instrument:null,choices:copper};
  }
  const aliases=instruments.flatMap(item=>(item.aliases??[]).flatMap(alias=>{
    const p=words(alias);
    return p.length&&tokens.some((_,i)=>p.every((word,j)=>word===tokens[i+j]))?[{item,length:p.length}]:[];
  }));
  if(!aliases.length)return {instrument:null,choices:[]};
  const longest=Math.max(...aliases.map(x=>x.length));
  const choices=[...new Set(aliases.filter(x=>x.length===longest).map(x=>x.item))];
  // Keep the two expected spot shortcuts, but do not silently equate copper feeds.
  const favorite=choices.every(item=>item.name.startsWith('XAU/'))?'XAU/USD':
    choices.every(item=>item.name.startsWith('XAG/'))?'XAG/USD':'';
  return {instrument:choices.length===1?choices[0]:choices.find(item=>item.name===favorite)??null,choices};
}
