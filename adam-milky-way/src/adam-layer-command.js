const key=value=>String(value??'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD')
 .replace(/\p{M}/gu,'').replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ');
const supported={
 fvg:'fvg',yapi:'structure',likidite:'liquidity','kanal gecisleri':'channelWatch',
 'fair value gap':'fvg',structure:'structure',liquidity:'liquidity','channel transitions':'channelWatch',
};
export function readAdamLayerCommand(value){
 const text=key(value);
 const tr=text.match(/^(fvg|yapi|likidite|kanal gecisleri)(?: yi| i| ni| katmanini)? (ac|kapat)$/);
 const en=text.match(/^turn (on|off) (?:the )?(fvg|fair value gap|structure|liquidity|channel transitions)(?: layer)?$/);
 if(tr)return {id:supported[tr[1]],enabled:tr[2]==='ac'};
 if(en)return {id:supported[en[2]],enabled:en[1]==='on'};
 return null;
}
export function readLayerState(button){
 const value=button?.getAttribute?.('aria-pressed');
 return value==='true'?true:value==='false'?false:null;
}
export function canApplyAdamLayer(plan,current){
 if(!plan||!current||typeof plan.before!=='boolean'||typeof plan.enabled!=='boolean'||plan.before===plan.enabled||
   !Object.values(supported).includes(plan.id))return false;
 return current.ready===true&&!current.spotlight&&current.scope===plan.scope&&current.before===plan.before&&current.actual===plan.before;
}
