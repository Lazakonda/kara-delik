// The composer pins confirmed chart identity, not a price snapshot or raw message.
const safe=(scope)=>{
 if(!scope||typeof scope!=='object')return null;
 const {symbol,interval,source}=scope;
 if(![symbol,interval,source].every(value=>typeof value==='string'&&value.trim()&&value.length<=100))return null;
 return {symbol,interval,source,...(scope.replay===true?{replay:true}:{})};
};
const same=(a,b)=>a.symbol===b.symbol&&a.interval===b.interval&&a.source===b.source&&Boolean(a.replay)===Boolean(b.replay);
export function createAdamDraftScope(){
 let original=null;
 return {
  update({hasDraft,scope}={}){
   if(!hasDraft){original=null;return;}
   if(!original)original=safe(scope);
  },
  check(scope,{needsChart=false,explicitMarket=false}={}){
   if(!needsChart||!original||(typeof explicitMarket==='string'&&explicitMarket&&explicitMarket!==original.symbol))return {kind:'ok'};
   const current=safe(scope);
   if(!current)return {kind:'waiting',original:{...original}};
   if(!same(original,current))return {kind:'changed',original:{...original},current};
   return {kind:'ok'};
  },
  accept(scope){
   const verified=safe(scope);if(!verified)return false;
   original=verified;return true;
  },
  clear(){original=null;},
 };
}
