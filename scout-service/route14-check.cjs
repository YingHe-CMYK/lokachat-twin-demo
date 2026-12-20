// A logged-out smoke check for three new discovery routes and one product entry.
// No test-time source overrides, names or external navigation.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const {rows}=require('./field14.json')
const base=process.env.SCOUT_URL||'http://127.0.0.1:8994/scout.html?lang=zh'
assert(/^https:\/\/yinghe-cmyk\.github\.io\/lokachat-twin-demo\/scout\.html\?|^http:\/\/127\.0\.0\.1:8994\/scout\.html\?/.test(base))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',chromiumSandbox:true,args:['--disable-gpu']})
 try{
  const page=await browser.newPage({locale:'zh-CN',permissions:[],acceptDownloads:false,serviceWorkers:'block'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(base,{waitUntil:'domcontentloaded'})
  for(const id of process.env.REVIEW_SCOPES?[0,1,2,5,6,7]:[2,3,4,18]){
   if(id===18)await page.goto(base+'&try=interview',{waitUntil:'domcontentloaded'})
   else{
    await page.fill('#brief textarea',rows[id].q)
    await page.click('#brief button')
   }
   await page.waitForSelector('.net-done',{timeout:80000})
   const d=await page.evaluate(()=>{
    const {stats,ctx,candidates,log,ms,reason,clarify}=scoutState.online
    return {q:document.querySelector('#brief textarea').value,prompt:clarify?.prompt,reason,ms,stats,ctx,log,
     routes:[...document.querySelectorAll('.net-person')].map(el=>[...el.querySelectorAll('.net-links a')].map(a=>a.protocol==='mailto:'?'mailto:':a.href)),
     results:candidates.filter(x=>x.confirmed).map(x=>({name:x.name,profile:x.url,work:x.occupation,org:x.org,proof:x.proof.url,
      title:x.proof.title,description:x.proof.excerpt,records:x.cli?.records?.map(r=>r.title),evidence:x.evidence.map(e=>e.url),links:x.social}))}
   })
   assert.equal(d.results.length,d.routes.length)
   assert.equal(d.q,rows[id].q)
   if(id===2)assert.equal(d.ctx.route,'cli')
   if(id===6)assert(d.ctx.incompletePair&&!d.results.length||d.results.length===2)
   if(id===7)assert(d.reason==='clarify'&&d.prompt.includes('场地'))
   if(id===3)assert(!d.ctx.org&&d.ctx.encyclopediaScan)
   if(id===4)assert(d.ctx.methodScan)
   if(id===18)assert(d.ctx.guestScan&&d.results.every(x=>x.links?.source))
   for(const width of [1280,390,320]){
    await page.setViewportSize({width,height:900})
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   }
   if(process.env.OUTPUT)fs.writeFileSync(process.env.OUTPUT+id+'.json',JSON.stringify(d,null,2))
   console.log(id,d.reason,d.ctx.cliScan||d.ctx.encyclopediaScan||d.ctx.methodScan||d.ctx.guestScan,d.results.map(r=>r.name))
   await page.locator('.net-heading button').click()
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
