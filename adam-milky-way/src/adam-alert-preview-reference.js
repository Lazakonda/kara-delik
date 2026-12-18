const keys=['symbol','interval','source'];
export function closedAlarmReference(scope,preview,reading,{now}={}){
 if(!scope||!preview||preview.kind!=='preview'||preview.mode!=='close'||
    !Number.isFinite(preview.level)||preview.level<=0||!reading||
    reading.kind!=='closed'||reading.basis!=='provider-close'||reading.accepted!==true||reading.verified!==true||
    reading.discontinuous!==false||keys.some(key=>!scope[key]||scope[key]!==preview[key]||scope[key]!==reading[key]))return null;
 const span=Number(scope.interval)*60_000;
 if(!Number.isSafeInteger(span)||span<=0||!Number.isSafeInteger(reading.at)||!Number.isFinite(now)||
   reading.at<=0||reading.at>now||now-reading.at>span+120_000||
   !Number.isFinite(reading.price)||reading.price<=0)return null;
 return {closedAt:reading.at,relation:reading.price>preview.level?'above':reading.price<preview.level?'below':'equal'};
}
export function formatClosedAlarmReference(reference,{phrase=en=>en,time=String}={}){
 if(!reference)return [];
 const relation={above:phrase('above the level','eşiğin üstünde'),below:phrase('below the level','eşiğin altında'),
   equal:phrase('at the level','tam eşikte')}[reference.relation];
 if(!relation)return [];
 return [phrase('Verified close at preview: ','Ön izleme anındaki teyitli kapanış: ')+relation+' · '+time(reference.closedAt/1000),
  phrase('A new crossing in the selected direction is still required.','Alarm için seçilen yönde yeni bir geçiş gerekir.')];
}
