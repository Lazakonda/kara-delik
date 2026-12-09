import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const read = name => readFileSync(new URL('../src/' + name,import.meta.url), 'utf8');
const css = read('classic-quality.css').replace(/\/\*[\s\S]*?\*\//g, '');
const main = read('observatory.js');
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([,selector,body])=>({selector,body}));
const hasRule = (selector, declaration) => rules.some(rule => selector.test(rule.selector) && declaration.test(rule.body));

assert.match(main, /byId\('scan-review-title'\) \?\? stage\)\.scrollIntoView\(\{ block: 'start'/);
for (const id of ['#terminal','#stage','#scan-review-title','#history','#journal','#lab']) {
  assert(hasRule(new RegExp(id+'(?=[,\\s])'),/scroll-margin-block-start:\s*var\(--shell-sticky-clearance\)/), id);
}
assert.match(css,/--shell-sticky-clearance:\s*calc\(110px \+ env\(safe-area-inset-top/);
assert(hasRule(/^\s*\.history-table\s*$/,/overflow:\s*auto[\s\S]*max-inline-size:\s*100%/));
assert(hasRule(/\.history-table thead th/,/position:\s*sticky/));
assert(hasRule(/\.scan-viewport-mode button/,/min-height:\s*44px/));
assert(hasRule(/:focus-visible/,/outline:\s*2px solid var\(--adam-focus\)/));
assert.match(css,/@media \(prefers-reduced-motion: reduce\)/);
assert.doesNotMatch(css,/\b(?:display:\s*none|visibility:\s*hidden)\b/);
console.log('Classic UI source contracts: sticky upload title and section anchors, table containment, scan targets, keyboard focus and reduced motion.');
