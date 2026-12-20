// Short professional briefs. Treat job function, level and geography as
// separate requirements. Never infer a location from the employer's HQ.
const ScoutProfession=(()=>{
 const plain=s=>String(s||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
  .replace(/&/g,' and ').replace(/[^\p{L}\p{N}+#]+/gu,' ').trim().replace(/\s+/g,' ')
 const has=(s,key)=>!!key&&(' '+plain(s)+' ').includes(' '+plain(key)+' ')
 const geography=[
  ['san francisco','sf'],['new york city','nyc'],['los angeles','la'],['washington dc','dc','district of columbia'],
  ['san francisco bay area','sf bay area','bay area'],['dallas fort worth','dfw'],
  ['united states','us','usa','united states of america'],['united kingdom','uk','great britain'],
  ['united arab emirates','uae'],['hong kong','hk'],['bengaluru','bangalore'],['mumbai','bombay'],
  ['munich','munchen'],['sao paulo'],['middle east and north africa','mena'],
  ['north america','na'],['americas','amer'],['czechia','czech republic'],['new delhi','delhi'],['gurugram','gurgaon'],
  ['asia pacific','apac'],['latin america','latam'],['europe middle east and africa','emea']
 ]
 const states='AL Alabama|AK Alaska|AZ Arizona|AR Arkansas|CA California|CO Colorado|CT Connecticut|DE Delaware|FL Florida|GA Georgia|HI Hawaii|ID Idaho|IL Illinois|IN Indiana|IA Iowa|KS Kansas|KY Kentucky|LA Louisiana|ME Maine|MD Maryland|MA Massachusetts|MI Michigan|MN Minnesota|MS Mississippi|MO Missouri|MT Montana|NE Nebraska|NV Nevada|NH New Hampshire|NJ New Jersey|NM New Mexico|NY New York|NC North Carolina|ND North Dakota|OH Ohio|OK Oklahoma|OR Oregon|PA Pennsylvania|RI Rhode Island|SC South Carolina|SD South Dakota|TN Tennessee|TX Texas|UT Utah|VT Vermont|VA Virginia|WA Washington|WV West Virginia|WI Wisconsin|WY Wyoming'
 for(const state of states.split('|'))geography.push([plain(state.slice(3)),plain(state.slice(0,2))])
 const locations=new Map()
 for(const group of geography)for(const name of group)if(!locations.has(name))locations.set(name,group)
 // Also accept location-first requests. Prefer a complete geographic name
 // over splitting "North Carolina" or "Greater New York City" in two.
 const starts=[
  'africa|americas|south america|north america|central america|europe|central europe|southern europe|eastern europe|western europe',
  'northern europe|east coast|west coast|northwest|northeast|southwest|southeast|new england|silicon valley|pacific northwest',
  'mountain west|benelux|nordics|dach|anz|dmv|asia|southeast asia|east asia|south asia',
  'middle east|sub saharan africa|seattle|portland|san diego|boston|austin|baltimore|phoenix|atlanta',
  'arlington|denver|philadelphia|columbus|orlando|mountain view|dallas|houston|miami|san jose',
  'palo alto|san antonio|san mateo|toronto|vancouver|detroit|nashville|indianapolis|raleigh|pittsburgh',
  'charlotte|minneapolis|waterloo|barcelona|osaka|milan|new delhi|chennai|leeds|manchester',
  'glasgow|edinburgh|bristol|belfast|beijing|new york city|sacramento|salt lake city|boise|tampa',
  'st louis|fort worth|boulder|charleston|cincinnati|gulf coast|mid atlantic|york|oxford|cambridge',
  'birmingham|montreal|ottawa|calgary|edmonton|brisbane|auckland|hyderabad|pune|noida',
  'kolkata|delhi ncr|ncr|research triangle|shenzhen|guangzhou|chengdu|hong kong|manila|doha',
  'taipei',
 ].join('|')
 const prefixes=new Set([...locations.keys(),...starts.split('|')])
 // Browser-provided locale and time zone tables cover places beyond the
 // abbreviations above. Do not download a place database for a page view.
 let expanded=false
 function expandPrefixes(){
  if(expanded)return
  expanded=true
  if(typeof Intl!=='undefined'&&Intl.supportedValuesOf)
   for(const zone of Intl.supportedValuesOf('timeZone'))if(zone.includes('/'))prefixes.add(plain(zone.split('/').at(-1)))
  if(typeof Intl!=='undefined'&&Intl.DisplayNames){
   const countries=new Intl.DisplayNames('en',{type:'region',fallback:'none'})
   for(const a of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')for(const b of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'){
    const country=countries.of(a+b)
    if(country)prefixes.add(plain(country))
   }
  }
 }
 const aliases={
  swe:'software engineer',sre:'site reliability engineer',bdr:'business development representative',sdr:'sales development representative',
  csm:'customer success manager',tam:'technical account manager',hrbp:'human resources business partner',apm:'associate product manager',
  ae:'account executive',ml:'machine learning',ai:'artificial intelligence',nlp:'natural language processing',ux:'user experience',
  ui:'user interface',hr:'human resources',pr:'public relations',ip:'intellectual property',it:'information technology',
  sdet:'software development engineer in test',devrel:'developer relations',revops:'revenue operations',dba:'database administrator',pmm:'product marketing manager',cto:'chief technology officer',cfo:'chief financial officer',cmo:'chief marketing officer',
  vp:'vice president',sr:'senior',jr:'junior',mgr:'manager',eng:'engineer'
 }
 const titles=/\b(?:accountants?|administrators?|advocates?|advis[oe]rs?|analysts?|architects?|artists?|associates?|auditors?|brokers?|chemists?|coaches?|coders?|consultants?|controllers?|coordinators?|counsels?|designers?|developers?|directors?|economists?|editors?|educators?|engineers?|executives?|evangelists?|fellows?|generalists?|illustrators?|interns?|lawyers?|leads?|managers?|marketers?|officers?|owners?|paralegals?|partners?|planners?|principals?|producers?|professors?|programmers?|recruiters?|representatives?|reps?|researchers?|scientists?|specialists?|statisticians?|strategists?|technicians?|testers?|trainers?|treasurers?|writers?|developer relations|sales operations|marketing operations|trust and safety|chief of staff|(?:swe|sdet|devrel|revops|dba|pmm|pm|tpm|devops|sre|bdr|sdr|csm|tam|hrbp|apm|ae|cto|cfo|cmo|vps?)s?)$/
 const heads=/^(?:(?:senior|vice|associate|deputy|executive|assistant|enterprise) )?(?:heads?|directors?|vps?|vice presidents?|managers?|leads?|chiefs?) of [a-z]/
 const leadership=/\b(?:director|chief|vice president|head|president|lead)\b/
 const negative=/\b(?:ex|previously|former(?:ly)?|retired|past|left|hiring|seeking|looking for|aspiring|assisting|internship|vacancy|recruiting for|recruiter for|job openings?|open to work|no longer|not (?:an? |the )?)\b/i
 const key=s=>plain(s).split(' ').map(w=>Object.hasOwn(aliases,w)?aliases[w]:w).join(' ')
 const singular=s=>s.replace(/\b([a-z]{2,}?)s$/i,(m,w)=>titles.test(w.toLowerCase())?w:m)
 const sector=/^(?:ai startup|startup|saas|enterprise software|fintech|healthtech|biotech|web3|climate tech|edtech|marketplace|crypto|cybersecurity|healthcare|gaming|e-commerce|big tech|series [a-f]|public company|unicorn|faang|education|retail)\b/i
 const level=/^(?:mid[- ]level|early career|junior level|senior level|entry[- ]level|experienced|\d{1,2}(?:\+|-\d{1,2})? years?(?: of experience)?)\b/i
 const skills=/^(?:[\w+#-]+(?: [\w+#-]+){0,2})$/i
 const invalid=/\b(?:and|or|not|exclude|except|that|whose|worked|formerly|looking|who|help|how|for|from|based|located|in|at|with|without|current|to|by|having|had|led|built|founders?|investors?|cofounders?|born|hiring|remote|relocate|on|only|prefer|preferably|must|me|companies|company|we|our|since|than|which|experience of)\b/i
 const titleCase=s=>s.split(' ').map(w=>/^(?:of|and|for)$/i.test(w)?w.toLowerCase():/^(?:ai|it|nlp|ai\/ml|ml|ux|ui|hr|swe|cto|cfo|cmo|vp|fp&a|hrbp|sdr|bdr|sre|tam|apm|csm|ae|ip|pr|sql|api|seo|sem|b2b|b2c|sdet|dba|pmm|tpm|pm|ii|iii|iv)$/i.test(w)?w.toUpperCase():w.charAt(0).toUpperCase()+w.slice(1)).join(' ')
 function plan(text){
  if(typeof text!=='string'||text.length>180)return null
  let q=text.trim().replace(/\b(sr|jr|mgr)\.(?= )/gi,'$1').replace(/[.?!]$/,'').replace(/\s+/g,' ').replace(/^(?:(?:please )?(?:find|show|recommend|identify|suggest)(?: me)?|(?:i am|i['’]m|we are|we['’]re) looking for|i need|we need)\s+/i,'')
  if(!q||/[^ \p{L}\d/&#+'’-]/u.test(q)||/\b(?:who|that|where|or else|personally|formerly|previously|used to|referral|looking for|had|not|but|exclude|raise|raised|must|only|available|former|backed|investors?|founders?|worked|help|authored|built|at least|before|after|since|published|papers?|research on|recent|posted|contacts?|e-?mail(?! marketing)|linkedin|twitter|x|github|profiles?|handles?)\b/i.test(q))return null
  let minimum=0,seniority='',industry='',skill=''
  q=q.replace(/^(a|an|one|two|three|four|five|six|seven|eight|nine|ten|\d{1,2}) /i,(m,v)=>{
   minimum=Number(v)||Math.max(1,'one two three four five six seven eight nine ten'.split(' ').indexOf(v.toLowerCase())+1);return ''
  })
  if(minimum>10)return null
  // Qualifiers stay mandatory. A biography mentioning a skill is not
  // evidence of a number of years, a funding stage or a named employer.
  const extract=(pattern,set)=>{
   const lead=q.match(pattern)
   if(lead){set(lead[0]);q=q.slice(lead[0].length).trim();return}
   const words=q.split(' ')
   for(let n=Math.min(4,words.length-1);n>0;n--){
    const tail=words.slice(-n).join(' ')
    if(tail.match(pattern)?.[0]!==tail)continue
    set(tail);q=words.slice(0,-n).join(' ').replace(/ (?:at|with)$/i,'');return
   }
  }
  extract(level,v=>seniority=v)
  // Keep explicit job specializations attached to the title.
  if(!/^(?:blockchain|cybersecurity|marketplace|web3|crypto) (?:engineers?|developers?|analysts?|specialists?)\b/i.test(q))extract(sector,v=>industry=v)
  q=q.replace(/^find /i,'')
  if(!industry){
   q=q.replace(/\s+with\s+(.+)$/i,(m,v)=>{
    if(!skills.test(v)||invalid.test(v))return m
    skill=v.replace(/ experience$/i,'');return ''
   }).replace(/\s+([a-z+#]+) experience$/i,(m,v)=>{skill=v;return ''})
  }
  const pair=q.match(/^(.+?) (at companies in|(?:working |based |located |positions? )?in|near|covering|across|for|jobs(?: in)?) (.+)$/i)
  let title='',region='',scope='location'
  if(pair){
   title=pair[1];region=pair[3]
   if(/^(?:covering|across|for)$/i.test(pair[2]))scope='territory'
  }else{
   if(!titles.test(plain(q))&&!/\b(?:head|director|vp|lead|chief|manager) of /i.test(q))return null
   expandPrefixes()
   const words=q.split(' ')
   for(let n=Math.min(5,words.length-1);n>0;n--){
    const start=plain(words.slice(0,n).join(' ')).replace(/^greater /,'')
    if(prefixes.has(start)){
     region=words.slice(0,n).join(' ')
     title=words.slice(n).join(' ')
     break
    }
   }
  }
  region=region.replace(/^the (?=(?:Netherlands|United States|UK|US|United Kingdom|UAE|Philippines|Bay Area)\b)/i,'').replace(/ area$/i,m=>/^(?:san francisco |sf )?bay area$/i.test(region)?m:'')
  // An unqualified 'in' can name a specialization rather than geography.
  // Never consume product concepts or a result constraint as a city.
  const titleKey=plain(title).replace(/ (?:ii|iii|iv)s?$/,'')
  // In 'researchers in distributed computing' the phrase after 'in'
  // describes research. Unknown cities need an explicit location cue.
  if(pair&&/^(?:in|for)$/i.test(pair[2])){
   expandPrefixes()
   if(!prefixes.has(plain(region).replace(/^greater /,'')))return null
  }
  if(!region||!title||region.length>52||title.length>68||!/^([\p{L}’'-]+ ){0,4}[\p{L}’'-]+$/u.test(region)||
     invalid.test(title.replace(/(?:trust|learning|research) and /i,'').replace(/fp and a/i,'FP&A'))||
     invalid.test(region)&&!locations.has(plain(region))||
     /\b(?:years?|plus|team|anywhere|everywhere|payments?|software|tech|technology|industry|business|sales|platform|finance|fintech|healthcare|security|support|products?|development|retention|trading|growth|pricing|nlp|machine learning|intelligence|language|crypto|startups?|logistics|social|trial|systems?|networks?|safety|biology|ai|ml|data|ux|legal|marketing|banking|access|image|commerce|design|devices?|companies|services?|science|apps?|code|python|fundraising|engineering|programming|investment|research(?! triangle)|saas|cloud|hospitality|hospitals?|enterprise|my|your|this|their|the|a|an)\b/i.test(region)||
     !titles.test(titleKey)&&!heads.test(titleKey)||/\b\d/.test(titleKey))return null
  return {title:titleCase(singular(title).replace(/ (ii|iii|iv)s$/i,' $1')),region,scope,seniority,industry,skill,minimum}
 }
 function titleForms(p){
  const title=key(p.title)
  const before=title.match(/^(director|head|vice president|lead) of (.+)$/)
  const after=title.match(/^(.+) (director|head|lead)$/)
  if(before)return [title,before[2]+' '+before[1]]
  if(after)return [title,after[2]+' of '+after[1]]
  return [title]
 }
 function roleOK(p,s){
  const want=key(p.title)
  const term=key(s)
  if(!term||negative.test(term))return false
  if(!leadership.test(want)&&/\b(?:director|head|vice president|chief|president|lead) of /.test(term))return false
  if(!/\bmanager\b/.test(want)&&has(term,want+' manager'))return false
  return titleForms(p).some(form=>has(term,form))
 }
 function locationOK(p,s){
  if(!s||/\b(?:previously|formerly|used to|moving to|relocating|willing to move|seeking|headquartered|remote from|not in|formerly based)\b/i.test(s))return false
  const term=plain(p.region).replace(/^greater /,'')
  const territory=p.scope==='territory'
  if(!territory&&/\b(?:offices? in|serv(?:e|es|ing)|cover(?:s|ing)?|territor(?:y|ies)|markets?|customers?|teams? in|clients?)\b/i.test(s))return false
  const options=locations.get(term)||[term]
  if(!territory&&options.includes('new york city')&&/\bNew York, NY\b/.test(s))return true
  return options.some(name=>{
   if(!has(s,name))return false
   if(territory&&!['covers','covering','responsible for','serving','territory','region'].some(k=>has(s,k+' '+name)||has(s,k+' the '+name))&&!['territory','region','market','markets'].some(k=>has(s,name+' '+k)))return false
   if(name==='washington'&&has(s,'washington dc'))return false
   if(name==='york'&&has(s,'new york'))return false
   if(name==='la'&&/,[ ]*LA(?:$|[ ,])/i.test(s)&&term!=='louisiana')return false
   if(name==='la'&&term==='louisiana'&&!/,[ ]*LA(?:$|[ ,])/.test(s))return false
   if(name.length<=2)return String(s).split(/[,\s/()|·\-]/).some(w=>w===name.toUpperCase())
   return true
  })
 }
 function checkLevel(s,requirement){
  if(!requirement)return true
  const years=requirement.match(/^(\d+)([+]|-\d+)? years?/i)
  if(!years)return has(key(s),requirement.replace(/ level$/i,''))
  return Array.from(String(s).matchAll(/\b(\d{1,2})(\+)? (?:years?|yrs?)\b(?! ago| old| since)/gi)).some(m=>{
   const n=Number(m[1]),from=Number(years[1])
   return years[2]==='+'?n>=from:years[2]?n>=from&&n<=Number(years[2].slice(1))&&!m[2]:n===from&&!m[2]
  })
 }
 function brief(p,input,base){
  const extras=[p.industry,p.seniority,p.skill].filter(Boolean)
  const query=[p.title,p.scope==='territory'?'covering':'',p.region,...extras].filter(Boolean).join(' ')
  const ctx={topic:input,profession:p,role:p.title,region:p.region,name:'',org:'',minimum:p.minimum,must:'',query,preferences:[],excluded:[],
   dimensions:[p.title,...extras],dimensionKeys:[p.title,...extras]}
  const features=s=>[roleOK(p,s)?p.title:'',has(s,p.skill)?p.skill:'',has(s,p.industry)?p.industry:'',checkLevel(s,p.seniority)?p.seniority:''].filter(Boolean)
  return {ctx,query,has:base?.has||has,roleOK:s=>roleOK(p,s),placeOK:s=>locationOK(p,s),taskOK:s=>features(s).length===ctx.dimensions.length,features,preference:()=>[]}
 }
 function titleClaim(p,proof,person){
  const a=key(proof),name=key(person)
  const start=(' '+a+' ').indexOf(' '+name+' ')
  if(start<0)return false
  const before=a.slice(0,start).trim(),after=a.slice(start+name.length).trim()
  // The person's title must be an appositive or explicit predicate. A
  // nearby job title belonging to another speaker cannot corroborate it.
  return titleForms(p).some(title=>{
   if(before===title||before.endsWith(' '+title))return true
   const job=(' '+after+' ').indexOf(' '+title+' ')
   if(job<0||job>52)return false
   const gap=after.slice(0,job).trim()
   const bridge=gap.replace(/^(?:is currently|is|serves as|works as|currently serves as|currently works as|holds the position of)\b/,'').trim().replace(/^(?:a|an|the)\b/,'').trim()
   return !bridge||/^(?:senior|junior|staff|principal|associate|group|executive|technical|founding|current)$/.test(bridge)
  })
 }
 // Keep a single-source lead separate from the corroborated ranking.
 function profile(p,x){
  if(!p||!x?.name||x.via!=='linkedin'||!x.li||x.conflict||x.linkedinConflict||x.accountConflict||!x.orgOk||!x.regionOk||!x.roleOk||!x.eligible)return false
  const current=x.occupation||x.headline
  if(!roleOK(p,current)||negative.test(plain(current))||!locationOK(p,p.scope==='territory'?x.headline:x.place))return false
  const bio=[current,x.headline,x.about].filter(Boolean).join(' ')
  if((p.industry||p.seniority||p.skill)&&negative.test(plain(bio)))return false
  if(p.industry&&!has(current+' '+x.headline,p.industry)||p.skill&&!has(bio,p.skill))return false
  if(p.seniority&&!(p.seniority.match(/^\d/)?bio.split(/[.;\n]/).some(line=>roleOK(p,line)&&checkLevel(line,p.seniority)):checkLevel(current,p.seniority)))return false
  return true
 }
 function meets(p,x){
  if(!x?.supported||!x.proof?.url||!x.url||!x.name||x.conflict||x.proof.stale||x.proof.titleOK===false||negative.test(plain(x.occupation)))return false
  const hosts=[]
  for(const url of [x.url,x.proof.url]){
   let u
   try{u=new URL(url)}catch{return false}
   if(u.protocol!=='https:'||u.username||u.password||/\/(?:jobs?|careers?|jobs?[-_]search|company|companies)(?:\/|$)/i.test(u.pathname))return false
   hosts.push(u.hostname.replace(/^www\./,''))
  }
  if(hosts[0]===hosts[1])return false
  const proof=x.proof.near||x.proof.excerpt||''
  const current=x.occupation||x.headline
  if(!roleOK(p,current)||!has(proof,x.name)||!roleOK(p,proof))return false
  const place=x.place||(/\b(?:based|working|located|living|resides?) in |\b(?:covers?|covering|territor(?:y|ies))\b/i.test(x.headline)?x.headline:'')
  if(!locationOK(p,p.scope==='territory'?x.headline:place))return false
  if(!titleClaim(p,proof,x.name))return false
  if((p.industry||p.skill||p.seniority)&&/\b(?:without|never|not|no experience|no longer|previously|before|formerly)\b/i.test([proof,current,x.headline,x.about].join(' ')))return false
  if(p.industry&&!has(current+' '+x.headline,p.industry)&&!has(proof,p.industry))return false
  if(p.skill&&!has(current+' '+x.headline+' '+x.about,p.skill))return false
  if(p.seniority){
   if(/^\d/.test(p.seniority)){
    const statements=[current,x.headline,x.about,proof].filter(Boolean).flatMap(s=>s.split(/[.;\n]/))
    if(!statements.some(s=>roleOK(p,s)&&checkLevel(s,p.seniority)))return false
   }else if(!checkLevel(current,p.seniority))return false
  }
  return true
 }
 return {plan,brief,meets,profile}
})()
