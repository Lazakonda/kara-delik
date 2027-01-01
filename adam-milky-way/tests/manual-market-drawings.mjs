import assert from 'node:assert/strict';
import {marketDrawingPoint,createMarketDrawingState,marketDrawingScope,paintManualMarketDrawings} from '../src/manual-market-drawings.js';
const frame={times:[100,140,180,250],left:16,right:196,top:14,bottom:114,min:0,max:100};
assert.deepEqual(marketDrawingPoint(frame,16,14),{time:100,price:100});
assert.deepEqual(marketDrawingPoint(frame,195,114),{time:250,price:0});
assert.deepEqual(marketDrawingPoint(frame,110,64),{time:180,price:50});
assert.equal(marketDrawingPoint(frame,196,64),null);
assert.equal(marketDrawingPoint(frame,80,115),null);
assert.equal(marketDrawingPoint({...frame,times:[]},80,65),null);
const scope=marketDrawingScope({kind:'bars',status:'ready',source:'Biquote',symbol:'XAU/USD',interval:5});
assert.notEqual(scope,marketDrawingScope({kind:'bars',status:'ready',source:'CSV',symbol:'XAU/USD',interval:5,broker:'demo'}));
assert.equal(marketDrawingScope({kind:'image',status:'ready',source:'Biquote',symbol:'XAU/USD',interval:5}),'');
const s=createMarketDrawingState();
s.select('horizontal');assert.equal(s.point({time:100,price:10}),false);
s.setScope(scope);
s.select('horizontal');assert(s.point({time:100,price:10}));
s.select('trend');assert(s.point({time:100,price:30}));assert.equal(s.point({time:100,price:33}),false);
assert(s.point({time:250,price:50}));
assert.equal(s.get().items.length,2);
s.setScope(scope+'other');assert.equal(s.get().items.length,0);
s.setScope(scope);assert.equal(s.get().items.length,2);
s.toggle();assert.equal(s.get().hidden,true);s.toggle();
const visibilityState=createMarketDrawingState();
const put=(name,price)=>{visibilityState.setScope(name);visibilityState.select('horizontal');assert(visibilityState.point({time:100,price}));};
put('BTC|5',10);put('BTC|60',20);
visibilityState.setScope('BTC|5');visibilityState.toggle();
assert.equal(visibilityState.get().hidden,true);
visibilityState.setScope('BTC|60');
assert.equal(visibilityState.get().hidden,false,'hiding the 5-minute chart must not hide the hourly chart');
assert.equal(visibilityState.treeItems('BTC|60')[0].visible,true);
visibilityState.setScope('BTC|5');
assert.equal(visibilityState.get().hidden,true,'returning must restore that chart’s visibility');
put('ETH|5',30);
visibilityState.setScope('BTC|5');assert.equal(visibilityState.get().hidden,true,'drawing elsewhere must not unhide this chart');
visibilityState.setScope('');assert.equal(visibilityState.get().hidden,false);
visibilityState.toggle();assert.equal(visibilityState.get().hidden,false);
for(let i=0;i<12;i++)put('other-'+i,40+i);
put('BTC|5',10);assert.equal(visibilityState.get().hidden,false,'evicted scope must not retain stale mask');
const events=[];
const ctx=new Proxy({}, {get:(_,k)=>(...a)=>events.push([k,...a]),set:()=>true});
const renderArgs={frame,getBarIndex:t=>frame.times.indexOf(t),first:1,priceY:p=>114-p,position:i=>38+45*i};
paintManualMarketDrawings(ctx,renderArgs,s.get());
assert.deepEqual(events.find(e=>e[0]==='rect'),['rect',16,14,180,100]);
assert(events.some(e=>e[0]==='moveTo'&&e[1]===-7&&e[2]===84),'trend remains time anchored when the first endpoint pans left');
assert(events.some(e=>e[0]==='lineTo'&&e[1]===128&&e[2]===64));
s.undo();assert.equal(s.get().items.length,1);s.select('trend');s.point({time:100,price:1});s.setScope('');assert.equal(s.get().pending,null);
assert.equal(s.get().mode,'');
s.setScope(scope);
for(let i=0;i<40;i++){s.select('horizontal');s.point({time:100,price:i});}
assert.equal(s.get().items.length,24);
console.log('Manual market drawings: instrument isolation, stable coordinates, reversibility, edge guards, bounded session.');

