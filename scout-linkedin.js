// Public index only. No cookies, LinkedIn account access, direct scraping or URL construction.
const LinkedInScout=(()=>{
function profileURL(url){
 try{
  const u=new URL(url)
  if(u.protocol!=='https:'||u.port||u.username||u.password||!/^(?:www\.|[a-z]{2}\.)?linkedin\.com$/.test(u.hostname)||!/^\/in\/[A-Za-z0-9%_.~-]+\/?$/.test(u.pathname)||/%2f|%5c/i.test(u.pathname))return ''
  return 'https://www.linkedin.com'+u.pathname.replace(/\/$/,'')
 }catch{return ''}
}
const unmark=v=>v.replace(/\[([^\]]+)\]\([^)]*\)/g,'$1').replace(/^#+\s*/,'').replace(/\*+/g,'').trim()
function parse(x){
 const url=profileURL(x.url)
 if(!url)return null
 const name=unmark(x.title.split(/ [|–—] | - LinkedIn/i)[0]).replace(/, .*/,'').replace(/^[^\p{L}]+/u,'').trim()
 if(!name||name.length>75||!/\p{L}/u.test(name)||/[<>{}@]|linkedin|company page/i.test(name))return null
 const lines=x.lines.slice(x.lines.findIndex(x=>/^Highlights:/.test(x))+1)
 const headline=lines.filter(l=>!l.startsWith('#')&&!/^(Title|URL|Author|Published):|connections|followers/i.test(l)).slice(0,2).map(unmark)
 const jobs=lines.filter(l=>l.startsWith('### ')&&/\(Current\)/i.test(l)).map(l=>unmark(l).replace(/ *\(Current\).*$/i,''))
 const org=jobs[0]?.split(' - ').at(-1)||''
 const stripped=x.text.split(/(?:Total Experience|Experience:|Department:)/i)[0]
 return {url,name,headline:headline[0]?.slice(0,165)||'',place:headline[1]?.slice(0,76)||'',jobs,org,text:stripped.slice(0,850)+' '+jobs.join(' ')+' '+x.text.slice(0,1750)}
}
const roles=[
 [/\bceo\b|chief executive/i,/\bceo\b|chief executive/i],
 [/\bcto\b|chief techn(?:ology|ical)/i,/\bcto\b|chief techn(?:ology|ical)/i],
 [/\bcoo\b|chief operating/i,/\bcoo\b|chief operating/i],
 [/chief of staff/i,/chief of staff/i],
 [/founder|founded|founding/i,/founder|founded|founding/i],
 [/research scientist/i,/research scientist/i],
 [/head of product/i,/head of product/i],
 [/\bexecutives?\b/i,/\b(?:ceo|cto|cfo|coo|cpo|chief|president|vp|executive)\b/i]
]
async function search(o){
 const {b,q,log,signal,exa,decide,organization,norm,tidy,hits,match,terms,host,root,progress,started}=o
 const objective='Public LinkedIn individual member profile URLs only. Match the current workplace, role, relevant work and geographical scope. Exclude company pages and articles.'
 const input=b.topic
 const ms=()=>Math.round(performance.now()-started)
 const onePass=input?exa('people','category:people '+input,objective).then(pages=>({pages,ms:ms()})).catch(()=>({pages:[],ms:ms()})):Promise.resolve({pages:[],ms:0})
 const p=input?await decide('plan','criteria',{topic:input}):{}
 const clean=x=>!x||/^(?:yes|no|none|unknown|[{}])$/i.test(x)?'':tidy(x).slice(0,105)
 const org=match(input,p.org)&&!/\b(company|startup|business|firm|team)$/i.test(p.org)?clean(p.org):''
 const name=match(input,p.name)?clean(p.name):''
 const role=clean(p.role)||(/创始人|创业者|创办人|创立者/.test(input)?'founder':/管理团队|高管|决策层/.test(input)?'executive':''),region=clean(p.region),must=clean(p.must)
 const topic=clean(p.topic)||input
 const ctx={topic,role,org,name,region,must}
 const query=[...new Set([name,org,role,region,must,topic].filter(Boolean))].join(' ').slice(0,164)
 const checks=roles.filter(([r])=>r.test(role+' '+input)).map(x=>x[1])
 // Separate the target's job from a proposed conversation topic.
 const techLead=/技术.{0,5}(?:负责|联合创始|合伙)|负责技术|lead(?:s|ing)? (?:the )?technical|technical (?:co-?founder|lead|strategy)|head of engineering/i.test(input)
 if(techLead)checks.push(/\bcto\b|chief tech|technical|engineering|technology|architect/i)
 const descriptor=input.match(/,\s*(?:the|an?)\s+([^,]{3,58}?)\s+(?:company|business|startup|firm)\b/i)?.[1]||''
 const targetWords=terms(descriptor).filter(t=>t.length>2)
 const matchOrg=(text,v)=>!!v&&(' '+norm(text)+' ').includes(' '+norm(v)+' ')
 const signalTerms=terms(must).filter(w=>!terms(role+' '+org+' '+region).includes(w)&&w.length>2)
 const employerKey=s=>norm(s).replace(/ (?:llc|ltd|gmbh|inc|corp|limited|plc|co|com)$/,'').replace(/ /g,'')
 const sameCompany=(v,s)=>employerKey(v)===employerKey(s)
 const assess=x=>{
  const bio=[x.headline,...x.jobs].join(' · ')
  const orgOk=!org||matchOrg(bio,org)
  const nameOk=!name||norm(name)===norm(x.name)
  const roleOk=checks.length?checks.every(r=>r.test(bio)):!role||hits(bio,role)>=Math.min(1,terms(role).length)
  const regionOk=!region||match(x.place+' '+x.text,region)
  const relevant=hits(x.text,must||topic)
  const productOk=targetWords.length?hits(x.text,targetWords.join(' '))>0:org||!signalTerms.length||relevant>=Math.min(2,signalTerms.length)
  const eligible=!!(orgOk&&nameOk&&roleOk&&regionOk&&productOk&&!b.verify&&!b.letter&&(!org||!x.jobs.length||x.jobs.some(j=>sameCompany(j.split(' - ').at(-1),org)&&checks.every(r=>r.test(j)))))
  const score=Number(eligible)*30+Number(orgOk)*7+Number(roleOk)*5+Number(regionOk)*3+Math.min(6,relevant)+Number(nameOk)*2
  const jobs=org?[...x.jobs].sort((a,b)=>Number(sameCompany(b.split(' - ').at(-1),org))-Number(sameCompany(a.split(' - ').at(-1),org))):x.jobs
  return {...x,jobs,score,eligible,orgOk,roleOk,regionOk,productOk:!!productOk,nameOk}
 }
 const [baseline,focused,publicWork,authority]=await Promise.all([
   onePass,query?exa('people',(!org&&b.cn?'category:people ':'site:linkedin.com/in/ ')+query,objective):[],
   query?exa('work',[org,role,must||topic,region,'official leadership team founder bio'].filter(Boolean).join(' '),'Find public first-party team and project pages identifying the professional by name, current job and work. Exclude directories and contact brokers.'):[],
   b.verify&&b.domain?organization(ctx):null
 ])
 const filter=pages=>pages.map(parse).filter(Boolean)
 const base=filter(baseline.pages)
 const index=new Map()
 function merge(pages){
   for(const r of filter(pages)){
    const v=assess(r),k=r.url.toLowerCase()
    if(!index.has(k)||index.get(k).score<v.score)index.set(k,v)
   }
 }
 merge(baseline.pages);merge(focused)
 const sorted=()=>[...index.values()].sort((a,b)=>b.score-a.score)
 const domainOK=x=>!/(?:email.{0,12}phone|phone.{0,12}email|email address|contact info|email finder|phone number|email and contact)/i.test(x.title)&&!/(?:^|\.)(?:linkedin\.com|rocketreach\.co|zoominfo\.com|contactout\.com|theorg\.com|facebook\.com|signalhire\.com|apollo\.io|leadiq\.com|crunchbase\.com|exa\.ai|wiza\.co|linkedin\.cn|pinterest\.com|lusha\.com|clay\.com|pitchbook\.com|lead411\.com|village\.ai|aeroleads\.com|adapt\.io|instagram\.com)$/.test(host(x.url))
 const sources=publicWork.filter(domainOK)
 const exact=(s,n)=>(' '+norm(s)+' ').includes(' '+norm(n)+' ')
 if(!sorted().some(x=>x.eligible)&&sources.length&&!b.verify&&input){
   const hint=await decide('work','discover',ctx,sources.map(x=>x.text))
   if(hint.name&&sources.some(s=>exact(s.text,hint.name)))merge(await exa('people','category:people '+[hint.name,org||hint.org,role].filter(Boolean).join(' '),objective))
 }
 const people=sorted(),top=people.filter(x=>x.nameOk&&x.orgOk&&x.roleOk&&x.productOk).slice(0,4)
 const seek=top.filter(x=>x.eligible).slice(0,2)
 const ask=async x=>{
  const employer=org||x.org
  const extra=await exa('identity','"'+x.name+'" '+employer+' '+role+' '+(must||'')+' official bio current team', 'Look for an organization or independent professional publication that explicitly confirms this exact name, organization, role and work. Avoid social media and scraped data brokers.')
  const records=[...sources,...extra.filter(domainOK)]
  const evaluate=items=>items.filter(s=>exact(s.text,x.name)&&(!employer||matchOrg(s.text,employer))).flatMap(s=>{
   // The first mention may only be the byline. Check each occurrence of the
   // complete name in its own context, including biographies below the article.
   const text=' '+norm(s.text)+' ',key=' '+norm(x.name)+' ',spans=[]
   for(let i=text.indexOf(key);i!==-1&&spans.length<15;i=text.indexOf(key,i+key.length-1)){
    spans.push(text.slice(Math.max(0,i-130),i+key.length+170))
   }
   return spans.map(near=>{
   const direct=!!employer&&norm(host(s.url).split('.')[0])===norm(employer).replace(/ /g,'')
   const titleOK=checks.length?checks.every(r=>r.test(near)):!role||hits(near,role)>0
   const specific=targetWords.length?hits(s.text,targetWords.join(' '))>0:!!org||!signalTerms.length||hits(s.text,must)>=Math.min(signalTerms.length,2)
   const stale=/\b(former|ex|previously|no longer|retired|stepped down|resigned|has left)\b.{0,42}(?:ceo|cto|chief|president)|\b(?:shut down|ceased operations|company closed|discontinued operations|closed its doors)\b/i.test(near)
   return {title:s.title,url:s.url,excerpt:near,stale,direct,titleOK,specific,weight:5*Number(direct)+4*Number(titleOK)+Number(specific)}
   })
  }).sort((a,b)=>b.weight-a.weight)
  let confirmed=evaluate(records)
  if(!org&&employer&&role&&!confirmed.some(c=>c.titleOK&&c.specific&&!c.stale)){
   const targeted=await exa('identity','"'+x.name+'" "'+role+'" '+employer, 'Find first-party evidence naming this person and the specified role together. Include interviews and company announcements.')
   confirmed=confirmed.concat(evaluate(targeted.filter(domainOK)))
  }
  const proof=confirmed.find(x=>x.titleOK&&x.specific&&!x.stale)
  const conflict=confirmed.some(x=>x.stale&&x.direct)||(!proof&&confirmed.some(x=>x.stale))
  return {...x,proof:proof||confirmed[0],supported:!!proof&&!conflict,conflict}
 }
 const review=records=>decide('identity','vet',{...ctx,topic:[input,query].join(' ').slice(0,176)},records)
 const checkedPromise=Promise.all(seek.map(ask))
 // With no employer, let the specialist see independent evidence of the product,
 // not just titles. With an explicit employer, the checks can run in parallel.
 const verdict=!top.length?{}:org?review(top.map(x=>[x.name,x.jobs.join(' | '),x.place,x.headline,x.text].join(' · '))):
  checkedPromise.then(rows=>rows.length?review(rows.map(x=>[x.name,x.jobs.join(' | '),x.place,x.headline,x.proof?.excerpt,x.text].filter(Boolean).join(' · '))):{})
 const [judgment,checked]=await Promise.all([verdict,checkedPromise])
 if(signal.aborted)throw signal.reason
 const winner=(org?top:checked)[Number(judgment.index)]
 const verified=checked.filter(x=>x.supported)
 const group=/\b(executives|researchers|employees|scientists|founders|members|list all)\b|所有|几位|多位|团队成员|管理团队|高管们/i.test(input)
 const multiple=!group&&!!org&&(verified.length>1||verified.some(x=>/\bco[ -]?ceo\b/i.test(x.jobs.join(' ')+x.headline)))
 const chosen=verified.find(x=>winner?.url===x.url&&norm(judgment.status)==='match')
 const candidates=checked.map(x=>({...x,confirmed:(x===chosen||group&&x.supported&&!!chosen)&&!multiple&&!!input&&!!query&&(!!role||!!org||!!must||!!name)}))
 candidates.sort((a,b)=>Number(b.confirmed)-Number(a.confirmed)||Number(b.supported)-Number(a.supported)||b.score-a.score)
 const info=log.filter(x=>x.name==='Exa · web')
 const stats={profiles:people.length,reviewed:checked.length,confirmed:candidates.filter(x=>x.confirmed).length,baseline:base.slice(0,3).map(x=>({name:x.name,url:x.url})),baselineMs:baseline.ms}
 const reason=b.verify||b.letter?'invitation':multiple?'multiple':checked.some(x=>x.conflict)?'conflict':!people.length&&info.some(x=>['limited','unavailable'].includes(x.status))?'offline':!candidates.length?'mismatch':!chosen?'missing':'ok'
 return {mode:'linkedin',ctx,b,judgment,org:authority,stats,candidates,reason,log,ms:ms(),evidence:sources.slice(0,3)}
}
return {search,profileURL,parse}
})()
