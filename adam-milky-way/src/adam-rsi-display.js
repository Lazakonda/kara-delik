// Display only. Never round a source point, a Wilder seed or a plotted value.
// Floating arithmetic can put an exact boundary a few ULPs on the wrong side.
function displayedValue(value){
  const edge=value<50?30:70;
  return Math.abs(value-edge)<=1e-12?edge:value;
}
export function rsiZone(value){
  if(!Number.isFinite(value))return null;
  const x=displayedValue(value);
  return x<=30?'lower':x>=70?'upper':'middle';
}
export function rsiText(value,phrase,places=1,number=null){
  if(!Number.isFinite(value))return '—';
  const x=displayedValue(value),edge=x<50?30:70;
  const fixed=x.toFixed(places);
  // Only expand readings that would otherwise suggest the threshold was hit.
  // Keep the readout short even for very small differences.
  if(x!==edge&&Number(fixed)===edge){
    for(let digits=places+1;digits<=4;digits++){
      const precise=x.toFixed(digits);
      if(Number(precise)!==edge)return precise.replace('.',phrase('.',','));
    }
    return (x<edge?'<':'>')+edge;
  }
  return number?number(Number(fixed)):fixed.replace('.',phrase('.',','));
}
