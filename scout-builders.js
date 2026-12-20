// Reverse lookup for named software creations. Registry maintainers, a
// matching login and ordinary code contributions do not establish authorship.
const ScoutBuilders=(()=>{
 const key=s=>String(s||'').toLowerCase().replace(/[._-]+/g,'-')
 const unique=values=>[...new Set(values.filter(Boolean))]
 const person=s=>!!s&&s.length<72&&ScoutSocial.full(s)&&!/\b(?:team|foundation|contributors?|authors?|maintainers?|developers?|community|organization|project|software|inc|llc|ltd)\b/i.test(s)
 const account=s=>typeof s==='string'&&/^[a-z0-9_]{1,15}$/i.test(s)&&ScoutSocial.xAccount('https://x.com/'+s)?s.toLowerCase():''
 const clean=s=>String(s||'').replace(/\s+/g,' ').trim()
 const api='https://en.wikipedia.org/w/api.php?'
 // A feature description belongs to work discovery. A word immediately
 // following "built" is a project name only when the phrase ends there.
 function descriptive(input,product,tail=''){
  const quoted=[...input.matchAll(/[`“"《「]([\w. -]{2,82})[`”"》」]/g)].some(m=>m[1]===product)
  if(quoted||input.includes('named '+product)||input.includes('called '+product))return false
  if(/^(?:games?|comics?|songs?|documentaries|podcasts?|websites?|artworks?|artists?|its|our|my|your|their|those|these|that|this|for|from|with|using|in|on|to|by|both|any|many|multiple|several|new|similar|tools?|applications?|apps?|platforms?|systems?|products?|services?|agents?|self[- ]hosted|cloud[- ]native|real[- ]time|AI[- ]powered|(?:ai|ml|llms?|rag|api|sdk|saas|b2b|b2c|nlp|pdf|ocr)(?: (?:voice |model )?(?:gateways?|routers?|agents?|tools?|assistants?|applications?|platforms?|systems?))?)$/i.test(product))return true
  if(/^\s*(?:网关|路由|推理|方向|服务|开发|相关|技术|领域|工具|系统|应用|自动化|助手|语音|智能体)/.test(tail))return true
  const word=tail.match(/^\s+([a-z][\w-]*)\b/i)?.[1]
  if(!word||/^(?:of|at|to|on|by|in|with|from|for|as|and|or|through|back|using|before|after|during|while|who|whose|which|the|it|was|is|has|originally|first|project|library|framework|package|module|plugin|kernel|software|app|application|language|repo|repository|itself|please|can|could)$/i.test(word))return false
  return !/[a-z][A-Z]|[._\d]/.test(product)
 }
 function pairIntent(input,raw=input){
  const text=clean(input).replace(/[\x60“”"']/g,'')
  // Bare project pairs can refer to origin. Never treat a deployment,
  // installation, or work inside a company as authorship.
  const origin=/\b[Ww]ho (?:originally )?set up (?:both )?[A-Z][\w.-]+ and [A-Z][\w.-]+(?=[?.!,]|$)/.test(text)&&
   !/\b(?:install\w*|configur\w*|deplo\w*|infrastructure|servers?|stack|pipeline|environment|tutorial|migrat\w*|used|integrat\w*)\b/i.test(text)
  if(origin)return pairIntent(text.replace(/\b[Ww]ho (?:originally )?set up /,'who created '),raw)
  const match=text.match(/(?:\b(?:creators? of|authors? of|(?:co[- ]?)?(?:created|developed|authored|wrote|built))|(?:创建|创作|打造|开发|编写|写出)(?:了|过)?|(?:找|查找))\s*(?:both\s+)?([a-z\d][a-z\d._-]{0,63})\s*(?:、|和|与|及|跟|and\b|&|以及|,?\s*who\s+also\b)\s*(?:(?:也|还)?(?:共同|联合)?(?:创建|创作|开发|编写)(?:了|过)?|(?:also\s+)?(?:co[- ]?)?(?:created|authored|built|wrote|developed)\s+)?\s*([a-z\d][a-z\d._-]{0,63})/i)
  if(!match||!/创(?:建|作)|编写|开发|打造|写出|作者|\b(?:creators?|authors?|wrote|built|created|authored|developed)\b/i.test(text))return null
  const products=match.slice(1).map(s=>s.replace(/\.+$/,''))
  if(products.some(s=>s.length<2||/^(?:the|an|and|new|of|who|with|both|also|project|app|tool|software|products?|services?|teams?|developers?|their|his|her|find|give|show|provide|include|share|link|github|twitter|return|what|where|which|tell|send|check|get|verify)$/i.test(s))||key(products[0])===key(products[1]))return null
  // A descriptive pair must not fall through as a single project either.
  const tail=text.slice(match.index+match[0].length)
  if(descriptive(raw,products[0])||descriptive(raw,products[1],tail))return false
  if(products.every(v=>/^[a-z]+$/.test(v))&&/^\s*(?:software\b|applications?\b|tools?\b|系统|软件|工具|平台)/i.test(tail)&&!(/\bboth\b/i.test(match[0])||/[`“"《「]/.test(raw)))return false
  return {products,requireX:/\b(?:X|Twitter)\b|推特/i.test(text)}
 }
 // Preserve a title-cased project name as a unit. Restrict the match to
 // creation verbs or an explicit byline so surrounding prose is not a title.
 function projectTitle(text){
  const titles=[]
  const after=/\b(?:originally |first |initially )?(?:started|created|developed|invented|launched|built|designed|authored|wrote|founded|creator of|author of|creator behind|author behind)\s+(?:the\s+)?(?:(?:open[- ]source|software|project|framework|library|application|called|named)\s+)*/ig
  for(const cue of text.matchAll(after)){
   const value=text.slice(cue.index+cue[0].length).match(/^([A-Z][A-Za-z0-9_.-]*(?: [A-Z][A-Za-z0-9_.-]*){1,5})(?=\s*(?:[,;:?!。？，！、]|$|(?:in|as|for|on|and|the|project|framework|library|software|application|which|with|back in)\b))/)?.[1]
   if(value)titles.push(value)
  }
  const before=/(?:^|[\s，,：:\u3400-\u9fff])([A-Z][A-Za-z0-9_.-]*(?: [A-Z][A-Za-z0-9_.-]*){1,5})(?=\s*(?:的?(?:原作者|最初开发者|发起人|创建者)|(?:was |is |original |originally )*(?:created|started|developed|designed|written) by\b))/g
  for(const m of text.matchAll(before))titles.push(m[1])
  const valid=unique(titles.map(s=>s.replace(/\.+$/,'')).filter(s=>s.length<=82&&!/^(?:Who|The|Can|Find|Which|Please|What|Give|Python|GitHub|Their|My|His|Her|I|Open Source|JavaScript|A|An)\b|\b(?:and|GitHub|Twitter|GitLab|Inc|LLC)$/i.test(s)))
  return valid.length===1?valid[0]:''
 }
 function intent(input){
  const text=clean(input).replace(/[`“”"《》]/g,'').replace(/['’]s\b/g,'')
  if(/论文|专利|小说|书籍|电影|专辑|\b(?:paper|novel|book|film|patent|article|album|study)\b/i.test(text))return null
  const pair=pairIntent(text,input)
  if(pair===false)return null
  if(pair)return pair
  const project=text.match(/(?:迁到|迁移到|用上|改用|接入|升级到|migrated to|switched to)\s*([a-z][a-z0-9._-]{1,45})/i)?.[1]?.replace(/\.+$/,'')
  if(project&&/前端|npm|javascript|front[- ]?end/i.test(text)&&/贡献|开发|作者|contribut|author|created/i.test(text)){
   const who=typeof ScoutX!=='undefined'&&ScoutX.intent(text)
   if(who?.name&&who.requireX)return {products:[project],name:who.name,requireX:true,ecosystem:'npm'}
  }
  if(!/原作者|作者|创(?:建|作|始)者|发起人|开发者|谁.{0,10}(?:写|开发|创建|设计|发起)|(?:开发|编写|创建|设计)(?:了|过)?.{1,70}的(?:人|工程师)|\b(?:creators?|authors?|created|designed|invented|developed|wrote|authored|built|started|launched)\b/i.test(text))return null
  const requireGitHub=/\bgithub\b/i.test(text)
  const tech=requireGitHub||/开源|软件|库|项目|编程语言|框架|程序|包名|[a-z]包|\b(?:open[- ]source|repo(?:sitory)?|npm|pypi|package|language|library|framework|software|module|plugin|python|javascript)\b|\.js\b/i.test(text)
  if(!tech&&!/原作者|创建者|(?:最早|最初|原始)(?:作者|开发者)|\b(?:original(?:ly)?|creator|author)\b/i.test(text))return null
  const slug=text.match(/(?:^|[\s(]|[\u3400-\u9fff])(?:https:\/\/github\.com\/)?(@?[a-z\d][a-z\d-]{0,38}\/[a-z\d][a-z\d_.-]{0,70})(?=$|[\s，。?!,、?！)]|[\u3400-\u9fff])/i)?.[1]?.replace(/\.+$/,'').replace(/\.git$/,'')
  if(slug&&/^(?:ai\/ml|ci\/cd|ui\/ux|ar\/vr|a\/b|i\/o)$/i.test(slug)&&!/github\.com\/|(?:repo(?:sitory)?|package) (?:named |called )?[\w-]+\//i.test(text))return null
  const cn=text.match(/([a-z\d][a-z\d_.-]{1,70}(?: kernel)?)\s*(?:这个|这一|这款|该)?(?:开源)?(?:项目|库|框架|软件包?|包|编程语言)?\s*(?:的|是|由)?\s*(?:最早|最初|原始|首个|谁|原创|初始)?(?:是|由)?\s*(?:原?作者|创[建作始]者|开发者|发起人|谁(?:开发|创建|写|设计)|(?:写|设计|创建|开发)的)/i)
  const en=text.match(/(?:\b(?:creators?|authors?|designers?) (?:of|behind)|\b(?:created|designed|invented|developed|built|wrote|authored|started|launched)|(?:创建|编写|开发|写|设计)(?:了|出|过)?)\s*(?:the )?(?:(?:open[- ]source|(?:python|npm|pypi|javascript|node\.js)(?=\s+(?:package|library|module|(?:web )?framework|project))|GitHub|package|library|module|software|project|(?:web )?framework|repo(?:sitory)?|called|named)\s+|(?:开源|项目|框架|软件包?|库)\s*)*([a-z\d][a-z\d_.-]{1,70}(?: kernel)?)/i)
  const suffix=text.match(/\b([a-z\d][a-z\d_.-]{1,70}(?: kernel)?)\s+(?:(?:was|is|the|original|originally|first|initial)\s+)*(?:creator|author|created by|written by)\b/i)
  const title=projectTitle(text)
  const product=(slug?.startsWith('@')?slug:slug?.split('/')[1]||title||cn?.[1]||en?.[1]||suffix?.[1]||'').replace(/\.+$/,'')
  const tail=!title&&!cn&&en?text.slice(en.index+en[0].length):''
  if(!slug&&descriptive(input,product,tail))return null
  if(!product||/^(?:an|a|some|any|the|this|both|that|and|their|who|of|original|like|want|need|find|provide|see|know|identify|creator|author|developer|gitHub|npm|pypi|project|library|team|app|tool|website|software|open[- ]source|startup|company|api|ai|products?|services?|developers?)$/i.test(product))return null
  const ecosystem=slug?.startsWith('@')||/\bnpm\b|\bjavascript\b|\btypescript\b|\.js\b|前端/i.test(text)?'npm':/\bpypi\b|\bpython\s+(?:library|package|module|framework)|python\s*(?:库|包|框架)/i.test(text)?'pypi':''
  return {products:[product],requireX:/\b(?:X|Twitter)\b|推特/i.test(text),requireGitHub,ecosystem,repo:slug&&!slug.startsWith('@')?slug:''}
 }
 function repository(url,product,compact=false){
  const m=String(url||'').match(/^https?:\/\/github\.com\/([a-z\d][a-z\d-]{0,38})\/([a-z\d_.-]+)(?:[/?#]|$)/i)
  const repo=m&&key(m[2].replace(/\.git$/,''))
  return repo&&(repo===key(product)||compact&&repo.replaceAll('-','')===key(product))?m[1]:''
 }
 function names(info){
  // Strip mailbox details at the point of reading. Never emit author emails.
  const label=String(info.author||'').split(/[,;&]/).map(s=>s.split('<')[0].trim())
  const values=Array.from(String(info.author_email||'').matchAll(/(?:^|,)\s*"?([^<>,@"]+?)"?\s*</g),m=>m[1].trim())
  return unique([...label,...values].filter(person))
 }
 async function registry(product,read,compact=false){
  const base='https://pypi.org/pypi/'+key(product)+'/'
  const data=await read(base+'json')
  if(key(data.info?.name)!==key(product))return null
  const first=Object.entries(data.releases||{}).filter(([v,files])=>/^[a-z\d._+-]{1,42}$/i.test(v)&&files[0]?.upload_time)
   .sort((a,b)=>a[1][0].upload_time.localeCompare(b[1][0].upload_time))[0]?.[0]
  const describe=(info,url)=>({names:names(info),owners:unique(Object.values(info.project_urls||{}).map(s=>repository(s,product,compact))),
   summary:clean(info.summary).slice(0,135),title:product+' · PyPI '+info.version,url})
  const latest=describe(data.info,base+'json')
  if(first&&first===data.info.version)return {latest,first:latest}
  if(first&&first!==data.info.version){
   const url=base+first+'/json'
   const initial=await read(url)
   if(key(initial.info?.name)===key(product)&&initial.info.version===first)return {latest,first:describe(initial.info,url)}
  }
  return {latest}
 }
 async function encyclopedia(products,read,topic=''){
  // Wiki titles only normalize the first character. Short CLI names can be
  // acronyms or redirects, and frequently collide with unrelated libraries.
  const cli=/命令行|终端工具|\b(?:cli|command[- ]line|terminal tool)\b/i.test(topic)
  const titles=unique(products.flatMap(p=>[p,/^[a-z][a-z\d-]{1,18}$/i.test(p)&&p.toUpperCase(),
   p+' (software)',p+' (command)',p+' (program)',p+' (Unix)',p+' (web framework)',p+' (programming language)',p+' (Python library)',p+' (JavaScript library)']))
  const data=await read(api+new URLSearchParams({action:'query',titles:titles.join('|'),redirects:'1',prop:'pageprops|revisions',rvslots:'main',rvsection:'0',rvprop:'content',format:'json',formatversion:'2',origin:'*'}))
  return products.map(p=>{
   const pages=(data.query?.pages||[]).flatMap(page=>{
    if(key(page.title?.replace(/ \([^)]*\)$/,''))!==key(p))return []
    const content=page.revisions?.[0]?.slots?.main?.content||''
    const box=/\{\{\s*Infobox[ _]+(software|programming language)\b/i.exec(content)
    if(!box)return []
    // A "not to be confused with..." hatnote can describe the *other*
    // project in exactly the requested terms. Only use the subject's own
    // infobox and introduction, excluding citations and subsequent sections.
    const intro=content.slice(box.index).split(/^==[^=]/m,1)[0]
    const context=intro.replace(/<ref\b[^>]*\/\s*>|<ref\b[^>]*>[\s\S]*?<\/ref>/gi,'')
    if(cli&&(!/^software$/i.test(box[1])||!/command[- ]line|\bCLI\b|terminal emulator|\bUnix command\b/i.test(context)))return []
    const line=intro.match(/^[ \t]*\|[ \t]*(?:original[ _]author|author|designer)[ \t]*=[ \t]*([^\n]*)/im)?.[1]||''
    const authors=line.replace(/<ref\b.*/i,'').replace(/<!--.*?-->/g,'').replace(/\[\[([^\]]+)\]\]/g,(_,s)=>s.split('|').pop()).split(/,|;|<br\s*\/?>| and /).map(clean).filter(person)
    if(!authors.length){
     const summary=context.replace(/\[\[([^\]]+)\]\]/g,(_,s)=>s.split('|').at(-1)).replace(/'{2,}/g,'')
     for(const line of summary.split(/\n|(?<=[.!?])\s+/)){
      const m=clean(line).match(/^(.{2,82}?) (?:was |is )?(?:originally |initially |first )?(?:started|created|developed|launched|written) (?:in (?:[A-Za-z]+ )?\d{4} )?by ([\p{Lu}][\p{L}.'’-]+(?: \p{Lu}[\p{L}.'’-]+){1,3})(?=,|\.?$| (?:in|on|as|who|when|to) )/u)
      if(m&&key(m[1])===key(p)&&person(m[2]))authors.push(m[2].replace(/\.$/,''))
     }
    }
    if(!authors.length)return []
    return [{names:unique(authors),item:page.pageprops?.wikibase_item,title:page.title+' · Wikipedia',url:'https://en.wikipedia.org/wiki/'+encodeURIComponent(page.title.replace(/ /g,'_'))}]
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
  const credit=bio.match(/(?:^|[.!?]\s+|\b(?:I am|I'm|I'm the|I)\s+)(?:co[- ]?)?(?:creator(?:\s*\/\s*project lead)? of|created|author of)\s+(.{1,170})/i)?.[1]?.split(/[.!?;](?:\s|$)|\b(?:fan of|likes?|using|contributor to|inspired by)\b/i)[0]
  const listed=credit&&products.every(p=>(' '+norm(credit)+' ').includes(' '+norm(p)+' '))
  return {source,profile:'https://dev.to/'+owner,method:'dev',handle,
   description:listed?bio.split(/\s+/).slice(0,18).join(' '):''}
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
 // Read credits from the earliest *available* release. This is evidence of
 // early authorship only; neither a publishing login nor a team controls identity.
 async function npmHistory(product,read){
  const slug=product.toLowerCase().replace(/\.js$/,'')
  if(!/^(?:@[a-z\d-]+\/)?[a-z\d][a-z\d._-]{0,70}$/i.test(slug))return null
  const base='https://registry.npmjs.org/'+slug.replace('/','%2f')
  const data=await read(base)
  if(data.name!==slug)return null
  const first=Object.keys(data.versions||{}).filter(v=>/^\d[.\w+-]*$/.test(v)&&data.time?.[v]).sort((a,b)=>data.time[a].localeCompare(data.time[b]))[0]
  function describe(ver){
   const r=data.versions?.[ver]
   if(!r||r.name!==slug||r.version!==ver)return null
   const name=clean(typeof r.author==='string'?r.author.split(/[<(]/)[0]:r.author?.name)
   const repo=String(r.repository?.url||r.repository||'').match(/^(?:(?:git\+)?(?:https?|git):\/\/github\.com\/|github:)([a-z\d-]{1,39}\/[a-z\d][\w.-]{0,80})$/i)?.[1]?.replace(/\.git$/,'')
   return {publisher:gitId(r._npmUser?.name),names:person(name)?[name]:[],owners:repo?[repo.split('/')[0]]:[],repo,title:product+' · npm '+ver,url:base+'/'+ver}
  }
  return {first:describe(first),latest:describe(data['dist-tags']?.latest)}
 }
 const gitId=s=>typeof s==='string'&&/^[a-z\d][a-z\d-]{0,38}$/i.test(s)?s:''
 const words=(norm,text,term)=>!!term&&(' '+norm(text)+' ').includes(' '+norm(term)+' ')
 async function docs(repo,product,read,norm){
  const url='https://api.github.com/repos/'+repo+'/readme'
  const d=await read(url)
  if(d.encoding!=='base64'||!d.content||d.content.length>650000)return []
  const page=String(d.html_url||'')
  if(!page.toLowerCase().startsWith('https://github.com/'+repo.toLowerCase()+'/blob/'))return []
  const raw=new TextDecoder().decode(Uint8Array.from(atob(d.content),c=>c.charCodeAt(0)))
  const results=[]
  for(const line of raw.split(/\r?\n/)){
   if(line.length>420)continue
   const text=line.replace(/[*_]/g,'').trim()
   const m=text.match(/^(?:#{1,4}\s*)?(?:(?:the )?original author of (.{1,80}?) is |(?:(.{1,80}?) (?:is |was )?)?(?:originally |initially )?(?:created|written|developed|authored) by |(?:original )?author\s*[:–-]\s*)\[([^\]]{2,70})\]\(https:\/\/github\.com\/([a-z\d-]{1,39})\/?\)/i)
   if(!m||!person(m[3])||!gitId(m[4]))continue
   const subject=m[1]||m[2]
   if(subject&&norm(subject)!==norm(product)&&norm(subject)!==norm(product.replace(/\.js$/i,'')))continue
   results.push({names:[m[3]],login:m[4],url:page,title:product+' · README'})
  }
  return results
 }
 // A repository owner can be an organization. A public GitHub ID is usable
 // without a GitHub API response only if the registry byline and repository,
 // both sides of the project/person graph and the public ID all agree.
 async function linkedWork(product,pairs,read,norm,ctx){
  const leads=pairs.filter(p=>p.first?.names.length===1&&p.first.owners.length===1&&
   p.latest?.owners.includes(p.first.owners[0])&&p.latest?.names.some(n=>norm(n)===norm(p.first.names[0]))&&
   (!p.first.repo||key(p.first.repo.split('/')[1])===key(product)))
  if(!leads.length)return []
  const api=params=>read('https://www.wikidata.org/w/api.php?'+new URLSearchParams({...params,format:'json',origin:'*'}))
  async function idsFor(search){
   const data=await api({action:'wbsearchentities',search,language:'en',type:'item',limit:5})
   return (data.search||[]).filter(v=>/^Q[1-9]\d*$/.test(v.id)&&norm(v.label)===norm(search)).map(v=>v.id)
  }
  const [works,...authors]=await Promise.all([product,...leads.map(p=>p.first.names[0])].map(idsFor))
  if(!works.length||!authors.flat().length)return []
  const ids=unique([...works,...authors.flat()])
  const records=(await api({action:'wbgetentities',ids:ids.join('|'),props:'claims'})).entities||{}
  const rows=[]
  for(const [index,lead] of leads.entries()){
   const name=lead.first.names[0],owner=lead.first.owners[0]
   if(ctx.name&&norm(name)!==norm(ctx.name)||!gitId(owner))continue
   for(const id of authors[index]){
    const personRecord=records[id]
    if(!current(personRecord,'P31').some(v=>v.id==='Q5'))continue
    const logins=unique(current(personRecord,'P2037').filter(gitId))
    if(logins.length!==1||logins[0].toLowerCase()!==owner.toLowerCase())continue
    for(const work of works){
     const project=records[work]
     if(!current(personRecord,'P800').some(v=>v.id===work)||!current(project,'P1324').some(v=>repository(v,product).toLowerCase()===owner.toLowerCase()))continue
     const creator=current(project,'P170'),programmer=current(project,'P943')
     const credits=creator.length?creator:programmer
     if(credits.length!==1||credits[0].id!==id)continue
     const login=logins[0],url='https://github.com/'+login,source='https://www.wikidata.org/wiki/'+id+'#P2037'
     const role=creator.length?'Creator':'Author and programmer'
     const headline=role+' · '+product
     const proof={title:lead.first.title,url:lead.first.url,excerpt:name+' · '+headline}
     const repo=current(project,'P1324').find(v=>repository(v,product).toLowerCase()===owner.toLowerCase())
     const links=[{title:product+' · GitHub',url:repo.replace(/^http:/i,'https:').split(/[?#]/)[0].replace(/\.git$/,'')},{title:product+' · Wikidata',url:'https://www.wikidata.org/wiki/'+work+(creator.length?'#P170':'#P943')},
      {title:name+' · GitHub @'+login,url:source}]
     rows.push({name,org:product,headline,jobs:['Developer - '+product],text:'Developer '+proof.excerpt,about:proof.excerpt,via:'builder',place:'',url,
      github:{login,url,source},xAccount:null,builder:{verified:true,proof,records:links}})
    }
   }
  }
  return rows.length===1?rows:[]
 }
 // Software can predate registries or move to an organization. Verify
 // the individual behind the explicit historical byline, never the owner.
 async function archivedIdentity(product,wiki,early,read,norm,ctx){
  if(wiki?.names.length!==1)return []
  const name=wiki.names[0]
  if(ctx.name&&norm(ctx.name)!==norm(name))return []
  const api=params=>read('https://www.wikidata.org/w/api.php?'+new URLSearchParams({...params,format:'json',origin:'*'}))
  const found=await api({action:'wbsearchentities',search:name,type:'item',language:'en',limit:6})
  const ids=unique((found.search||[]).filter(x=>norm(x.label)===norm(name)&&/^Q[1-9]\d*$/.test(x.id)).map(x=>x.id))
  if(!ids.length)return []
  const project=/^Q[1-9]\d*$/.test(wiki.item)?wiki.item:''
  const entities=(await api({action:'wbgetentities',ids:unique([...ids,project]).join('|'),props:'claims|labels',languages:'en'})).entities||{}
  const author=ids.map(id=>entities[id]).filter(p=>p&&norm(p.labels?.en?.value)===norm(name)&&current(p,'P31').some(x=>x.id==='Q5')&&!current(p,'P570').length)
  if(author.length>1)return null
  if(author.length!==1)return []
  const v=author[0],logins=unique(current(v,'P2037').filter(gitId))
  if(logins.length>1)return null
  if(logins.length!==1||!ids.includes(v.id))return []
  const login=logins[0],url='https://github.com/'+login,source='https://www.wikidata.org/wiki/'+v.id+'#P2037'
  const creators=current(entities[project],'P170'),programmers=current(entities[project],'P943')
  const credited=creators.length?creators:programmers
  if(credited.length&&(credited.length!==1||credited[0].id!==v.id))return null
  const work=project&&current(v,'P800').some(x=>x.id===project)
  // A developer link is corroboration for a separately credited author;
  // it cannot establish original authorship on its own.
  const developer=project&&current(entities[project],'P178').some(x=>x.id===v.id)
  const archive=early.find(r=>r.names.length===1&&norm(r.names[0])===norm(name)&&r.owners.some(owner=>owner.toLowerCase()===login.toLowerCase()))
  if(!credited.length&&!work&&!developer&&!archive)return []
  const headline='Original author · '+product
  const proof={title:wiki.title,url:wiki.url,excerpt:name+' · '+headline}
  const records=[{title:name+' · GitHub @'+login,url:source}]
  if(archive)records.push({title:archive.title,url:archive.url})
  if(credited.length)records.push({title:product+' · Wikidata',url:'https://www.wikidata.org/wiki/'+project+(creators.length?'#P170':'#P943')})
  else if(developer)records.push({title:product+' · Developer',url:'https://www.wikidata.org/wiki/'+project+'#P178'})
  if(work)records.push({title:name+' · Wikidata',url:'https://www.wikidata.org/wiki/'+v.id+'#P800'})
  return [{name,org:product,headline,jobs:['Developer - '+product],text:'Developer '+proof.excerpt,about:proof.excerpt,
   via:'builder',place:'',url,personId:v.id,github:{url,source,login},xAccount:null,builder:{verified:true,proof,records}}]
 }
 async function single(spec,read,norm,tool,ctx){
  const product=spec.products[0]
  const packageName=product.replace(/\.js$/i,'')
  const distribution=product.replace(/ /g,'')
  const run=(label,fn,fallback=null)=>tool('work',label,fn,fallback)
  const [wiki,py,js]=await Promise.all([
   product.startsWith('@')?null:run('Wikipedia · '+product,async()=>(await encyclopedia([product],read,ctx.topic))[0]),
   spec.ecosystem==='npm'||!/^[a-z\d][a-z\d._-]*$/i.test(distribution)?null:run('PyPI · '+distribution,()=>registry(distribution,read,product.includes(' '))),
   spec.ecosystem==='pypi'||product.includes(' ')?null:run('npm · '+product,()=>npmHistory(product,read))
  ])
  const repos=r=>r?.repo?[r.repo]:(r?.owners||[]).map(owner=>owner+'/'+product)
  const matching=[py,js].filter(pair=>pair&&(!spec.repo||[...repos(pair.latest),...repos(pair.first)].some(r=>r.toLowerCase()===spec.repo.toLowerCase())))
  const early=matching.map(p=>p.first).filter(r=>r?.names.length)
  // A publisher login is a lookup hint only. Require an early version's full
  // credit, a matching first-party bio describing the work, and a separate
  // identity record linking this same developer and account.
  const first=js?.first
  if(spec.requireX&&!spec.repo&&!spec.requireGitHub&&first?.publisher&&first.names.length===1&&
     (!ctx.name||norm(ctx.name)===norm(first.names[0]))&&(!wiki||wiki.names.some(n=>norm(n)===norm(first.names[0])))){
   const name=first.names[0],login=first.publisher
   const [profile,identity]=await Promise.all([
    tool('x','DEV · '+login,()=>linkedProfile(login,name,[product],read,norm),null),
    tool('identity','Wikidata · developer accounts',()=>academicProfile(name,[product],[login],read,norm),null)
   ])
   if(profile?.description&&identity?.handle&&identity.handle===profile.handle){
    const proof={title:first.title,url:first.url,excerpt:name+' · '+first.title+' · '+profile.description}
    const records=[{title:name+' · DEV',url:profile.profile},{title:name+' · Wikidata P2002',url:identity.source}]
    const xAccount={handle:profile.handle,url:'https://x.com/'+profile.handle,source:profile.source,method:'dev'}
    return [{name,org:product,headline:'Developer · '+product,jobs:['Developer - '+product],text:'Developer '+proof.excerpt,about:proof.excerpt,
     via:'builder',place:'',url:profile.profile,xAccount,github:{login,url:'https://github.com/'+login,source:profile.source},
     builder:{verified:true,proof,records}}]
   }
   if(profile?.handle&&identity?.handle&&identity.handle!==profile.handle)return []
  }
  if(wiki&&!spec.ecosystem&&!spec.repo&&!spec.requireX){
   const linked=await run('Wikidata · original developer and GitHub',()=>archivedIdentity(product,wiki,early,read,norm,ctx),[])
   if(linked===null)return []
   if(linked.length)return linked
  }
  if(!wiki&&!spec.requireX){
   const linked=await run('Wikidata · work and GitHub ID',()=>linkedWork(product,matching,read,norm,ctx),[])
   if(linked.length)return linked
  }
  const paths=spec.repo?[spec.repo]:product.includes(' ')?[]:unique(matching.flatMap(p=>repos(p.latest||p.first))).slice(0,2)
  const records=(await Promise.all(paths.map(r=>run('GitHub · '+r+' README',()=>docs(r,product,read,norm),[])))).flat()
  // An explicitly supplied repo must first match the registry or its own docs.
  if(spec.repo&&!matching.length&&!records.length)return []
  const primary=[...records,wiki].filter(Boolean)
  const credits=primary.length?primary:early
  if(!credits.length)return []
  const gh='https://api.github.com/'
  const lookups=new Map()
  const lookup=id=>{
   if(!lookups.has(id))lookups.set(id,run('GitHub · '+id,async()=>{
    const u=await read(gh+'users/'+id)
    return u?.type==='User'&&gitId(u.login)&&u.login.toLowerCase()===id.toLowerCase()&&u.html_url==='https://github.com/'+u.login?u:null
   }))
   return lookups.get(id)
  }
  const claimsWork=u=>{
   const claim=clean(u?.bio).match(/(?:^|[.!?]\s+|\bi(?: am|['’]m) (?:the )?)(?:(?:co[- ]?)?(?:creator|author) of |i (?:created|wrote|authored) )([^;!?]{2,140})/i)?.[1]?.split(/\.\s|\b(?:maintainer|contributor|contribute|formerly|working|supporting|at|for|using|helping)\b/i)[0]
   return !!claim&&words(norm,claim,packageName)
  }
  let possible=unique(credits[0].names.filter(n=>credits.every(c=>c.names.some(v=>norm(v)===norm(n)))))
  // Same token in unrelated registries. Prefer an explicit personal claim
  // backed by the corresponding original release, never package popularity.
  if(!possible.length&&!primary.length&&early.length>1){
   const claims=await Promise.all(early.map(async r=>{
    if(r.owners.length!==1||!gitId(r.owners[0]))return ''
    const u=await lookup(r.owners[0])
    return claimsWork(u)&&r.names.find(n=>norm(n)===norm(u.name))
   }))
   possible=unique(claims)
  }
  if(possible.length!==1)return []
  const name=possible[0]
  if(ctx.name&&norm(ctx.name)!==norm(name))return []
  const release=early.filter(r=>r.names.some(n=>norm(n)===norm(name)))
  if(!primary.length&&!release.length||spec.ecosystem&&early.length&&!release.length)return []
  const owners=unique(release.flatMap(r=>r.owners).filter(gitId))
  const linked=unique(records.map(r=>r.login))
  if(linked.length>1)return []
  async function getProfile(id){
   const u=await lookup(id)
   if(!u)return null
   // Only accept an abbreviated display name when both the project README
   // links this login by full name and the release credits the same person.
   const short=norm(name).split(' ')[0]
   const alias=linked.includes(id)&&release.length&&short.length>=2&&norm(u.name)===short&&norm(id)===short
   return norm(u.name)===norm(name)||alias?u:null
  }
  const direct=unique([...linked,...owners]).slice(0,3)
  let users=(await Promise.all(direct.map(getProfile))).filter(Boolean)
  let wd=null
  if(!users.length){
   const identity=await run('Wikidata · GitHub P2037',async()=>{
    const query=new URLSearchParams({action:'wbgetentities',sites:'enwiki',titles:name,props:'claims|labels',languages:'en',format:'json',origin:'*'})
    const entities=Object.values((await read('https://www.wikidata.org/w/api.php?'+query)).entities||{})
    const v=entities.find(e=>/^Q\d+$/.test(e.id)&&norm(e.labels?.en?.value)===norm(name)&&current(e,'P31').some(c=>c.id==='Q5'))
    const ids=unique(current(v,'P2037').filter(gitId))
    if(ids.length===1)return {login:ids[0],url:'https://www.wikidata.org/wiki/'+v.id+'#P2037',title:name+' · Wikidata'}
   })
   if(identity){
    wd=identity
    users=[await getProfile(identity.login)].filter(Boolean)
   }else{
    const list=await run('GitHub · public name',async()=>{
     const query=new URLSearchParams({q:'"'+name+'" in:fullname',per_page:3})
     const data=await read(gh+'search/users?'+query)
     return (data.items||[]).filter(x=>x.type==='User'&&gitId(x.login)).slice(0,3).map(x=>x.login)
    },[])
    users=(await Promise.all(list.map(getProfile))).filter(Boolean)
   }
  }
  const valid=users.filter(u=>{
   const linkedByCredit=linked.includes(u.login)||owners.includes(u.login)
   if(linked.length&&!linked.includes(u.login))return false
   return claimsWork(u)||primary.length&&(linkedByCredit||wd?.login===u.login)
  })
  if(valid.length!==1)return []
  const u=valid[0],url=u.html_url,source=gh+'users/'+u.login
  const handle=account(u.twitter_username),blog=ScoutSocial.xAccount(u.blog)
  const xAccount=handle&&(!blog||blog.toLowerCase()===handle)?{handle,method:'github',source,url:'https://x.com/'+handle}:null
  const github={login:u.login,url,source}
  const role=primary.some(r=>r.names.length>1)?'Co-author':'Original author'
  const headline=role+' · '+product
  const evidence=[...primary,...release,wd,{title:name+' · GitHub @'+u.login,url:source}].filter(Boolean).map(({title,url})=>({title,url}))
  const proof={...evidence.shift(),excerpt:name+' · '+headline}
  return [{name,org:product,headline,jobs:['Developer - '+product],text:'Developer '+proof.excerpt,about:proof.excerpt,via:'builder',place:'',url,github,xAccount,
   builder:{verified:true,proof,records:evidence}}]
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
  if(products.length===1)return single(spec,read,norm,tool,brief.ctx)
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
