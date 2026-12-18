// A local preview is never an execution receipt, persisted command, or order.
const allowed=new Set(['fvg','breaks']);
function verified(scope){
 if(!scope||typeof scope!=='object')return null;
 const {symbol,interval,source,replayEnd}=scope;
 if(![symbol,interval,source].every(v=>typeof v==='string'&&v.trim().length&&v.length<=100))return null;
 if(replayEnd!==null&&(!Number.isInteger(replayEnd)||replayEnd<1))return null;
 return {symbol,interval,source,replayEnd};
}
const same=(a,b)=>a.symbol===b.symbol&&a.interval===b.interval&&a.source===b.source&&a.replayEnd===b.replayEnd;
const clone=card=>({...card,scope:{...card.scope}});
export function createAdamChartPreview(){
 let revision=0,card=null;
 return {
  stage({input,kind,scope}={}){
   card=null;const s=verified(scope);
   if(!s||!allowed.has(kind)||typeof input!=='string'||!input.trim()||input.length>1500)return null;
   card={id:++revision,input:input.trim(),kind,scope:s};return clone(card);
  },
  inspect(){return card?clone(card):null;},
  discard(){card=null;},
  status(scope){
   if(!card)return 'absent';
   const current=verified(scope);
   return !current?'waiting':same(card.scope,current)?'ready':'changed';
  },
  apply(id,scope){
   if(!card||card.id!==id)return {kind:'absent'};
   const current=verified(scope);
   if(!current)return {kind:'waiting'};
   if(!same(card.scope,current)){card=null;return {kind:'changed'};}
   const command=clone(card);card=null;return {kind:'ready',command};
  },
 };
}
