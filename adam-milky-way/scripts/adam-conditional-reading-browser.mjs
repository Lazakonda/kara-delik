import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const src=await readFile('src/observatory.js','utf8');
function take(a,b){
 const i=src.indexOf(a),j=src.indexOf(b,i+1);
 assert(i>=0&&j>i);
 return src.slice(i,j);
}
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<form><label>ADAM <input id=message></label><button>Sor</button></form><p id=answer role=status></p>
<script type=module>
import {readAdamConditionalQuestion,hasUnsupportedAdamConditionalQuestion,adamConditionalLevelRequest,formatAdamConditionalQuestion} from '/src/adam-conditional-reading.js';
import {readAdamSiteGuide,formatAdamSiteGuide} from '/src/adam-site-guide.js';
const phrase=(en,tr)=>tr,priceText=String,timeLabel=v=>'T'+v;
const chartReadingDock={isOpen:()=>true};
let chartQuestion,live=true,key='scope-a',references=0,fallthrough=0;
const answer=document.querySelector('#answer');
const present=text=>{answer.textContent=text;};
const readAdamActiveWatch=req=>{
  references++;
  if(!live)return null;
  return {key,cutoff:6000,levels:[{role:'roof',price:110,historical:false},
    {role:'floor',price:90,historical:false}].filter(x=>req.roles.includes(x.role))};
};
function renderChartAnswer(){
 if(chartQuestion.workspaceReply){present(chartQuestion.workspaceReply);return;}
 ${take('  if(chartQuestion.conditionalReading){','  if(chartQuestion.channelSummary){')}
}
document.querySelector('form').addEventListener('submit',e=>{
 e.preventDefault();
 const input=document.querySelector('#message').value;
 if(chartReadingDock?.isOpen()){
 ${take('    const siteGuide=readAdamSiteGuide(input);','    const matchPair=')}
 }
 fallthrough++;present('Koşul okuyucusu isteği üstlenmedi.');
});
window.switchScope=()=>{key='scope-b';renderChartAnswer();};
window.offline=()=>{live=false;renderChartAnswer();};
window.calls=()=>({references,fallthrough});
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async (req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf8').end(html);
 if(!['/src/adam-conditional-reading.js','/src/adam-typo-reading.js','/src/adam-site-guide.js'].includes(path))return res.writeHead(404).end();
 res.setHeader('content-type','text/javascript').end(await readFile('.'+path));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:700},hasTouch:width<500,isMobile:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor();
  const answer=page.locator('#answer');
  const ask=async (q,expected)=>{
   await page.getByLabel('ADAM').fill(q);await page.getByRole('button',{name:'Sor'}).click();
   assert.match(await answer.textContent(),expected,q);
  };
  await ask('Çatı kırılırsa ne olur?',/geri test|Geri test/);
  assert.match(await answer.textContent(),/Çatı 110/);
  await page.evaluate(()=>window.switchScope());
  assert.match(await answer.textContent(),/Güncel sınır doğrulanmadı/);
  assert.doesNotMatch(await answer.textContent(),/110/);
  await ask('Peki ya zemin altına inerse?',/Zemin 90/);
  await page.evaluate(()=>window.offline());
  assert.doesNotMatch(await answer.textContent(),/90/);
  const {references}=await page.evaluate(()=>window.calls());
  await ask('Teyt gelmezse?',/beklemede kalır/);
  await ask('İndikatrler nerde?',/Durum satırı → İndikatörleri aç/);
  await ask('Sitede ne var?',/Samanyolu özellik rehberi/);
  await ask('FVG’ye değerse ne olur?',/Yakın kenara[\s\S]*kısmi test/);
  await ask('FVG dolarsa alarm kur',/Çizim, alarm veya emir eklemedim/);
  await ask('Çatı kırılırsa emir aç',/Çizim, alarm veya emir eklemedim/);
  await ask('Zemni altına inerse grafiğe çiz',/Çizim, alarm veya emir eklemedim/);
  await ask('FVG nerede',/isteği üstlenmedi/);
  assert.deepEqual(await page.evaluate(()=>window.calls()),{references,fallthrough:1});
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log('Conditional ADAM submit and render handlers: 320/390/1440, chart scope change, stale data and unsupported mixed requests.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
