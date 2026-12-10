import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const r=spawnSync(process.execPath,[new URL('../scripts/structure-audit-200k.mjs',import.meta.url).pathname,'4000'],{encoding:'utf8'});
assert.equal(r.status,0,r.stdout+r.stderr);
const audit=JSON.parse(r.stdout);
assert.equal(audit.count,4000);
for(const b of Object.values(audit.buckets))assert.deepEqual(b,{pass:1000,fail:0});
