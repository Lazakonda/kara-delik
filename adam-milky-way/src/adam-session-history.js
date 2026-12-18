// Session-only transcript. A turn id binds an answer to its original request.
// Historical display does not invoke chart tools or persist to storage.
const maxTurns=16;
const clip=(value,max)=>typeof value==='string'?value.trim().slice(0,max):'';
const finalState=new Set(['ready','notice','blocked','error','stopped']);
export function createAdamSessionHistory(){
 let next=0,current=null,completed=[];
 return {
  start({message,scope}={}){
   const text=clip(message,1500);
   if(!text||current)return null;
   current={id:++next,message:text,scope:clip(scope,120)};
   return current.id;
  },
  finish(id,{answer,kind}={}){
   if(!current||id!==current.id||!finalState.has(kind))return false;
   completed=[...completed,{...current,answer:clip(answer,3000),kind}].slice(-maxTurns);
   current=null;
   return true;
  },
  list(){return completed.map(turn=>({...turn}));},
  clearPrevious(except){completed=completed.filter(turn=>turn.id===except);},
  clear(){completed=[];current=null;},
 };
}
