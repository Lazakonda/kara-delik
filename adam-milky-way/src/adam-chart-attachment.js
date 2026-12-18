// One ephemeral image generated from the application's own chart canvas.
export function createAdamChartAttachment({getScope,makeURL,revokeURL,maxBytes=3_000_000}){
 let version=0,attached=null;
 const safeKey=scope=>scope&&['symbol','interval','source','panel'].every(k=>
  typeof scope[k]==='string'&&scope[k].length>0&&scope[k].length<=100)
  ? JSON.stringify([scope.symbol,scope.interval,scope.source,scope.panel,!!scope.replay]) : null;
 function remove(){
   version++;
   if(attached){revokeURL(attached.url);attached=null;}
 }
 function current(){
   if(attached&&safeKey(getScope())!==attached.key)remove();
   return attached?{url:attached.url,scope:{...attached.scope}}:null;
 }
 async function capture(canvas){
   const scope=getScope(),key=safeKey(scope);
   if(!key||!canvas||canvas.width<1||canvas.height<1||typeof canvas.toBlob!=='function')return {kind:'unavailable'};
   const seq=++version;
   let blob;
   try{blob=await new Promise((resolve,reject)=>{
     const timer=setTimeout(()=>reject(Error('timeout')),2000);
     try{canvas.toBlob(value=>{clearTimeout(timer);resolve(value);},'image/png');}
     catch(error){clearTimeout(timer);reject(error);}
   });}catch{return {kind:seq===version?'failed':'obsolete'};}
   if(seq!==version||safeKey(getScope())!==key)return {kind:'obsolete'};
   if(!blob||blob.type!=='image/png'||!(blob.size>0)||blob.size>maxBytes)return {kind:'failed'};
   let url;
   try{url=makeURL(blob);}catch{return {kind:'failed'};}
   if(attached)revokeURL(attached.url);
   attached={key,url,scope:{symbol:scope.symbol,interval:scope.interval,source:scope.source,panel:scope.panel,replay:!!scope.replay}};
   return {kind:'ready',...current()};
 }
 function take(){
   const item=current();
   version++;
   if(!item)return null;
   attached=null; // The caller owns this URL until the next displayed message or tab close.
   return item;
 }
 return {capture,current,remove,take};
}
