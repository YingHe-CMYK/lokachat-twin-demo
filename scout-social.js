// Social search has two separate jobs: finding leads and authenticating a person's
// public link. A mirror, a similar username, or a search ranking cannot do the latter.
const ScoutSocial=(()=>{
 function xAccount(url){
  try{
   const u=new URL(url)
   if(u.protocol!=='https:'||u.port||u.username||u.password||! /^(?:www\.|mobile\.)?(?:x|twitter)\.com$/i.test(u.hostname))return ''
   const m=u.pathname.match(/^\/([A-Za-z0-9_]{1,15})\/?$/)
   return !m||/^(?:home|i|search|share|status|about|intent|explore|login|settings|help|messages|hashtag|notifications|compose|privacy|tos|jobs|download|safety|signup|followers|following|topics|lists|articles|bookmarks|communities|connect_people|logout|trending|premium|account|notifications)$/i.test(m[1])?'':m[1]
  }catch{return ''}
 }
 const mirror=url=>/^https:\/\/(?:[^/]+\.)?(?:nitter|xitter|twstalker|sotwe|twicopy|twiiit|xcancel|threadreader|twidoom|teapawt)\./i.test(url)
 const full=s=>/^\p{L}[\p{L}\p{M}.'’-]+(?: [\p{L}\p{M}.'’-]+){1,4}$/u.test(s)&&!/\b(?:founder|blog|investors?|chief|about|press|services|company|welcome|meet|team|ceo|enterprise|corporation|podcast|partners?|capital|ventures?|management|group|overview|labs|contact|business|platform|case study)\b/i.test(s)
 const urls=s=>[...s.matchAll(/https:\/\/(?:www\.|mobile\.)?(?:twitter|x)\.com\/[A-Za-z0-9_]{1,15}\/?(?=[)\s\]|?#,]|$)/ig)].map(m=>m[0]).filter(xAccount)
 function seed(page){
  const {title,text,url}=page
  const name=title.split(/ (?:\(@|[|·–—-] |at )|, /)[0].trim()
  if(!full(name))return
  const account=xAccount(url),via=!!account||mirror(url)
  const bio=text.replace(/^Title:.*?(?:Highlights:|Published:.*?Author: [^ ]+ )/,'').slice(0,360)
  const org=bio.match(/(?:\b(?:at|of|for)\s+|@)([A-Z][a-zA-Z0-9.-]{1,35}(?: (?:[A-Z][a-z]+|AI|VC)){0,2})\b/)?.[1]||''
  if(!org&&!via&&!/founder|scientist|researcher|partner|investor/i.test(bio))return
  return {name,url,via:via?'social':'web',org,headline:bio.split(/Joined |Followers|Details|[.!?] /)[0].slice(0,130),place:'',text:bio,jobs:[]}
 }
 const bad=Symbol('ambiguous account')
 const organization=(s,norm)=>norm(s).replace(/(?: (?:inc|llc|ltd|limited|corp|corporation|gmbh|plc|co))+$/,'').trim()
 const mention=(s,v)=>!!v&&(' '+s+' ').includes(' '+v+' ')
 function current(s,org,norm){
  const text=norm(s)
  if(!mention(text,org))return false
  const before=(' '+text+' ').split(' '+org+' ')[0].slice(-72)
  return !/\b(?:ex|formerly|former|previously|left|past|alumnus|until|prior to)\b/.test(before)
 }
 function vote(handle,source,method,org,norm){
  const h=String(handle||'').replace(/^@/,'').toLowerCase()
  if(!h||xAccount('https://x.com/'+h)!==h||norm(h).replace(/ /g,'')===org.replace(/ /g,'')||/support$|careers$|^team_/i.test(h))return
  return {handle:h,url:'https://x.com/'+h,source,method}
 }
 function combine(items){
  const votes=items.filter(Boolean)
  if(!votes.length||votes.includes(bad)||new Set(votes.map(v=>v.handle)).size!==1)return null
  return votes.find(v=>v.method==='github'||v.method==='wikidata')||votes.find(v=>v.method==='paired')||votes[0]
 }
 const liSlug=s=>String(s||'').match(/^https:\/\/(?:[a-z]+\.)?linkedin\.com\/in\/([^/?#\s)]+)\/?(?:[?#].*)?$/i)?.[1]?.toLowerCase()
 function references(x,records,norm){
  const name=norm(x.name),org=organization(x.org,norm),li=liSlug(x.li)||liSlug(x.url)
  if(!name||!org||x.conflict)return []
  const votes=[]
  for(const r of records){
   const text=r.text||'',subject=norm(String(r.title||'').split(/\s+(?:[|·–—-]|at\b|is\b)|\s*[(,:@]/i)[0])
   if(!/^https:\/\//i.test(r.url)||mirror(r.url)||/email finder|phone number|contact info|email address/i.test(r.title))continue
   const self=li&&liSlug(r.url)===li
   if(!self&&subject!==name)continue
   const intro=text.slice(0,850)
   if(!mention(norm(intro),name)||!current(intro,org,norm))continue
   const direct=xAccount(r.url)
   if(!direct&&/^https:\/\/(?:[^/]+\.)?(?:x|twitter)\.com\//i.test(r.url))continue
   const handles=new Set([direct,...urls(text).map(xAccount)].filter(Boolean).map(h=>h.toLowerCase()))
   if(handles.size!==1){
    if(handles.size>1&&(self||direct))votes.push(bad)
    continue
   }
   const h=[...handles][0],surname=name.split(' ').at(-1)
   const profiles=[...text.matchAll(/https:\/\/(?:[a-z]+\.)?linkedin\.com\/in\/([^/?#\s),\]|]+)/ig)].map(m=>m[1].toLowerCase())
   if(li&&profiles.some(p=>p!==li))continue
   const linked=li&&profiles.includes(li)
   if(!self&&!direct&&!linked&&!(surname.length>=4&&norm(h).replace(/ /g,'').includes(surname)))continue
   votes.push(vote(h,r.url,self||direct?'linked':linked?'paired':'reference',org,norm))
  }
  return votes.filter(Boolean)
 }
 function attached(x,records,norm){return combine(references(x,records,norm))}
 // Only fixed public APIs are fetched. Index hits identify possible users, never their X handles by analogy.
 async function github(x,o,read,org,records){
  const {norm}=o,base='https://api.github.com/',name=norm(x.name)
  const login=s=>String(s||'').match(/^https:\/\/github\.com\/([a-z0-9-]{1,39})\/?$/i)?.[1]
  let ids=[...new Set(records.filter(r=>mention(norm(r.title),name)).map(r=>login(r.url)).filter(Boolean))]
  if(!ids.length){
   const query=new URLSearchParams({q:'"'+x.name+'" in:fullname',per_page:'2'})
   const result=await read(base+'search/users?'+query)
   ids=(result.items||[]).filter(r=>r.type==='User').map(r=>login(r.html_url)).filter(Boolean)
  }
  const users=await Promise.all(ids.slice(0,2).map(id=>read(base+'users/'+id)))
  const matches=users.filter((r,i)=>r?.type==='User'&&login(r.html_url)?.toLowerCase()===ids[i].toLowerCase()&&
   (!r.login||String(r.login).toLowerCase()===ids[i].toLowerCase())&&norm(r.name)===name&&
   (organization(r.company,norm)===org||current(r.bio,org,norm)&&/\b(?:founder|CEO|CTO|at|of|building|partner|engineer|lead|creator|researcher)\b|@/i.test(r.bio)))
  if(matches.length>1)return [bad]
  if(!matches.length)return []
  const r=matches[0],blog=xAccount(String(r.blog||'').replace(/^http:\/\//i,'https://'))
  return [r.twitter_username,blog].map(h=>vote(h,r.html_url,'github',org,norm)).filter(Boolean)
 }
 async function wikidata(x,o,read,org){
  const {norm}=o,name=norm(x.name)
  const api=params=>read('https://www.wikidata.org/w/api.php?'+new URLSearchParams({...params,format:'json',origin:'*'}))
  const entities=async(ids,props)=>Object.values((await api({action:'wbgetentities',ids:ids.join('|'),props,languages:'en'})).entities||{})
  const result=await api({action:'wbsearchentities',search:x.name,language:'en',type:'item',limit:'4'})
  const ids=(result.search||[]).filter(v=>/^Q\d+$/.test(v.id)&&norm(v.label)===name).map(v=>v.id)
  if(!ids.length)return []
  const values=(item,key)=>(item.claims?.[key]||[]).filter(c=>{
   const start=c.qualifiers?.P580?.[0]?.datavalue?.value?.time
   return c.rank!=='deprecated'&&!c.qualifiers?.P582&&(!start||start.slice(1,11)<=new Date().toISOString().slice(0,10))
  }).map(c=>c.mainsnak?.datavalue?.value).filter(Boolean)
  const people=(await entities(ids,'labels|descriptions|claims')).filter(v=>norm(v.labels?.en?.value)===name&&values(v,'P31').some(c=>c.id==='Q5')&&!values(v,'P570').length)
  if(!people.some(v=>values(v,'P2002').length))return []
  const employers=v=>values(v,'P108').map(c=>c.id).filter(id=>/^Q\d+$/.test(id))
  const qids=[...new Set(people.flatMap(employers))].slice(0,12)
  const orgs=qids.length?(await entities(qids,'labels')).filter(v=>organization(v.labels?.en?.value,norm)===org).map(v=>v.id):[]
  const matches=people.filter(v=>employers(v).some(id=>orgs.includes(id))||current(v.descriptions?.en?.value,org,norm))
  if(matches.length>1)return [bad]
  if(!matches.length)return []
  const person=matches[0]
  return values(person,'P2002').map(h=>vote(h,'https://www.wikidata.org/wiki/'+person.id+'#P2002','wikidata',org,norm)).filter(Boolean)
 }
 async function enrich(x,o,all=[]){
  const {exa,norm,tool,get}=o,org=organization(x.org,norm)
  if(!x.confirmed||x.conflict||!full(x.name)||org.length<2||/^(?:ai|vc|inc|company|unknown|self employed|university|fund|stealth|independent|founder)$/.test(org))return null
  const cached=references(x,all,norm)
  if(cached.length&&!combine(cached)){x.accountConflict=true;return null}
  const deadline=Date.now()+6000
  async function read(url){
   const budget=deadline-Date.now()
   if(budget<=0)throw Error('timeout')
   return (await get(url,{},Math.min(3600,budget))).json()
  }
  const [pages,gh,wd]=await Promise.all([
   cached.some(v=>v.method==='paired'||v.method==='linked')?[]:
    exa('contact','"'+x.name+'" '+x.org+' ("twitter.com" OR "x.com") Twitter personal profile social links',
     'Find a named professional biography with an explicit personal x.com or twitter.com link. Preserve the linked profile URL. Do not infer handles or return contact brokers.'),
   tool('contact','GitHub',()=>github(x,o,read,org,all),[]),
   tool('contact','Wikidata',()=>wikidata(x,o,read,org),[])
  ])
  const votes=[...cached,...references(x,pages,norm),...gh,...wd].filter(Boolean)
  const social=combine(votes)
  if(votes.length&&!social)x.accountConflict=true
  // Preserve the checked developer profile independently of vote ordering.
  const author=social&&gh.find(g=>g?.method==='github'&&g.handle===social.handle)
  if(author)x.developerProof=author.source
  return social
 }
 // Bound evidence to one actor before testing the task. A related title or
 // another guest's clause can nominate a page, but cannot establish credit.
 function creditClause(text){
  return text.split(/(?<=[.!?])\s+|[;•]|\s+(?:while|whereas|but|although|with help from|alongside|together with|in contrast to)\s+|(?:,\s*|\s+(?:and|or|as|that|when|then|with)\s+)(?=(?:(?:and|or)\s+)?(?:\p{Lu}[\p{L}’'-]+\s+(?:\p{Lu}[\p{L}’'-]+|is\b|was\b|built\b|has\b|created\b|developed\b|launched\b|runs\b|led\b|makes\b)|(?:he|she|they|another|someone|a different|the other|his colleague|her colleague|their colleague)\b))/u)[0].trimEnd()
 }
 return {xAccount,mirror,attached,seed,enrich,full,creditClause}
})()
