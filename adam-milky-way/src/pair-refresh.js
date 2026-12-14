// A comparison can keep its last verified snapshot while catching up, but
// never reuse an earlier symbol, timeframe or chart request.
export function pairFetchPolicy(previous,lane,revision,now,catchUpTo=null){
  const same=previous?.lane===lane;
  const series=same&&Array.isArray(previous.series)?previous.series:[];
  const tail=series.at(-1)?.[0];
  const lagging=same&&previous.state==='ready'&&Number.isFinite(catchUpTo)&&
    (!Number.isFinite(tail)||tail<catchUpTo)&&now-previous.startedAt>=60000;
  const due=!same||previous.revision!==revision||lagging||(previous.state==='error'&&now-previous.startedAt>=15000);
  return {due,series};
}
