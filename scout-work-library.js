// Dated, human-reviewed source summaries. Recheck every task against the
// product's own descriptions, then join only its explicitly credited founder.
// A mention of a person on an industry page is not a founding relationship.
const ScoutWorkLibrary=(()=>{
 const accepted=new WeakMap()
 const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'')
 const strict=/个人贡献|本人负责|亲自|主导|亲手|现任|最近|本月|近期|最近|去年|去年以来|签约|主笔|销售给|(?:提升|增加|降低|超过)了?\s*\d|\b(?:personally|led|currently|current|recently|since|former|yesterday|last (?:year|month|week)|proven results|improved by|delivered to|sold to)\b|\d+(?:\.\d+)?%/i
 function eligible(c){
  return c.role==='founder'&&c.dimensions?.length>0&&!c.handle&&!c.route&&!c.region&&!c.org&&!c.name&&!c.technical&&!c.staff&&!c.excluded?.length&&!c.requireGitHub&&!c.foundedYear&&!strict.test(c.topic)&&!!c.productNeed
 }
 function source(o,v){
  try{
   if(typeof v!=='string'||!o.valid(v)||!v.startsWith('https://'))return ''
   const u=new URL(v)
   return u.username||u.password||/^(?:[a-z]+\.)?linkedin\.com$/i.test(u.hostname)?'':v
  }catch{return ''}
 }
 function match(o,brief,entries){
  if(!eligible(brief.ctx)||!Array.isArray(entries))return []
  const accounts=new Map()
  for(const p of entries){
   const h=ScoutSocial.xAccount(p.social?.url)?.toLowerCase()
   if(!h)continue
   accounts.set(h,accounts.has(h)&&accounts.get(h)!==p.name?'':p.name)
  }
  return entries.flatMap(p=>{
   const {name,org,title,date}=p,roleSource=source(o,p.roleSource),site=source(o,p.site)
   if(!site||!roleSource||!org||!ScoutSocial.full(name)||!brief.roleOK(title)||!/^\d{4}-\d{2}-\d{2}$/.test(date))return []
   const joint=(p.work||[]).filter(w=>w.text&&source(o,w.url)).map(w=>({url:w.url,excerpt:w.text,title:org+' · Product documentation'}))
   if(!joint.some(w=>w.url!==roleSource))return []
   const summary=joint.map(w=>w.excerpt).join(' ')
   if(!brief.taskOK(summary))return []
   const occupation=title+' - '+org,h=ScoutSocial.xAccount(p.social?.url)?.toLowerCase()
   const social=h&&accounts.get(h)===name&&norm(h)!==norm(org)&&source(o,p.social.source)?
    {url:'https://x.com/'+h,source:p.social.source,handle:h,method:'catalog'}:null
   const catalog={kind:'documentation',source:roleSource,asOf:date,site,summary,joint,social,quality:4}
   accepted.set(catalog,{name,org,roleSource,summary})
   return [{name,org,via:'catalog',catalog,url:roleSource,occupation,headline:occupation,jobs:[occupation],text:summary,about:'',place:''}]
  })
 }
 function credited(x){
  const record=accepted.get(x.catalog)
  return !!record&&record.name===x.name&&record.org===x.org&&record.roleSource===x.url&&record.summary===x.catalog.summary
 }
 async function search(o,brief){
  if(!eligible(brief.ctx))return []
  return o.tool('work','Public product documentation',async()=>match(o,brief,await (await o.get('scout-work-sources.json?v=28',{},5500)).json()),[])
 }
 return {search,credited,match}
})()
