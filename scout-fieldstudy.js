// Field studies: the intended use (e.g. a podcast) is not the research topic.
// Discover abstracts, then verify each citation, byline and correspondence record.
const ScoutFieldStudy=(()=>{
 const clean=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim()
 const variables=[
  ['气温','air temperature',/气温|空气温度|air temperatures?/i,/\bair temperatures?\b/i],
  ['相对湿度','relative humidity',/相对湿度|relative humidity/i,/\brelative humidity\b/i],
  ['风速','wind speed',/风速|wind speed/i,/\bwind speeds?\b/i],
  ['噪声','noise',/噪音|噪声|noise levels?/i,/\b(?:noise|sound pressure) levels?\b/i],
  ['颗粒物','particulate matter',/颗粒物|particulate matter/i,/\b(?:particulate matter|pm2\.5|pm10)\b/i],
  ['水温','water temperature',/水温|water temperature/i,/\bwater temperatures?\b/i]
 ]
 const environments=[
  ['街道','street',/街道|行道树|街区|街头|马路|\bstreets?\b/i,/\bstreets?\b/i],
  ['树木','tree',/树木|行道树|树冠|树荫|树下|\btrees?\b/i,/\btrees?\b/i],
  ['绿屋顶','green roof',/屋顶绿化|绿屋顶|green roofs?/i,/\bgreen roofs?\b/i],
  ['公园','park',/公园|\bparks?\b/i,/\bparks?\b/i],
  ['河流','river',/河流|\brivers?\b/i,/\briver(?:s|ine)?\b/i],
  ['学校','school',/学校|\bschools?\b/i,/\bschools?\b/i],
  ['交通','traffic',/交通|车流|\btraffic\b/i,/\btraffic\b/i],
  ['自行车','bicycle',/自行车|\bbicycles?\b/i,/\b(?:bicycles?|cycles?|bikes?)\b/i],
  ['夏季','summer',/夏天|夏季|夏日|\bsummer\b/i,/\bsummers?(?:time)?\b/i],
  ['冬季','winter',/冬天|冬季|冬日|\bwinter\b/i,/\bwinters?(?:time)?\b/i]
 ]
 // A sampling request needs evidence of collection at the specified place.
 // Reusing a data set or simply citing environmental DNA does not suffice.
 const sampling=[
  ['环境 DNA','environmental DNA',/环境\s*DNA|\beDNA\b|\benvironmental DNA\b/i,/\b(?:environmental DNA|eDNA)\b/i],
  ['水样','water samples',/水样|water sampl/i,/\bwater sampl\w+/i],
  ['沉积物','sediment',/沉积物|\bsediment/i,/\bsediments?\b/i],
  ['土壤','soil',/土壤|\bsoils?\b/i,/\bsoils?\b/i]
 ]
 const taxa=[
  ['鱼类','fish',/鱼类|淡水鱼|\bfish(?:es)?\b/i,/\b(?:fish|fishes|ichthyofauna)\b/i],
  ['两栖类','amphibian',/两栖|amphibian/i,/\bamphibians?\b/i],
  ['微生物','microbial',/微生物|microb/i,/\bmicrob\w+/i],
  ['多样性','diversity',/多样性|diversity/i,/\b(?:biodiversity|diversity|species richness)\b/i],
  ['淡水','freshwater',/淡水|fresh ?water/i,/\bfresh ?water\b/i]
 ]
 environments.push(['溪流','stream',/溪流|小溪|\bstreams?\b/i,/\bstreams?\b/i],['湖泊','lake',/湖泊|湖水|\blakes?\b/i,/\blakes?\b/i],['湿地','wetland',/湿地|\bwetlands?\b/i,/\bwetlands?\b/i])
 const method=/采样|取样|sampl(?:ed|ing)|实测|测量|监测|现场观测|\b(?:in.situ|field (?:studies|study|surveys?|observations?)|measur(?:e|es|ed|ing|ements?)|monitor(?:ed|ing)|recorded|sensors?)\b/i
 const blocked=/only|solely|since 20|after 20|before 20|20\d\d|excluding|exclude|affiliation|professor|currently|亲自|本人实地|教授|目前|现任|仅限|只要|至少|最近|必须是|排除|personally|first.hand|\b[A-Z][a-z]+ (?:City|County)\b|(?:\bin|\bnear|\bacross|\bfrom)\s+[A-Z][a-z]+/
 // A causal question can describe the research relationship without
 // specifying a field method. Keep the exposure, subject and setting linked.
 const exposures=[
  ['夜间照明','artificial light at night',/夜间照明|夜间灯光|光污染|夜晚灯光|light pollution|light(?:ing)? at night|night.time light/i,/\b(?:light pollution|(?:artificial |urban )?light(?:s|ing)? at night|night[- ]?time (?:artificial )?light\w*|nocturnal (?:artificial )?light\w*|artificial light\w*|ALAN)\b/i,'(TITLE_ABS:"light pollution" OR TITLE_ABS:"light at night" OR TITLE_ABS:"artificial light" OR TITLE_ABS:"nighttime lights")'],
  ['交通噪声','traffic noise',/交通噪声|交通噪音|traffic noise/i,/\btraffic noise\b/i,'TITLE_ABS:"traffic noise"'],
  ['热岛效应','heat island',/热岛|heat island/i,/\bheat island\w*\b/i,'TITLE_ABS:"heat island"']
 ]
 const effects=[
  ['鸟类迁徙','bird migration',/候鸟迁徙|鸟类迁徙|migrat\w* (?:of )?birds?|bird migration|avian migration/i,/\b(?:birds?|avian|songbirds?|waterbirds?|seabirds?)\b.{0,60}\bmigrat\w*|\bmigrat\w*.{0,60}\b(?:birds?|avian|songbirds?|waterbirds?|seabirds?)\b/i,'((TITLE_ABS:bird* OR TITLE_ABS:avian OR TITLE_ABS:songbird*) AND TITLE_ABS:migrat*)'],
  ['睡眠质量','sleep quality',/睡眠质量|sleep quality/i,/\bsleep quality\b/i,'TITLE_ABS:"sleep quality"'],
  ['睡眠时长','sleep duration',/睡眠时长|sleep duration/i,/\bsleep duration\b/i,'TITLE_ABS:"sleep duration"']
 ]
 function relationship(s){
  if(!/研究|论文|作者|researcher|authors?|papers?/i.test(s)||blocked.test(s)||method.test(s)||/儿童|青少年|成人|老人|患者|女性|孕妇|幼儿|老年|海鸟|水鸟|猛禽|雀|雁|children|adolescents|adults|elderly|patients|women|seabirds|songbirds|waterbirds|raptors|geese/i.test(s))return
  const x=exposures.filter(v=>v[2].test(s)),y=effects.filter(v=>v[2].test(s))
  if(x.length!==1||y.length!==1)return
  const criteria=[...x,...y]
  if(/城市|城镇|urban|cities|city\b/i.test(s))criteria.push(['城市','urban',null,/\b(?:urban\w*|cit(?:y|ies)|metropolitan)\b/i,'(TITLE_ABS:urban* OR TITLE_ABS:city OR TITLE_ABS:cities)'])
  return {relationship:true,criteria,query:criteria.map(v=>v[4]).join(' AND ')}
 }
 function plan(s){
  const relation=relationship(s)
  if(relation)return relation
  if(!method.test(s)||!/(?:研究者|论文|学者|作者|科学家|\b(?:researchers?|papers?|studies|study|authors?|scientists?)\b)/i.test(s)||blocked.test(s))return
  const sample=sampling.filter(v=>v[2].test(s))
  const measurements=[...variables,...sample].filter(v=>v[2].test(s))
  const context=environments.filter(v=>v[2].test(s))
  if(!measurements.length||!context.some(v=>!['summer','winter'].includes(v[1])))return
  const criteria=[...measurements,...context,...(sample.length?taxa.filter(v=>v[2].test(s)):[])]
  if(criteria.length>6)return
  const synonyms={'environmental DNA':'(TITLE_ABS:"environmental DNA" OR TITLE_ABS:eDNA)',diversity:'(TITLE_ABS:diversity OR TITLE_ABS:biodiversity OR TITLE_ABS:"species richness")'}
  const query=criteria.map(v=>synonyms[v[1]]||'TITLE_ABS:' + (['street','tree','park','school','river'].includes(v[1])?v[1]+'*':'"'+v[1]+'"')).join(' AND ')
  return {query,measurements,context,criteria,sample:!!sample.length}
 }
 function adapt(brief,input,cn){
  const c=brief.ctx
  if(c.route||c.org||c.name||c.region||c.handle||c.excluded?.length||c.investment)return brief
  const spec=plan(input)
  if(!spec)return brief
  const zh=cn??/[\u3400-\u9fff]/.test(input)
  const dimensions=spec.criteria.map(v=>v[zh?0:1]),dimensionKeys=spec.criteria.map(v=>v[1])
  const query=dimensionKeys.join(' ')
  const ctx={...c,role:'researcher',fieldStudy:true,relationship:!!spec.relationship,dimensions,dimensionKeys,query,requirements:dimensions,
   minimum:c.minimum||1}
  return {...brief,ctx,query,roleOK:s=>/research author/i.test(s),features:s=>spec.criteria.filter(v=>v[3].test(s)).map(v=>v[zh?0:1]),
   taskOK:s=>spec.criteria.every(v=>v[3].test(s))}
 }
 const measured=/\b(?:measured|monitor(?:ing|ed)|recorded|measurements?|collected|instrumented|sensors?|data loggers?|transects?)\b/i
 const indirect=/\b(?:simulat\w*|hypothetical|predict(?:ion|ed|ing)?|satellite\w*|estimated|model(?:led|ed|ling|ing|s)?|remote sensing|previous (?:research|studies)|proposed|might|other studies)\b/i
 function qualify(rec,p){
  if(!p||!ScoutPapers.doi(rec?.doi)||!rec.title||!rec.abstractText||rec.isRetracted==='Y'||
    !/^\d+$/.test(rec.pmid||'')||!rec.authorList?.author?.length||/^(?:correction|erratum|retract|review|commentary|withdrawn)/i.test(rec.title))return
  const summary=clean(rec.abstractText)
  if(/\b(?:did not measure|never measured|no (?:field |actual |direct )?measurements?|without (?:measuring|field measurements)|meta.analysis|systematic review|literature review|scoping review|propose to|we plan to)\b/i.test(summary))return
  if(!p.criteria.every(v=>v[3].test(rec.title+' '+summary)))return
  const sentences=summary.split(/(?<=[.?!])\s+/)
  if(p.relationship){
   const factual=line=>!/\b(?:not limited to|outside urban|far from urban|propose|might|could|future study|previous stud\w+|unrelated|we plan|may affect|background)\b/i.test(line)
   const relevant=line=>p.criteria.every(v=>v[3].test(line))
   const setting=p.criteria.find(v=>v[1]==='urban')
   if(setting&&!setting[3].test(rec.title)&&!sentences.some(s=>factual(s)&&
    /\b(?:we (?:studied|assessed|measured|quantified|analy[sz]ed|recorded|tracked|observed)|our (?:study|observations)|data (?:from|collected)|surveys? (?:in|of))\b.{0,150}\b(?:urban\w*|city|cities|metropolitan)\b/i.test(s)&&
    !/\b(?:not limited to|unlike|outside|far from|away from|rather than|other studies|compared with previous)\b/i.test(s)))return
   const window=sentences.flatMap((line,i)=>[line,[line,sentences[i+1]].filter(Boolean).join(' ')])
   const passage=window.filter(s=>s.length<640&&factual(s)&&/\b(?:we |our |this study|results|analys\w+|analyz\w+|estimated|investigat\w+|examined|assess\w+|association|effect\w*|observed|documented|reported|found)\b/i.test(s))
    .find(s=>relevant(s)||relevant(rec.title)&&p.criteria[0][3].test(s)&&p.criteria[1][3].test(s))
   if(passage)return passage
   return
  }
  const feature=p.context.filter(v=>!['summer','winter'].includes(v[1]))
  if(p.sample){
   const collection=sentences.find(line=>feature.every(v=>v[3].test(line))&&!indirect.test(line)&&
    !/\b(?:previously|reused|archived|earlier work|previous studies|no samples|not collected|did not|without|reviewed|planned|future|could|should|will|reanalys\w*|available data|published data)\b/i.test(line)&&
    /\b(?:we (?:also )?(?:collected|sampled|took)|(?:samples?|water|sediments?|eDNA|DNA)\b.{0,64}\b(?:collected|sampled|taken|filtered)|collected\b.{0,64}\b(?:samples?|eDNA|water|sediments?|DNA)|sampled\b.{0,64}\b(?:sites|rivers?|lakes?|streams?|locations))\b/i.test(line))
   if(!collection)return
   const methodLine=sentences.find(line=>!indirect.test(line)&&p.measurements.every(v=>v[3].test(line))&&/\b(?:using|used|sequenced|assessed|metabarcoding|detected|measured|sampled|analysed|analyzed|surveyed|collected|identified|applied)\b/i.test(line))
   if(!methodLine)return
   const evidence=[...new Set([collection,methodLine])]
   const covers=extra=>p.criteria.every(v=>v[3].test([rec.title,...evidence,extra].join(' ')))
   if(!covers('')){
    const finding=sentences.find(s=>covers(s)&&!indirect.test(s)&&/\b(?:our (?:results|findings)|we (?:found|detected|observed|identified)|this study|results showed)\b/i.test(s)&&!/\b(?:unrelated|previous|not|might|could|other studies)\b/i.test(s))
    if(!finding)return
    evidence.push(finding)
   }
   return evidence.join(' … ').slice(0,920)
  }
  const joint=sentences.filter(s=>!indirect.test(s)&&measured.test(s)&&p.measurements.every(v=>v[3].test(s))&&feature.every(v=>v[3].test(s)))
  if(!joint.length)return
  const focus=joint[0]
  const finding=sentences.find(s=>s!==focus&&!indirect.test(s)&&/cool(?:ing|er)|reduc|decreas|lower|differ|increas|compar|gradient|effect|varied/i.test(s)&&feature.some(v=>v[3].test(s)||v[1]==='tree'&&/canop|shade/i.test(s)))
  return [focus,finding].filter(Boolean).join(' … ').slice(0,720)
 }
 function join(rec,work,o){
  const id=ScoutPapers.doi(rec.doi),norm=o.norm
  if(!id||id!==ScoutPapers.doi(work?.doi)||work.is_retracted!==false||!/^https:\/\/openalex\.org\/W[1-9]\d+$/.test(work.id)||
     norm(clean(rec.title))!==norm(clean(work.title))||Number(rec.pubYear)!==work.publication_year||
     rec.authorList.author.length!==work.authorships?.length)return []
  const author=rec.authorList.author.map(v=>({given:v.firstName,family:v.lastName,ORCID:v.authorId?.type==='ORCID'?v.authorId.value:''}))
  const list=ScoutPapers.authors({title:[rec.title],author,DOI:id},work,{ctx:{},taskOK:()=>true},norm)
  return list.filter(v=>v.name.split(' ')[0].length>1)
 }
 // A registry can translate an institution's label. Compare the complete
 // original affiliation, position, full name, DOI and address on both copies.
 function corresponding(person,rec,work,norm){
  const i=person.position-1,rows=work.authorships,authors=rec.authorList.author
  const addresses=s=>[...new Set((s.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b/gi)||[]).map(v=>v.toLowerCase()))]
  const affiliations=authors.map(v=>(v.authorAffiliationDetailsList?.authorAffiliation||[]).map(a=>a.affiliation||''))
  const raw=rows.map(v=>v.raw_affiliation_strings||[])
  if(!rows[i]?.is_corresponding||!affiliations[i]?.length||!raw[i]?.length)return
  const ids=addresses(affiliations[i].join(' '))
  if(ids.length!==1||/^(?:admin|info|support|noreply|contact|office|editor|team|research|correspondence|editorial|no-reply)@/.test(ids[0]))return
  const email=ids[0]
  for(const xs of [affiliations,raw]){
   const sets=xs.map(v=>addresses(v.join(' ')))
   if(sets[i].length!==1||sets[i][0]!==email||sets.filter(set=>set.includes(email)).length!==1)return
  }
  const line=affiliations[i].find(v=>v.toLowerCase().includes(email)&&raw[i].some(a=>norm(a)===norm(v)))
  if(!line)return
  const affiliation=clean(line.split(/(?:electronic address|e-?mail|[\w.+%-]+@)/i)[0]).replace(/[. ,;:]+$/,'')
  if(affiliation.length<18||affiliation.includes('@'))return
  return {email,affiliation,source:'https://pubmed.ncbi.nlm.nih.gov/'+rec.pmid+'/'}
 }
 async function search(o,brief){
  const c=brief.ctx
  if(!c.fieldStudy)return []
  const p=plan(c.core||o.b?.topic||c.topic)
  if(!p)return []
  const stats=c.methodScan={read:0,matched:0,checked:0}
  const papers=await o.tool('work','Europe PMC · '+c.query,async()=>{
   const params=new URLSearchParams({query:p.query,resultType:'core',pageSize:60,format:'json'})
   const data=await (await o.get('https://www.ebi.ac.uk/europepmc/webservices/rest/search?'+params,{},11500)).json()
   const items=data.resultList?.result||[]
   stats.read=items.length
   return items.map(rec=>({rec,method:qualify(rec,p)})).filter(v=>v.method)
    .sort((a,b)=>Number(p.criteria.every(v=>v[3].test(b.rec.title)))-Number(p.criteria.every(v=>v[3].test(a.rec.title)))||Number(JSON.stringify(b.rec.authorList).includes('@'))-Number(JSON.stringify(a.rec.authorList).includes('@')))
  },[])
  stats.matched=papers.length
  const groups=await Promise.all(papers.slice(0,5).map(({rec,method})=>o.tool('identity','OpenAlex · '+clean(rec.title).slice(0,88),async()=>{
   const id=ScoutPapers.doi(rec.doi)
   const work=await (await o.get('https://api.openalex.org/works/https://doi.org/'+id,{},9200)).json()
   const rows=join(rec,work,o)
   if(!rows.length)return []
   stats.checked++
   for(const v of rows){
    if(p.relationship)v.titleFit=p.criteria.filter(k=>k[3].test(rec.title)).length
    v.paperContact=corresponding(v,rec,work,o.norm)
    v.paperEvidence.excerpt=method
    v.about=clean(rec.title+' '+rec.abstractText)
    v.text=v.name+' '+v.about
    v.pubmed={title:'PubMed · '+clean(rec.title),url:'https://pubmed.ncbi.nlm.nih.gov/'+rec.pmid+'/'}
   }
   return rows
  },[])))
  return ScoutPapers.select(groups,o.norm,c).map(x=>{
   const evidence={verified:true,method:x.paperEvidence.excerpt,proof:x.paperEvidence,records:[x.pubmed,x.paperRecord,...x.otherPapers]}
   return {...x,fieldstudy:evidence,methods:evidence}
  })
 }
 return {plan,adapt,qualify,join,corresponding,search}
})()
