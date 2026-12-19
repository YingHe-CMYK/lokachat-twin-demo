// An invention credit needs an explicit attribution. A related project,
// an employer or an account with a similar name cannot establish it.
const ScoutOrigin=(()=>{
 const unique=vs=>[...new Set(vs.filter(Boolean))]
 const tidy=s=>String(s||'').replace(/\s+/g,' ').trim()
 const key=s=>tidy(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
 const has=(s,t)=>!!t&&(' '+key(s)+' ').includes(' '+key(t)+' ')
 const valid=id=>/^Q[1-9]\d*$/.test(id)
 const wikidata=(id,prop)=>'https://www.wikidata.org/wiki/'+id+(prop?'#'+prop:'')
 const article=t=>'https://en.wikipedia.org/wiki/'+encodeURIComponent(t.replace(/ /g,'_'))
 // End dates matter for current social accounts, but a former employer
 // is exactly what we want when checking historical work.
 const ids=(v,p)=>unique((v?.claims?.[p]||[]).filter(c=>c.rank!=='deprecated').map(c=>c.mainsnak?.datavalue?.value?.id).filter(valid))
 // A proposed social convention is different from inventing the symbol
 // itself. Translate the notation into a search term, never a person or ID.
 function proposalIntent(input){
  const source=tidy(input)
  if(!/\b(?:propos(?:ed|ing)|suggested|first recommended)\b|提议|提出|建议|提議|建議/i.test(source)||
    !/\b(?:twitter|tweets?)\b|推特|\b(?:on|for) X\b/i.test(source))return null
  if(/\b(?:coined|term for|named it)\b|命名|取名/i.test(source))return null
  const quoted=source.match(/[“"「《]([\p{L}\d -]{2,55})[”"」》]/u)?.[1]
  const symbol=source.match(/[#＃$＄@＠]/)?.[0]?.normalize('NFKC')||''
  const groups=/\b(?:groups?|grouping|tag(?:ging|s)?|threads?|discussions?|conversations?|topics?|categori[sz]\w*|organi[sz]\w*)\b|标签|標籤|分组|分組|归类|分类|话题|話題|讨论/i.test(source)
  const typed=source.match(/\b(?:hash[ -]?tag|cash[ -]?tag|at[ -]?mention)s?\b/i)?.[0].toLowerCase().replace(/[ -]/g,'').replace(/s$/,'')
  const mark=symbol||(/\b(?:pound|number|hash) (?:sign|symbol|mark)\b|井号|井字號/i.test(source)?'#':'')
  const tagPrefix={'#':'hash','$':'cash'}[mark]
  const tagged=mark==='#'&&groups||mark==='$'&&/stock|ticker|股票/i.test(source)
  const convention=tagged?tagPrefix+'tag':mark==='@'&&/mention|提及/i.test(source)?'mention':''
  const term=typed||convention||quoted
  if(!term||/^(?:twitter|tweet|account|the symbol)$/i.test(term))return null
  const years=unique(source.match(/(?:19|20)\d{2}/g)||[])
  if(years.length>1)return null
  const year=years[0]||''
  return {route:'origin',role:'creator',proposalTerm:term,mark,year,dimensions:[term,'Twitter',year].filter(Boolean),
   requireX:/\b(?:follow|handle|profile|account|personal X)\b|关注|帐号|账号|推特主页/i.test(source)}
 }
 function intent(input){
  const proposal=proposalIntent(input)
  if(proposal)return proposal
  const s=tidy(input).replace(/[“”「」《》"]/g,'')
  if(!/发明|發明|\binvent(?:ed|ors?)\b/i.test(s)||/专利|專利|\bpatent\b/i.test(s))return null
  const cn=s.match(/(?:发明|發明)(?:了|出|过)?\s*([\p{L}\d.+-]+?(?: [a-zA-Z\d.-]+){0,7}?)(?=\s*(?:的|那位|本人|是谁|是誰|[，。？、！?!,]|$))/u)
  const en=s.match(/\b(?:invented|inventor of)\s+(?:the )?([a-z\d][\w.+-]*(?: [a-z\d][\w.+-]*){0,7}?)(?=\s*(?:[.,?!;]|$|\b(?:while|at|in|and|when|on|who|back|during)\b))/i)
  const suffix=s.match(/(?:^|[，。！？,?!\s])([\p{L}\d+-]{2,28}?)(?:的发明人|的發明人|是谁发明的|是誰發明的)/u)
  const invention=tidy(suffix?.[1]||cn?.[1]||en?.[1]).replace(/\.$/,'')
  if(!invention||invention.length>80||/^(?:a |an |my |this |that |it$|something|什么|什麼|一种|一種|一个|人|者|家|了|的)/i.test(invention))return null
  const institution=tidy(s.match(/在\s*([A-Za-z][\w.-]*(?: [A-Za-z][\w.-]*){0,5}|[\u3400-\u9fff]{2,20}?)\s*(?:工作|任职|任職)?(?:时|時|期间|期間)?\s*(?:发明|發明)/)?.[1]||
   s.match(/\bat (?:the )?([A-Z][\w.-]*(?: [A-Z][\w.-]*){0,5})(?=[\s,?.!;]|$)/)?.[1]).replace(/\.$/,'')
  return {route:'origin',role:'creator',invention,institution,dimensions:[invention,institution].filter(Boolean),requireX:/\b(?:X|Twitter)\b|推特/i.test(s)}
 }
 const plain=raw=>tidy(raw.replace(/<!--[\s\S]*?-->|<ref\b[^>]*\/\s*>|<ref\b[^>]*>[\s\S]*?<\/ref>/gi,' ')
  .replace(/\[\[(?:[^\[\]|]*\|)?([^\[\]|]+)\]\]/g,'$1').replace(/'{2,}/g,'').replace(/\{\{[^{}]*}}/g,' '))
 // Match the citation directly attached to the attribution. Avoid a
 // different post, access date or unrelated person elsewhere in the article.
 function posts(raw){
  return [...raw.matchAll(/<ref\b[^>]*>\s*\{\{\s*cite[ _]+(?:tweet|twitter)\s*\|([^{}]+)}}\s*<\/ref>/gi)].flatMap(m=>{
   const fields=Object.fromEntries(m[1].split('|').map(f=>[tidy(f.split('=')[0]).toLowerCase(),tidy(f.slice(f.indexOf('=')+1))]))
   const {date,number,user,title}=fields
   const name=fields.author||tidy([fields.first,fields.last].join(' '))
   // Calendar dates in ISO and spelled-out formats must agree across time zones.
   if(!/^(?:\d{4}-\d{2}-\d{2}|[A-Za-z]+ \d{1,2},? \d{4}|\d{1,2} [A-Za-z]+ \d{4})$/.test(date))return []
   const when=Date.parse(/^\d/.test(date)&&date.includes('-')?date:date+' UTC')
   if(!Number.isFinite(when)||!/^\d{4,22}$/.test(number)||!ScoutSocial.full(name)||!title||!user||!ScoutSocial.xAccount('https://x.com/'+user))return []
   const iso=new Date(when).toISOString().slice(0,10)
   const before=raw.slice(0,m.index).split('\n').at(-1).split(/<\/ref>/i).at(-1)
   const line=before.trim().split(/(?<=[.?!])\s+/).at(-1)
   const archive=fields['archive-url']||''
   const saved=archive.match(/^https:\/\/web\.archive\.org\/web\/\d{8,14}\/https?:\/\/(?:twitter|x)\.com\/([a-z\d_]{1,15})\/status(?:es)?\/(\d+)\/?$/i)
   return [{name,date:iso,number,user,title,line,archive:saved?.[2]===number?archive:'',archivedUser:saved?.[2]===number?saved[1]:''}]
  })
 }
 async function proposalSearch(ctx,read,entities){
  const query=async titles=>(await read('en.wikipedia.org',{action:'query',titles,redirects:1,prop:'pageprops|revisions',rvprop:'content',rvslots:'main'})).query||{}
  const content=p=>(p.revisions?.[0]?.slots?.main?.content||'').replace(/<!--[\s\S]*?-->/g,'')
  const eligible=p=>p.ns===0&&valid(p.pageprops?.wikibase_item)&&p.pageprops.disambiguation==null
  const term=ctx.proposalTerm
  const pages=(await query(term[0].toUpperCase()+term.slice(1))).pages||[]
  const work=pages.find(p=>eligible(p)&&key(p.title)===key(ctx.proposalTerm))
  if(!work)return []
  const credits=posts(content(work)).flatMap(post=>{
   if(ctx.year&&!post.date.startsWith(ctx.year+'-')||ctx.mark&&!post.title.includes(ctx.mark))return []
   const s=plain(post.line)
   if(!/\b(?:first|initially|originally) (?:proposed|suggested|recommended)\b/i.test(s)||!has(s,post.name)||
    !has(s,ctx.proposalTerm)&&!has(s,ctx.proposalTerm+'s')||/\b(?:never|not|mistakenly|disputed|falsely)\b/i.test(s))return []
   const years=unique(s.match(/\b(?:19|20)\d{2}\b/g)||[])
   if(years.some(year=>!post.date.startsWith(year+'-')))return []
   const links=[...post.line.matchAll(/\[\[([^|\]#:]+)(?:\|([^\]]+))?\]\]/g)].filter(m=>key(m[2]||m[1])===key(post.name))
   return links.length===1?[{...post,person:links[0][1],excerpt:s}]:[]
  })
  if(credits.length!==1)return []
  const post=credits[0],result=await query(post.person)
  const target=result.redirects?.find(v=>v.from===post.person)?.to||post.person
  const bio=result.pages?.find(p=>eligible(p)&&p.title===target)
  if(!bio)return []
  const id=bio.pageprops.wikibase_item,v=(await entities([id]))[id]
  if(!ids(v,'P31').includes('Q5')||v.sitelinks?.enwiki?.title!==target||key(v.labels?.en?.value)!==key(post.name))return []
  const handles=unique((v.claims?.P2002||[]).filter(c=>c.rank!=='deprecated'&&!c.qualifiers?.P582)
   .map(c=>c.mainsnak?.datavalue?.value?.toLowerCase()))
  if(handles.length!==1)return []
  const handle=handles[0]
  // Historical screen names can differ. Require the identical status ID,
  // date and author in the linked biography under the current handle.
  const confirmed=posts(content(bio)).some(t=>t.number===post.number&&t.date===post.date&&key(t.name)===key(post.name)&&
   key(t.title)===key(post.title)&&t.user.toLowerCase()===handle)
  if(!confirmed||!ScoutSocial.xAccount('https://x.com/'+handle))return []
  const url='https://x.com/'+handle+'/status/'+post.number
  const proposal={url,excerpt:post.date+' · '+post.title,archive:post.archivedUser.toLowerCase()===handle?post.archive:''}
  const proof={title:work.title+' · Wikipedia',url:article(work.title),excerpt:post.excerpt}
  const records=[{title:post.name+' · Wikipedia',url:article(target)},{title:'Original proposal · '+post.date,url},
   {title:post.name+' · X @'+handle,url:wikidata(id,'P2002')}]
  if(proposal.archive)records.push({title:'Archived post · '+post.date,url:proposal.archive})
  const headline='Original proposal · '+work.title+' · Twitter'
  return [{name:post.name,personId:id,org:work.title,via:'builder',origin:true,proposal,headline,jobs:[headline],place:'',
   text:headline+' '+post.excerpt,about:post.excerpt,url:article(target),builder:{proof,records,verified:true}}]
 }
 async function search(o,brief){
  const ctx=brief.ctx
  if(!ctx.invention&&!ctx.proposalTerm)return []
  const end=Date.now()+(ctx.proposalTerm?24000:16000)
  async function read(host,params){
   const ms=Math.min(ctx.proposalTerm?12000:8000,end-Date.now())
   if(ms<1)throw Error('timeout')
   const url='https://'+host+'/w/api.php?'+new URLSearchParams({...params,format:'json',formatversion:2,origin:'*'})
   // Retry one interrupted public read, within the same overall budget.
   // Never retry a rate limit or turn a partial identity into a match.
   let response
   try{response=await o.get(url,{},Math.min(ms,8000))}
   catch(e){
    if(o.signal?.aborted||/^\d{3}$/.test(e.message)||end-Date.now()<1700)throw e
    response=await o.get(url,{},Math.min(ms,end-Date.now()))
   }
   const data=await response.json()
   if(!data||data.error)throw Error('source unavailable')
   return data
  }
  const wd=params=>read('www.wikidata.org',params)
  const entities=async list=>(await wd({action:'wbgetentities',ids:list.join('|'),props:'claims|labels|sitelinks',languages:'en',sitefilter:'enwiki'})).entities||{}
  if(ctx.proposalTerm)return o.tool('work','Wikipedia + Wikidata · proposal',()=>proposalSearch(ctx,read,entities),[])
  // English and Chinese titles must resolve by exact name or alias.
  async function identify(term){
   if(!term)return []
   const language=/[\u3400-\u9fff]/.test(term)?'zh':'en'
   const rows=(await wd({action:'wbsearchentities',search:term,type:'item',language,uselang:language,limit:8})).search||[]
   return rows.filter(x=>valid(x.id)&&[x.label,x.match?.text,...(x.aliases||[])].some(v=>key(v)===key(term))).map(x=>x.id)
  }
  return o.tool('work','Wikipedia + Wikidata · invention',async()=>{
   const [works,orgs]=await Promise.all([identify(ctx.invention),identify(ctx.institution)])
   if(!works.length||ctx.institution&&!orgs.length)return []
   const index=await entities(works)
   const candidates=works.filter(id=>ids(index[id],'P61').length&&index[id]?.sitelinks?.enwiki?.title)
   if(candidates.length!==1)return []
   const work=candidates[0],title=index[work].sitelinks.enwiki.title
   const people=ids(index[work],'P61')
   if(people.length>20)return []
   const [data,humans]=await Promise.all([read('en.wikipedia.org',{action:'query',titles:title,prop:'pageprops|revisions',rvprop:'content',rvslots:'main',rvsection:0}),entities(unique([...people,...orgs]))])
   const page=data.query?.pages?.find(p=>p.ns===0&&p.title===title&&p.pageprops?.wikibase_item===work&&p.pageprops.disambiguation==null)
   if(!page)return []
   const raw=(page.revisions?.[0]?.slots?.main?.content||'').split(/^==/m)[0]
   const at=raw.search(/^\s*(?:The\s+)?'{3}/im)
   if(at<0)return []
   const intro=raw.slice(at).trim(),lines=plain(intro).split(/(?<=[.?!])\s+/)
   const aliases=unique([title,...[...intro.split('\n')[0].matchAll(/'{3}([^'\n]{2,75})'{3}/g)].map(m=>m[1])])
   const rows=[]
   for(const id of people){
    const v=humans[id],name=v?.labels?.en?.value
    if(!name||!ScoutSocial.full(name)||!ids(v,'P31').includes('Q5'))continue
    const workplaces=[...orgs].filter(q=>ids(v,'P108').includes(q))
    if(ctx.institution&&workplaces.length!==1)continue
    const employer=workplaces[0],org=humans[employer]?.labels?.en?.value||ctx.institution
    const line=lines.find(s=>{
     if(!has(s,name)||org&&!has(s,org)&&!has(s,ctx.institution)||s.length>520||/\b(?:not|never|mistakenly|falsely|claims?|disputed)\b/i.test(s))return false
     const parts=s.split(/\binvented\b/i)
     if(parts.length!==2)return false
     const [a,b]=parts
     const subject=key(a).replace(/^the /,'').replace(/ (?:was|is|were)(?: originally| first)?$/,'')
     const object=key(b.split(/\s+(?:while|at|during|in|when|and|as|for|with)\s+/i)[0]).replace(/^the /,'')
     return aliases.some(t=>subject===key(t)&&/^\s*by\b/i.test(b)&&has(b,name)||has(a,name)&&object===key(t))
    })
    if(!line)continue
    const proof={title:title+' · Wikipedia',url:article(title),excerpt:line}
    const records=[{title:title+' · Inventor · '+name,url:wikidata(work,'P61')}]
    if(employer)records.push({title:name+' · '+org,url:wikidata(id,'P108')})
    const headline='Inventor · '+title+(org?' · '+org:'')
    rows.push({name,personId:id,org:org||title,via:'builder',origin:true,headline,jobs:[headline],place:'',text:headline+' '+line,about:line,
     url:v.sitelinks?.enwiki?.title?article(v.sitelinks.enwiki.title):wikidata(id),builder:{proof,records,verified:true}})
   }
   return rows.length===1?rows:[]
  },[])
 }
 return {intent,search}
})()
