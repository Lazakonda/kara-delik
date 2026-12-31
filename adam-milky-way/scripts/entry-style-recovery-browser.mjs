// Public CSS + the real pre-mount check. No live terminal, user data or provider.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {prepareTerminalBoot,releaseVersion} from '../src/release.js';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const names=['observatory','classic-quality','mission-shell'];
const sheets=Object.fromEntries(await Promise.all(names.map(async name=>[name,await readFile('src/'+name+'.css')])));
const app=await readFile('src/observatory.js','utf8');
const imports=app.slice(0,app.indexOf('const byId = (id)'));
const preflight=imports.slice(imports.indexOf(';',imports.lastIndexOf('\nimport '))+1);
const html='<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">'+
 '<link rel="stylesheet" href="src/observatory.css?v=31"><script type="module" src="./src/observatory.js?v=31"></script></head>'+
 '<body><main>Chart fixture<dialog id="history"><button>Tool</button></dialog></main></body></html>';
const moduleText="import {finishTerminalBoot} from './release.js?v="+releaseVersion+"';\n"+
 'window.reached=true;\n'+preflight+'\nwindow.mounts=(window.mounts||0)+1;'+
 'if(location.hash==="#history")document.getElementById("history").showModal();'+
 'finishTerminalBoot();window.scan=true;';
const release=await readFile('src/release.js');
const tokens=await readFile('src/experience-tokens.css');
let requests,fail,mode,releaseRetry,tokenRequests;
const server=createServer((req,res)=>{
 const {pathname,search}=new URL(req.url,'http://fixture');
 if(pathname==='/')return res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>Sign-in fixture</title>');
 if(pathname==='/src/experience-tokens.css'){
  if(mode==='child'&&++tokenRequests===1)return res.writeHead(503,{'Cache-Control':'no-store'}).end();
  return res.writeHead(200,{'Content-Type':'text/css'}).end(tokens);
 }
 if(pathname==='/src/release.js')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(release);
 if(pathname==='/src/observatory.js'){
  requests.push('module');
  return res.writeHead(200,{'Content-Type':'text/javascript'}).end(mode==='runtime'?'throw Error("fixture")':moduleText);
 }
 const name=names.find(key=>pathname==='/src/'+key+'.css');
 if(!name)return res.writeHead(404).end();
 requests.push(name+search);
 const send=()=>res.writeHead(200,{'Content-Type':'text/css'}).end(sheets[name]);
 if(mode!=='child'&&fail.includes(name)){
  if(search==='?v='+releaseVersion||mode==='permanent')return res.writeHead(503,{'Cache-Control':'no-store'}).end();
  if(mode==='held'){releaseRetry=send;return;}
 }
 send();
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const tr=width!==1440;
  const cases=[['clean',[]],...names.flatMap(name=>[['once',[name]],['permanent',[name]]]),
   ['child',['observatory']],['held',['mission-shell']],['together',names],['runtime',['observatory']]];
  for(const [test,broken] of cases){
   requests=[];tokenRequests=0;mode=test;fail=broken;releaseRetry=null;
   const page=await browser.newPage({viewport:{width,height:720},isMobile:width<500});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(5600);
   try{
    await page.goto(url+'#history');
    await page.evaluate(boot=>{document.open();document.write(boot);document.close();},prepareTerminalBoot(html,{turkish:tr,slowAfter:250,timeout:800}));
    if(mode==='held'){
     await page.waitForFunction(()=>document.getElementById('adam-entry-status')?.dataset.phase==='stalled');
     assert.equal(typeof releaseRetry,'function');
     assert(await page.evaluate(()=>window.reached&&!window.mounts&&!window.scan));
     assert.equal(await page.locator('dialog[open]').count(),0);
     releaseRetry();releaseRetry=null;
    }
    if(mode==='permanent'||mode==='runtime'){
     const code=mode==='runtime'?'02':'05';
     await page.locator('#adam-entry-status').getByText((tr?'AÇ-':'BOOT-')+code).waitFor();
     assert(await page.evaluate(()=>!window.mounts&&!window.scan&&document.documentElement.hasAttribute('data-adam-starting')));
     assert.equal(await page.locator('main').isVisible(),false);
     assert.equal(await page.locator('dialog[open]').count(),0);
     assert(await page.getByRole('button',{name:tr?'Giriş ekranına dön':'Return to sign-in'}).isVisible());
     if(mode==='permanent'){
      await page.locator('#adam-entry-retry').click();
      await page.waitForFunction(()=>document.title==='Sign-in fixture');
     }
    }else{
     await page.waitForFunction(()=>window.scan);
     assert.equal(await page.evaluate(()=>window.mounts),1);
     assert.equal(await page.locator('#adam-entry-wait').count(),0);
     assert.equal(await page.locator('dialog[open]').count(),1);
     if(mode==='child')assert.equal(tokenRequests,2,'a failed nested token sheet is retried with its owner');
     const applied=await page.evaluate(()=>Array.from(document.styleSheets,s=>s.href&&new URL(s.href).pathname).filter(Boolean));
     assert.deepEqual(applied,names.map(name=>'/src/'+name+'.css'),width+' '+test+' '+broken);
    }
    assert.equal(requests.filter(x=>x==='module').length,1);
    for(const name of names){
     const attempts=requests.filter(x=>x.startsWith(name+'?'));
     const expected=[name+'?v='+releaseVersion];
     if(broken.includes(name)&&mode!=='runtime')expected.push(expected[0]+'&styleRetry=1');
     assert.deepEqual(attempts,expected);
    }
    assert.deepEqual(errors,mode==='runtime'?['fixture']:[]);
   }catch(error){
    console.error(width,mode,fail,requests,errors,await page.evaluate(()=>({
     phase:document.getElementById('adam-entry-status')?.textContent,reached:window.reached,
     links:[...document.querySelectorAll('link[rel=stylesheet]')].map(link=>[link.href,!!link.sheet])
    })));throw error;
   }finally{releaseRetry?.();await page.close();}
  }
  console.log(width+' px: healthy, each 503 once/permanent, token import, delayed retry, combined failure, deep-link isolation and runtime errors.');
 }
}finally{await browser.close();server.closeAllConnections?.();await new Promise(resolve=>server.close(resolve));}
