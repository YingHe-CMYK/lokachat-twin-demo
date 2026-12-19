// Anonymous smoke test. Uses the real People app and no request interception.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const base=process.env.SCOUT_URL||'http://127.0.0.1:8994/scout.html'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu']})
 try{
  const page=await browser.newPage({locale:'zh-CN',viewport:{width:1320,height:900}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const app=new URL('./?demo=workspace&module=people-app&lang=zh',base)
  await page.goto(app.href,{waitUntil:'domcontentloaded'})
  await page.waitForSelector('#appCapabilities a[href*="scout.html"]')
  await page.fill('#message','我想做增长')
  await page.click('#sendMessage')
  await page.waitForSelector('[data-choice]',{timeout:18000})
  assert.equal(await page.locator('[data-choice]').count(),3)
  assert(!decodeURIComponent(page.url()).includes('增长'))
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('loka.people.once')),null)
  await page.goto(app.href,{waitUntil:'domcontentloaded'})
  await page.locator('#appPromptSuggestions button').first().click()
  await page.waitForSelector('.net-done',{timeout:85000})
  console.log('Twin → public search',await page.inputValue('#brief textarea'),await page.locator('.net-person h3').allTextContents())
  await page.goto(new URL('workflow.html',base).href,{waitUntil:'domcontentloaded'})
  await page.waitForSelector('#results .row',{state:'attached'})
  await page.waitForSelector('#scenarioCases details')
  assert.equal(await page.locator('#scenarioCases details').count(),23)
  await page.locator('#scenarioCases details summary').first().click()
  await page.waitForSelector('#fresh details')
  assert.equal(await page.locator('#fresh details').count(),32)
  await page.locator('#fresh details summary').first().click()
  await page.locator('#previousStudy>summary').click()
  if(await page.locator('#checks').count()){
   await page.waitForSelector('#checks details')
   assert.equal(await page.locator('#checks details').count(),10)
   await page.locator('#checks details summary').first().click()
  }
  for(const width of [1280,390,320]){
   await page.setViewportSize({width,height:840})
   await page.waitForTimeout(160)
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   assert(await page.evaluate(()=>document.querySelector('#fresh').offsetWidth>=document.querySelector('main').clientWidth-50))
   await page.locator('#fresh').first().evaluate(el=>el.scrollIntoView())
   if(process.env.OUTPUT)await page.screenshot({path:process.env.OUTPUT+'workflow-'+width+'.png'})
  }
  assert.deepEqual(errors,[])
  console.log('PASS ambiguous brief, app prompt, workflow and responsive widths')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
