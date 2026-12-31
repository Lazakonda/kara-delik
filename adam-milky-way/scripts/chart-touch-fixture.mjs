import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

// Reuse the real pointer handlers and price rail, not a second implementation
// of tap/drag detection. Only the surrounding chart and feeds are fixtures.
export function slice(source,a,b){
 const i=source.indexOf(a),j=source.indexOf(b,i+1);
 assert(i>=0&&j>i,a+' -> '+b);
 return source.slice(i,j);
}
export const touchStyle='.chart-touch-price-axis{position:absolute;right:0;touch-action:none}';
export async function touchHandlers(app){
 const viewport=await readFile('src/chart-viewport.js','utf8');
 const gestures=await readFile('src/chart-gestures.js','utf8');
 return `
 ${gestures.replaceAll('export function ','function ')}
 ${slice(viewport,'export function candleIndexAt','export function distinctTagY').replaceAll('export function ','function ')}
 const marketDrawings={get:()=>({mode:false})},studyScope=()=>window.scope??'fixture';
 const chartWindow=()=>chartFrame.count,chartOrbit={open(){window.opens++}};
 let touchPriceAxis=null,manualPriceRange=null;
 window.opens=0;
 ${slice(app,"chart.addEventListener('pointerdown'", "chart.addEventListener('wheel'")}
 ${slice(app,'function scheduleChartHover()', 'function useChartImagePoint')}
 `;
}
