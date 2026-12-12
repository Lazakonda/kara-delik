import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { adaptiveReferenceDisplay, adaptiveDisplayMessage } from '../src/chart-level-display.js';

// Exercise the production canvas drawing block, not a substitute label allocator.
const source=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const render=source.slice(source.indexOf('  const cursor = progress * tracePoints.length;'),
  source.indexOf("  byId('trace').disabled = view === 'image'"));
assert(render.length>3000);

function observe({render,width,observation,progress=1},realCanvas=null){
  const right=width-70, calls=[], strokes=[];
  const measureText=label=>realCanvas?.measureText(label)??{width:label.length*6.65};
  const context={
    lineWidth:1,strokeStyle:'',fillStyle:'',
    measureText,
    save(){realCanvas?.save();},restore(){realCanvas?.restore();},clip(){realCanvas?.clip();},
    rect(...args){realCanvas?.rect(...args);},setLineDash(args){realCanvas?.setLineDash(args);},
    beginPath(){this.path=[];realCanvas?.beginPath();},
    moveTo(...args){this.path.push(args);realCanvas?.moveTo(...args);},
    lineTo(...args){this.path.push(args);realCanvas?.lineTo(...args);},
    stroke(){strokes.push([this.strokeStyle,...this.path]);if(realCanvas){realCanvas.strokeStyle=this.strokeStyle;realCanvas.stroke();}},
    fillRect(...args){if(realCanvas){realCanvas.fillStyle=this.fillStyle;realCanvas.fillRect(...args);}},
    fillText(label,x,y){calls.push([label,x,y,measureText(label).width]);if(realCanvas){realCanvas.fillStyle=this.fillStyle;realCanvas.fillText(label,x,y);}},
  };
  const color=['#7bd7fa','#ff9da7','#8fe2be'];
  const tracePoints=[80,96,112,128,144,160,176].map((y,i)=>[12,y,right,'#ffd291','İndikatör '+i]);
  if(observation.levels){
    const {entry,stop,target}=observation.levels;
    [['GİRİŞ',entry,128],['STOP',stop,144],['HEDEF',target,112]].forEach(([label,value,y],i)=>
      tracePoints.push([12,y,right,color[i],label+' · '+value,undefined,null,true]));
  }else if(Number.isFinite(observation.trigger)){
    tracePoints.push([12,128,right,'#f2ca8e','Deneme tetiği · '+observation.trigger,undefined,null,true]);
  }
  new Function('context','width','height','tracePoints','progress','screenshotClip','marketClip','view','imageDisplayMode','moveSpider',render)(
    context,width,308,tracePoints,progress,null,[10,14,right,280],'bars','',()=>{});
  return {calls,strokes};
}

const confirmed=adaptiveReferenceDisplay({kind:'observed',trial:'active',levels:{entry:50000,stop:49800,target:50400}});
const waiting=adaptiveReferenceDisplay({kind:'observed',trial:'waiting',trigger:50000});
const expired=adaptiveReferenceDisplay({kind:'observed',trial:'active',reason:'window',trigger:50000});
const changed=adaptiveReferenceDisplay({kind:'regime-mismatch',trial:'active',trigger:50000});
const lost=adaptiveReferenceDisplay({kind:'no-context'});
const assertLabels=({calls,strokes},width,decision,progress)=>{
  const levels=calls.filter(([label])=>/^(GİRİŞ|STOP|HEDEF|Deneme tetiği) /.test(label));
  assert.deepEqual(levels.map(([name])=>name),decision===confirmed?(progress===1?
    ['GİRİŞ · 50000','STOP · 49800','HEDEF · 50400']:[]):decision===waiting?['Deneme tetiği · 50000']:[]);
  levels.forEach(([,x,y,w],i)=>{
    assert(x>=14&&x+w<=width-74&&y>=27&&y<=273,'label outside plot');
    levels.slice(i+1).forEach(([, , otherY])=>assert(Math.abs(y-otherY)>=15,'overlapping scenario labels'));
  });
  if(decision===confirmed&&progress===1)for(const [color,priceY] of [['#7bd7fa',128],['#ff9da7',144],['#8fe2be',112]])
    assert.deepEqual(strokes.find(stroke=>stroke[0]===color),[color,[12,priceY],[width-70,priceY]]);
};
const fixture=[];
for(const width of [320,390,1440])for(const [observation,progress] of [[confirmed,1],[confirmed,.75],[waiting,1],[expired,1],[changed,1],[lost,1]]){
  const input={render,width,observation,progress};
  assertLabels(observe(input),width,observation,progress);
  fixture.push(input);
}
assert.match(adaptiveDisplayMessage(confirmed,{phrase:(_,tr)=>tr,price:String}),/50000 · TP 50400 · SL 49800/);

if(process.env.ADAM_CHROMIUM_PATH&&process.env.ADAM_PLAYWRIGHT_MODULE){
  const {chromium}=await import(pathToFileURL(process.env.ADAM_PLAYWRIGHT_MODULE).href);
  const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    for(const input of fixture){
      const page=await browser.newPage({viewport:{width:input.width,height:400},reducedMotion:input.progress===1?'reduce':'no-preference'});
      const painted=await page.evaluate(({input,observe})=>{
        const canvas=document.body.appendChild(document.createElement('canvas'));
        canvas.width=input.width;canvas.height=308;
        const ctx=canvas.getContext('2d');ctx.font='11px ui-monospace, monospace';
        return (0,eval)('('+observe+')')(input,ctx);
      },{input,observe:observe.toString()});
      assertLabels(painted,input.width,input.observation,input.progress);
      await page.close();
    }
    console.log('Chromium: production canvas label drawing verified at 320, 390 and 1440 px.');
  }finally{await browser.close();}
}
console.log('Scenario labels: priority, true price paths, trace animation, and unavailable reference cases verified.');
