// Converts already-loaded, verified favorites to accessible list rows.
// No networking, price guessing, or changes to the favorites store.
export function groupWatchEntries(rows,{query='',active='',locale='tr-TR',activeCategory=''}={}){
 const norm=s=>String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').replace(/ı/gu,'i')
  .toLocaleLowerCase(locale).replace(/ı/gu,'i').replace(/[^\p{L}\p{N}]/gu,'');
 const key=norm(query), groups=new Map(), seen=new Set();
 for(const row of rows??[]){
  const symbol=row?.symbol;
  if(typeof symbol!=='string'||!symbol||seen.has(symbol)||
     (activeCategory&&activeCategory!==row.category)||
     (key&&![symbol,row.alias,row.code].some(item=>norm(item).includes(key))))continue;
  seen.add(symbol);
  const label=typeof row.category==='string'&&row.category?row.category:'';
  if(!groups.has(label))groups.set(label,[]);
  groups.get(label).push({...row,active:symbol===active});
 }
 return [...groups].map(([category,entries])=>({category,entries}));
}
export function watchLinePath(parts,{width=56,height=18,pad=2}={}){
 if(!Array.isArray(parts)||!Number.isFinite(width)||!Number.isFinite(height)||width<=pad*2||height<=pad*2)return [];
 const clean=parts.filter(part=>Array.isArray(part)&&part.length>=2&&part.every(point=>Array.isArray(point)&&point.length===2&&point.every(Number.isFinite)));
 if(!clean.length)return [];
 const points=clean.flat();
 if(points.some(([time,price],i)=>time<=0||price<=0||i>0&&time<=points[i-1][0]))return [];
 const time0=points[0][0],time1=points.at(-1)[0],prices=points.map(p=>p[1]);
 const lo=Math.min(...prices),hi=Math.max(...prices);
 if(time0===time1)return [];
 const fm=x=>x.toFixed(2),x=t=>pad+(t-time0)/(time1-time0)*(width-2*pad),
       y=p=>hi===lo?height/2:height-pad-(p-lo)/(hi-lo)*(height-2*pad);
 return clean.map(part=>part.map(([time,price],i)=>(i?'L':'M')+fm(x(time))+' '+fm(y(price))).join(' '));
}
export function watchChangeBadge(reading,{locale='tr-TR',empty='—'}={}){
 const change=reading?.change;
 if(!Number.isFinite(change))return {text:empty,side:'missing'};
 const side=change>0?'up':change<0?'down':'flat';
 // Do not round a verified, nonzero change to a flat-looking zero.
 // A compact bound fits the watchlist at narrow mobile widths.
 if(change!==0&&Math.abs(change)<.01){
  const bound=new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:2,signDisplay:'never'}).format(.0001);
  return {text:(change>0?'+':'−')+'<'+bound,side};
 }
 return {text:new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:2,signDisplay:'exceptZero'}).format(change/100),side};
}
