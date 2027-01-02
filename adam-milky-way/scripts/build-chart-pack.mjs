// Rebuild only from these reviewed, standalone public ES modules:
// node scripts/build-chart-pack.mjs (run in adam-milky-way).
// To update a packed source, pin its new revision here and bump the pack
// URL in release.js. Other files remain normal, independent module imports.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
export const leaves=`
reaction-zones.js?v=100063
liquidity-zones.js?v=99974
adam-volume-profile-paint.js?v=99931
h4-breakout-gann.js?v=100038
scenario-structures.js?v=99184
scenario-levels.js?v=99125
adam-rsi-display.js?v=99988
adam-break-evidence.js?v=99469
adam-fvg-evidence.js?v=99543
chart-decision-summary.js?v=99343
adam-workshop-run.js?v=99648
adam-chart-tabs.js?v=99647
adam-local-stat-reports.js?v=100059
adam-anchor-drawing.js?v=99663
adam-conversation.js?v=99981
chart-appearance-prefs.js?v=100023
chart-appearance-panel.js?v=100089
chart-object-tree.js?v=100012
chart-data-window.js?v=99950
economic-calendar.js?v=99959
chart-tabs-state.js?v=99567
chart-select-popover.js?v=100099
adam-market-compare.js?v=99565
adam-scan-symbol-coverage.js?v=99656
adam-scan-coverage.js?v=99655
adam-scan-chat.js?v=100040
adam-fx-reading.js?v=99895
closed-window.js?v=99113
adam-explicit-chart-period.js?v=99663
adam-symbol-intent.js?v=100037
chart-object-catalog.js?v=99657
adam-research-preflight.js?v=99531
adam-break-selection.js?v=99663
closed-sma-series.js?v=99981
adam-layer-inventory.js?v=99501
adam-stat-evidence.js?v=99906
adam-candle-statistics.js?v=99945
adam-streak-study.js?v=99906
market-search.js?v=99631
adam-entry-diagnosis.js?v=99488
adam-fvg-selection.js?v=99484
adam-chart-data-question.js?v=100090
adam-research-compare-summary.js?v=99479
adam-research-compare-intent.js?v=99478
scenario-execution-math.js?v=99126
adam-teach.js?v=99473
adam-plan-evidence.js?v=99472
adam-break-filter.js?v=99470
adam-chart-reference.js?v=99663
chart-presentation.js?v=99568
chart-price-views.js?v=99568
chart-gestures.js?v=100034
chart-inspection.js?v=99962
chart-object-geometry.js?v=99558
adam-layer-transaction.js?v=99644
adam-decision-proof.js?v=99644
adam-help.js?v=100051
adam-answer-layout.js?v=99685
adam-report-filter.js?v=99498
adam-answer-copy.js?v=99490
adam-chart-preview.js?v=99471
adam-draft-scope.js?v=99466
adam-slash-commands.js?v=100075
adam-plus-menu.js?v=99947
adam-history-view.js?v=99680
adam-plot-contract.js?v=99545
chart-quick-tools.js?v=99436
review-settings.js?v=99278
chart-level-display.js?v=99185
scenario-plan-view.js?v=99342
scenario-spider.js?v=99371
channel-transition-shadow.js?v=99433
auto-scan-clock.js?v=99430
experience-design.js?v=99580
pair-refresh.js?v=99337
chart-viewport.js?v=99225
entry-route.js?v=99209
galaxy-disk.js?v=99174
galaxy-flight.js?v=99172
galaxy-planet.js?v=98
galaxy-lens.js?v=98
galaxy-texture.js?v=79
idle-scene.js?v=95
spider-indicators.js?v=75
chart-price-origin.js?v=99173
research-practice.js?v=99172
workshop-evidence.js?v=72
market-readiness.js?v=99338
observed-chart-lines.js?v=72
style-study.js?v=50
instruments.js?v=64
scan-inspection.js?v=50
scan-review.js?v=99353
data-audit.js?v=99104
data-audit-view.js?v=99297
scan-viewport.js?v=99339
adam-saved-drawing-intent.js?v=99663
adam-alert-status.js?v=99512
adam-alert-preview-reference.js?v=99520
adam-watch-level-intent.js?v=99723
adam-trade-style.js?v=99546
adam-image-market-action.js?v=99547
adam-alert-form-scope.js?v=99517
adam-alert-diagnosis.js?v=99513
watch-evidence-ui.js?v=99961
adam-candle-csv.js?v=100098
adam-alert-preview.js?v=99519
adam-image-reading.js?v=99539
`.trim().split('\n');
export const hints=`
adam-volume-profile-derived.js?v=99978
adam-volume-profile.js?v=99904
adam-context-copy.js?v=99988
adam-scenario-context.js?v=99958
fx-price-zones.js?v=99897
adam-scenario-study.js?v=99958
adam-chart-depth.js?v=99958
adam-price-reading.js?v=99685
adam-conditional-break.js?v=99644
candle-data-view.js?v=100003
calendar-istanbul-range.js?v=99959
chart-tabs-view.js?v=100073
sloped-channel.js?v=99958
adam-guided-plot.js?v=99897
adam-local.js?v=99858
adam-break-inventory.js?v=99521
adam-sma-cross-reading.js?v=99981
adam-rsi-atr-reading.js?v=100069
adam-technical.js?v=100069
adam-sma-reading.js?v=99981
adam-scoped-statistics.js?v=99945
adam-channel-attempts.js?v=99487
adam-channel-summary.js?v=99485
adam-fvg-inventory.js?v=99759
adam-history-summary.js?v=100048
scenario-evidence.js?v=99958
research-review.js?v=99958
adaptation-review.js?v=99186
adaptive-research-levels.js?v=99186
scenario-regime.js?v=99135
adam-fvg-followup.js?v=99760
symbol-badges.js?v=99455
chart-periods.js?v=99978
adam-observe-period.js?v=99978
manual-market-drawings.js?v=100050
chart-orbit-menu.js?v=100087
chart-drawing-presets.js?v=99663
chart-indicator-toolbar.js?v=100049
adam-indicator-favorite-panel.js?v=99658
workbench-shell.js?v=100084
adam-intent-guard.js?v=99663
adam-chart-action.js?v=99814
adam-spider-command.js?v=99631
h4-breakout-report-view.js?v=100054
adam-study-view.js?v=100056
adam-local-report-panel.js?v=100059
adam-slash-menu.js?v=100080
adam-local-context.js?v=99491
breakout-filter-audit.js?v=99958
breakout-context.js?v=99214
workshop-context-card.js?v=99333
chart-automatic-scenario.js?v=99958
chart-entry-status.js?v=99958
confirmed-chart-levels.js?v=99958
scenario-selection.js?v=99958
scenario-trigger-display.js?v=99432
adaptive-regime-live.js?v=99584
workshop-comparison.js?v=99278
research-report-runner.js?v=99958
adaptive-live-search.js?v=99958
adaptive-observer.js?v=99958
experimental-management.js?v=99958
macro-context.js?v=99148
scenario-preview.js?v=99372
`.trim().split('\n');

