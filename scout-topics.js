// Discover terminology from real interlanguage links. The input is a subject,
// never a person's name, institutional directory, or the whole conversation.
const ScoutTopics=(()=>{
 function subjects(input){
  const body=input.match(/(?:^|请教|认识|帮我找|找|寻找|(?:一|二|两|三|四|五|\d)(?:位|名)|从事|专门|专注|做|想|在)研究(?:方向为|方向是|关于)?([^，。！？\n]{2,55}?)(?:的?(?:[论文]*通讯作者|论文作者|研究(?:人员|员|者)|学者|专家|教授)|，|。|$)/)?.[1]
  if(!body||/不含|排除|不要|优先|最好|至少|或者|任职|来自|学校|大学|学院|实验室|团队|老师|公司|关于|领域|顶尖|限定/.test(body))return []
  const parts=body.replace(/(?:相关|方向|文献|论文|领域|问题|交叉|方面|技术)?的?$/,'').split(/(?:以及|和|与|、|及)/).map(t=>t.trim())
  return parts.length<=3&&parts.every(s=>/^[\u3400-\u9fff]{2,18}$/.test(s))?[...new Set(parts)]:[]
 }
 function labels(data,terms){
  const redirects=new Map([...(data?.query?.normalized||[]),...(data?.query?.redirects||[])].filter(r=>!r.tofragment).map(e=>[e.from,e.to]))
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
 async function adapt(o,brief,input){
  const c=brief.ctx
  if(c.route||c.org||c.name||c.role!=='researcher'||c.excluded?.length||!o.b.cn)return brief
  const terms=subjects(input)
  const known=term=>c.dimensions.filter((k,i)=>/[a-z]/i.test(c.dimensionKeys[i])&&(k===term||brief.features(term).includes(k)))
  if(!terms.length||terms.every(t=>known(t).length))return brief
  const unknown=terms.filter(t=>!known(t).length)
  const data=await o.tool('plan','Wikipedia · topic labels',async()=>{
   const query=new URLSearchParams({action:'query',titles:unknown.join('|'),prop:'langlinks|pageprops',ppprop:'disambiguation',lllang:'en',lllimit:'20',redirects:1,format:'json',formatversion:2,origin:'*'})
   const response=await o.get('https://zh.wikipedia.org/w/api.php?'+query,{},4600)
   return labels(await response.json(),unknown)
  },[])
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
 return {subjects,labels,adapt,phrase}
})()
