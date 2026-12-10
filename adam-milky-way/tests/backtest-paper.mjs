import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const moduleUrl = (source) => 'data:text/javascript;base64,' + Buffer.from(source).toString('base64');
const read = filename => readFileSync(new URL('../src/' + filename, import.meta.url), 'utf8');
const load = filename => import(moduleUrl(read(filename).replace(/['"]\.\/journal-backup\.js\?v=\d+['"]/g,
  () => JSON.stringify(moduleUrl(read('journal-backup.js'))))));
const { classifyScenario, followScenario, reviewScenarios, scenarioFor, validateScenarios, reviewCosts, resolveReviewHorizon, scenarioRuleVersion } = await import('../src/market.js');
const { makePaperDecision, matchesPaperAnchor, paperOutcome, readPaperDecisions, storePaperDecision } = await load('paper-replay.js');
assert.deepEqual(reviewCosts('12.5'), { split:false, spread:0, fee:0, slippage:0, total:12.5 });
assert.deepEqual(reviewCosts(80, '12.5', '3', '1.5'), { split:true, spread:12.5, fee:3, slippage:1.5, total:17 });
assert.equal(reviewCosts(100, '0').total, 0);
assert.equal(reviewCosts(-15, '-10', 'abc', '10000').total, 1000);
assert.equal(resolveReviewHorizon(24), 24);
assert.equal(resolveReviewHorizon('96'), 12);
assert.equal(resolveReviewHorizon('12.3'), 12);

const plan = { setup:true, mode:'breakout', direction:1, entry:100, stop:98, target:104 };
const fill = [1440,99,102,99,101], target = [1500,101,104,100,102], stop = [1500,99,100,98,99];
assert.equal(classifyScenario(plan, [fill, target]), 'target');
assert.equal(classifyScenario(plan, [fill, stop]), 'stop');
assert.equal(classifyScenario(plan, [fill, [1500,101,105,97,103]]), 'ambiguous'); // no OHLC order information
assert.equal(classifyScenario(plan, [fill, [1500,105,106,103,103.5]]), 'ambiguous'); // traversed exit level before available candle
assert.equal(classifyScenario(plan, [[1440,101,103,99,101]]), 'untriggered'); // doji does not confirm a directional close
assert.equal(classifyScenario(plan, []), 'untriggered');
assert.equal(classifyScenario(plan, [fill]), 'open');

const y = [100,101,102,103,104,105,106,107,108,109,109,108];
const warmup = Array.from({length:24}, (_, i)=>[60*(i+1), y[i%12],y[i%12]+.5,y[i%12]-.5,y[i%12]]);
const range = scenarioFor(warmup,'range-up');
assert.equal(range.setup, true);
const forward = (exit, length=12) => Array.from({length}, (_, i)=>{
  const mid = i===0 ? range.entry+.01 : exit;
  const open = i===0 ? range.entry-.01 : i===1 ? range.entry+.01 : mid;
  return [60*(25+i), open, Math.max(mid+.02,open), Math.min(mid-.02,open), mid];
});
const rally = warmup.concat(forward(range.target));
const decline = warmup.concat(forward(range.stop));
const unknown = warmup.concat(forward(range.target+range.atr*.5).map((bar,i)=>i===1 ? [bar[0],bar[1],bar[2],range.stop - .001,bar[4]] : bar));
const winner = reviewScenarios(rally,0,'range-up',0,60);
assert.equal(winner.counts.target, 1);
const confirmedAt = rally[24][4];
const confirmationRisk = Math.abs(confirmedAt - range.stop);
assert(Math.abs(winner.meanNet - Math.abs(range.target-confirmedAt)/confirmationRisk) < 1e-10);
assert.equal(winner.maxDrawdown, 0);
const loser = reviewScenarios(decline,0,'range-up',0,60);
assert.equal(loser.counts.stop, 1);
assert.equal(loser.meanNet, -1);
assert.equal(loser.maxDrawdown, 1);
const unsure = reviewScenarios(unknown,0,'range-up',0,60);
assert.equal(unsure.counts.ambiguous, 1);
assert.equal(unsure.meanNet, null);
assert.equal(unsure.maxDrawdown, null);
const costs = reviewScenarios(rally,0,'range-up',10,60);
assert(Math.abs(costs.meanNet - (winner.meanNet - confirmedAt*.001/confirmationRisk)) < 1e-10);
assert.equal(reviewScenarios(rally,0,'range-up',0,60,{horizon:6}).horizon,6);
const gap = rally.map((bar,i)=>i>=30 ? [bar[0]+60,...bar.slice(1)] : bar);
assert.equal(reviewScenarios(gap,0,'range-up',0,60).total,0);
const empty = reviewScenarios(warmup,0,'range-up',100,60);
assert.equal(empty.meanNet, null);
assert.equal(empty.maxDrawdown, null);

const history = Array.from({length:720}, (_,i)=>{
  const price=y[i%12]; return [60*(i+1),price,price+.5,price-.5,price];
});
const split = validateScenarios(history,0,'range-up',10,60);
assert.equal(split.earlier.candles,504);
assert.equal(split.later.candles,216);
assert.equal(split.later.maximumWindows,16);
assert.deepEqual(split.laterSegments.map(block => block.candles), [72, 72, 72]);
assert(split.laterSegments.every((block, i, all) => !i || all[i - 1].dates[1] < block.dates[0]));
assert.equal(split.laterSegments[0].dates[0], split.later.dates[0]);
assert.equal(split.laterSegments[2].dates[1], split.later.dates[1]);
const lastEdited = history.map((b,i)=>i<648 ? b : [b[0],...b.slice(1).map(v=>v*3)]);
assert.deepEqual(split.laterSegments.slice(0, 2), validateScenarios(lastEdited,0,'range-up',10,60).laterSegments.slice(0, 2));
assert.deepEqual(validateScenarios([],0,'range-up',10,60).laterSegments.map(block => block.candles), [0,0,0]);
assert(split.earlier.dates[1]<split.later.dates[0]);
const alternate = history.map((b,i)=>i>=504 ? b : [b[0],...b.slice(1).map(v=>v*3)]);
assert.deepEqual(split.later, validateScenarios(alternate,0,'range-up',10,60).later, 'early data cannot change later window');
assert.deepEqual(split, validateScenarios(history,0,'range-up',10,60), 'same inputs give identical metrics');

const source = new Map();
const storage = { getItem: key => source.get(key), setItem: (key,value) => source.set(key,value) };
const bar = [1380,99,100,98,99];
const context = { bar, plan, symbol:'TEST/USD', interval:'1', source:'fixture', horizon:6, ruleVersion:scenarioRuleVersion };
const decision = makePaperDecision(context, { decision:'accept', note:' research note ' }, 'test-id', 1000);
assert.equal(decision.note, 'research note');
assert.equal(makePaperDecision({ ...context, plan:null }, { decision:'accept' }, 'invalid'), null);
assert.equal(makePaperDecision({ ...context, plan:null }, { decision:'skip' }, 'valid').side, 0);
assert(matchesPaperAnchor(decision, context));
assert(!matchesPaperAnchor(decision, { ...context, source:'unrelated' }));
assert.equal(storePaperDecision(storage, decision), 'saved');
assert.equal(storePaperDecision(storage, { ...decision, id:'second' }), 'duplicate');
assert.deepEqual(readPaperDecisions(storage), [decision]);
const simulator = (p,b,h)=>followScenario(p,b,h,{conservativeGaps:true});
assert.equal(paperOutcome(decision, [bar], context, simulator).status, 'waiting');
assert.equal(paperOutcome(decision, [bar,fill], context, simulator).status, 'active');
assert.equal(paperOutcome(decision, [bar,fill,target], context, simulator).status, 'target');
assert.equal(paperOutcome(decision, [bar,target], context, simulator).status, 'gap');
assert.equal(paperOutcome(decision, [bar,target], { ...context, interval:5 }, simulator), null);
assert.equal(paperOutcome({ ...decision, decision:'skip' }, [bar,fill,target], context, simulator), null);
console.log('Backtest and paper replay passed: costs, same-candle ambiguity, gaps, horizons, chronological holdout, drawdown, repeatability, local decision and staged reveal.');
