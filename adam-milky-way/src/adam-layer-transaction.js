// An ADAM layer change is not complete until the same chart reports the expected state.
export function adamLayerTransaction({before,expected,read,apply,restore,requirePaint=false}){
  if(!before?.key||before.key!==expected?.key)return 'changed';
  const original=read();
  if(original?.key!==before.key)return 'changed';
  const sameState=(a,b)=>a?.key===b.key&&a.preset===b.preset&&
    JSON.stringify(a.ids)===JSON.stringify(b.ids)&&JSON.stringify(a.custom)===JSON.stringify(b.custom);
  let applied=true;
  try{apply();}catch{applied=false;}
  let current=read();
  if(current?.key!==before.key)return 'changed';
  if(applied&&sameState(current,expected)&&current.controls===true&&(!requirePaint||current.painted===true))return 'applied';
  let restored=true;
  try{restore();}catch{restored=false;}
  current=read();
  if(current?.key!==before.key)return 'changed';
  return restored&&sameState(current,before)&&current.controls===true&&
    (!original.painted||current.painted===true)?'restored':'unknown';
}
