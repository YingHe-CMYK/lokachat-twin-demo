// Reverse lookup for two named software creations. Registry maintainers, a
// matching login and ordinary code contributions do not establish authorship.
const ScoutBuilders=(()=>{
 const key=s=>String(s||'').toLowerCase().replace(/[._-]+/g,'-')
 const unique=values=>[...new Set(values.filter(Boolean))]
 const person=s=>!!s&&s.length<72&&ScoutSocial.full(s)&&!/\b(?:team|foundation|contributors?|authors?|maintainers?|developers?|community|organization|project|software|inc|llc|ltd)\b/i.test(s)
 const account=s=>typeof s==='string'&&/^[a-z0-9_]{1,15}$/i.test(s)&&ScoutSocial.xAccount('https://x.com/'+s)?s.toLowerCase():''
 const clean=s=>String(s||'').replace(/\s+/g,' ').trim()
 const api='https://en.wikipedia.org/w/api.php?'
 function intent(input){
  const text=clean(input).replace(/[\x60“”"']/g,'')
  const match=text.match(/(?:\b(?:creators? of|authors? of|(?:co[- ]?)?(?:created|developed|authored|wrote|built))|(?:创建|创作|打造|开发|编写|写出)(?:了|过)?|(?:找|查找))\s*(?:both\s+)?([a-z\d][a-z\d._-]{0,63})\s*(?:、|和|与|及|跟|and\b|&|以及|,?\s*who\s+also\b)\s*(?:(?:也|还)?(?:共同|联合)?(?:创建|创作|开发|编写)(?:了|过)?|(?:also\s+)?(?:co[- ]?)?(?:created|authored|built|wrote|developed)\s+)?\s*([a-z\d][a-z\d._-]{0,63})/i)
  if(!match||!/创(?:建|作)|编写|开发|打造|写出|作者|\b(?:creators?|authors?|wrote|built|created|authored|developed)\b/i.test(text))return null
  const products=match.slice(1).map(s=>s.replace(/\.+$/,''))
  if(products.some(s=>s.length<2||/^(?:the|an|and|new|of|who|with|both|also|project|app|tool|software|products?|services?|teams?|developers?)$/i.test(s))||key(products[0])===key(products[1]))return null
  return {products,requireX:/\b(?:X|Twitter)\b|推特/i.test(text)}
 }
 function repository(url,product){
  const m=String(url||'').match(/^https:\/\/github\.com\/([a-z\d][a-z\d-]{0,38})\/([a-z\d_.-]+)(?:[/?#]|$)/i)
  return m&&key(m[2].replace(/\.git$/,''))===key(product)?m[1]:''
 }
 function names(info){
  // Strip mailbox details at the point of reading. Never emit author emails.
  const label=String(info.author||'').split(/[,;&]/).map(s=>s.split('<')[0].trim())
  const values=Array.from(String(info.author_email||'').matchAll(/(?:^|,)\s*"?([^<>,@"]+?)"?\s*</g),m=>m[1].trim())
  return unique([...label,...values].filter(person))
 }
 async function registry(product,read){
  const base='https://pypi.org/pypi/'+key(product)+'/'
  const data=await read(base+'json')
  if(key(data.info?.name)!==key(product))return null
  const first=Object.entries(data.releases||{}).filter(([v,files])=>/^[a-z\d._+-]{1,42}$/i.test(v)&&files[0]?.upload_time)
   .sort((a,b)=>a[1][0].upload_time.localeCompare(b[1][0].upload_time))[0]?.[0]
  const describe=(info,url)=>({names:names(info),owners:unique(Object.values(info.project_urls||{}).map(s=>repository(s,product))),
   summary:clean(info.summary).slice(0,135),title:product+' · PyPI '+info.version,url})
  const latest=describe(data.info,base+'json')
  if(first&&latest.names.length&&first!==data.info.version){
   const url=base+first+'/json'
   const initial=await read(url)
   if(key(initial.info?.name)===key(product)&&initial.info.version===first)return {latest,first:describe(initial.info,url)}
  }
  return {latest}
 }
 async function encyclopedia(products,read){
  const titles=products.flatMap(p=>[p,p+' (software)',p+' (web framework)',p+' (programming language)'])
  const data=await read(api+new URLSearchParams({action:'query',titles:titles.join('|'),redirects:'1',prop:'revisions',rvslots:'main',rvsection:'0',rvprop:'content',format:'json',formatversion:'2',origin:'*'}))
  return products.map(p=>{
   const pages=(data.query?.pages||[]).flatMap(page=>{
    if(key(page.title?.replace(/ \([^)]*\)$/,''))!==key(p))return []
    const intro=page.revisions?.[0]?.slots?.main?.content||''
    if(!/\{\{\s*Infobox[ _]+(?:software|programming language)/i.test(intro))return []
    const line=intro.match(/^\s*\|\s*(?:original_author|author|designer)\s*=\s*([^\n]+)/im)?.[1]||''
    const authors=line.replace(/<ref\b.*/i,'').replace(/\[\[([^\]]+)\]\]/g,(_,s)=>s.split('|').pop()).split(/,|;|<br\s*\/?>| and /).map(clean).filter(person)
    if(!authors.length)return []
    return [{names:authors,title:page.title+' · Wikipedia',url:'https://en.wikipedia.org/wiki/'+encodeURIComponent(page.title.replace(/ /g,'_'))}]
   })
   return pages.length===1?pages[0]:null
  })
 }

 async function academicProfile(name,products,owners,read,norm){
  const data=await read('https://www.wikidata.org/w/api.php?'+new URLSearchParams({action:'wbgetentities',sites:'enwiki',titles:name,props:'labels|claims',languages:'en',origin:'*',format:'json'}))
  const v=Object.values(data.entities||{})[0],id=v?.id
  if(!/^Q\d+$/.test(id))return null
  const values=p=>(v?.claims?.[p]||[]).filter(c=>c.rank!=='deprecated'&&!c.qualifiers?.P582).map(c=>c.mainsnak?.datavalue?.value).filter(Boolean)
  if(!values('P31').some(c=>c.id==='Q5')||norm(v.labels?.en?.value)!==norm(name))return null
  const handles=unique(values('P2002').map(account))
  if(handles.length!==1)return null
  if(!values('P2037').some(h=>owners.includes(h))){
   const wm=await read(api+new URLSearchParams({action:'query',titles:name,prop:'pageprops|extracts',explaintext:1,exintro:1,origin:'*',format:'json',formatversion:2}))
   const page=wm.query?.pages?.[0]
   if(page?.pageprops?.wikibase_item!==id||!products.some(p=>(' '+norm(page.extract)+' ').includes(' '+norm(p)+' ')))return null
  }
  return {source:'https://www.wikidata.org/wiki/'+id+'#P2002',profile:'https://en.wikipedia.org/wiki/'+encodeURIComponent(name.replace(/ /g,'_')),method:'wikidata',handle:handles[0]}
 }
 // DEV is a first-party developer profile. The registry owner is only a
 // lookup key. Both the linked GitHub identity and full author name must match.
 async function linkedProfile(owner,name,products,read,norm){
  const source='https://dev.to/api/users/by_username?url='+encodeURIComponent(owner)
  const user=await read(source)
  if(user.type_of!=='user'||!user.id||norm(user.name)!==norm(name)||
   String(user.username).toLowerCase()!==owner.toLowerCase()||
   String(user.github_username).toLowerCase()!==owner.toLowerCase())return null
  const handle=account(user.twitter_username)
  if(!handle)return null
  const bio=clean(user.summary)
  const listed=products.every(p=>(' '+norm(bio)+' ').includes(' '+norm(p)+' '))
  return {source,profile:'https://dev.to/'+owner,method:'dev',handle,
   description:listed&&/\b(?:creator of|created|author of)\b/i.test(bio)?bio.split(/\s+/).slice(0,18).join(' '):''}
 }
 // Read the small release manifest, not the entire npm packument. Treat
 // package author credits as leads until actual creation is corroborated.
 async function npm(product,read){
  const slug=product.toLowerCase().replace(/\.js$/,'')
  if(!/^[a-z\d][a-z\d._-]{0,63}$/.test(slug))return null
  const url='https://registry.npmjs.org/'+slug+'/latest'
  const node=await read(url)
  if(node.name!==slug||!node.version)return null
  const name=clean(typeof node.author==='string'?node.author.split(/[<(]/)[0]:node.author?.name)
  const repo=String(node.repository?.url||node.repository||'').match(/^(?:git\+)?https:\/\/github\.com\/([a-z\d-]{1,39})\/[\w.-]+(?:\.git)?$/i)
  if(!person(name)||!repo)return null
  return {name,repo:repo[1],title:product+' · npm',url}
 }
 const current=(item,p)=>(item?.claims?.[p]||[]).filter(c=>c.rank!=='deprecated'&&!c.qualifiers?.P582)
  .map(c=>c.mainsnak?.datavalue?.value).filter(Boolean)
 async function npmBuilder(products,read,norm,tool,ctx){
  async function entities(key){
   const u=new URLSearchParams({action:'wbgetentities',props:'claims|labels|sitelinks',sitefilter:'enwiki',languages:'en',format:'json',origin:'*',...key})
   return Object.values((await read('https://www.wikidata.org/w/api.php?'+u)).entities||{})
  }
  const [packages,items]=await Promise.all([
   Promise.all(products.map(p=>tool('work','npm · '+p,()=>npm(p,read),null))),
   tool('work','Wikidata · software creators',()=>entities({sites:'enwiki',titles:products.join('|')}),[])
  ])
  const available=packages.filter(Boolean)
  if(unique(available.map(p=>norm(p.name))).length>1)return []
  const author=available[0]?.name
  const credits=products.map(p=>items.find(v=>/^Q\d+$/.test(v.id)&&norm(v.sitelinks?.enwiki?.title||v.labels?.en?.value)===norm(p)))
  const creators=credits.map(v=>unique(current(v,'P170').map(c=>c.id).filter(id=>/^Q\d+$/.test(id))))
  const common=creators[0].filter(id=>creators[1].includes(id))
  if(!common.length&&(creators.every(ids=>ids.length)||available.length!==2))return []
  const people=await tool('work','Wikidata · author identity',()=>entities(common.length?{ids:common.slice(0,8).join('|')}:{sites:'enwiki',titles:author}),[])
  const exact=people.filter(v=>(!author||norm(v.labels?.en?.value)===norm(author))&&current(v,'P31').some(c=>c.id==='Q5'))
  if(exact.length!==1)return []
  const human=exact[0],ids=unique(current(human,'P2037').filter(s=>/^[a-z\d][a-z\d-]{0,38}$/i.test(s)))
  const name=human.labels?.en?.value
  if(!person(name)||ctx.name&&norm(name)!==norm(ctx.name))return []
  const dual=common.includes(human.id)
  // P2002 can go stale after a rename. Prefer the developer's explicitly
  // linked social field only after a full-name and work identity check.
  const user=ids.length===1?await tool('x','GitHub · creator profile',()=>read('https://api.github.com/users/'+ids[0]),null):null
  const matched=user?.type==='User'&&user.login===ids[0]&&user.html_url==='https://github.com/'+user.login&&norm(user.name)===norm(name)
  const bio=matched?clean(user.bio):''
  const phrase=bio.match(/\b(?:author|creator|co-creator) of ([^.!?;]{2,140})/i)?.[1]||''
  const aliases=unique([...phrase.matchAll(/@([a-z\d-]{1,39})\b/ig)].map(m=>m[1].toLowerCase()))
  const distinctRepos=unique(available.map(pkg=>pkg.repo.toLowerCase())).length===2
  const authored=packages.every((pkg,i)=>pkg&&(distinctRepos&&aliases.includes(pkg.repo.toLowerCase())||(' '+norm(phrase)+' ').includes(' '+norm(products[i])+' ')))
  if(!dual&&!authored)return []
  const handle=matched&&account(user.twitter_username)
  const blogHandle=matched&&ScoutSocial.xAccount(user.blog)
  const profile=matched?user.html_url:'https://www.wikidata.org/wiki/'+human.id
  const xAccount=handle&&(!blogHandle||blogHandle.toLowerCase()===handle)?
   {handle,method:'github',source:'https://api.github.com/users/'+user.login,url:'https://x.com/'+handle}:null
  const org=products.join(' / '),headline='Developer · '+org
  const links=available.map(({title,url})=>({title,url}))
  if(dual)credits.forEach((v,i)=>links.push({title:products[i]+' · Wikidata P170',url:'https://www.wikidata.org/wiki/'+v.id+'#P170'}))
  if(xAccount)links.push({title:name+' · GitHub',url:xAccount.source})
  const proof={...links.shift(),excerpt:name+' · '+(dual?'Creator':'Author')+' · '+org}
  return [{via:'builder',name,org,headline,jobs:['Developer - '+org],place:'',url:profile,text:headline+' '+proof.excerpt,
   about:proof.excerpt,xAccount,builder:{verified:true,proof,records:links}}]
 }
 async function search(o,brief){
  const {get,norm,tool}=o
  const spec=intent(o.b?.topic||brief.ctx.topic)
  if(!spec)return []
  const {products}=spec
  const deadline=Date.now()+28000
  const read=async url=>{
   const left=deadline-Date.now()
   if(left<1)throw Error('timeout')
   const response=await get(url,{},Math.min(10000,left))
   return response.json()
  }
  if(/前端|打包工具|\b(?:npm|javascript|typescript|front[- ]?end|node\.?js)\b|\.js\b/i.test(o.b?.topic||brief.ctx.topic))return npmBuilder(products,read,norm,tool,brief.ctx)
  const [wiki,...pairs]=await Promise.all([
   tool('work','Wikipedia · software authors',()=>encyclopedia(products,read),[]),
   ...products.map(p=>tool('work','PyPI · '+p,()=>registry(p,read),null))
  ])
  const credits=products.map((_,i)=>wiki[i]||pairs[i]?.first)
  if(credits.some(r=>!r?.names?.length))return npmBuilder(products,read,norm,tool,brief.ctx)
  const shared=credits[0].names.filter(name=>credits[1].names.some(n=>norm(n)===norm(name)))
  if(shared.length!==1)return []
  const name=shared[0]
  if(brief.ctx.name&&norm(name)!==norm(brief.ctx.name))return []
  const owners=unique(pairs.flatMap(pair=>(pair?.first?.owners||[]).concat(pair?.latest?.owners||[])))
   .filter(owner=>!products.some(p=>key(owner)===key(p))).slice(0,2)
  const accounts=(await Promise.all([
   tool('x','Wikidata · developer',()=>academicProfile(name,products,owners,read,norm),null),
   ...owners.map(owner=>tool('x','DEV · public profile',()=>linkedProfile(owner,name,products,read,norm),null))
  ])).filter(Boolean)
  const contact=unique(accounts.map(a=>a.handle)).length===1?accounts[0]:null
  const xAccount=contact?{handle:contact.handle,url:'https://x.com/'+contact.handle,source:contact.source,method:contact.method}:null
  const org=products.join(' / ')
  const headline='Developer · '+org
  const urls=credits.map(({title,url})=>({title,url}))
  const proof={...urls[0],excerpt:name+' · '+credits.map((c,i)=>(c.names.length>1?'Co-author':'Author')+' · '+products[i]).join(' / ')}
  const records=urls.slice(1)
  if(contact)records.push({title:name+' · X',url:contact.source})
  const about=contact?.description||proof.excerpt
  return [{name,org,headline,jobs:['Developer - '+org],text:about+' '+headline,about,via:'builder',place:'',
   url:contact?.profile||credits[1].url,xAccount,builder:{verified:true,proof,records}}]
 }
 return {search,intent}
})()
