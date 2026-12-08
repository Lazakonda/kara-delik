// Pairs with at least 24 closed bars in the 5m, 1h and 4h provider series.
const forexCodes = `
EURUSD GBPUSD USDJPY AUDUSD USDCAD USDCHF NZDUSD
AUDCAD AUDCHF AUDCZK AUDDKK AUDHUF AUDJPY AUDMXN AUDNOK AUDNZD AUDPLN AUDSEK AUDSGD AUDTRY AUDZAR
CADCHF CADCZK CADJPY CADMXN CADNOK CADPLN CADTRY
CHFDKK CHFHUF CHFJPY CHFMXN CHFNOK CHFPLN CHFSEK CHFSGD CHFTRY CHFZAR
CZKPLN
DKKCZK DKKHUF DKKJPY DKKPLN DKKSGD DKKZAR
EURAUD EURCAD EURCHF EURCZK EURGBP EURHKD EURHUF EURJPY EURMXN EURNOK EURNZD EURPLN EURSEK EURSGD EURTRY EURZAR
GBPAUD GBPCAD GBPCHF GBPCZK GBPDKK GBPHUF GBPILS GBPJPY GBPMXN GBPNOK GBPNZD GBPPLN GBPSEK GBPSGD GBPTRY GBPZAR
HKDJPY
HUFJPY
MXNJPY
NOKDKK NOKJPY NOKSEK
NZDCAD NZDCHF NZDCZK NZDDKK NZDHUF NZDJPY NZDMXN NZDNOK NZDPLN NZDSEK NZDSGD NZDTRY NZDZAR
PLNDKK PLNHUF PLNJPY PLNSEK
SEKDKK SEKJPY SEKPLN
SGDHKD SGDJPY
TRYDKK TRYJPY TRYZAR
USDAED USDARS USDBDT USDBND USDCNH USDCNY USDCZK USDDKK USDEGP USDGHS USDHKD USDHUF USDIDR USDILS USDINR USDISK USDKES USDKRW USDLKR USDMAD USDMXN USDNGN USDNOK USDPKR USDPLN USDRON USDSEK USDSGD USDTHB USDTRY USDTWD USDUAH USDVND USDXOF USDZAR
ZARJPY
`.trim().split(/\s+/);

const metalCodes = [
  ['XAUUSD', 'Gold', 'Altın'], ['XAGUSD', 'Silver', 'Gümüş'],
  ['XAUEUR', 'Gold', 'Altın'], ['XAUGBP', 'Gold', 'Altın'], ['XAUAUD', 'Gold', 'Altın'],
  ['XAGEUR', 'Silver', 'Gümüş'], ['XAGGBP', 'Silver', 'Gümüş'], ['XAGAUD', 'Silver', 'Gümüş'],
  ['XAGJPY', 'Silver', 'Gümüş'], ['XPTUSD', 'Platinum', 'Platin'],
  ['XPDUSD', 'Palladium', 'Paladyum'], ['XCUUSD', 'Copper', 'Bakır'],
];

const pairLabel = (code) => code.slice(0, 3) + '/' + code.slice(3);

export const forexSymbols = forexCodes.map((code, index) =>
  [pairLabel(code), '', index < 7 ? 'FX:' + code : '']);
export const metalSymbols = metalCodes.map(([code, english, turkish]) =>
  [pairLabel(code), '', 'OANDA:' + code, code, [english, turkish]]);

export const energySymbols = [
  ['WTI', '', 'TVC:USOIL', 'USOIL', ['WTI Crude Oil', 'WTI Ham Petrol', 'petrol', 'oil', 'crude', 'USOIL']],
  ['Brent', '', 'TVC:UKOIL', 'UKOIL', ['Brent Crude Oil', 'Brent Petrol', 'petrol', 'oil', 'crude', 'UKOIL']],
];

export function symbolCode([name, , , providerCode]) {
  return providerCode || name.replace('/', '');
}

export const marketSnapshots = {
  forex: ['EUR/USD', 'GBP/USD', 'USD/JPY', 'EUR/JPY', 'EUR/GBP', 'GBP/JPY', 'USD/TRY', 'EUR/TRY'],
  energy: ['WTI', 'Brent'],
  metals: ['XAU/USD', 'XAG/USD', 'XAU/EUR', 'XAG/EUR', 'XPT/USD', 'XPD/USD', 'XCU/USD'],
};
