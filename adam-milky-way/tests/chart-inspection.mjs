import assert from 'node:assert/strict';
import {chartPriceAt,chartAxisText,paddedZoom,inspectRange,rulerCaption,mountChartRuler} from '../src/chart-inspection.js';
import {chartPan,scaleChartPrices} from '../src/chart-gestures.js';
import {candleZoomAnchor} from '../src/chart-viewport.js';

const tr=(en,tr)=>tr;
const frame={first:46,left:10,right:210,plotRight:310,rightSlots:2,top:10,bottom:260,
  min:100,max:150,count:4,closedCount:3,times:[1200,1500,2100,2400]};
assert.equal(chartPriceAt(frame,10),150);
assert.equal(chartPriceAt(frame,260),100);
const moved={...frame,...chartPan(frame,0,0,100).range};
assert.equal(chartPriceAt(moved,135),145);
const scaled={...moved,...scaleChartPrices(moved,135,.5)};
assert.equal(chartPriceAt(scaled,135),145);
assert.equal(chartPriceAt(scaled,9),null);
assert.equal(chartPriceAt({...scaled,min:scaled.max},135),null);
const fmt=chartAxisText(3515,.00001,'tr-TR',n=>n.toFixed(2));
assert.notEqual(fmt(3515),fmt(3515.00001));
assert.equal(chartAxisText(15,1,'tr-TR',n=>n.toFixed(2))(15),'15.00');
const selection={start:{time:2100,price:120},end:{time:1200,price:90}};
const range=inspectRange(frame,selection,300);
assert.deepEqual(range,{a:2,b:0,first:0,last:2,from:1200,to:2100,count:3,gaps:1,
  seconds:1200,delta:-30,percent:-.25});
assert.match(rulerCaption(range,tr)[1],/3 mum.*20dk.*boşluk/);
assert.equal(inspectRange({...frame,closedCount:2},selection,300),null);
assert.equal(inspectRange({...frame,times:[1200,1400,2100]},selection,300),null);
assert.equal(inspectRange({...frame,times:[1200,1200,2100]},selection,300),null);
assert.equal(inspectRange(frame,{...selection,start:{time:2400,price:1}},300),null);
assert.equal(inspectRange(frame,{...selection,end:{time:900,price:2}},300),null);
assert.equal(inspectRange(frame,selection,0),null);
assert.equal(inspectRange(frame,null,300),null);
const margin={...frame,count:25,closedCount:25,first:75,right:260,plotRight:310,rightSlots:5};
const anchor=candleZoomAnchor(margin,135,120);
assert.deepEqual(paddedZoom(margin,anchor,undefined,100,24,false,0),{offset:0,slots:1});
assert.deepEqual(paddedZoom(margin,anchor,135,100,18,false,0),{offset:2,slots:0});
assert.deepEqual(paddedZoom(margin,null,undefined,100,18,false,1),{offset:0,slots:5});
assert.deepEqual(paddedZoom({...margin,rightSlots:0},anchor,135,100,18,false,7),{offset:7,slots:0});
for(let size=10;size<=100;size++)for(let x=15;x<260;x+=10){
  const focus=candleZoomAnchor(margin,x,120);
  const {offset,slots}=paddedZoom(margin,focus,x,100,size,false,0);
  assert(offset>=0&&offset<=100-size&&slots>=0&&slots<=Math.floor(size*.35));
  if(slots<Math.floor(size*.35)){
    assert.equal(100-offset-size+slots+Math.floor((x-margin.left)*size/300),focus.index);
  }
}
const events={},canvas={addEventListener:(name,fn)=>events[name]=fn,focus(){},setPointerCapture(){},
  getBoundingClientRect:()=>({left:0,top:0})};
let owner='BTC',claims=0;
const ruler=mountChartRuler(canvas,{getFrame:()=>frame,getCadence:()=>300,scope:()=>owner,getCursor:()=>null,
  getClose:k=>k+80,claim:()=>claims++,redraw(){},announce(){},t:tr});
const emit=(name,x,y)=>events[name]({type:name,pointerId:1,button:0,isPrimary:true,shiftKey:true,pointerType:'mouse',
  clientX:x,clientY:y,preventDefault(){},stopImmediatePropagation(){}});
emit('pointerdown',245,70);emit('pointerdown',185,80);
assert.equal(claims,0); // no starts in the right margin or on the open bar
emit('pointerdown',35,110);
assert.equal(ruler.read(),null);
emit('pointerup',300,60);
assert.equal(ruler.read().count,3);
assert.equal(ruler.read().delta,10);
owner='XAU';assert.equal(ruler.read(),null);
ruler.paint(null);owner='BTC';assert.equal(ruler.read(),null);
console.log('Chart coordinates, precise labels, zoom, closed-candle ruler and market isolation passed.');
