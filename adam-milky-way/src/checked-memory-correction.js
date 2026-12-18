// Update an existing topic only if its exact study and write timestamp still match.
export function checkedMemoryCorrection({rows,key,expected,study,validStudy}){
  if(!Array.isArray(rows)||!key||!expected||!Number.isFinite(expected.time)||
    !validStudy?.has(study)||!validStudy.has(expected.study)||expected.study===study)return null;
  const matches=rows.filter(row=>row.key===key);
  if(matches.length!==1||matches[0].time!==expected.time||matches[0].study!==expected.study)return null;
  return rows.map(row=>row.key===key?{...row,study}:row);
}
