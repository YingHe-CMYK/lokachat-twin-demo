// Missing company infoboxes: look for a named creator in a biography and a
// second entry, or a dated founding sentence and a translated founder field.
// These entries share a publisher. They do not establish present-day roles.
const ScoutHistory=(()=>{
 const strip=s=>s.replace(/<!--[\s\S]*?-->|<ref\b[^>]*\/\s*>|<ref\b[^>]*>[\s\S]*?<\/ref>/ig,'')
  .replace(/\[\[([^\[\]]+)\]\]/g,(_,v)=>v.split('|').pop()).replace(/'{2,}/g,'')
 const article=(lang,title)=>'https://'+lang+'.wikipedia.org/wiki/'+encodeURIComponent(title.replace(/ /g,'_'))
 const content=p=>strip(p.revisions?.[0]?.slots?.main?.content||'')
 const escapeRE=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
 const full=s=>ScoutSocial.full(s)&&/^\p{Lu}[\p{L}.'’-]+(?: (?:de |van |von )?\p{Lu}[\p{L}.'’-]+){1,3}$/u.test(s)
 async function search({get,tool,norm},brief){
  const {org,role,foundedYear:year,name:target,dimensions,region}=brief.ctx
  if(role!=='founder'||!org||region||dimensions.some(v=>v!==year)||!/^[\p{L}\d &.'’-]{2,69}$/u.test(org))return []
  const read=(lang,params)=>tool('work','Wikipedia · '+lang+' · founders',async()=>{
   const url='https://'+lang+'.wikipedia.org/w/api.php?'+new URLSearchParams({...params,action:'query',prop:'pageprops|revisions',rvprop:'content',rvslots:'main',format:'json',formatversion:2,origin:'*'})
   const result=await (await get(url,{},9600)).json()
   if(!result.query?.pages)throw Error('empty')
   return result.query.pages.filter(p=>p.ns===0&&p.pageprops?.wikibase_item&&p.pageprops?.disambiguation==null&&p.revisions?.length)
  },[])
  const [pages,others]=await Promise.all([
   read('en',{generator:'search',gsrsearch:'"'+org+'" founder',gsrlimit:6}),
   year?read('fr',{titles:org,redirects:1}):[]
  ])
  const headline='Founder - '+org
  const person=(name,p,ref,lang,snippet)=>({name,org,via:'history',personId:year?'':p.pageprops.wikibase_item,jobs:[headline],headline,place:'',url:article(lang,ref.title),text:[headline,name,snippet].join(' '),
   history:{proof:{url:article('en',p.title),title:p.title,excerpt:snippet},records:[{title:ref.title+' · '+lang,url:article(lang,ref.title)}],verified:true}})
  const matches=[]
  if(year){
   const company=pages.find(p=>norm(p.title)===norm(org))
   const other=others.find(p=>p.pageprops.wikibase_item===company?.pageprops.wikibase_item)
   if(!company||!other)return []
   const statement=content(company).split(/(?<=[.?!])\s+|\n/).find(s=>norm(s).startsWith(norm(org)+' was founded in '+year+' by '))
   const date=content(other).match(/^\s*\|\s*(?:date de création|fondation|création)\s*=\s*([^\n]+)/im)?.[1]||''
   if(!statement||!new RegExp('\\b'+year+'\\b').test(date))return []
   const field=content(other).match(/^\s*\|\s*fondateurs?\s*=\s*([^\n]+)/im)?.[1]||''
   for(const item of field.replace(/<br\s*\/?>/ig,',').split(/,|;| et /)){
    const name=item.replace(/\s*\([^)]+\)\s*$/,'').trim()
    const clause=statement.split(/\bby\b/)[1]?.split(/, (?:who|which)|\bas (?:part|a)\b/)[0]
    if(full(name)&&clause?.includes(name))matches.push(person(name,company,other,'fr',statement.slice(0,250)))
   }
  }else{
   for(const bio of pages){
    const name=bio.title.replace(/\s+\([^)]+\)$/,'')
    if(!full(name)||!/\{\{\s*infobox[ _]+(?:person|entrepreneur|writer|business person|biography|scientist)/i.test(content(bio)))continue
    const job=content(bio).match(/^\s*\|\s*(?:occupation|known_for|title)\s*=\s*([^\n]+)/im)?.[1]||''
    if(!new RegExp('^(?:co[- ]?)?founder(?: and (?:managing )?partner)?(?:, | of | at )'+escapeRE(org)+'(?:$|[,.])','i').test(job.trim()))continue
    const ref=pages.find(p=>p!==bio&&new RegExp('(?:^|[^\\p{L}])'+escapeRE(name)+',? (?:co[- ]?)?founded '+escapeRE(org)+'(?:[^\\p{L}]|$)','iu').test(content(p)))
    if(ref)matches.push(person(name,bio,ref,'en',name+' · '+job.trim().slice(0,150)))
   }
  }
  return matches.filter(x=>!target||norm(target)===norm(x.name))
 }
 return {search}
})()
