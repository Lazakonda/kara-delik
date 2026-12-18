// Compact vector marks; no network requests, emoji fonts, or company logos.
const svgNS='http://www.w3.org/2000/svg';
const art=Object.freeze({
  BTC:['#9c580d','#fff3d9','M10 5v14m3-14v2m0 10v2M7 7h6a2.5 2.5 0 0 1 0 5H9m4 0a2.5 2.5 0 0 1 0 5H7'],
  ETH:['#393d78','#e2e6ff','m12 4 5 8-5 3-5-3zM7 15l5 5 5-5M12 4v11'],
  SOL:['#213e49','#a7f5db','M8 7h10l-2 2H6zm-2 4h10l2 2H8zm2 4h10l-2 2H6z'],
  XRP:['#26354c','#dce9ff','m5 6 4 4a4 4 0 0 0 6 0l4-4M5 18l4-4a4 4 0 0 1 6 0l4 4'],
  metal:['#51401e','#ffda88','m9 6 6 0 2 5H7zm-3 7h5l2 5H4zm8 0h4l2 5h-5'],
  silver:['#34424f','#deebf4','m9 6 6 0 2 5H7zm-3 7h5l2 5H4zm8 0h4l2 5h-5'],
  copper:['#513728','#fac19a','m9 6 6 0 2 5H7zm-3 7h5l2 5H4zm8 0h4l2 5h-5'],
  energy:['#493926','#fadc9d','M12 5c1 4 5 6 5 9a5 5 0 0 1-10 0c0-3 4-6 5-9z'],
  index:['#23375a','#bedaFF','M5 17h14M7 14l4-4 3 2 4-6m-4 0h4v4'],
  equity:['#32314b','#ddd4fa','M6 17h12M7 14v-3m5 3V7m5 7V9'],
  neutral:['#2b323d','#d5dfec','M7 8h10v8H7zM9 12h6'],
});
const flags=Object.freeze({
  EUR:['#2150a9','M12 7h.01m3 1h.01m2 4h.01m-2 4h.01m-3 1h.01m-3-1h.01m-2-4h.01m2-4h.01','#ffd96a'],
  USD:['#f3e9e7','M0 3h24M0 9h24M0 15h24M0 21h24','#b53d51','M0 0h12v12H0z','#304c86'],
  GBP:['#283f76','M0 0l24 24M24 0 0 24','#f5eff5','M0 10h24v4H0zM10 0h4v24h-4z','#d95368'],
  JPY:['#f1e9ea','M12 8a4 4 0 1 1 0 8 4 4 0 1 1 0-8z','#c33a59'],
  CHF:['#bc344b','M10 5h4v5h5v4h-5v5h-4v-5H5v-4h5z','#fff2f1'],
  CAD:['#f1e9e8','M0 0h5v24H0zM19 0h5v24h-5zM12 5 2 5 3-1-2 4 2 1-4 2v3h-2v-3l-4-2 2-1-2-4 3 1z','#bf3f52'],
  AUD:['#263d70','M0 1l12 10M11 0 0 10M5 0v12M0 5h12','#d9ddf1','M16 8h2v2h-2zM14 14h2v2h-2zM19 16h2v2h-2zM8 17h3v3H8z','#fff'],
  NZD:['#283b73','M0 1l12 10M11 0 0 10M5 0v12M0 5h12','#e3e3f0','M16 7h2v2h-2zM13 13h2v2h-2zM18 16h2v2h-2z','#f88b99'],
  TRY:['#c5344b','M14 7a6 6 0 1 0 0 10 5 5 0 0 1 0-10zm2 3 1 2 2 0-2 1 1 2-2-1-1 1 0-2-1-1 2 0z','#fff'],
  CNY:['#b9354b','m8 5 1.1 2.6 2.9.2-2.2 1.9.7 2.8L8 11l-2.5 1.5.7-2.8L4 7.8l2.9-.2zm6 1h2v2h-2zm2 4h2v2h-2zm-2 4h2v2h-2z','#ffdd79'],
  INR:['#f3eee9','M0 0h24v8H0z','#e98744','M0 16h24v8H0z','#298766','M12 10a2 2 0 1 1 0 4 2 2 0 1 1 0-4z','#2c508b'],
});
const currencies=new Set('EUR USD GBP JPY CHF CAD AUD NZD TRY INR CNY CNH SEK NOK DKK PLN CZK HUF ZAR MXN SGD HKD BRL ILS KRW THB PHP IDR SAR AED RON ISK'.split(' '));
const aliases={XBT:'BTC',CNH:'CNY'};
export function describeSymbolBadge(name,code=''){
  const title=String(name??'').trim().toUpperCase();
  const ticker=String(code||title).toUpperCase().replace(/[^A-Z0-9]/g,'');
  const segments=title.match(/^([A-Z]{3})\s*\/\s*([A-Z]{3,4})$/)??title.match(/^([A-Z]{3})([A-Z]{3})$/);
  const base=aliases[segments?.[1]]??segments?.[1]??title;
  const quote=aliases[segments?.[2]]??segments?.[2];
  if(currencies.has(base)&&currencies.has(quote))return [base,quote].map(key=>({key,kind:Object.hasOwn(flags,key)?'flag':'currency'}));
  let key='neutral';
  if(/^(BTC|XBT|ETH|SOL|XRP)(?:USD|USDT|USDC|EUR)?$/.test(ticker))key=(ticker.match(/^(BTC|XBT|ETH|SOL|XRP)/)?.[1]??'').replace('XBT','BTC');
  else if(/^(?:XAU|GOLD)/.test(ticker))key='metal';
  else if(/^(?:XAG|XPT|XPD|SILVER|PLATINUM|PALLADIUM)/.test(ticker))key='silver';
  else if(/^(?:XCU|COPPER)/.test(ticker))key='copper';
  else if(/(?:WTI|BRENT|NATGAS|USOIL|UKOIL|CRUDE)/.test(ticker))key='energy';
  else if(/(?:NASDAQ|SP500|SANDP500|US500|USTEC|US100|DJI|DAX|FTSE|NIKKEI|US30|GER40)/.test(ticker)||/\b(?:CFD|INDEX)\b/.test(title))key='index';
  else if(/^[A-Z]{1,5}$/.test(ticker))key='equity';
  return [{key,kind:'art'}];
}
function make(doc,tag,attrs){
  const node=doc.createElementNS(svgNS,tag);
  for(const [key,val] of Object.entries(attrs))node.setAttribute(key,val);
  return node;
}
function stroke(doc,d,color,width){
  return make(doc,'path',{d,fill:'none',stroke:color,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round'});
}
export function symbolBadge(doc,name,code){
  const marks=describeSymbolBadge(name,code);
  const badge=doc.createElement('span');badge.className='market-symbol-badge';
  badge.setAttribute('aria-hidden','true');
  if(marks.length>1)badge.classList.add('market-symbol-badge--pair');
  for(const {key,kind} of marks){
    const svg=make(doc,'svg',{viewBox:'0 0 24 24',class:'market-symbol-chip',focusable:'false'});
    const [bg,...layers]=kind==='flag'?flags[key]:art[key]??art.neutral;
    svg.append(make(doc,'circle',{cx:12,cy:12,r:12,fill:bg}));
    if(kind==='flag'){
      for(let i=0;i<layers.length;i+=2){
        if(i===0&&['EUR','USD','GBP','AUD','NZD'].includes(key))svg.append(stroke(doc,layers[i],layers[i+1],key==='USD'?2.6:1.7));
        else svg.append(make(doc,'path',{d:layers[i],fill:layers[i+1]}));
      }
    }else if(kind==='currency'){
      const label=make(doc,'text',{x:12,y:15,'text-anchor':'middle',fill:'#e9eef8','font-size':8,'font-weight':700,'font-family':'system-ui'});
      label.textContent=key;svg.append(label);
    }else{
      svg.append(stroke(doc,layers[1],layers[0],1.55));
    }
    svg.append(make(doc,'circle',{cx:12,cy:12,r:11.5,fill:'none',stroke:'#fff','stroke-opacity':'.16'}));
    badge.append(svg);
  }
  return badge;
}
