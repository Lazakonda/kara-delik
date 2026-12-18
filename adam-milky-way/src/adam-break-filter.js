// Exact subtype requested; a general structure question is deliberately unfiltered.
export function adamBreakFilter(message){
 const keys=String(message??'').toLocaleLowerCase('tr').normalize('NFC')
  .split(/[^\p{L}\p{N}]+/u).filter(Boolean).join(' ');
 const bos=/\b(?:bos|break of structure)\b/.test(keys);
 const choch=/\b(?:choch|change of character)\b/.test(keys);
 return bos&&choch?'choose':bos?'BOS':choch?'CHoCH':null;
}
export function filterAdamBreakMarks(marks,kind){
 if(!['BOS','CHoCH'].includes(kind)||!Array.isArray(marks))return marks;
 return marks.filter(mark=>Array.isArray(mark)&&mark[0]==='breaks'&&
   (mark[2]===kind+' ↑'||mark[2]===kind+' ↓'));
}
