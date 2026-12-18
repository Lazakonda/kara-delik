// Validates metadata and the two closes behind the existing mark, never invents a mark.
const candle=bar=>Array.isArray(bar)&&bar.length>=5&&bar.slice(0,5).every(Number.isFinite)&&
  bar[2]>=Math.max(bar[1],bar[3],bar[4])&&bar[3]<=Math.min(bar[1],bar[2],bar[4]);
export function describeBreakEvidence(mark,bars,cadence){
 if(!Array.isArray(mark)||mark[0]!=='breaks'||!Array.isArray(bars)||!Number.isInteger(cadence)||cadence<=0)return null;
 const [,level,label,pivot,,end]=mark;
 const kind=typeof label==='string'&&label.match(/^(BOS|CHoCH) ([↑↓])$/);
 if(!kind||!Number.isFinite(level)||!Number.isInteger(pivot)||!Number.isInteger(end)||pivot<0||end-pivot<2)return null;
 const earlier=bars[pivot],prev=bars[end-1],next=bars[end];
 if(![earlier,prev,next].every(candle)||earlier[0]>=prev[0]||next[0]-prev[0]!==cadence)return null;
 const up=kind[2]==='↑';
 if((up?earlier[2]:earlier[3])!==level)return null;
 if(up?(prev[4]>level||next[4]<=level):(prev[4]<level||next[4]>=level))return null;
 return {kind:kind[1],side:up?'up':'down',level,previousClose:prev[4],close:next[4],closedAt:next[0]+cadence};
}
