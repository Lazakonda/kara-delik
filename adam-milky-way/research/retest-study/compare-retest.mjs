import {fileURLToPath} from 'node:url';
import {parse,load,run,hourly} from './replay-common.mjs';
import {makeRetestEngine} from './retest-rule.mjs';
import {inspectLiveAdaptiveRegime} from '../../src/adaptive-regime-live.js';
import {contextualScenario} from '../../src/scenario-regime.js';
import {scenarioFor} from '../../src/market.js';
import {adaptResearchLevels} from '../../src/adaptive-research-levels.js';
import {scenarioExecutionMath} from '../../src/scenario-execution-math.js';
const base=await load(fileURLToPath(new URL('../..',import.meta.url)));
const retest=makeRetestEngine({inspectLiveAdaptiveRegime,contextualScenario,scenarioFor,adaptResearchLevels,scenarioExecutionMath});
const costs=[10];
for(const file of process.argv.slice(2)){
  const full=parse(file), symbol=file.match(/(BTC|ETH)USDT\.csv$/)[1];
  const periods=[['cal-check','2026-07-01','2026-10-01'],['separate','2026-10-01','2026-12-01']];
  for(const [period,start,end] of periods){
    const from=Date.parse(start)/1000,to=Date.parse(end)/1000;
    const data=full.filter(b=>b[0]>=from&&b[0]<to);
    for(const [interval,series] of [['5',data],['60',hourly(data)]]){
      for(const cost of costs)console.log(JSON.stringify({symbol,period,start,end,interval,cost,bars:series.length,
        ...run(series,{symbol:symbol+'/USD',interval,source:'Kraken',view:'bars',state:'ready'},[base,retest],cost)}));
    }
  }
}
