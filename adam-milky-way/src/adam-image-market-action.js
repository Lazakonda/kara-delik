const normalize=text=>String(text??'').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{M}/gu,'')
  .replace(/ı/g,'i').replace(/[^a-z0-9]+/g,' ').trim();

export function readAdamImageMarketAction(input){
  if(typeof input!=='string'||input.length>180)return null;
  const words=normalize(input);
  const tr=/^(?:bu )?(?:gorseldeki|resimdeki|ekran goruntusundeki) (?:grafi(?:gi|gi sitede) |piyasayi )?(?:bul |bulup )?(?:ac|acip|ac ve)(?: (?:tp (?:ve )?sl(?: noktalarini)? (?:ver|goster|kontrol et)|kurulumu kontrol et))?(?: (?:ve )?(?:grafikte |grafige )?ciz)?$/.test(words);
  const automatic=/^(?:bu )?(?:gorselden|resimden|ekran goruntusunden) grafi(?:gi)? (?:bul ve ac|bulup ac)(?: tp (?:ve )?sl (?:ver|goster))?(?: ve ciz)?$/.test(words);
  const en=/^open (?:the |this )?(?:chart|market) (?:from|in) (?:the |this )?(?:screenshot|image)(?: and check (?:tp and sl|the setup))?(?: and draw)?$/.test(words);
  return tr||automatic||en?{plot:/\b(?:ciz|draw)\b/.test(words)}:null;
}

const origins=new Set(['manual','image']);
export function describeAdamImageMarketTarget(facts,eligible){
  const kind=facts?.kind;
  if(kind==='busy')return {kind:'busy'};
  if(kind!=='ready')return {kind:kind==='none'?'none':'unclear'};
  const {symbol,interval,symbolOrigin,intervalOrigin}=facts;
  if(!symbol||!Number.isSafeInteger(interval)||!origins.has(symbolOrigin)||!origins.has(intervalOrigin))
    return {kind:'selection'};
  const target={symbol,interval:String(interval),symbolOrigin,intervalOrigin};
  if(!eligible||eligible.symbol!==target.symbol||eligible.interval!==target.interval)return {kind:'unsupported'};
  return {kind:symbolOrigin==='manual'&&intervalOrigin==='manual'?'selected':'confirm',target};
}
