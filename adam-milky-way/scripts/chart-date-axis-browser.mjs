import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile(process.argv[2]||'src/observatory.js','utf8');
const from=source.indexOf("    [...new Set(visibleTimeTicks)]")>=0?source.indexOf("    [...new Set(visibleTimeTicks)]"):source.indexOf("    const timeLabels=");
const to=source.indexOf("    let displayedCandle=",from);
assert(from>=0&&to>from);
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 const page=await browser.newPage();
 for(const width of [320,510,560,820,1440])for(const language of [0,1]){
   const result=await page.evaluate(({width,language,code})=>{
     const height=540,right=width-63, real=document.createElement('canvas').getContext('2d'),labels=[];
     real.font='11px ui-monospace, monospace';
     const context={restore(){},measureText:v=>real.measureText(v),fillText:(label,x,y)=>labels.push([label,x,real.measureText(label).width,y])};
     const axisTime=['en-GB','tr-TR'].map(locale=>new Intl.DateTimeFormat(locale,{timeZone:'UTC',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}));
     const chartAppearance={axisText:'#a4a9b2',zone:'UTC'};
     const axisCandleLabel=(t,locale)=>axisTime[locale==='tr-TR'?1:0].format(t*1000);
     const visibleBars=Array.from({length:60},(_,i)=>[Date.UTC(2026,10,25,12,i*5)/1000]);
     const position=i=>16+(i+.5)*(right-16)/visibleBars.length;
     const visibleTimeTicks=width<510?[0,59]:[0,10,20,30,39,49,59];
     new Function('context','axisCandleLabel','chartAppearance','language','height','right','visibleBars','position','visibleTimeTicks',code)(
       context,axisCandleLabel,chartAppearance,language,height,right,visibleBars,position,visibleTimeTicks);
     return {labels,right,first:axisTime[language].format(visibleBars[0][0]*1000),last:axisTime[language].format(visibleBars.at(-1)[0]*1000)};
   },{width,language,code:source.slice(from,to)});
   const {labels,right,first,last}=result;
   assert.equal(labels[0]?.[0],first);
   assert.equal(labels.at(-1)?.[0],last);
   assert(labels.every(([,x,w],i)=>x>=10&&x+w<=right+.1&&(!i||x>=labels[i-1][1]+labels[i-1][2]+5)),width+'px date stamps must not collide: '+JSON.stringify(labels));
   if(width>=1440)assert.equal(labels.length,7,'spacious plots should keep all original ticks');
 }
 console.log('Dates on the normal chart remain readable at 320–1440 px in English and Turkish.');
}finally{await browser.close();}
