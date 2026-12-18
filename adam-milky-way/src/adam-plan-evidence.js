// A displayable fingerprint for the existing selected mark, never a second detector.
export function adamPlanEvidence(mark,bars,minutes){
 if(!Array.isArray(mark)||!Array.isArray(bars)||!Number.isInteger(minutes)||minutes<1)return null;
 const [kind,upper,label,start,lower,finish]=mark;
 if(!Number.isInteger(start)||start<0||!Number.isFinite(upper))return null;
 const at=kind==='fvg'?start+2:kind==='breaks'?finish:null;
 if(!Number.isInteger(at)||at<start)return null;
 const first=bars[start],last=bars[at];
 if(!Array.isArray(first)||!Array.isArray(last)||!Number.isFinite(first[0])||!last.slice(0,5).every(Number.isFinite)||last.length<5||last[0]<first[0])return null;
 const closedAt=last[0]+minutes*60;
 if(!Number.isFinite(closedAt))return null;
 if(kind==='fvg'&&Number.isFinite(lower)&&lower<upper)return {kind,lower,upper,closedAt};
 if(kind==='breaks'&&typeof label==='string'&&/^(?:BOS|CHoCH) [↑↓]$/.test(label))return {kind,level:upper,label,closedAt};
 return null;
}
export function adamPlanEvidenceMatches(a,b){
 if(!a||!b||a.kind!==b.kind||a.closedAt!==b.closedAt)return false;
 return a.kind==='fvg'?a.lower===b.lower&&a.upper===b.upper:
   a.kind==='breaks'&&a.level===b.level&&a.label===b.label;
}
