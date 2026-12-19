// Run with Playwright installed. No auth, outgoing messages, or benchmark data in the search client.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const cases=require('./benchmark.json')
const url=process.env.SCOUT_URL||'http://127.0.0.1:8994/scout.html?lang=zh'
;(async()=>{
 const browser=await chromium.launch(process.env.CHROME?{channel:'chrome'}:{})
 try{
  const page=await browser.newPage()
  await page.goto(url,{waitUntil:'domcontentloaded'})
  let failures=0
  for(const item of cases){
   await page.locator('#brief textarea').fill(item.q)
   await page.locator('#brief button').click()
   await page.locator('.net-done').waitFor({timeout:90000})
   const result=await page.evaluate(()=>{
    const d=scoutState.online
    return {ms:d.ms,baseline:d.stats.baseline[0]?.name,baselineMs:d.stats.baselineMs,status:d.reason,profiles:d.stats.profiles,
     recommendations:d.candidates.filter(x=>x.confirmed).map(x=>x.url),errors:d.log.filter(x=>['limited','unavailable'].includes(x.status)).map(x=>x.name)}
   })
   const pass=item.kind==='positive'?result.recommendations[0]===item.linkedin:
    item.kind==='negative'?result.status==='mismatch'||result.status==='conflict':
    item.kind==='ambiguous'?result.status==='multiple':null
   if(pass===false||result.errors.length)failures++
   console.log(JSON.stringify({case:item.org||item.id,pass,...result}))
   for(const width of [320,390,1280]){
    await page.setViewportSize({width,height:900})
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   }
   if(result.recommendations.length){
    await page.locator('[data-intro]').first().click()
    assert(await page.locator('.li-note textarea').first().inputValue())
   }
  }
  if(failures)process.exitCode=1
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