// Use the real drawing state: only the projected endpoints of a one-axis
// ruler count for visibility, not the discarded coordinate of its second tap.
function measure(kind,points,{x=180,y=60,step=10,box=frame,metrics=true}={}){
  const drawing=createMarketDrawingState();
  drawing.setScope(scope);drawing.select(kind);
  for(const [time,price] of points)assert(drawing.point({time,price}));
  const saved=structuredClone(drawing.get());
  const labels=[];
  const canvas=new Proxy({
    measureText:metrics?function(text){assert.equal(this.font,'11px system-ui');return {width:text.length*6.25};}:undefined,
    fillText(text,x,y,max){labels.push({text,x,y,max});}
  },{get:(target,key)=>key in target?target[key]:()=>{}});
  paintManualMarketDrawings(canvas,{frame:box,getBarIndex:t=>t/300,first:1,position:i=>x+i*step,
    priceY:p=>y-100*Math.max(-1,Math.min(1,p-50000))},drawing.get());
  assert.deepEqual(drawing.get(),saved,'paint must not move the saved points');
  return labels;
}
const pair=[[300,50000],[600,49999.9]];
for(const kind of ['priceRange','timeRange','datePrice']){
  for(const points of [pair,pair.slice().reverse(),[[300,50000],[600,50000.1]]]){
    for(const y of [25,60,103]){
      const labels=measure(kind,points,{y});
      assert.equal(labels.length,1);
      const [value]=labels;
      assert(value.x>=frame.left+3&&value.max>=value.text.length*6.25&&value.max+value.x<=frame.right-3,
        kind+' must fit at the price axis');
      assert(value.y>=frame.top+12&&value.y<=frame.bottom-3);
      if(kind!=='timeRange')assert(value.text.includes(points===pair?'(-0.0002%)':'(0.0002%)'),value.text);
      if(kind!=='priceRange')assert(value.text.endsWith('5m'));
    }
    for(const options of [{x:2,step:5},{x:210},{y:-10},{y:140}])assert.deepEqual(measure(kind,points,options),[]);
  }
  assert.equal(measure(kind,pair,{metrics:false}).length,1);
  const narrow=measure(kind,pair,{x:18,box:{...frame,right:34}})[0];
  assert(narrow.max>0&&narrow.max<=12);
}
assert.deepEqual(measure('priceRange',pair,{x:0,step:100}),[]);
assert.deepEqual(measure('timeRange',pair,{y:10}),[]);
assert.equal(measure('priceRange',pair,{y:10}).length,1);
assert.equal(measure('timeRange',pair,{x:0,step:210}).length,1);
assert.equal(measure('datePrice',pair.slice().reverse(),{x:0,step:110}).length,1);
assert.deepEqual(measure('datePrice',[[300,50001],[600,49999]],{x:0,step:220}),[],'no edge in view');
assert.equal(measure('priceRange',[[300,50000],[600,49000]])[0].text,'-1000 (-2.00%)');
assert.equal(measure('datePrice',[[300,50000],[600,50000]])[0].text,'0 (0.00%) · 5m');
for(const a of [0,Number.MIN_VALUE])assert.equal(measure('priceRange',[[300,a],[600,50000]])[0].text,'50000');
assert.equal(measure('datePrice',[[300,50001],[600,49999]],{x:0,step:65})[0].x,65);
assert.equal(measure('datePrice',[[300,50001],[600,50000]],{x:0,step:220})[0].y,56);
assert.equal(measure('priceRange',[[300,-Number.MAX_VALUE],[600,Number.MAX_VALUE]])[0].text,'–');
assert.match(measure('priceRange',[[300,50000],[600,50000.000001]])[0].text,/2e-9%/);
console.log('Price/time rulers: edge width, pan clipping, small moves, reverse points, unchanged state.');
