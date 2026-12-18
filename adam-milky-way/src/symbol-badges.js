const icons=Object.freeze({
  BTC:['₿','amber'],ETH:['◆','violet'],SOL:['≋','teal'],XRP:['×','blue'],
  XAU:['Au','gold'],XAG:['Ag','silver'],XPT:['Pt','silver'],XPD:['Pd','silver'],XCU:['Cu','copper'],
  EUR:['€','blue'],USD:['$','teal'],GBP:['£','violet'],JPY:['¥','red'],TRY:['₺','red'],
  CHF:['Fr','red'],CAD:['C$','red'],AUD:['A$','teal'],NZD:['NZ','teal'],
});
const energy=/^(?:WTI|BRENT|NATGAS|USOIL|UKOIL)/;
export function describeSymbolBadge(name,code=''){
  const text=String(name).trim().toUpperCase();
  const normalized=String(code||text).toUpperCase().replace(/[^A-Z0-9]/g,'');
  const parts=text.split('/');
  const known=Object.hasOwn(icons,parts[0])?icons[parts[0]]:null;
  let primary=known??(normalized.startsWith('COPPER')?icons.XCU:energy.test(normalized)?['◈','copper']:[normalized.slice(0,3)||'•','neutral']);
  const quote=parts.length===2&&Object.hasOwn(icons,parts[1])&&/^(?:EUR|USD|GBP|JPY|TRY|CHF|CAD|AUD|NZD)$/.test(parts[0])?icons[parts[1]]:null;
  return {primary,quote};
}

export function symbolBadge(doc,name,code){
  const {primary,quote}=describeSymbolBadge(name,code);
  const badge=doc.createElement('span');badge.className='market-symbol-badge';
  badge.setAttribute('aria-hidden','true');
  for(const [mark,tone] of [primary,quote].filter(Boolean)){
    const chip=doc.createElement('span');chip.className='market-symbol-chip';chip.dataset.tone=tone;
    chip.textContent=mark;badge.append(chip);
  }
  return badge;
}