export function buildChartPack(){
 const names=new Set();
 const output=[
   '// Generated by scripts/build-chart-pack.mjs. Do not edit this file by hand.',
   'export const chartAliases=Object.freeze('+JSON.stringify(leaves)+');',
   'export const chartHints=Object.freeze('+JSON.stringify(hints)+');'
 ];
 for(const spec of leaves){
   if(!/^[a-z0-9-]+\.js\?v=\d+$/.test(spec))throw Error('Invalid asset');
   const body=readFileSync(new URL('../src/'+spec.split('?')[0],import.meta.url),'utf8');
   // No dynamic imports, sidecar URL resolution, external endpoints or
   // storage. Only named, immutable exports; one lexical scope per leaf.
   if(/^\s*import\s|\bimport\s*\(|import\.meta|https?:\/\/|localStorage|sessionStorage|indexedDB|serviceWorker|^export (?!const |function |async function )/m.test(body))
     throw Error('Keep this module separate: '+spec);
   const keys=[...body.matchAll(/^export (?:const |function |async function )(\w+)/gm)].map(m=>m[1]);
   if(!keys.length||keys.some(key=>names.has(key)))throw Error('Missing or conflicting export: '+spec);
   keys.forEach(key=>names.add(key));
   const group='{'+keys.join(',')+'}';
   output.push('// '+spec,'export const '+group+'=(()=>{',body.replace(/^export /gm,'').trimEnd(),
     'return '+group+';','})();');
 }
 return output.join('\n')+'\n';
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 writeFileSync(new URL('../src/chart-core-pack.js',import.meta.url),buildChartPack());
