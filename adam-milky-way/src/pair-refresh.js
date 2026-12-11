// A comparison can keep its last verified snapshot while catching up, but
// never reuse an earlier symbol, timeframe or chart request.
export function pairFetchPolicy(previous,lane,revision,now){
  const same=previous?.lane===lane;
  const due=!same||previous.revision!==revision||(previous.state==='error'&&now-previous.startedAt>=15000);
  const series=same&&Array.isArray(previous.series)?previous.series:[];
  return {due,series};
}
