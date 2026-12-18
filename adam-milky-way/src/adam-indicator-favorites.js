// Keep indicator favorites separate from market watchlists and chart settings.
const key='adam-indicator-favorites-v1';
export function createIndicatorFavorites({known,storage}={}){
 const valid=new Set((Array.isArray(known)?known:[]).filter(id=>typeof id==='string'&&/^[A-Za-z][\w-]{0,63}$/.test(id)));
 let data=new Set();
 try{
   const raw=storage?.getItem(key);
   const list=typeof raw==='string'&&raw.length<=6000?JSON.parse(raw):[];
   if(Array.isArray(list))data=new Set(list.filter(id=>valid.has(id)));
 }catch{}
 return {
   allowed:id=>valid.has(id),
   has:id=>data.has(id),
   list:()=>[...data],
   toggle(id){
    if(!valid.has(id))return null;
    const added=!data.has(id);
    if(added)data.add(id);else data.delete(id);
    let saved=false;
    try{if(storage){storage.setItem(key,JSON.stringify([...data]));saved=true;}}catch{}
    return {id,added,saved};
   },
 };
}
