// Use feature words only to find articles. An article is admissible when
// the lead describes its own product and the founder search independently
// resolves the very same article and Wikidata item.
const ScoutEncyclopedia=(()=>{
 const titleOK=s=>typeof s==='string'&&/^[\p{L}\d][\p{L}\p{M}\d &'’.,()+!-]{1,78}$/u.test(s)&&
  !/^(?:(?:List|Comparison|History|Timeline|Criticism|Glossary|Overview) of |Category:)|\(disambiguation\)/i.test(s)
 const base=s=>s.replace(/\s+\((?:company|app|software|organization|website|business)\)$/i,'').trim()
 const key=s=>base(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\d]/gu,'')
 const scopeAliases={'visual impairment':'blind','blind users':'blind','live video':'video','video calls':'video','mobile app':'app','home appliances':'appliance','community repair':'repair','borrow and return':'return'}
 function queries(c){
  const names=(c.dimensionKeys||[]).filter(s=>typeof s==='string'&&/^[a-z][a-z0-9 -]{1,38}$/i.test(s))
  const terms=[...new Set(names.map(t=>scopeAliases[t.toLowerCase()]||t.toLowerCase()).filter(t=>!/^(?:ai|app|application|platform|mobile|tool|software|business|startup|founder|company)$/.test(t)))]
  if(terms.length<2)return []
  const words=terms.slice(0,5)
  const main=words.join(' ').slice(0,140)
  const alternate=words.slice(0,3).map(t=>t.replace(/(?<!s)s$/,'')).join(' ')+' app'
  return [...new Set([main,alternate])]
 }
 const reject=/https?:|@|[<>]|\b(?:not yet|yet to|plans? to|planned|unavailable|no longer|does not|doesn.t|cannot|without|unlike|replac(?:e|es|ing)|instead of|competitors?|rivals?|alternatives? to|similar to|other apps?|third.party|compared (?:to|with)|no (?:human )?volunteers?|defunct|discontinued|previously known as|inspired by)\b/i
 const product=/\b(?:apps?|applications?|software|companies|company|enterprise|platforms?|service|network|non[- ]?profit|organi[zs]ation|website|startup|tool|foundation|charity|business)\b/i
 const action=/\b(?:connect\w*|allow\w*|provid\w*|offer\w*|us(?:es?|ers?|ing)|pair\w*|link\w*|enable\w*|facilitat\w*|match\w*|help\w*|assist\w*|bring\w*|put\w*|serv\w*|deliver\w*|support\w*|let[s]?|through|via|designed)\b/i
 function article(p,brief){
  const id=p?.pageprops?.wikibase_item
  if(p?.ns!==0||p.missing||p.pageprops?.disambiguation!=null||!/^Q[1-9]\d*$/.test(id)||!titleOK(p.title)||typeof p.extract!=='string')return
  const org=base(p.title),text=p.extract.slice(0,1800).replace(/\s+/g,' ').trim()
  if(!org||text.length<36)return
  const lead=/^The /i.test(org)?text:text.replace(/^The /i,'')
  const prefix=lead.slice(0,org.length)
  if(key(prefix)!==key(org))return
  const subject=lead.slice(org.length)
  if(!/^(?:\s|[,(-])/.test(subject)||!/^.{0,95}?\b(?:is|are|provides|offers|connects)\b/i.test(subject))return
  const parts=text.split(/(?<=[.!?])\s+/)
  let excerpt=''
  for(const sentence of parts.slice(0,4)){
   if(reject.test(sentence)||/\b(?:whereas|competitors?|in contrast|other (?:services|products|platforms)|directory of|review of|lists? (?:software|tools|apps))\b/i.test(sentence)||excerpt.length+sentence.length>740)break
   if(excerpt&&!/^(?:It|Its|The (?:app|application|service|company|network|software|organization|platform|tool)|Users?|Volunteers?|Using (?:the|a)|Through (?:the|a)|With (?:the|a)|People|Blind|Sighted)\b/i.test(sentence)&&
     key(sentence.slice(0,org.length))!==key(org))break
   excerpt=(excerpt+' '+sentence).trim()
   if(!product.test(excerpt)||!action.test(excerpt)||!brief.scopeOK(excerpt)||!brief.taskOK(excerpt))continue
   // Reject incidental matches such as blind trials or a list of unrelated functions.
   if(/blind (?:test|study|review|trial|date|spot)\b|double[- ]blind|unrelated to|(?:articles?|news|stories) about/i.test(excerpt))continue
   if(brief.ctx.dimensionKeys.some(k=>/blind users|visual impairment/i.test(k))&&
    !/\b(?:blind(?:ness| or | and | users?| people| persons?| individuals?| community)|the blind|(?:is|are) blind|visually impaired|low vision|vis(?:ual|ion) impairments?)\b/i.test(excerpt))continue
   const labels=new Set(brief.features(excerpt))
   if(!brief.ctx.dimensions.every(dim=>labels.has(dim)))continue
   return {org,id,title:p.title,excerpt,url:'https://en.wikipedia.org/wiki/'+encodeURIComponent(p.title.replace(/ /g,'_'))}
  }
 }
 function join(docs,founders,brief){
  return founders.flatMap(x=>{
   if(!x.company?.verified||!x.name||!x.org||!x.url||!brief.roleOK(x.occupation)||!brief.placeOK(x.place||''))return []
   const exact=docs.filter(d=>key(d.org)===key(x.org))
   if(exact.length!==1)return []
   const doc=exact[0]
   if(!brief.scopeOK(doc.excerpt)||!brief.taskOK(doc.excerpt)||x.company.proof?.url!==doc.url||
    !x.company.records?.some(r=>r.url==='https://www.wikidata.org/wiki/'+doc.id+'#P112'))return []
   const proof={title:doc.title+' · Wikipedia',url:doc.url,excerpt:doc.excerpt}
   return [{...x,text:x.text+' '+doc.excerpt,about:doc.excerpt,company:{...x.company,proof,product:doc.excerpt}}]
  })
 }
 async function search(o,brief){
  const c=brief.ctx
  if(!c.scope||c.role!=='founder'||c.name||c.org||c.route||c.technical||c.foundedYear||c.handle||c.region||c.investment||c.excluded?.length||
    !brief.scopeOK||!c.dimensionKeys?.length||/本人开发|亲自开发|现任|personally built|currently|current CEO/i.test(c.topic||''))return []
  const terms=queries(c)
  if(!terms.length)return []
  const stats=c.encyclopediaScan={read:0,matched:0,verified:0}
  const batches=await Promise.all(terms.map(term=>o.tool('work','Wikipedia · '+term,async()=>{
   const params=new URLSearchParams({action:'query',generator:'search',gsrsearch:term,gsrnamespace:0,gsrlimit:10,
    prop:'extracts|pageprops',exintro:1,explaintext:1,exlimit:10,format:'json',formatversion:2,origin:'*'})
   const data=await (await o.get('https://en.wikipedia.org/w/api.php?'+params,{},8000)).json()
   if(!data||data.error)throw Error('Search unavailable')
   return Array.isArray(data.query?.pages)?data.query.pages.slice(0,10):[]
  },[])))
  const pages=[...new Map(batches.flat().map(p=>[p?.title,p])).values()]
  stats.read=pages.length
  const docs=pages.map(p=>article(p,brief)).filter(Boolean)
  const selected=docs.filter(d=>docs.filter(v=>key(v.org)===key(d.org)).length===1).slice(0,5)
  stats.matched=selected.length
  if(!selected.length||o.signal?.aborted)return []
  const rows=await ScoutCompanies.search(o,brief,selected.map(d=>d.org))
  const result=join(selected,rows,brief)
  stats.verified=result.length
  return result
 }
 return {queries,article,join,search}
})()
