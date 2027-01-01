// Interpretation only: the caller must run the application's existing symbol selector.
const normalized=s=>String(s??'').toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD')
  .replace(/\p{M}/gu,'').replace(/[^a-z0-9/ ]+/g,' ').trim().replace(/\s+/g,' ');
export function readAdamMetalCatalog(input){
  const text=normalized(input).replace(/^(?:(?:adam|lutfen|bana|please) )+/,'').replace(/ (?:lutfen|please)$/,'');
  const hit=/^(?:katalogda )?(altin(?:in)?|gumus(?:un)?) (?:icin )?(?:hangi (?:pariteler(?:i)?|(?:para birimlerinde |dovizlerde )?(?:grafik(?:ler(?:i)?)?|grafigi)) (?:var|mevcut)|(?:paritelerini|grafiklerini|para birimlerini) listele)$/.exec(text)||
    /^(?:which|what) (gold|silver) (?:pairs|charts) (?:are available|are listed)$/.exec(text)||
    /^list (?:the )?(gold|silver) (?:pairs|charts)$/.exec(text);
  if(!hit)return null;
  return /^(?:altin|gold)/.test(hit[1])?'XAU':'XAG';
}
export function readAdamSymbolSwitch(input,resolve){
  const text=normalized(input).replace(/^(?:(?:adam|lutfen|simdi|bana) )+/,'')
    .replace(/ (?:lutfen|misin|musun)$/,'');
  if(!text||/\b(?:islem|emir|pozisyon|alar[m]?|analiz|incele|kapat|gecme|acma|dont|not|al|sat|ve|veya|sonra)\b/.test(text))return null;
  const suffix=text.match(/^(?:(?:grafikte|grafige) )?(.+?)(?: (?:grafigi(?:ni|ne)?|paritesini|sembolune))? (?:gec(?:er)?|ac(?:ar)?|goster(?:ir)?)$/);
  const prefix=text.match(/^(?:open|switch to) (?:the chart for )?(.+?)(?: chart)?$/);
  if(!suffix&&!prefix){
    // A bare registered FX pair is never inferred from a generic chat word.
    if(!/^[a-z]{3} ?\/? ?[a-z]{3}$/.test(text))return null;
    const key=normalized(text).replace(/[ /]/g,'');
    const exact=(resolve(text).choices??[]).filter(item=>[item.name,item.code]
      .filter(Boolean).some(v=>normalized(v).replace(/[ /]/g,'')===key));
    return exact.length===1?{kind:'resolved',instrument:exact[0]}:null;
  }
  // For "BTC'yi aç" and "Ethereum’u göster", require the apostrophe in
  // the original request. Never trim a ticker ending or accept a separator
  // such as ";" as an apostrophe. The full remaining name must still match.
  const objectEnding=suffix&&/ (?:ac(?:ar)?|goster(?:ir)?)$/.test(text)&&
    /[\p{L}\p{N}]['’]y?[iıuüİ](?=\s)/iu.test(String(input));
  let target=(suffix?.[1]??prefix[1]).replace(objectEnding?/ y?[iu]$/:/ (?:ya|ye|a|e)$/,'').trim();
  // Two-word currency names are accepted only in these exact metal-chart forms.
  const exactMetalAmount=/^(?:avustralya dolari cinsinden (?:altin|gumus)|japon yeni cinsinden gumus)$/.test(target);
  if(!exactMetalAmount&&!/^[a-z0-9]{2,16}(?:(?:\/| ?\/ ?| )[a-z0-9]{2,16}){0,2}$/.test(target))return null;
  if(/^(?:grafik|grafikte|grafigi|grafik turu|son mumlar|fvg|ict|smc|sma|rsi|atolye|raporlar|gunluk|yardim|ayarlar|fibonacci|takip listesi|alarm paneli)$/.test(target))return null;
  const code=s=>normalized(s).replace(/[ /]/g,'');
  const matches=item=>[item.name,item.code,...(item.aliases??[])].filter(Boolean).some(v=>code(v)===code(target));
  let result=resolve(target);
  if(!objectEnding&&!result.instrument&&!result.choices?.length&&/^[a-z0-9]{5,18}(?:ye|ya)$/.test(target)){
    target=target.slice(0,-2);result=resolve(target);
  }
  const choices=(result.choices??[]).filter(matches);
  if(choices.length>1)return {kind:'ambiguous',choices:choices.map(item=>item.name)};
  if(choices.length===1)return {kind:'resolved',instrument:choices[0]};
  if(!suffix||/^(?:grafikte|grafike|grafige) /.test(text)||/ gec(?:er)?$/.test(text)||/^[a-z]{3} ?\/ ?[a-z]{3}$/.test(target))return {kind:'unknown',target};
  return null;
}
export function adamSymbolSwitchReceipt(plan,actual){
  if(!plan||!actual)return 'unavailable';
  if(actual.symbol!==plan.symbol||String(actual.interval)!==String(plan.interval)||actual.type!==plan.type||
    actual.layerKey!==plan.layerKey||actual.view!=='bars'||actual.replay!==null)return 'changed';
  if(actual.state==='loading')return 'working';
  if(actual.state==='ready'&&['biquote','Kraken'].includes(actual.source)&&actual.candles>0)return 'ready';
  return 'unavailable';
}
