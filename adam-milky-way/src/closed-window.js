// Find the last revealed close before selecting a bounded history window.
// Providers supply chronological open times; readers validate the selected rows.
export function closedWindow(series,step,cutoff,count){
  let lo=0,hi=series.length;
  while(lo<hi){
    const mid=Math.floor((lo+hi)/2);
    const start=series[mid]?.[0];
    if(!Number.isSafeInteger(start)||start<=0)return [];
    if(start+step<=cutoff)lo=mid+1;else hi=mid;
  }
  return series.slice(Math.max(0,lo-count),lo);
}
