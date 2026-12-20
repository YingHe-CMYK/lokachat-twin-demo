// Discover terminology from real interlanguage links. The input is a subject,
// never a person's name, institutional directory, or the whole conversation.
const ScoutTopics=(()=>{
 function subjects(input){
  const body=input.match(/(?:^|请教|认识|帮我找|找|寻找|(?:一|二|两|三|四|五|\d)(?:位|名)|从事|专门|专注|做|想|在)研究(?:方向为|方向是|关于)?([^，。！？\n]{2,55}?)(?:的?(?:[论文]*通讯作者|论文作者|研究(?:人员|员|者)|学者|专家|教授)|，|。|$)/)?.[1]||input.match(/(?:请教|寻找|帮我找|想找|找)(?:(?:一|二|两|三|四|五|\d)(?:位|名))?(?:专攻|从事|做过|做|专注于|专门做|在)?([^，。！？\n]{2,42}?)(?:相关|方向|方面|领域)?(?:发过论文|发表过论文|有论文|研究)?的(?:论文作者|通讯作者|学者|研究人员|研究员|研究者)(?:[，。！？]|$)/)?.[1]
  if(!body||/不含|排除|不要|优先|最好|至少|或者|任职|来自|学校|大学|学院|实验室|团队|老师|公司|关于|领域|顶尖|限定/.test(body))return []
  const parts=body.replace(/(?:相关|方向|文献|论文|领域|问题|交叉|方面|技术)?的?$/,'').split(/(?:以及|和|与|、|及)/).map(t=>t.trim())
  return parts.length<=3&&parts.every(s=>/^[\u3400-\u9fff]{2,18}$/.test(s))?[...new Set(parts)]:[]
 }
 function labels(data,terms){
  const redirects=new Map([...(data?.query?.normalized||[]),...(data?.query?.converted||[]),...(data?.query?.redirects||[])].filter(r=>!r.tofragment).map(e=>[e.from,e.to]))
  const records=(data?.query?.pages||[]).filter(p=>p.ns===0&&p.pageid&&!p.pageprops?.hasOwnProperty('disambiguation'))
  return terms.map(term=>{
   let target=term
   for(let n=0;n<4&&redirects.has(target);n++)target=redirects.get(target)
   const hit=records.find(p=>p.title===target)
   const title=hit?.langlinks?.find(v=>v.lang==='en')?.title?.replace(/[‐–—]/g,'-')
   if(!title||!/^[a-z][a-z0-9 -]{1,75}$/i.test(title))return null
   return {term,en:title.toLowerCase(),url:'https://zh.wikipedia.org/?curid='+hit.pageid}
  })
 }
 const lemma=s=>s.toLowerCase().replace(/ies$/,'y').replace(/s$/,'').replace(/(?:ing|ed)$/,'').replace(/e$/,'')
 const words=s=>s.toLowerCase().match(/[a-z0-9]+/g)?.map(lemma)||[]
 function phrase(title,trans){
  const tokens=words(title),key=words(trans)
  return tokens.some((_,i)=>key.every((word,j)=>tokens[i+j]===word))
 }
 // A translated concept must have a unique exact Chinese label or alias and a
 // corresponding English article. Refuse ambiguous labels and publication titles.
 function dictionary(data,term){
  const records=Object.values(data?.entities||{}).filter(e=>{
   if(!/^Q[1-9]\d*$/.test(e.id)||e.type!=='item'||!e.sitelinks?.enwiki?.title)return false
   const names=[...Object.values(e.labels||{}),...Object.values(e.aliases||{}).flat()]
   const classes=e.claims?.P31?.map(c=>c.mainsnak?.datavalue?.value?.id)||[]
   return names.some(n=>/^zh(?:-|$)/.test(n.language)&&n.value===term)&&
    !classes.some(v=>['Q13442814','Q4167410','Q5','Q571','Q4167836','Q11266439'].includes(v))
  })
  const page=records[0],en=page?.sitelinks?.enwiki?.title?.replace(/[‐–—]/g,'-')
  if(records.length!==1||!/^[a-z][a-z0-9 -]{1,75}$/i.test(en||''))return null
  return {term,en:en.toLowerCase(),url:'https://www.wikidata.org/wiki/'+page.id}
 }
 async function lookup(o,term){
  const read=async args=>(await o.get('https://www.wikidata.org/w/api.php?'+new URLSearchParams({...args,format:'json',origin:'*'}),{},4400)).json()
  const hits=await read({action:'wbsearchentities',search:term,language:'zh',limit:'6',type:'item'})
  const ids=(hits.search||[]).map(v=>v.id).filter(id=>/^Q[1-9]\d*$/.test(id))
  if(!ids.length||ids.length>=6)return null
  return dictionary(await read({action:'wbgetentities',ids:ids.join('|'),props:'labels|aliases|sitelinks|claims',languages:'zh|zh-hans|zh-cn|zh-hant|zh-tw',sitefilter:'enwiki'}),term)
 }
 // Previously resolved topic labels only. No publication, institution or author
 // is cached. Cache absence/ambiguity never relaxes another requested facet.
 const glossary=new Map([
  ['量子纠缠','quantum entanglement',157596],['量子隐形传态','quantum teleportation',740615],
  ['脑机接口','brain-computer interface',428117],['睡眠呼吸暂停','sleep apnea',579749],
  ['心房颤动','atrial fibrillation',3923373]
 ].map(([term,en,page])=>[term,{term,en,url:'https://zh.wikipedia.org/?curid='+page}]))
 async function adapt(o,brief,input){
  const c=brief.ctx
  if(c.route||c.org||c.name||c.role!=='researcher'||c.excluded?.length||!(o.b.inputCN??o.b.cn))return brief
  const terms=subjects(input)
  const known=term=>c.dimensions.filter((k,i)=>/[a-z]/i.test(c.dimensionKeys[i])&&(k===term||brief.features(term).includes(k)))
  if(!terms.length||terms.every(t=>known(t).length))return brief
  const missing=terms.filter(t=>!known(t).length)
  const cached=missing.map(k=>glossary.get(k)).filter(Boolean)
  const unknown=missing.filter(t=>!glossary.has(t))
  const data=unknown.length?await o.tool('plan','Wikipedia · topic labels',async()=>{
   const query=new URLSearchParams({action:'query',titles:unknown.join('|'),prop:'langlinks|pageprops',ppprop:'disambiguation',lllang:'en',lllimit:'20',converttitles:1,redirects:1,format:'json',formatversion:2,origin:'*'})
   const response=await o.get('https://zh.wikipedia.org/w/api.php?'+query,{},4600)
   const payload=await response.json()
   const mapped=labels(payload,unknown)
   // Only retry actual missing pages, never a known disambiguation.
   if(payload.query?.pages?.some(p=>p.missing===true)&&!payload.query.pages.some(p=>p.pageprops?.hasOwnProperty('disambiguation'))){
    await Promise.all(unknown.map(async(term,i)=>{
     if(!mapped[i])mapped[i]=await o.tool('plan','Wikidata · '+term,()=>lookup(o,term),null)
    }))
   }
   return mapped
  },[]):[]
  data.push(...cached)
  const facets=terms.map(term=>{
   const label=data.find(v=>v?.term===term)
   if(label)return {...label,test:s=>phrase(s,label.en)||s.includes(term)}
   const matched=known(term)
   if(!matched.length||matched.some(k=>!/[a-z]/i.test(c.dimensionKeys[c.dimensions.indexOf(k)])))return null
   return {term,en:matched.map(k=>c.dimensionKeys[c.dimensions.indexOf(k)]).join(' '),test:s=>matched.every(k=>brief.features(s).includes(k))}
  })
  if(facets.some(f=>!f)){
   // Never search a broader, easier subject after silently dropping a qualifier.
   c.unresolvedTopics=terms.filter((_,i)=>!facets[i])
   return {...brief,taskOK:()=>false}
  }
  const features=s=>facets.filter(f=>f.test(s)).map(f=>f.term)
  const keys=facets.map(f=>f.en),query='researcher '+keys.join(' ')
  return {...brief,features,taskOK:s=>features(s).length===terms.length,query,ctx:{...c,query,dimensions:terms,dimensionKeys:keys,translations:data.filter(Boolean),must:keys.join(' ')}}
 }
 return {subjects,labels,dictionary,adapt,phrase}
})()
