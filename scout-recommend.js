// The home feed uses public snapshots, separate from on-demand web discovery.
// The local model can interpret a brief. It never creates a person or a claim.
const ScoutRecommend=(()=>{
 const roles={founder:'Founder',investor:'Investor',engineer:'Engineer',growth:'Growth lead',researcher:'Researcher'}
 const goals={fundraise:'Raise capital',source:'Find founders',build:'Build a product',sell:'Customer acquisition',peers:'Meet peers'}
 const fields={marketplace:'Marketplaces',voice:'Voice AI',developer:'Developer tools',sales:'Sales tech',health:'Healthcare',finance:'Fintech',education:'Education'}
 const signals={
  marketplace:/transaction platforms|\bmarketplaces?\b|two.sided|trading platform|exchanges?\b|交易所|交易平台|双边市场/i,
  voice:/\bvoice\b|speech|dictation|audio|语音|声音/i,
  developer:/developer(?:s| tools?)?|coding agents?|open[ -]source|\b(?:API|infra|SDK)\b|开发者|开源|基础设施/i,
  sales:/\bsales\b|prospect(?:ing|s)?\b|outbound|lead generation|customer acquisition|销售|获客/i,
  health:/\b(?:health(?:care)?|medical|clinic(?:al)?|patients?|doctors?)\b|医疗|临床/i,
  finance:/\b(?:fintech|payments?|banking|financial|lending|insurance)\b|金融|保险|支付/i,
  education:/\b(?:education|edtech|learning|tutors?|schools?)\b|教育|学习/i
 }
 const store='loka.people.preference.v1'
 const sanitize=v=>Object.fromEntries(Object.entries({role:roles,goal:goals,field:fields}).filter(([k,list])=>Object.hasOwn(list,v?.[k])).map(([k])=>[k,v[k]]))
 let profile={},recent={},catalog
 try{profile=sanitize(JSON.parse(localStorage.getItem(store)))}catch{}
 function save(pref){
  profile=sanitize(pref)
  recent={}
  try{if(Object.keys(profile).length)localStorage.setItem(store,JSON.stringify(profile));else localStorage.removeItem(store)}catch{}
 }
 function infer(text){
  const role=/\b(?:venture partner|fund manager|general partner|investor|venture capitalist)\b|投资人|基金经理/i.test(text)&&!/find|meet|looking for (?:an? )?investor|找投资人/i.test(text)?'investor':/\b(?:founder|co-founder|CEO)\b|创始人|创业者/i.test(text)?'founder':/\b(?:investor|venture partner|fund manager|VC)\b|投资人|基金经理/i.test(text)?'investor':/engineer|developer|CTO|工程师|程序员/i.test(text)?'engineer':/growth|marketing|sales lead|增长|营销/i.test(text)?'growth':/research|scientist|研究/i.test(text)?'researcher':null
  const goal=/founders? to back|founders? to invest in|looking to invest|looking for (?:[\w -]* )?founders?\b|寻找创始人|投资项目|想投(?:资)?[^。]{0,15}团队/i.test(text)?'source':/fundrais|rais(?:e|ing) (?:a|my|our|capital|money|funding)|seed round|find (?:seed )?investors|融资|融种子轮|找投资人/i.test(text)?'fundraise':/invest(?:ing)? in|source deals|to back|find (?:\w+ )?founders|找项目|寻找创始人/i.test(text)?'source':/find customers|customer acquisition|outbound sales|获客/i.test(text)?'sell':null
  const field=Object.keys(fields).find(k=>signals[k].test(text))
  return sanitize({field,goal,role})
 }
 async function interpret(text,signal){
  const fallback=infer(text)
  if(location.hostname==='127.0.0.1'&&document.querySelector('meta[name="scout-local-profile"]')){
   try{
    const r=await fetch('/api/scout/profile',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({input:text.slice(0,650)}),signal})
    if(r.ok){
     const answer=sanitize(await r.json())
     // "A venture partner looking for founders to back" describes the investor,
     // not a fundraising founder. Never invert a stated goal on model advice.
     const resolved={...fallback,...answer}
     if(fallback.goal)resolved.goal=fallback.goal
     if(resolved.role==='investor'&&resolved.goal==='fundraise'&&fallback.goal!=='fundraise')resolved.goal='source'
     if(Object.keys(resolved).length)return resolved
    }
   }catch(e){if(signal.aborted)throw e}
  }
  return fallback
 }
 function remember(text){
  const {field,goal}=infer(text)
  recent=sanitize({field,goal})
 }
 function collections(){
  const lists=window.ScoutRoster.map((row,i)=>{
   const field=['marketplace','voice','developer','sales','research'][i]
   return {title:row.title,key:field,people:row.people.map(p=>({...p,field}))}
  })
  const seed=window.TwinPeopleCollections.find(c=>c.id==='seed-investors')
  const people=seed.entries.map(({rank,name,focus})=>{
   const {person:p,site}=window.TwinInvestorContacts[rank]
   return {name:p.name,role:p.role,photo:p.avatar,crop:p.avatarCrop,company:name,linkedin:p.linkedin,
    source:p.evidence||p.profile,website:site,description:p.reason,investor:true,focus:focus.map(f=>f.label)}
  })
  lists.splice(1,0,{title:'Pre-seed & seed investors',key:'capital',people})
  return lists
 }
 // Expand beyond featured lists for specific professional interests. Require an
 // individual profile, a matching company record and a readable source.
 async function professionals(){
  if(!catalog)catalog=Promise.all(['directory.json','profiles.json'].map(path=>fetch(path).then(r=>r.json()))).then(([directory,profiles])=>{
   const companies=new Map(directory.projects.map(p=>[p.domain,p]))
   const pool=[]
   for(const [key,bio] of Object.entries(profiles)){
    const [domain,name]=key.split('|'),co=companies.get(domain)
    if(!name||!co?.founder?.split(',').some(n=>n.trim()===name)||!bio.title||!bio.photo||!PeopleScout.profileURL(bio.linkedin_url)||!co.founder_source?.startsWith('https://www.ycombinator.com/companies/'))continue
    const description=decode(co.description).replace(/\s+/g,' ').trim()
    if(description.length<25||!/[a-z]{3}/.test(description)||/[一-鿿]|https?:|@|…|\.{3}|[<>]/.test(description+name+co.name))continue
    pool.push({name,role:bio.title.replace('Founder/','Founder & '),company:co.name,description,source:co.founder_source,website:co.url,photo:'portraits/'+bio.photo+'.jpg',linkedin:bio.linkedin_url,extra:true})
   }
   return pool
  }).catch(()=>{catalog=null;return []})
  return catalog
 }
 const network=p=>ScoutConnections.match(p.linkedin,p.company,p.name)
 const matches=(field,p)=>!!field&&(field===p.field||signals[field]?.test(p.description+' '+(p.focus||[]).join(' ')))
 function rank(lists,extras=[]){
  const prefs={...profile,...recent}
  const {role,field,goal}=prefs
  const finance=goal==='fundraise'||(!goal&&!field&&role==='founder')
  const topic=field||({engineer:'developer',researcher:'research',growth:'sales'}[role])||({build:'developer',sell:'sales'}[goal])
  const profiles=lists.flatMap((list,i)=>list.people.map((p,j)=>({...p,order:j*lists.length+i})))
  const sources=new Set(profiles.map(p=>PeopleScout.profileURL(p.linkedin)))
  const pool=profiles.concat(extras.filter(p=>matches(topic,p)&&!sources.has(PeopleScout.profileURL(p.linkedin))))
  const ranked=pool.map(p=>{
   const fit=matches(topic,p),networkPath=network(p)
   // Work fit and purpose outweigh network proximity. Never label a colleague
   // a mutual contact, or use the existence of a contact as proof of work.
   let score=fit?60:0
   if(finance)score+=p.investor?85:0
   else if(p.investor)score-=goal||role||topic?90:4
   if(topic&&p.field===topic)score+=8
   if(p.investor&&fit&&signals[topic]?.test(p.description))score+=12
   if(topic&&p.field===topic&&p.prior)score+=3
   if(role==='investor'&&!goal&&!topic&&!p.prior&&!p.investor)score+=5
   if(!p.extra)score+=4
   if(networkPath.direct)score-=7
   else if(networkPath.via)score+=3
   const focus=fields[topic]||'research'
   let why=''
   if(p.investor&&finance){
    why=fit?`${p.company} has a public record in ${focus.toLowerCase()}. Check the firm’s focus and this partner’s role before pitching.`:
     `${p.company} appears in the early-stage investor list.${topic?' A sector match is still unconfirmed.':''}`
   }else if(fit){
    why=p.prior?`The founder’s public bio describes firsthand experience in ${focus.toLowerCase()}.`:
     `${p.company} works in ${focus.toLowerCase()}. The public company record names ${p.name} as a founder.`
   }else if(role==='investor'||goal==='source')why=`${p.name} is a listed founder at ${p.company}. Check whether the team is currently raising before making an approach.`
   return {...p,score,why}
  }).sort((a,b)=>b.score-a.score||(a.order??999)-(b.order??999))
  const seen=new Set()
  return ranked.filter(p=>{
   const k=PeopleScout.profileURL(p.linkedin).toLowerCase()
   if(!k||seen.has(k)||seen.has(p.company))return false
   seen.add(k);seen.add(p.company);return true
  })
 }
 return {roles,fields,goals,network,collections,professionals,rank,save,remember,interpret,infer,
  get profile(){return {...profile}},get recent(){return {...recent}}}
})()
