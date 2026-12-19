// Logged-out release smoke. No route mocking, no outbound messages, no
// private contact strings in logs. Check the current UI, not a saved result.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const base=process.env.SCOUT_URL||'http://127.0.0.1:8994/scout.html?lang=zh'
 const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu']})
 try{
  const page=await browser.newPage({locale:'zh-CN',viewport:{width:1280,height:840}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  for(const kind of ['growth','work','research']){
   const url=new URL(base)
   if(kind!=='work')url.searchParams.set('try',kind)
   await page.goto(url.href,{waitUntil:'domcontentloaded'})
   if(kind==='work'){
    assert.equal(await page.locator('#brief input:not([type=hidden]),#brief select').count(),0)
    await page.locator('.case-drawer summary').click()
    await page.locator('#try-work').click()
   }
   await page.waitForSelector('.net-done',{timeout:82000})
   const n=await page.locator('.net-person').count()
   const contact=kind==='growth'?'.net-person .net-links a[href^="https://x.com/"]':kind==='research'?'.net-person .net-links a[href^="mailto:"]':'.net-person .fit-commit a[href*="/commit/"]'
   const seen=await page.locator(contact).count()
   console.log(kind,n,seen,await page.locator('.net-person h3').allTextContents())
   assert(n>0&&seen===n,'No verified '+kind+' contacts or commit proof')
   if(kind==='research')assert.equal(await page.locator('.net-person .fit-more a[href*="pubmed.ncbi.nlm.nih.gov"]').count(),n)
   else if(kind==='growth'){
    const links=await page.locator('.net-person .fit-more a[href*="podcasts.apple.com"]').evaluateAll(items=>items.map(a=>a.href))
    assert(new Set(links.map(s=>s.match(/\/id(\d+)\?/)?.[1]).filter(Boolean)).size>=2)
    assert.equal(await page.locator('.net-person .net-links a[href*="linkedin.com/in/"]').count(),n)
   }
   else assert.equal(await page.locator('.net-person .net-links a[href^="https://github.com/"]').count(),n)
   await page.locator('.net-person .fit-more summary').first().click()
   await page.locator('.net-links [data-intro]').first().click()
   assert((await page.locator('.li-note textarea').first().inputValue()).length>20)
   for(const width of [1280,390,320]){
    await page.setViewportSize({width,height:844})
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   }
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
