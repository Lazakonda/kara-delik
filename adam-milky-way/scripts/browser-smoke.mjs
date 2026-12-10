// Optional engineering smoke test. Use a local Playwright installation and a
// throwaway encrypted fixture; no production credentials or private uploads.
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { randomBytes, pbkdf2Sync, createCipheriv } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const pkg = process.env.ADAM_PLAYWRIGHT_MODULE || 'playwright';
const testedBrowserModule=await import(pkg);
const chromium=testedBrowserModule.chromium??testedBrowserModule.default?.chromium;
const root = dirname(fileURLToPath(new URL('../index.html', import.meta.url)));
const [index, launcher, release, accessStyles, missionStyles] = await Promise.all(['index.html','src/access.js','src/release.js','src/access.css','src/mission-shell.css'].map(x=>readFile(join(root,x),'utf8')));
const version = release.match(/releaseVersion = '(\d+)'/)[1];
const clear = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="src/observatory.css?v=31"><script type="module" src="./src/observatory.js?v=31"></script></head><body><h1>Fixture terminal</h1></body></html>';
const password = randomBytes(20).toString('hex');
const salt = randomBytes(16), iv = randomBytes(12), key = pbkdf2Sync(password,salt,600000,32,'sha256');
const cipher = createCipheriv('aes-256-gcm',key,iv);
const ciphertext=Buffer.concat([cipher.update(clear,'utf8'),cipher.final(),cipher.getAuthTag()]);
const payload=JSON.stringify({format:1,salt:salt.toString('base64'),iv:iv.toString('base64'),ciphertext:ciphertext.toString('base64')});
const seen=[];
const galaxyAssets=new Map(await Promise.all((await readdir(join(root,"src"))).filter(name=>/^galaxy-[a-z]+\.js$/.test(name)).map(async name=>["/src/"+name,["text/javascript",await readFile(join(root,"src",name),"utf8")]])));
const server=http.createServer((request,response)=>{
 const url = new URL(request.url,'http://localhost');
 seen.push(url.pathname+url.search);
 const entries = {
  '/':['text/html',index.replace(/<link[^>]+fonts\.googleapis[^>]*>/,'')],
  '/src/access.css':['text/css',accessStyles],
  '/src/mission-shell.css':['text/css',missionStyles],
  '/src/access.js':['text/javascript',launcher],
  '/src/release.js':['text/javascript',release],
  '/src/terminal.v31.enc.json':['application/json',payload],
  '/src/observatory.css':['text/css','h1 { color: rgb(12, 34, 56) }'],
  '/src/observatory.js':['text/javascript', `import { finishTerminalBoot } from './release.js?v=${version}';document.body.dataset.fixture="ready";finishTerminalBoot();`],
 };
 const entry = entries[url.pathname]??galaxyAssets.get(url.pathname);
 if (!entry) {response.writeHead(404).end();return;}
 response.writeHead(200,{'Content-Type':entry[0]}).end(entry[1]);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try {
 const executablePath=process.env.ADAM_CHROMIUM_PATH;
 browser=await chromium.launch(executablePath ? {executablePath,args:['--no-sandbox']} : {});
 const widths=[320,360,390,414,480,620,768,980,1280,1440];
 const lap=Math.max(1,Number(process.env.ADAM_AUDIT_LAP)||1), width=widths[(lap-1)%widths.length];
 const context=await browser.newContext({ viewport:{width,height:width<=480?760:900},
   isMobile:width<=480,hasTouch:width<=480,reducedMotion:'reduce',locale:'en-US' });
 const page=await context.newPage();
 page.on('request',request=>{ if(!request.url().startsWith('http://127.0.0.1:')) errors.push('Unexpected external request'); });
 const errors=[]; page.on('pageerror',error=>errors.push(String(error)));
 await page.goto('http://127.0.0.1:'+server.address().port+'/');
 await page.getByLabel(index.match(/aria-label="(Release [^"]+)"/)[1]).waitFor();
 const box = await page.getByRole('button',{name:'Open terminal'}).boundingBox();
 assert(box && box.height>=44,'The main action must have a large tap area');
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'The login must fit the viewport');
 await page.waitForFunction(()=>[...document.scripts].some(x=>(x.src||'').includes('access.js')));
 await page.waitForFunction(()=>{const canvas=document.querySelector('#access-galaxy');
   const ctx=canvas?.getContext('2d');if(!ctx)return false;
   const pixel=ctx.getImageData(canvas.width>>1,canvas.height>>1,1,1).data;
   return canvas.width>=innerWidth&&pixel[3]>0;
 });
 await page.getByRole('button',{name:'Türkçe'}).click();
 await page.getByLabel('Parola',{exact:true}).fill('incorrect fixture value');
 await page.getByRole('button',{name:'Terminali aç'}).click();
 await page.getByText('Parola yanlış.',{exact:true}).waitFor();
 assert(!seen.some(url=>url.includes('observatory.js')));
 await page.getByLabel('Parola',{exact:true}).fill(password);
 await page.getByRole('button',{name:'Terminali aç'}).click();
 await page.getByRole('heading',{name:'Fixture terminal'}).waitFor();
 await page.locator('body[data-fixture="ready"]').waitFor();
 assert(seen.includes('/src/observatory.js?v='+version));
 assert(seen.includes('/src/observatory.css?v='+version));
 assert(!seen.includes('/src/observatory.js?v=31'));
 assert.deepEqual(errors,[]);
 console.log('Chromium entry fixture: '+width+'px, Turkish switch, wrong password, correct unlock, versioned assets, rendered reduced-motion sky, touch target, no overflow.');
} finally {
 await browser?.close();
 await new Promise(resolve=>server.close(resolve));
}
