// Read-only regression run. Use an empty temporary directory. Each trial goes
// through the ordinary composer, without replacing any network responses.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const base=process.env.SCOUT_URL||'http://127.0.0.1:8994/scout.html?lang=zh'
const output=process.env.OUTPUT
const u=new URL(base)
assert(['https://yinghe-cmyk.github.io/lokachat-twin-demo/scout.html','http://127.0.0.1:8994/scout.html'].includes(u.origin+u.pathname))
assert(output&&path.isAbsolute(output))
const ids=(process.env.CASES||'trace,distribution,comparework').split(',')
assert(ids.every(k=>['trace','distribution','comparework','methods','interview','keyboard'].includes(k)))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',chromiumSandbox:true,args:['--disable-gpu']})
 try{
  const page=await browser.newPage({locale:'zh-CN',permissions:[],acceptDownloads:false,serviceWorkers:'block'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(base,{waitUntil:'domcontentloaded'})
  for(const id of ids){
   if(!await page.locator('#try-'+id).isVisible())await page.locator('details.case-drawer summary').click()
   await page.locator('#try-'+id).click()
   await page.waitForSelector('.net-done',{timeout:85000})
   const data=await page.evaluate(()=>{
    const {reason,ctx,stats,candidates,ms}=scoutState.online
    const rows=[...document.querySelectorAll('.net-person')]
    const contacts=rows.map(el=>[...el.querySelectorAll('.net-links a')].map(a=>a.protocol==='mailto:'?'mailto:':a.href))
    return {reason,stats:stats.confirmed,ms,contacts,people:candidates.filter(x=>x.confirmed).map(x=>({name:x.name,
     project:x.org,proof:x.proof?.url,refs:x.evidence.map(e=>e.url),account:x.social?.url,source:x.social?.source,priority:x.branchRank})),
     compare:ctx.branchSummary,inputs:document.querySelectorAll('#brief textarea').length}
   })
   console.log(id,data.reason,data.people.map(x=>x.name),data.ms)
   fs.writeFileSync(output+id+'.json',JSON.stringify(data,null,2))
   assert.equal(data.inputs,1)
   assert.equal(data.people.length,data.contacts.length)
   assert.equal(data.people.length,data.stats)
   if(id==='trace')assert(data.people.some((p,i)=>p.account&&p.source&&data.contacts[i].includes(p.account)))
   if(id==='distribution')assert(data.people.some((p,i)=>data.contacts[i].some(url=>url.includes('contact')&&p.refs.includes(url))))
   if(id==='comparework')assert(data.people.length===2&&data.people[0].project!==data.people[1].project&&data.compare)
   if(data.people.length){
    const first=page.locator('.net-person').first()
    await first.locator('.fit-more summary').click()
    assert(await first.locator('.fit-more[open] a').count()>=2)
    await first.locator('.fit-more summary').click()
    await first.locator('[data-intro]').click()
    const note=first.locator('.li-note textarea')
    assert((await note.inputValue()).length>10)
   }
   for(const width of [1280,390,320]){
    await page.setViewportSize({width,height:940})
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.net-person, .net-links a, .fit-proof')].every(el=>el.getBoundingClientRect().right<=innerWidth+1)))
    if(width!==320)await page.screenshot({path:output+id+width+'.png'})
   }
   await page.locator('.net-heading button').click()
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
