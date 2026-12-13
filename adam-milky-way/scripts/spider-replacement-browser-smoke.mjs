import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const app=await readFile('src/observatory.js','utf8');
const code=app.slice(app.indexOf('function releaseScreenshot('),app.indexOf("byId('quick-image').addEventListener('click'"));
const fixture=`<!doctype html><html lang=tr><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<div id=stage><img id=capture alt="Seçilen grafik görüntüsü" class=original></div><p id=image-upload-status></p>
<button id=evidence></button><input id=image-palette><input id=image-axis-side><input id=image-match-symbol><input id=image-match-interval><input id=broker-image-name><details id=image-match-scope></details>
<script>
const byId=id=>document.getElementById(id),stage=byId('stage'),language=1,reduced={matches:true},defaultScanViewport={};
let capture=byId('capture'),view='image',uploadState='',uploadMessage=null,imageUrl='',screenshotUpload=0,chartUpload=0,screenshotRequest=null;
let imageMatchRequest=null,observedImageLines=[],candleRequest=null,scanPending=false,scanError=false,scanRecovery=null,appliedImagePalette;
let keyboardImagePoint,inspectingImage,imageDisplayMode,screenshotViewport,viewportDrag,suppressImageClickUntil,evidenceVisible,imageAxisRequest=null,imageMatch=null;
let automaticAxis,axisReason,axisState,screenshotMarket,focusArea,manualLines,progress,evidenceFraction;
let imageMarks=[];
let currentDecoded=null;
const checkScreenshotFile=file=>file.size?null:'empty',checkScreenshotDimensions=(w,h)=>w>=80&&h>=80?null:'small',screenshotDecodeFailure=()=> 'decode';
const renderScreenshotReview=()=>{},resetTrace=()=>{},renewMarketRequest=()=>{},stopReplay=()=>{},resetCalibration=()=>{},stopSelecting=()=>{},useImageResult=()=>{},log=()=>{},closeChartDrawer=()=>{},render=()=>{},trace=()=>{},draw=()=>{},showPhase=()=>{},motionAllowed=()=>false;
const state='ready',readScreenshotAxis=()=>{window.axisReadFor=capture.src;};
const readChartAutomatically=async image=>{currentDecoded=image;return {result:{},palette:'standard'};};
${code}
window.tryImages=async()=>{
 const canvas=document.createElement('canvas');canvas.width=120;canvas.height=100;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#193249';ctx.fillRect(0,0,120,100);
 const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));
 const old=capture;
 old.decode=async()=>{throw Error('the published element must not decode again');};
 await loadScreenshot(new File([blob],'valid.png',{type:'image/png'}));
 const first={isDecoded:capture===currentDecoded,id:capture.id,alt:capture.alt,cls:capture.className,w:capture.naturalWidth,
   oldDetached:!old.isConnected,error:byId('image-upload-status').textContent,ocr:window.axisReadFor===capture.src};
 const entry=capture, url=capture.src;
 await loadScreenshot(new File(['invalid data'],'bad.png',{type:'image/png'}));
 return {first, same:entry===capture&&url===capture.src, failure:byId('image-upload-status').textContent};
};
</script></html>`;
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,1440]){
  const page=await browser.newPage({viewport:{width,height:600},isMobile:width<500,hasTouch:width<500});
  await page.setContent(fixture);
  const result=await page.evaluate(()=>window.tryImages());
  assert.deepEqual(result.first,{isDecoded:true,id:'capture',alt:'Seçilen grafik görüntüsü',cls:'original',w:120,oldDetached:true,error:'',ocr:true});
  assert(result.same);
  assert.match(result.failure,/Görsel açılamadı/);
  await page.close();
  console.log(width+' px: the validated PNG is mounted directly; a broken replacement leaves the current image and labels intact.');
 }
}finally{await browser.close();}
