// Build a small routing index. Only aggregate topic counts by public show ID
// leave this process. No names, contact data, transcripts or answers are saved.
const fs=require('node:fs'),path=require('node:path')
const {chromium}=require('playwright')
const vocabulary=['subscription app growth','growth marketing','mobile growth','app monetization','subscription apps','saas churn','saas growth','product growth','retention','technical SEO','content SEO','consumer subscription','product marketing','growth hacking','SaaS founder','customer success','organic growth','subscription monetization','acquisition marketing']
const topicTerms={
 subscription:/\bsubscri(?:ption|ber)s?\b/i,
 trial:/\b(?:paywalls?|trial[- ]to[- ]paid|free trials?|trial conversions?|subscription conversions?)\b/i,
 conversion:/\b(?:moneti[sz]ation|conversion rates?|paywalls?|trial[- ]to[- ]paid|trial conversions?)\b/i,
 retention:/\b(?:retention|churn|cancellation|reactivation|renewals?)\b/i,
 acquisition:/\b(?:user acquisition|CAC|customer acquisition|paid acquisition)\b/i,
 seo:/\b(?:seo|organic (?:traffic|search)|search engine optimization)\b/i,
 content:/\bcontent (?:marketing|growth|strategy|team|creation|distribution)\b/i,
 saas:/\bsaas\b/i,
 growth:/\b(?:growth|marketing|optimizing|scaling)\b/i,
 linked:/https?:\/\/(?:www\.)?(?:linkedin\.com\/in|twitter\.com|x\.com)\//i
}
async function build(){
 const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu']})
 try{
  const page=await browser.newPage()
  await page.goto('http://127.0.0.1:8994/scout.html?lang=zh',{waitUntil:'domcontentloaded'})
  const ids=new Map(),shows=[]
  async function read(action,params){
   const url='https://itunes.apple.com/'+action+'?'+new URLSearchParams({...params,country:'us'})
   const response=await page.evaluate(async url=>{
    const r=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(13000)})
    return r.ok?(await r.json()).results:r.status
   },url)
   if(!Array.isArray(response))throw Error('Directory unavailable: '+response)
   return response
  }
  for(const term of vocabulary){
   const results=await read('search',{entity:'podcast',term,limit:12})
   for(const [i,r] of results.slice(0,6).entries()){
    if(!Number.isSafeInteger(r.collectionId)||!/Business|Marketing|Entrepreneurship|Technology|Management|Careers|Education/i.test(r.primaryGenreName))continue
    if(r.trackCount<10)continue
    const points=1/(1+i)+.35*Number(r.trackCount>=60)
    ids.set(r.collectionId,(ids.get(r.collectionId)||0)+points)
   }
   await page.waitForTimeout(3100)
  }
  const sorted=[...ids.keys()].sort((a,b)=>ids.get(b)-ids.get(a)).slice(0,34)
  for(const id of sorted){
   const rows=await read('lookup',{id,entity:'podcastEpisode',limit:180})
   const episodes=rows.filter(v=>v.collectionId===id&&v.description&&v.trackName)
   const counts={}
   for(const [label,re] of Object.entries(topicTerms))counts[label]=episodes.filter(e=>re.test(e.trackName+' '+e.description.slice(0,label==='linked'?12500:950))).length
   if(episodes.length>=5&&counts.growth>=2)shows.push({id,counts})
   console.log(id,episodes.length,counts.trial,counts.retention,counts.linked)
   await page.waitForTimeout(3100)
  }
  if(shows.length<5)throw Error('Incomplete catalog')
  fs.writeFileSync(path.join(__dirname,'interview-topics.json'),JSON.stringify({asOf:new Date().toISOString().slice(0,10),shows})+'\n')
  console.log('Show index:',shows.length)
 }finally{await browser.close()}
}
build().catch(e=>{console.error(e.message);process.exitCode=1})
