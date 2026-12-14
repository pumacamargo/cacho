const {chromium}=require('/root/fullcommercial_continuity_v2/source/project/node_modules/playwright-core');
const fs=require('fs');const http=require('http');const assert=require('assert');
const root='/root/dus-davis/guia';
(async()=>{
const server=http.createServer((req,res)=>{const file=req.url==='/'?'index.html':req.url.slice(1).split('?')[0];if(!['index.html','datos-guia.json','auditoria-guia.json'].includes(file)){res.writeHead(404);res.end();return}res.setHeader('Content-Type',file.endsWith('.html')?'text/html; charset=utf-8':'application/json');res.end(fs.readFileSync(root+'/'+file))});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
try{
const ctx=await browser.newContext({permissions:['clipboard-read','clipboard-write']});const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));
await page.goto(origin);
assert.equal(await page.locator('.chapter').count(),8);assert.equal(await page.locator('pre').count(),8);
const audit=JSON.parse(fs.readFileSync(root+'/auditoria-guia.json'));assert.equal(await page.locator('blockquote').count(),audit.literal_quote_checks);
const links=await page.locator('a[href^="#"]').evaluateAll(es=>es.map(e=>e.getAttribute('href').slice(1)));for(const id of links)assert.equal(await page.locator('[id="'+id+'"]').count(),1,'anchor '+id);
for(let i=0;i<8;i++){const btn=page.locator('.copy').nth(i);await btn.click();assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),await page.locator('pre').nth(i).textContent());}
await page.locator('input[data-key]').first().check();await page.reload();assert(await page.locator('input[data-key]').first().isChecked());
await page.selectOption('#jump','diagnostico');assert.equal(await page.evaluate(()=>location.hash),'#diagnostico');
const layouts=[];
for(const width of [320,390,768,1280]){
 await page.setViewportSize({width,height:844});
 for(const expanded of [false,true]){
 await page.locator('details').evaluateAll((els,state)=>els.forEach(e=>e.open=state),expanded);
 const dims=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth}));assert(dims.document<=width,'overflow '+JSON.stringify(dims));layouts.push({width,expanded,...dims});
 }
}
await page.setViewportSize({width:390,height:844});await page.locator('details').evaluateAll(es=>es.forEach(e=>e.open=false));await page.goto(origin);await page.screenshot({path:root+'/mobile-390.png',fullPage:false});
assert.deepEqual(errors,[]);
const result={passed:true,chapters:8,copy_templates_tested:8,checklist_persistence:true,anchor_targets:links.length,literal_quotes_rendered:audit.literal_quote_checks,layouts,page_errors:errors};fs.writeFileSync(root+'/verificacion-navegador.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
}catch(e){console.error(e);process.exitCode=1}finally{await browser.close();await new Promise(r=>server.close(r))}
})();
