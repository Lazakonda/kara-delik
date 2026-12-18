const clean=value=>String(value??'').toLocaleLowerCase('tr').replaceAll('ı','i')
 .normalize('NFD').replace(/\p{M}/gu,'').split(/[^\p{L}\p{N}]+/u).filter(Boolean).join(' ');
const leads=[
 ['breakout',/(?:trend )?kirilim(?:i|ini)?|trend breakout|breakout/],
 ['pullback',/geri cekilme(?:yi)?|pullback/],
 ['range-up',/yukari bant|range up/],
 ['range-down',/asagi bant|range down/],
];
const matchMode=text=>leads.find(([,r])=>new RegExp('^(?:'+r.source+')$').test(text))?.[0]??null;
// A deliberately narrow explicit request, with no arbitrary strategy runner.
export function readResearchCompareIntent(input){
 const key=clean(input).replace(/^adam /,'');
 const found=/^(.{1,44}?) (?:ile|ve|and|versus) (.{1,44}?) (?:gecmiste karsilastir|ayni mumlarda karsilastir|compare in history)$/.exec(key);
 if(!found)return null;
 const first=matchMode(found[1]),second=matchMode(found[2]);
 if(!first||!second)return {kind:'unsupported'};
 if(first===second)return {kind:'same'};
 return {kind:'pair',first,second};
}

const modes=new Set(leads.map(([id])=>id));
export function prepareAdamResearchPair(request,active){
 if(request?.kind!=='pair'||!modes.has(request.first)||!modes.has(request.second)||request.first===request.second)return {kind:'unsupported'};
 if(!active||active.ready!==true||typeof active.key!=='string'||!active.key)return {kind:'unavailable'};
 if(![request.first,request.second].includes(active.primary))return {kind:'primary-needed',requested:[request.first,request.second]};
 if(active.researchBusy===true)return {kind:'busy'};
 return {kind:'preview',key:active.key,primary:active.primary,secondary:active.primary===request.first?request.second:request.first};
}
export function sameResearchPreview(preview,current){
 return preview?.kind==='preview'&&current?.kind==='preview'&&preview.key===current.key&&preview.primary===current.primary&&preview.secondary===current.secondary;
}
