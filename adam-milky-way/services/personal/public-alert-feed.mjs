import { fetchBars } from '../../src/market.js';
import { forexSymbols,metalSymbols,energySymbols } from '../../src/instruments.js';
import { loadBiquoteMarketStatus } from '../../src/biquote-market-status.js';

const all=[
  ['BTC/USD','XBTUSD'],['ETH/USD','ETHUSD'],['SOL/USD','SOLUSD'],
  ...forexSymbols,...metalSymbols,...energySymbols,
  ['S&P 500 CFD','','','US500'],['NASDAQ 100 CFD','','','USTEC'],
  ['AAPL','','NASDAQ:AAPL'],['NVDA','','NASDAQ:NVDA'],['MSFT','','NASDAQ:MSFT'],
];
const byName=new Map(all.map(item=>[item[0],item]));
export async function loadPublicAlertFeed(name,interval,signal){
  const instrument=byName.get(name);
  if(!instrument||!['5','60','240'].includes(String(interval)))throw Error('unknown-market');
  const status=instrument[1]?null:
    loadBiquoteMarketStatus({symbol:instrument},AbortSignal.any([signal,AbortSignal.timeout(3000)])).catch(()=>null);
  return {...await fetchBars(instrument,interval,signal),providerState:await status};
}
