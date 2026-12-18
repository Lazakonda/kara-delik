import assert from 'node:assert/strict';
import {adamSlashMatches} from '../src/adam-slash-commands.js';
import {adamHelpLines} from '../src/adam-help.js';
import {readAdamBreakInventory} from '../src/adam-break-inventory.js';
import {readAdamBreakExplanation,readAdamBreakRow} from '../src/adam-break-selection.js';
const [item]=adamSlashMatches('/kırılım-liste');
assert.equal(item.id,'kirilim-liste');
for(const locale of ['tr','en']){
 assert.deepEqual(readAdamBreakInventory(item[locale]),{count:3,kind:null});
 const help=adamHelpLines((en,tr)=>({en,tr})[locale]).find(line=>line.includes('/kirilim-liste'));
 assert(help);
 const cmds=[...help.matchAll(/“([^”]+)”/g)].map(x=>x[1]);
 assert.equal(cmds.length,2);
 assert.equal(readAdamBreakExplanation(cmds[0]).index,1);
 assert.equal(readAdamBreakRow(cmds[1]).index,1);
}
console.log('Break discovery drafts a real read-only command in both languages; both documented follow-ups resolve.');
