// Pure request reader. Validation against the live chart selector belongs to the caller.
const norm=input=>String(input??'').toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD')
  .replace(/\p{M}/gu,'').replace(/[^a-z0-9/ ]+/g,' ').trim().replace(/\s+/g,' ');
const readPeriod=raw=>{
 const label=raw.replace(/ /g,'');
 if(/^m[0-9]+$/.test(label))return Number(label.slice(1));
 if(/^h[0-9]+$/.test(label))return Number(label.slice(1))*60;
 if(/^d[0-9]+$/.test(label))return Number(label.slice(1))*1440;
 const hit=label.match(/^(\d+)(dk|dakika(?:lik|ya)?|m|sa|saat(?:lik|e)?|h|gun(?:luk|e)?|d)$/);
 return hit?Number(hit[1])*({sa:60,saat:60,saatlik:60,saate:60,h:60,gun:1440,gunluk:1440,gune:1440,d:1440}[hit[2]]??1):null;
};
const lexical='(?:m[0-9]+|h[0-9]+|d[0-9]+|[0-9]{1,4} ?(?:dakika(?:lik|ya)?|dk|saat(?:lik|e)?|sa|gun(?:luk|e)?|[mhd]))';
const all=new RegExp('(?:^| )('+lexical+')(?= |$)','g');
const request=new RegExp('^(?:grafikte |grafigi )?(?:(.+?) )?('+lexical+') (?:zamanda |grafikte |grafik |grafigi )?(?:ac|gec|goster)$');
export function readAdamExplicitChartPeriod(input,{resolveSymbol,liveIntervals}={}){
 const text=norm(input).replace(/^(?:(?:adam|lutfen|simdi|bana) )+/,'').replace(/ (?:lutfen|misin|musun)$/,'');
 if(!text||/\b(?:islem|emir|pozisyon|alarm|analiz|incele|kapat|gecme|acma|satin|dont|not|al|sat|sonra)\b/.test(text))return null;
 const intervals=[...text.matchAll(all)].map(x=>String(readPeriod(x[1])));
 if(new Set(intervals).size>1&&/ (?:ac|gec|goster)$/.test(text)&&/\b(?:ve|veya|ya da)\b/.test(text))return {kind:'period-ambiguous',intervals:[...new Set(intervals)]};
 if(/\b(?:ve|veya|ya da)\b/.test(text))return null;
 const m=text.match(request);
 if(!m||intervals.length!==1)return null;
 const interval=intervals[0];
 const target=m[1]?.replace(/ (?:yi|yu|y[ae]|i|u|[ae])$/,'').trim();
 const symbol=target?resolveSymbol?.(target+' ac'):null;
 if(target&&!symbol)return {kind:'symbol-unknown',target};
 if(symbol&&symbol.kind!=='resolved')return symbol;
 if(!liveIntervals?.includes(interval))return {kind:'period-unsupported',interval};
 return {kind:'period',interval,instrument:symbol?.instrument??null};
}
