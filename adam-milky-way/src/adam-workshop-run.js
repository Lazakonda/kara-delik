export function readAdamWorkshopRun(text,normalize){
 if(typeof text!=='string'||text.length>100)return null;
 const t=normalize(text).replace(/^(?:(?:adam|lutfen|simdi) )+/,'').replace(/ lutfen$/,'');
 if(/^(?:gecmis testi (?:baslat|calistir)|backtest (?:baslat|calistir)|run (?:the )?(?:historical test|backtest))$/.test(t))return 'prepare';
 if(/^(?:gecmis testi onayla|bu (?:gecmis )?testi onayla|confirm (?:the )?(?:historical test|backtest))$/.test(t))return 'confirm';
 return null;
}

export function adamWorkshopRunGate(preview,current,now){
 if(!preview?.shown||preview.facts?.kind!=='ready'||!Number.isFinite(preview.shownAt))return 'missing';
 if(current?.facts?.kind==='busy')return 'busy';
 if(!Number.isFinite(now)||now<preview.shownAt||now-preview.shownAt>180000||
    current?.facts?.kind!=='ready'||current.key!==preview.key||current.owner!==preview.owner||
    current.dataset!==preview.dataset)return 'changed';
 return 'ready';
}
