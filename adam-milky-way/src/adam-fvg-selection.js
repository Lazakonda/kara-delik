// Read-only selector helpers. The chart UI still owns preview/apply authorization.
const key = value => String(value??'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i')
  .replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ');

export function isFvgRowWording(value){
  const text=key(value);
  return /^(?:\d+ fvg(?: |$)|(?:show|mark) fvg \d+(?: |$))/.test(text);
}
export function parseFvgRowSelection(value){
  const text=key(value);
  const match=text.match(/^([1-3]) (?:fvg(?: yi)?)(?: grafikte| grafige)? (?:goster|isaretle|ciz)$/) ??
    text.match(/^(?:show|mark) fvg ([1-3])(?: on (?:the )?chart)?$/);
  return match?Number(match[1]):null;
}
function scopeKey(scope){
  if(!scope||typeof scope.symbol!=='string'||!scope.symbol||!/^[1-9]\d*$/.test(String(scope.interval))||
    typeof scope.feed!=='string'||!scope.feed||!(scope.replay===null||Number.isInteger(scope.replay))||
    !Number.isSafeInteger(scope.lastOpen))return null;
  return JSON.stringify([scope.symbol,String(scope.interval),scope.feed,scope.replay,scope.lastOpen]);
}
function evidenceKey(row){
  if(!row||![row.lower,row.upper,row.closedAt].every(Number.isFinite)||row.upper<=row.lower||
    !['up','down'].includes(row.evidence?.side))return null;
  return JSON.stringify([row.lower,row.upper,row.closedAt,row.evidence.side,row.evidence.touch,
    row.evidence.complete,row.evidence.skipped]);
}
export function pinFvgRow(snapshot,index){
  if(![1,2,3].includes(index)||!Array.isArray(snapshot?.rows))return null;
  const scope=scopeKey(snapshot.scope),evidence=evidenceKey(snapshot.rows[index-1]);
  return scope&&evidence?Object.freeze({scope,evidence}):null;
}
export function currentPinnedFvgRow(pin,current){
  if(!pin?.scope||!pin.evidence||scopeKey(current?.scope)!==pin.scope||!Array.isArray(current?.rows))return null;
  const matches=current.rows.filter(row=>evidenceKey(row)===pin.evidence);
  return matches.length===1?matches[0]:null;
}
