import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile(process.argv[2]||'src/observatory.js','utf8');
function chunk(start,end){
 const from=source.indexOf(start),to=source.indexOf(end,from+1);
 assert(from>=0&&to>from,start);
 return source.slice(from,to);
}
const ticks=chunk('    const labelCount = Math.min(visibleBars.length','    context.fillStyle = chartAppearance.axisBackground;')
 +chunk('    const timeLabels=[...new Set(visibleTimeTicks)]','    let displayedCandle=');
const hover=chunk('      const hoverTime = axisCandleLabel','      byId(\'quote\').textContent =');
const cases=[
 ['normal','UTC','2026-11-25T12:00Z',60,300],
 ...['UTC','Europe/Istanbul','Europe/London','America/New_York'].map(zone=>['year',zone,'2025-12-31T00:00Z',366,86400]),
 ['year','Europe/Istanbul','2026-12-31T20:30Z',13,300],
 ['fall','Europe/London','2026-10-25T00:00Z',13,300],
 ['fall','America/New_York','2026-11-01T05:00Z',13,300]
];
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 const page=await browser.newPage();
 const modules=await Promise.all(['src/chart-appearance-prefs.js','src/chart-core-pack.js'].map(file=>readFile(file,'utf8')));
 await page.evaluate(async files=>{
  window.formatters=await Promise.all(files.map(async content=>{
   const url=URL.createObjectURL(new Blob([content],{type:'text/javascript'}));
   try{return (await import(url)).axisCandleLabel;}finally{URL.revokeObjectURL(url);}
  }));
 },modules);
 let checked=0;
 for(const [kind,zone,start,length,step] of cases)for(const language of [0,1]){
  const locale=language?'tr-TR':'en-GB';
  const visibleBars=Array.from({length},(_,i)=>[Date.parse(start)/1000+i*step]);
  const {results,labels}=await page.evaluate(({visibleBars,zone,locale,language,ticks,hover})=>{
   const height=540,bottom=height-30,real=document.createElement('canvas').getContext('2d');
   const chartAppearance={axisText:'#a4a9b2',zone};
   const [axisCandleLabel,bundled]=window.formatters;
   const format=fn=>visibleBars.map(([t])=>[fn(t,locale,zone),fn(t,locale,zone,visibleBars),fn(t,locale,zone,visibleBars,true)]);
   const labels=format(axisCandleLabel);
   if(JSON.stringify(labels)!==JSON.stringify(format(bundled)))throw Error('packed and direct labels differ');
   const draw=new Function('context','axisCandleLabel','chartAppearance','language','height','width','right','candleRight','visibleBars','position',ticks);
   const tag=new Function('context','axisCandleLabel','chartAppearance','language','bottom','right','visibleBars','position','bar','index',hover);
   const results=[];
   for(const width of [320,390,510,560,820,1440])for(let size=9;size<=15;size++){
    real.font=size+'px ui-monospace, monospace';
    const right=width-74,position=i=>16+(i+.5)*(right-16)/visibleBars.length;
    const items=[],tags=[],context={restore(){},measureText:s=>real.measureText(s),
     fillText:(s,x,y,max)=>items.push([s,x,x+Math.min(real.measureText(s).width,max??Infinity)]),
     fillRect:(x,y,w)=>tags.push([x,x+w])};
    draw(context,axisCandleLabel,chartAppearance,language,height,width,right,right,visibleBars,position);
    const stamps=items.splice(0);
    for(const i of [0,visibleBars.length-1])tag(context,axisCandleLabel,chartAppearance,language,bottom,right,visibleBars,position,visibleBars[i],i);
    results.push({width,size,right,stamps,tags,items});
   }
   return {results,labels};
  },{visibleBars,zone,locale,language,ticks,hover});
  for(const {width,size,right,stamps,tags,items} of results){
   const context=kind+' '+zone+' '+locale+' '+width+'px '+size+'px';
   assert(stamps.length>0&&stamps.every(([,x,end],i)=>x>=10&&end<=right+.1&&(!i||x>=stamps[i-1][2]+5)),context+' clipping/overlap');
   assert.equal(stamps.at(-1)[0],labels.at(-1)[1],context);
   if(size<=12||width>=390){
    assert(stamps.length>=2,context+' both endpoints must fit');
    assert.equal(stamps[0][0],labels[0][1],context);
    assert.notEqual(stamps[0][0],stamps.at(-1)[0],context+' ambiguous endpoints');
   }
   if(kind==='year'){
    assert.match(items[0][0],/202[56]/,context);
    assert.match(items[1][0],/202[67]/,context);
   }
   if(kind==='fall'){
    const offsets=zone==='Europe/London'?['UTC+1','UTC+0']:['UTC-4','UTC-5'];
    assert(items.every(([s],i)=>s.endsWith(offsets[i])),context);
   }
   if(kind==='normal'){
    assert.deepEqual(labels[0],[labels[0][0],labels[0][0],labels[0][0]]);
    if(width===1440&&size===11)assert(stamps.length>=7,context+' preserve tick density');
   }
   assert.deepEqual(items.map(v=>v[0]),[labels[0][2],labels.at(-1)[2]],context);
   assert.notEqual(items[0][0],items[1][0],context+' ambiguous cursor');
   assert(tags.every(([x,end],i)=>x>=0&&end<=right+.1&&items[i][1]>=x&&items[i][2]<=end+.1),context+' clipped cursor');
   checked++;
  }
 }
 console.log(checked+' TR/EN date axis and cursor layouts: actual ticks, 320–1440px, fonts 9–15px, direct/packed parity.');
}finally{await browser.close();}
