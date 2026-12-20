// Explicit drawing commands only. These are chart annotations, not levels
// inferred for a trade, and do not change the user's saved or manual drawings.
const normalized=value=>String(value??'').toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD')
 .replace(/\p{M}/gu,'').replace(/[’']/gu,' ').replace(/\s+/gu,' ').trim();
const ordinal='(onceki|bir onceki|son(?: kapanan| kapanmis)?)';
const wick='(tepe|tepes|dip|dib|kapanis|acilis)';
const command='(?:ciz|czi|isaretle|cizer misin)';
const distance=value=>value.startsWith('son')?1:2;
const field=key=>({tepe:2,tepes:2,dip:3,dib:3,kapanis:4,acilis:1})[key];
const origin=(rank,key)=>({rank:distance(rank),field:field(key)});
export function isAdamAnchorFailureQuestion(text){
 const t=normalized(text).replace(/^(?:(?:adam|bana|lutfen) )+/,'').replace(/[?!\.]+$/,'');
 return /^(?:(?:neden|niye) (?:bu |o |son )?(?:(?:grafikte |grafige )?cizmedin|(?:cizgiyi|cizimi) cizmedin)|(?:bu |o |son )?cizgi (?:neden|niye) cizilmedi)$/.test(t);
}
export function isAdamAnchorVisibilityQuestion(text){
 const t=normalized(text).replace(/^(?:(?:adam|bana|lutfen) )+/,'').replace(/[?!.]+$/,'');
 return /^(?:(?:az once )?(?:grafikte )?cizdin mi|(?:az once )?cizdigin cizgi (?:hala )?(?:grafikte mi|gorunuyor mu)|son cizdigin cizgi (?:hala )?gorunuyor mu)$/.test(t);
}
export function readAdamOwnAnchorVisibilityEdit(text){
 const t=normalized(text).replace(/^(?:(?:adam|bana|lutfen) )+/,'').replace(/[?!.]+$/,'');
 const match=/^(?:kendi cizgini|(?:az once |son )?cizdigin cizgiyi) (?:grafikte )?(gizle|(?:tekrar )?goster)$/.exec(t);
 return match?{visible:match[1]!=='gizle'}:null;
}
export function isAdamAnchorDetailQuestion(text){
 const t=normalized(text).replace(/^(?:(?:adam|bana|lutfen) )+/,'').replace(/[?!.]+$/,'');
 return /^(?:az once |son )?cizdigin cizgi(?: hangi seviyede| nereye cizildi|nin (?:fiyati kac|seviyesi ne|noktalari nerede|zamani ne))$/.test(t);
}
export function isAdamDrawingKeepAmbiguous(text){
 const t=normalized(text).replace(/^(?:(?:adam|bana|lutfen),? )+/,'').replace(/[?!.]+$/,'');
 return /^(?:(?:bu |son )?(?:cizgiyi|cizimi|cizgileri|cizimleri)|cizimlerimi|kendi cizgini) sakla$/.test(t);
}
export function readAdamAnchorDrawing(text){
 let t=normalized(text).replace(/^(?:(?:adam|bana|lutfen|simdi|grafikte|bu grafikte) )+/,'')
   .replace(/(?: lutfen)?[?!]+$/,'').replace(/ lutfen$/,'');
 // Only one optional final full stop; preserve separators inside numbers.
 t=t.replace(/\.$/,'');
 const v=new RegExp('^'+ordinal+' mum(?:a|un uzerine) dikey (?:cizgi|cizgiyi) '+command+'$').exec(t);
 if(v)return {kind:'vertical',anchors:[{rank:distance(v[1]),field:4}]};
 const named=new RegExp('^'+ordinal+' mumun '+wick+'(?:ine|ina|une|e|a) yatay (?:cizgi|cizgiyi) '+command+'$').exec(t);
 if(named)return {kind:'horizontal',anchors:[origin(named[1],named[2])]};
 const trend=new RegExp('^'+ordinal+' mumun '+wick+'(?:inden|indan|unden|den|dan) '+ordinal+' mumun '+wick+'(?:ine|ina|une|e|a) (?:bir )?trend (?:cizgisi|cizgisini) '+command+'$').exec(t);
 if(trend){
   const anchors=[origin(trend[1],trend[2]),origin(trend[3],trend[4])];
   return anchors[0].rank===anchors[1].rank?{kind:'same-candle'}:{kind:'trend',anchors};
 }
 const price=new RegExp('^(?:(?:fiyat )?seviyesi )?([0-9][0-9.,]{0,23})(?: (?:seviyesine|fiyatina|e|a|ye|ya|de|da|den|dan)|(?:e|a|ye|ya|de|da|den|dan))? (?:bir )?yatay (?:cizgi|cizgiyi) '+command+'$').exec(t);
 if(!price)return null;
 const token=price[1];
 const clear=/^\d{1,12}(?:,\d{1,10}|\.\d{1,10})?$/.test(token);
 // 3.650 can mean three thousand six hundred fifty or three point six five.
 const ambiguous=/^\d{1,3}\.\d{3}$/.test(token);
 const value=Number(token.replace(',','.'));
 return clear&&!ambiguous&&value>0&&value<1e12?{kind:'horizontal',price:value}:{kind:'price-ambiguous'};
}

const valid=bar=>Array.isArray(bar)&&bar.length>=5&&bar.slice(0,5).every(Number.isFinite)&&
 bar[2]>=Math.max(bar[1],bar[3],bar[4])&&bar[3]<=Math.min(bar[1],bar[2],bar[4]);
export function proveAdamAnchorDrawing(action,bars,cadence,now){
 if(!['horizontal','vertical','trend'].includes(action?.kind)||!Array.isArray(bars)||!Number.isSafeInteger(cadence)||cadence<=0||!Number.isFinite(now))return null;
 const last=bars.at(-1);
 if(!valid(last)||last[0]+cadence>now)return null;
 if(action.kind==='horizontal'&&Number.isFinite(action.price)&&action.price>0)return {kind:'horizontal',points:[{price:action.price}]};
 const count=action.kind==='trend'?2:1;
 if(!Array.isArray(action.anchors)||action.anchors.length!==count)return null;
 const points=[];
 for(const {rank,field} of action.anchors){
   if((rank!==1&&rank!==2)||![1,2,3,4].includes(field))return null;
   const bar=bars.at(-rank);
   if(!valid(bar)||last[0]-bar[0]!==cadence*(rank-1))return null;
   points.push({time:bar[0],price:bar[field],row:bar.slice(0,5)});
 }
 points.sort((a,b)=>a.time-b.time);
 if(count===2&&points[0].time>=points[1].time)return null;
 return {kind:action.kind,points};
}
export function anchorDrawingItem(proof,{xFor,yFor,left,right,top,bottom,title}){
 if(!proof||!Array.isArray(proof.points)||!proof.points.length)return null;
 const [a,b]=proof.points;
 if(proof.kind==='horizontal'){
   const y=yFor(a.price);
   return Number.isFinite(y)&&y>=top&&y<=bottom?{x:left,end:right,y,base:y,title}:null;
 }
 const x=xFor(a.time);
 if(!Number.isFinite(x)||x<left||x>right)return null;
 if(proof.kind==='vertical')return {x,end:x,y:top,base:bottom,title,diagonal:true};
 const end=xFor(b.time),y=yFor(a.price),base=yFor(b.price);
 return [end,y,base].every(Number.isFinite)&&end>x&&end<=right&&y>=top&&y<=bottom&&base>=top&&base<=bottom?
   {x,end,y,base,title,diagonal:true}:null;
}
