// Real browser run. Does not read any expected names or intercept third-party APIs.
const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const start=process.env.SCOUT_URL||'http://127.0.0.1:8994/scout.html?lang=zh'
const out=process.env.OUTPUT
const cases=process.env.SCOUT_CASES?JSON.parse(fs.readFileSync(process.env.SCOUT_CASES,'utf8')).map(v=>v.q):process.argv[2]==='--scenarios'?require('./scenario-check.json').sets.flatMap(s=>s.rows.map(r=>r.q)):process.argv[2]==='--field'?require('./field-check.json').sets.flatMap(s=>s.rows.map(r=>r.q)):process.argv[2]==='--benchmark'?require('./people-check.json').rows.map(r=>r.query):process.argv.slice(2)
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu']})
 try{
  const page=await browser.newPage({locale:'zh-CN',viewport:{width:1280,height:840}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(start,{waitUntil:'domcontentloaded'})
  await page.waitForSelector('#brief')
  assert.equal(await page.locator('header').count(),1)
  assert.deepEqual(await page.locator('[data-try]').evaluateAll(items=>items.map(el=>Number(el.dataset.try))), Array.from({length:9},(_,i)=>i))
  const submit=async text=>{await page.fill('#brief textarea',text);await page.click('#brief button')}
  await submit('我想做增长')
  await page.waitForSelector('[data-choice]')
  assert.equal(await page.locator('[data-choice]').count(),3)
  assert.equal(await page.evaluate(()=>scoutState.online.log.length),0)
  await page.locator('.net-heading button').click()
  for(const id of cases.length?cases:['0','1','2']){
   if(/^[3-8]$/.test(id)&&!await page.locator('.case-drawer[open]').count())await page.locator('.case-drawer summary').click()
   if(/^\d$/.test(id))await page.locator('[data-try="'+id+'"]').click()
   else await submit(id)
   await page.waitForSelector('.net-done',{timeout:85000})
   const data=await page.evaluate(()=>{
    const {ctx,reason,stats,candidates,log,ms}=scoutState.online
    return {ranking:document.querySelector('.fit-ranking')?.innerText||'',q:document.querySelector('#brief textarea').value,ctx,reason,stats,ms,log,prompt:document.querySelector('.net-question h2')?.innerText,
     pending:candidates.filter(x=>!x.confirmed).map(x=>({name:x.name,org:x.org,kind:x.kind,role:x.occupation,supported:x.supported,missing:x.missing,proof:x.proof?.url,profile:x.url,matched:x.relevant})),
     routes:[...document.querySelectorAll('.net-person')].map(card=>[...card.querySelectorAll('.net-links a')].map(a=>a.href)),
     visible:[...document.querySelectorAll('.net-person')].map(el=>el.innerText),
     unconfirmed:candidates.filter(x=>!x.confirmed).map(x=>({name:x.name,sourceDate:x.sourceDate,work:x.occupation,source:x.kind||x.via,missing:x.missing,flags:[x.productOk,x.outcomeOk,x.roleOk,x.regionOk,x.responsibilityMissing]})),
     results:candidates.filter(x=>x.confirmed).map(x=>({name:x.name,sourceDate:x.sourceDate,work:x.occupation,source:x.kind||x.via,profile:x.url,proof:x.proof.url,title:x.proof.title,evidence:x.evidence.map(e=>e.url),workSample:x.proof.excerpt,company:x.company,corroboration:x.catalog?.corroboration,website:x.catalog?.website,developer:x.developerProof,place:x.place,links:x.social,home:x.homepage,github:x.github,matched:x.relevant}))}
   })
   const ref=/^\d$/.test(id)?id:'custom'+cases.indexOf(id)
   console.log(JSON.stringify([id,data.reason,data.stats.profiles,data.stats.reviewed,data.results.map(r=>[r.name,r.source,r.links?.handle]),data.ms,data.log.filter(v=>v.status==='limited'||v.status==='unavailable').map(v=>v.name)]))
   if(out)fs.writeFileSync(out+ref+'.json',JSON.stringify(data,null,2))
   if(data.results.length>1&&await page.locator('.fit-compare').count()){
    await page.locator('.fit-compare summary').click()
    assert.equal(await page.locator('.fit-compare a.compare-grid').count(),data.results.length)
    for(const width of [1280,390,320]){
     await page.setViewportSize({width,height:844})
     assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
     if(width===390&&out)await page.screenshot({path:out+ref+'-compare.png'})
    }
    await page.locator('.fit-compare a.compare-grid').last().click()
    assert(await page.locator('#match-'+(data.results.length-1)).evaluate(el=>el.getBoundingClientRect().top<innerHeight))
    await page.locator('.fit-compare summary').click()
    await page.evaluate(()=>{document.querySelector('.net-heading').scrollIntoView()})
   }
   for(const width of [1280,390,320]){
    await page.setViewportSize({width,height:844})
    await page.waitForTimeout(180)
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    assert(await page.locator('.net-id .order').evaluateAll(orders=>orders.every(el=>el.offsetHeight<=parseFloat(getComputedStyle(el).fontSize)*2)))
    if(width!==320&&out)await page.screenshot({path:out+ref+'-'+width+'.png'})
   }
   await page.setViewportSize({width:1280,height:844})
   assert.equal(await page.locator('[data-intro]').count(),data.stats.confirmed)
   for(const r of data.results){
    assert.equal(new Set(data.routes[data.results.indexOf(r)]).size,data.routes[data.results.indexOf(r)].length,'duplicate channel')
    assert(r.work&&r.name&&r.profile.startsWith('https://')&&r.proof.startsWith('https://')&&r.profile!==r.proof)
    if(r.home)assert(r.home.url.startsWith('https://')&&r.home.source.startsWith('https://'))
    if(r.links)assert(/^https:\/\/x\.com\/\w+$/.test(r.links.url)&&r.links.source.startsWith('https://'))
   }
   if(data.stats.confirmed){
    await page.locator('.fit-more summary').first().click()
    await page.locator('[data-intro]').first().click()
    const note=page.locator('.li-note textarea').first()
    assert((await note.inputValue()).length>20)
    await note.fill('Draft test');assert.equal(await note.inputValue(),'Draft test')
   }
   await page.locator('.net-heading button').click()
   assert.equal(await page.inputValue('#brief textarea'),'')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
