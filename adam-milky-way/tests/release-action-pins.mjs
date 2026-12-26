import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const path = new URL('../../.github/workflows/adam-milky-way-check.yml', import.meta.url);
const workflow = readFileSync(path, 'utf8');
const actionUses = [...workflow.matchAll(/^\s*(?:-\s+)?uses\s*:\s*(.*)$/gm)]
  .map(([, value]) => value.replace(/\s+#.*$/, '').trim().replace(/^(['"])(.*)\1$/, '$2'));
assert(actionUses.length >= 4, 'both release jobs must check out the project and set up Node');
for (const action of actionUses) {
  assert.match(action, /^[\w.-]+\/[\w.-]+(?:\/[\w.-]+)*@[0-9a-f]{40}$/,
    'release actions must use a complete, fixed commit SHA: ' + action);
}
for (const name of ['checkout','setup-node']) {
  assert.equal(actionUses.filter(value => value.startsWith('actions/' + name + '@')).length, 2);
}
console.log('Release workflow uses only fixed action commits in Verify and Browser.');
