import assert from 'node:assert/strict';
import {deriveChannelSeed, reviewChannelTransition} from '../src/channel-transition-shadow.js';
const at=1800000000, step=300;
const seed={floor:90,roof:100,startsAt:at,knownAt:at};
const c=(i,o,h,l,k)=>[at+i*step,o,h,l,k];
const input=(bars,cutoff=at+(bars.length+1)*step)=>({seed,bars,step,cutoff,zone:.25});
const sample=[
 c(0,96,100.1,95,99), c(1,99,100.2,97,98), c(2,98,99,94,96),
 c(3,96,99,90.1,94), c(4,94,98,92,97), c(5,97,100.1,95,98),
 c(6,98,103,98,102), c(7,102,104,101,103), c(8,103,104,100.1,102),
 c(9,102,106,101.5,105),
 c(10,105,109,103,106), c(11,106,107,103.9,105),
 c(12,105,106,102.3,104), c(13,104,107,103.2,106),
 c(14,106,109.1,104,107), c(15,107,108,105,106),
 c(16,106,107,102.5,104), c(17,104,108,104,107),
 c(18,107,109.02,105,107), c(19,107,108,103.7,104),
 c(20,104,106,102.3,104), c(21,104,107,103.5,106)
];
const before=reviewChannelTransition(input(sample.slice(0,6)));
assert.equal(before.active.roofTests.length,2);
assert.equal(before.active.floorTests.length,1);
assert.equal(before.active.roofTests[0].outcome,'rejected');
assert.equal(before.active.roofTests[0].firstAt,at+step);
assert.equal(before.active.roofTests[0].lastAt,at+2*step);
const gap=reviewChannelTransition(input(sample.filter((_,i)=>i!==12)));
assert.equal(gap.reason,'candle-gap');
assert.equal(gap.active,null);
assert.equal(reviewChannelTransition(input([c(0,95,101,94,96)])).state,'active','wick is not a break');
const pin=reviewChannelTransition(input(sample.slice(0,7)));
assert.equal(pin.state,'watching-break');
assert.equal(pin.active.roof,100);
const back=reviewChannelTransition(input([...sample.slice(0,7),c(7,102,103,98,99)]));
assert.equal(back.state,'returned-old');
assert.equal(back.active.roof,100);
assert.equal(back.transition?.returnedAt,at+8*step,'record the close that returned to the old band');
const awaiting=reviewChannelTransition(input(sample.slice(0,10)));
assert.equal(awaiting.state,'forming');
assert.equal(awaiting.active,null,'no invented new channel');
assert.equal(awaiting.previous.endsAt,at+7*step);
assert.equal(awaiting.transition.confirmedAt,at+9*step);
assert.equal(awaiting.transition.branches.length,2);
const formed=reviewChannelTransition(input(sample));
assert.equal(formed.state,'active');
assert(formed.active.floor>=102&&formed.active.roof>=109);
assert.equal(formed.active.startsAt,at+7*step);
assert.equal(formed.active.knownAt,at+18*step);
assert.equal(formed.active.roofTests.length,1);
assert.equal(formed.active.floorTests.length,1);
assert.deepEqual(reviewChannelTransition(input(sample,at+10*step)),reviewChannelTransition(input(sample.slice(0,10),at+10*step)));
assert.equal(reviewChannelTransition(input([...sample,c(23,106,110.5,106,110.1)],at+24*step)).state,'candle-gap');
const down=sample.map(([t,o,h,l,close])=>[t,200-o,200-l,200-h,200-close]);
const reversed=reviewChannelTransition({...input(down),seed:{...seed,floor:100,roof:110}});
assert.equal(reversed.state,'active');
assert.equal(reversed.transition.side,'down');
assert.equal(reversed.active.roofTests.length,1);
assert.equal(reversed.active.floorTests.length,1);
console.log('Channel shadow: bounds, counts, causal close/retest, rejected break, no invented channel, gaps, up/down parity and replay cutoff.');
const jumped=reviewChannelTransition(input([
 c(0,102,104,101,103),c(1,103,105,102,104),c(2,104,106,103,105),c(3,105,107,104,106)
]));
assert.equal(jumped.state,'watching-break','gap over boundary without a retest is not a confirmed transition');
assert.equal(jumped.active.roof,100);
assert.equal(jumped.active.roofTests.length,0,'no touch invented when price jumped completely over the zone');
const recovered=reviewChannelTransition(input([...sample.slice(0,10),c(10,104,105,96,98)]));
assert.equal(recovered.state,'returned-old');
assert.equal(recovered.active.roof,100);
assert.equal(recovered.history.length,0,'an aborted handoff restores the still-active band');
const openFuture=reviewChannelTransition(input([...sample,c(22,105,112,102,111)],at+22*step));
assert.deepEqual(openFuture,formed,'a still open candle cannot move bands or increment counters');

// Independently confirmed alternating pivots seed a band without reading future bars.
const seedBars=[
 c(0,95,98,94,96),c(1,96,100,95,98),c(2,98,99,92,94),
 c(3,94,97,90,93),c(4,93,99,92,98),c(5,98,100.1,96,98),
 c(6,98,99,92,95),c(7,95,97,90.1,94),c(8,94,98,92,96)
];
const seeded=deriveChannelSeed({bars:seedBars,step,cutoff:at+9*step,zone:.25});
assert.deepEqual(seeded,{floor:90.05,roof:100.05,startsAt:at+step,knownAt:at+9*step});
assert.equal(deriveChannelSeed({bars:seedBars,step,cutoff:at+8*step,zone:.25}),null,'the fourth pivot needs a later closed neighbor');
assert.equal(deriveChannelSeed({bars:seedBars.filter((_,i)=>i!==4),step,cutoff:at+9*step,zone:.25}),null);
assert.deepEqual(deriveChannelSeed({bars:[...seedBars,c(9,95,107,95,106)],step,cutoff:at+9*step,zone:.25}),seeded);
const watch=reviewChannelTransition({seed:seeded,bars:[...seedBars,c(9,96,107,96,106)],step,zone:.25,cutoff:at+10*step});
assert.equal(watch.state,'watching-break');
assert.equal(watch.active.roof,100.05);
assert.equal(watch.active.roofTests[0].firstAt,at+10*step,'formation pivots are not counted as subsequent attempts');
console.log('Channel seed uses only confirmed alternating swings, never counts formation pivots, and is cutoff-safe.');
