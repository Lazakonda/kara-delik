import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const app=await readFile('src/observatory.js','utf8');
const appReading=app.slice(app.indexOf('function renderScreenshotReview()'),app.indexOf('function showImageScenarioOnChart()'));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:740},isMobile:width<500,hasTouch:width<500,acceptDownloads:true});
  await page.route('http://adam.test/**',async route=>{
   const path=new URL(route.request().url()).pathname;
   if(path==='/')return route.fulfill({contentType:'text/html',body:'<meta charset=utf-8><section id="panel"></section><input id="image-match-symbol"><input id="image-match-interval"><button id="save">Okumayı indir</button>'});
   if(!/^\/src\/[a-z-]+\.js$/.test(path))return route.abort();
   return route.fulfill({contentType:'text/javascript',body:await readFile('.'+path,'utf8')});
  });
  await page.goto('http://adam.test/');
  await page.evaluate(async code=>{
   const byId=id=>document.getElementById(id)??{value:'',getAttribute:()=>null};
   const {makeImageEvidenceReport}=await import('/src/image-evidence-report.js');
   const {readImageIdentity,imageIdentityScope,imageIdentityEvidence}=await import('/src/image-identity.js');
   const {summarizeVisibleChart,screenshotTraceCounts}=await import('/src/auto-chart-reading.js');
   const view='image',chartPanel=byId('panel'),imageDisplayMode='detected',uploadState='',uploadMessage=null,journalControls=null;
   const scanPending=false,scanError=false,scanRecovery=null,priceAnchors=[],focusArea=null,axisState='missing';
   const inspectingImage=false,imageLinesVisible=true,evidenceVisible=true,automaticAxis=null,axisReason='';
   const imageMatch=null,imageGaps=[],imageEvidence=[],observedImageLines=[];
   let screenshotMarket;
   const imageMatchScope=()=>imageIdentityScope(screenshotMarket,byId('image-match-symbol').value,byId('image-match-interval').value);
   window.setScope=(text,symbol='',interval='')=>{
    screenshotMarket=readImageIdentity(text,[{name:'BTC/USD',code:'BTCUSD'},{name:'XAU/USD',code:'XAUUSD'}]);
    byId('image-match-symbol').value=symbol;
    byId('image-match-interval').value=interval;
   };
   window.setScope('XAUUSD H1');
   const effectivePriceScale=()=>null,scalePrice=()=>null,format=String,phrase=(_en,tr)=>tr;
   const updateImageMarketAction=()=>{},refreshScanViewport=()=>{},syncImageKeyboardHelp=()=>{};
   // Four visible bodies are real detections but too few to infer a structure.
   const candle=(upper,lower)=>({bodyTop:.4,bodyBottom:.5,upper,lower});
   let imageCandles=[candle(.3,.5),null,candle(.4,.5),candle(.4,.6),candle(.4,.5)],imageStructure=null;
   let ui;
   const updateScreenshotReview=data=>{ui=data;};
   // The app still creates and downloads the real report via its own Blob.
   const bindings={};
   eval(code+';Object.assign(bindings,{renderScreenshotReview,exportImageReading});');
   bindings.renderScreenshotReview();
   window.reading={bodies:ui.bodies,wicks:ui.wicks,structure:ui.structure,canExport:ui.canExport};
   const makeUrl=URL.createObjectURL;
   URL.createObjectURL=blob=>{window.exportedBlob=blob;return makeUrl.call(URL,blob);};
   const click=HTMLAnchorElement.prototype.click;
   HTMLAnchorElement.prototype.click=function(){
    window.exportedName=this.download;
    return click.call(this);
   };
   byId('save').onclick=bindings.exportImageReading;
  },appReading);
  const shown=await page.evaluate(()=>window.reading);
  assert.deepEqual(shown,{bodies:4,wicks:2,structure:false,canExport:true});
  await page.locator('#save').click();
  const {name,exported}=await page.evaluate(async()=>({
   name:window.exportedName,exported:JSON.parse(await window.exportedBlob.text())
  }));
  assert.equal(name,'adam-orumcek-okumasi.json');
  assert.equal(exported.candles.bodies,shown.bodies);
  assert.equal(exported.candles.wicks,shown.wicks,'detected wick count is not lost when structure is unverified');
  assert.equal(exported.candles.direction,'unknown');
  assert.equal(exported.observedRange,null);
  assert.equal(exported.history.candidate,null);
  assert.equal(exported.imageIncluded,false);
  assert.equal(exported.timeframeMinutes,60);
  for(const [text,symbol,interval,reading,ocr,scope] of [
   ['XAUUSD M15','','','unsupported',15,null],
   ['Toolbar H1\nXAUUSD','','','unbound',60,null],
   ['XAUUSD H1 H4','','','conflict',undefined,null],
   ['XAUUSD M15','BTC/USD','','symbol-changed',undefined,null],
   ['XAUUSD M15','','60','manual',undefined,60]
  ]){
   await page.evaluate(args=>window.setScope(...args),[text,symbol,interval]);
   await page.locator('#save').click();
   const report=await page.evaluate(async()=>JSON.parse(await window.exportedBlob.text()));
   assert.equal(report.timeframeReading,reading);
   assert.equal(report.ocrTimeframeMinutes,ocr);
   assert.equal(report.timeframeMinutes,scope);
   assert.equal(report.history.candidate,null);
  }
  await page.close();
  console.log(width+' px: weak screenshot keeps count in downloaded reading without inventing direction, scale or history.');
 }
}finally{await browser.close();}
