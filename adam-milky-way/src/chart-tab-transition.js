// A reader may fetch/validate candles, but only commit() may touch the visible chart.
// commit() is synchronous and must install exactly the accepted scope or leave it unchanged.
const validScope=scope=>scope&&typeof scope.symbol==='string'&&scope.symbol.length>0&&
  /^\d{1,6}$/.test(String(scope.interval))&&Number(scope.interval)>0&&typeof scope.type==='string'&&scope.type.length>0;
const sameScope=(a,b)=>validScope(a)&&validScope(b)&&a.symbol===b.symbol&&String(a.interval)===String(b.interval)&&a.type===b.type;
const scopeKey=scope=>JSON.stringify([scope.symbol,String(scope.interval),scope.type]);
export function createChartTabTransition({read,commit,owner,eligible=()=>true,notify=()=>{}}){
 if(typeof read!=='function'||typeof commit!=='function'||typeof owner!=='function')throw new TypeError('Chart reader, owner and commit required');
 let pending=null;
 function cancel(reason='cancelled'){
  if(!pending)return false;
  const flight=pending;pending=null;flight.controller.abort();notify({kind:reason,scope:flight.scope});return true;
 }
 async function activate(requested){
  if(!validScope(requested)||!eligible())return {kind:'unavailable'};
  const key=scopeKey(requested),origin=owner();
  if(pending?.key===key&&pending.origin===origin)return {kind:'already-loading'};
  cancel('replaced');
  const scope=Object.freeze({symbol:requested.symbol,interval:String(requested.interval),type:requested.type});
  const f={scope,key,origin,controller:new AbortController()};
  pending=f;notify({kind:'loading',scope});
  try{
   const packet=await read(scope,f.controller.signal);
   if(pending!==f)return {kind:'obsolete'};
   if(!eligible()||owner()!==origin){pending=null;notify({kind:'obsolete',scope});return {kind:'obsolete'};}
   if(packet?.kind!=='ready'||!sameScope(scope,packet.scope)||!Array.isArray(packet.bars)||!packet.bars.length){
    pending=null;notify({kind:'unavailable',scope});return {kind:'unavailable'};
   }
   if(commit(packet,scope)!==true){pending=null;notify({kind:'unavailable',scope});return {kind:'unavailable'};}
   pending=null;notify({kind:'ready',scope});return {kind:'ready',scope};
  }catch{
   if(pending!==f)return {kind:'obsolete'};
   pending=null;notify({kind:'unavailable',scope});return {kind:'unavailable'};
  }
 }
 return {activate,cancel,pending:()=>pending?.scope??null};
}
