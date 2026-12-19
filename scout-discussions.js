// Look up the problem and contribution first. A relevant issue by itself
// does not establish that the person implemented the underlying feature.
const ScoutDiscussions=(()=>{
 const cn=/[\u3400-\u9fff]/
 // Map implementation terms to query vocabulary, not to projects or people.
 const vocabulary=[
  ['SQL','SQL',/\b(?:SQL|SQLite)\b/i,/\b(?:SQL|SQLite\w*|PGlite|postgres(?:ql)?)\b/i],
  ['WebAssembly','wasm',/\b(?:webassembly|wasm)\b/i,/(?:webassembly|wasm)/i],
  ['浏览器','browser',/浏览器|浏览器端|网页端|\bbrowser\b/i,/\b(?:browser[s]?|opfs|indexeddb|web workers?|web locks?)\b/i],
  ['本地持久化','persistence',/持久化|本地存储|离线存储|\b(?:durable|persistent|persistence|indexeddb|opfs)\b/i,/\b(?:opfs\w*|indexeddb|persistent|persistence|persisted|disk[- ]backed|local storage)\b/i],
  ['文件系统','vfs',/文件系统|\b(?:file[ -]?system|vfs)\b/i,/(?:file[ -]?system|vfs|opfs)/i],
  ['跨标签页','multi-tab',/跨标签|多标签|多个标签|\b(?:multi(?:ple)?|cross|concurrent|different)[- ]tabs?\b/i,/\b(?:multi(?:ple)?|cross|concurrent|two|other|browser|different|several|separate)[ -]tabs?\b|\b(?:web ?locks?|navigator\.locks)\b/i],
  ['加锁','lock',/加锁|互斥锁|文件锁|同步锁|并发锁|锁定|(?:标签页|标签|页间|并发).{0,6}锁|\b(?:locking|locks|lock)\b/i,/(?:^|[^a-z]|web|file|x|un|shared|exclusive)lock(?:ing|ed|s|manager)?\b/i],
  ['语音识别','transcription',/语音识别|音频转录|\b(?:transcription|speech recognition)\b/i,/\b(?:transcri\w*|speech recognition)\b/i],
  ['实时','realtime',/实时|real[- ]?time/i,/real[- ]?time|live stream/i],
  ['离线同步','sync',/离线同步|offline sync/i,/\bsync(?:ing|ed|hronization)?\b/i],
  ['冲突处理','conflict',/冲突处理|冲突解决|conflict resolution/i,/\bconflicts?\b/i]
 ]
 const unsupported=/最近|上月|近两年|在职|限定|必须还|独立|在职|只要|唯一|只限|排除|不要|位于|邮箱|维护者|创始人|论文|美元|领导|推文|发帖|安全漏洞|绕过|破解|漏洞|攻击|密码|@|https?:|\b(?:CEO|CTO|founder|researcher|professor|investor|maintainer|now|recent|recently|since|during|currently|today|from the|based in|last year|except|exclude|only|email|without|posted|attack|exploit|malware|vulnerability|bypass|cipher|crypto|password|security|CVE|20\d\d)\b/i
 function intent(input){
  if(unsupported.test(input)||!/(?:请教|找|哪位|谁|推荐|贡献者|工程师|开发者|\b(?:find|who|developer|ask|contributors?|engineer)\b)/i.test(input)||
   !/(?:开发|做过|实现|参与|写过|构建|贡献|提交|设计过|\b(?:built|implemented|worked on|developed|contributed to|wrote|shipped|designed|commits?)\b)/i.test(input))return
  const zh=cn.test(input),matched=vocabulary.filter(a=>a[2].test(input))
  const tags=matched.map(a=>a[1])
  const sql=tags.includes('SQL')&&tags.includes('wasm')&&tags.includes('vfs')&&tags.includes('lock')
  const quoted=Array.from(input.matchAll(/["“]([a-z][a-z0-9 -]{2,35})["”]/gi),m=>m[1].toLowerCase())
  const formats=input.match(/\b(?:Python|JavaScript|TypeScript|Rust|Kotlin|Ruby|Linux|PostgreSQL|Swift|Java|Golang|CSharp|React|iOS|Android|Svelte|Flutter|Vue|SQLite|WebRTC|WebGL|WebGPU|WebSocket|NodeJS|GraphQL|Kafka|Redis|HTTP|OAuth|CSS|HTML|CRDT)\b/ig)||[]
  // Unquoted feature names are valid in concise implementation requests.
  // Do not pass personal or employer descriptions through to the API.
  if(!quoted.length&&formats.length){
   const phrase=input.match(/\b(?:implemented|built|wrote|developed|shipped|worked on)\s+([a-z][a-z-]{2,14}(?: [a-z][a-z-]{2,14}){1,2}) in (?:Python|JavaScript|TypeScript|Rust|Kotlin|Ruby|Golang)\b/i)?.[1]
   if(phrase&&/\b(?:streaming|storage|caching|scrolling|rendering|routing|transcription|sync|queries|imports|encoding|playback|compression|processing|recovery|indexing|validation|sampling|backoff|sorting|scheduler|filtering|tracing|upload|downloads|search|pagination|notifications)\b/i.test(phrase))quoted.push(phrase.toLowerCase())
  }
  if(!sql&&!((formats.length||tags.length)&&quoted.length>=1||quoted.length>=2))return
  if(sql&&/\b(?:SQLite|PostgreSQL|indexeddb)\b/i.test(input)&&/必须|限定|only|specifically/i.test(input))return
  const extra=[...new Set([...formats,...quoted].map(k=>k.toLowerCase()).filter(k=>!tags.some(t=>t.toLowerCase()===k)))]
  if(extra.length>4||tags.length+extra.length<2||/四位|五位|\bfour\b|\bfive\b/i.test(input))return
  const minimum=/两位|二位|2 位|\btwo\b/i.test(input)?2:/三位|3 位|\bthree\b/i.test(input)?3:1
  const dimensions=[...matched.map(v=>zh?v[0]:v[1]),...extra]
  return {route:'discussions',role:'developer',requireGitHub:true,requireX:/\b(?:Twitter|X)\b|推特/i.test(input),
   minimum,dimensions,dimensionKeys:[...tags,...extra],tags,extra,sql}
 }

 const slugOK=s=>typeof s==='string'&&/^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9_][a-z0-9_.-]{0,86}$/i.test(s)&&!s.includes('..')
 function repoOK(r){
  return slugOK(r?.full_name)&&r.id>0&&Number.isSafeInteger(r.id)&&r.html_url==='https://github.com/'+r.full_name&&
   r.has_issues===true&&r.private===false&&r.archived===false&&r.fork===false&&!r.disabled&&/^(?:main|master|develop|trunk)$/.test(r.default_branch)&&
   !/(?:awesome|tutorial|resources|lessons|examples|blog-|workshop)/i.test(r.name||'')
 }
 function matches(k,s){
  const facet=vocabulary.find(a=>a[1]===k)
  if(facet)return facet[3].test(s)
  const value=s+' '+s.replace(/([a-z])([A-Z])/g,'$1 $2')
  const words=value.toLowerCase().replace(/[^a-z0-9]+/g,' ')
  return (' '+words+' ').includes(' '+k.replace(/[-_]/g,' ')+' ')
 }
 function changes(a,r,c){
  const u=a?.author,m=a?.commit,name=m?.author?.name?.trim(),slug=r.full_name
  const title=String(m?.message||'').split('\n')[0].trim()
  if(!u||!u.login||!/^[a-z0-9][a-z0-9-]{0,38}$/i.test(u.login)||u.id<=0||!Number.isSafeInteger(u.id)||u.type!=='User'||u.html_url!=='https://github.com/'+u.login||
     !name||!ScoutSocial.full(name)||/\bbot\b|chatgpt|copilot|claude|codex|dependabot|automation/i.test(name+' '+u.login)||
     !/^[a-f0-9]{40}$/.test(a.sha)||a.html_url!==r.html_url+'/commit/'+a.sha||
     a.repository&&(a.repository.id!==r.id||a.repository.full_name!==slug||a.repository.html_url!==r.html_url)||
     /^(?:docs?|draft|wip|merge|revert|release|tests?|build|chore|update docs?|ci|bump|typo|readme)\b|https?:|@|[<>]/i.test(title)||
     title.length<7||title.length>180)return
  const text=String(m.message).slice(0,1300)
  const hits=c.dimensionKeys.filter(k=>matches(k,text))
  if(c.sql?!matches('vfs',text):!hits.length)return
  return {name,login:u.login,id:u.id,url:u.html_url,sha:a.sha,link:a.html_url,title,hits,
    strength:hits.length+Number(matches('lock',text))*3+Number(matches('multi-tab',text))*2}
 }
 function docLines(body,c){
  if(!body||body.length>220000)return []
  const s=body.replace(/<!--[^]*?-->/g,' ').replace(/```[^]*?```/g,' ').replace(/!?\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/<[^>]*>/g,' ')
  const parts=s.split(/\n{2,}|\n(?=\s*[-*#|] )|(?<=[.!?])\s+/).map(v=>v.replace(/[|*_#`]/g,' ').replace(/\s+/g,' ').trim())
  return parts.filter(v=>v.length>=12&&v.length<=380&&!/https?:|@|[0-9]{9,}|password|secret|token=|credential|\b(?:planned|not yet|todo|roadmap|will support)\b/i.test(v)&&c.dimensionKeys.some(k=>matches(k,v)))
 }
 function patch(row,r,c,a){
  const actual=changes(a,r,c)
  if(!actual||actual.login!==row.login||actual.name!==row.name||actual.id!==row.id||actual.link!==row.link||actual.title!==row.title||
    a.parents?.length!==1||!Array.isArray(a.files))return
  for(const f of a.files){
   const file=f.filename
   if(!/^[a-z0-9_/][a-z0-9._/-]{1,180}\.(?:[cm]?[jt]sx?|py|go|rs|c|cc|cpp|kt|java|cs|swift|vue|svelte|rb|php)$/i.test(file)||
     file.includes('..')||/(?:^|[./_-])(?:test[s]?|spec|dist|vendor|node_modules|fixture[s]?|demo|generated|example[s]?|mock|docs?)(?:[./_-]|$)/i.test(file)||f.status==='removed')continue
   const lang=c.extra.find(k=>/^(?:typescript|javascript|rust|python|kotlin|golang|ruby)$/.test(k))
   if(lang&&!({typescript:/\.tsx?$/,javascript:/\.[cm]?jsx?$/,rust:/\.rs$/,python:/\.py$/,kotlin:/\.kt$/,golang:/\.go$/,ruby:/\.rb$/})[lang].test(file))continue
   const lines=String(f.patch||'').split('\n').filter(s=>/^\+(?!\+\+)\s*\S/.test(s)&&!/^\+\s*(?:#|\/\/|\*|\/\*)/.test(s)&&s.length<1000)
   const code=lines.join('\n').replace(/([a-z])([A-Z])/g,'$1 $2')
   const terms=c.dimensionKeys.filter(k=>k!==lang)
   if(lines.length>=2&&(c.sql?matches('vfs',file+'\n'+code)&&matches('lock',code):terms.some(k=>matches(k,file+'\n'+code))))
    return {file,url:r.html_url+'/blob/'+row.sha+'/'+file}
  }
 }

 function compile(c,r,row,lines,file){
  if(!file||!lines?.length||!repoOK(r))return
  const context=[r.description,...lines].join(' ')
  const keys=c.dimensionKeys
  const language={ts:'typescript',tsx:'typescript',js:'javascript',jsx:'javascript',py:'python',rs:'rust',kt:'kotlin',go:'golang',rb:'ruby'}[file.file.split('.').at(-1)]||''
  if(!c.sql&&c.extra.some(k=>/^(?:typescript|javascript|rust|python|kotlin|golang|ruby)$/.test(k)&&k!==language))return
  const work=row.title+' '+language+' '+file.file.replace(/[./_-]/g,' ')
  if(c.sql&&(!matches('SQL',context)||!matches('wasm',context)||!matches('vfs',context)||!matches('vfs',work)||!matches('lock',work)))return
  if(!keys.every(k=>matches(k,context+' '+work)))return
  const evidence=[],missing=keys.filter(k=>!matches(k,work))
  const scored=lines.map(v=>({v,rank:keys.filter(k=>matches(k,v)).length}))
  for(const {v} of scored.sort((a,b)=>b.rank-a.rank)){
   if(evidence.length&& !missing.some(k=>matches(k,v)))continue
   evidence.push(v)
   for(let n=missing.length-1;n>=0;n--)if(matches(missing[n],v))missing.splice(n,1)
   if(!missing.length||evidence.length>=4)break
  }
  if(missing.some(k=>!matches(k,r.description||'')))return
  const {name,url,login}=row,org=r.full_name,headline='Developer · '+org
  const proof={title:org+' · '+row.title,url:row.link,excerpt:row.title+' · '+file.file}
  const issues=r.html_url+'/issues'
  const records=[
   {title:file.file,url:file.url,excerpt:org+' · '+row.sha.slice(0,12)+' · '+file.file},
   {title:org+' · README',url:r.html_url+'/blob/'+r.default_branch+'/README.md',excerpt:evidence.join(' ')},
   {url:issues,title:org+' · Issues',excerpt:'Public project channel · @'+login+' · '+row.sha.slice(0,12)}
  ]
  if(missing.length)records.push({title:org,url:r.html_url,excerpt:r.description})
  return {name,url,org,via:'github',place:'',jobs:[headline],headline,about:evidence.join(' '),text:work+' '+context,verifiedFocus:keys.length,
    github:{url,login,source:row.link},discussions:{verified:true,proof,records,issues,count:1,file:file.url,context:evidence.slice(0,2).join(' ')}}
 }
 function plan(c){
  const words=c.dimensionKeys.map(k=>k.includes(' ')?'"'+k+'"':k)
  const language=words.find(k=>/^(?:typescript|javascript|rust|python|kotlin|golang|ruby)$/.test(k))
  const project=words.filter(k=>k!==language)
  if(language)project.push('language:'+(language==='golang'?'go':language))
  return {projects:c.sql?'sqlite webassembly':project.join(' '),changes:c.sql?'lock':words.filter(k=>k!==language).at(-1)}
 }
 async function search(o,{ctx:c}){
  const stats=c.discussionScan={read:0,commits:0,checked:0,verified:0}
  const target=plan(c)
  const read=async(type,params)=>(await (await o.get('https://api.github.com/search/'+type+'?'+new URLSearchParams(params),{},11000)).json()).items||[]
  const list=await o.tool('work','GitHub · '+target.projects,()=>read('repositories',{q:target.projects+(c.sql?' in:name,description':' in:readme')+' archived:false fork:false',per_page:70,sort:'stars'}),[])
  stats.read=list.length
  const fit=r=>c.dimensionKeys.filter(k=>matches(k,r.description||'')).length+Number(c.sql&&/file[- ]?system|vfs|opfs/i.test(r.description))*3
  const selected=list.filter(repoOK).sort((a,b)=>fit(b)-fit(a)).slice(0,6)
  if(!selected.length)return []
  const short=selected.map(r=>'repo:'+r.full_name)
  while(short.length&&short.join(' ').length+target.changes.length>248)short.pop()
  if(!short.length)return []
  const q=short.join(' ')+' '+target.changes
  const updates=await o.tool('identity','GitHub · '+target.changes,()=>read('commits',{q,per_page:80}),[])
  stats.commits=updates.length
  const pool=selected.flatMap(r=>updates.filter(a=>a?.repository?.id===r.id).map(a=>changes(a,r,c)).filter(Boolean).map(row=>({row,r})))
   .sort((a,b)=>b.row.strength-a.row.strength)
  const unique=pool.filter((v,i)=>pool.findIndex(w=>w.row.id===v.row.id)===i)
  const prospects=[...new Set([...unique,...pool])].slice(0,5)
  // GitHub limits repository reads separately from search. Only inspect
  // projects with a shortlisted commit, and share the README across authors.
  const documents=new Map()
  for(const {r} of prospects){
   if(!documents.has(r.id))documents.set(r.id,o.tool('work',r.full_name+' · README',async()=>{
    const url='https://api.github.com/repos/'+r.full_name+'/contents/README.md?ref='+r.default_branch
    const response=await o.get(url,{headers:{Accept:'application/vnd.github.raw+json'}},8000)
    if(response.redirected||Number(response.headers.get('content-length'))>220000)return []
    const body=await response.text()
    return /^\s*\{\s*"/.test(body)?[]:docLines(body,c)
   },[]))
  }
  const supported=await Promise.all(prospects.map(async({row,r})=>{
   const lines=await documents.get(r.id)
   if(!lines?.length)return []
   return o.tool('identity',r.full_name+' · '+row.sha.slice(0,7),async()=>{
    const raw=await (await o.get('https://api.github.com/repos/'+r.full_name+'/commits/'+row.sha,{},9500)).json()
    stats.checked++
    const person=compile(c,r,row,lines,patch(row,r,c,raw))
    return person?[person]:[]
   },[])
  }))
  const out=new Map()
  for(const p of supported.flat()){
   const same=out.get(p.github.login)
   if(!same)out.set(p.github.login,p)
   else if(same.name===p.name&&same.org===p.org&&!same.discussions.records.some(r=>r.url===p.discussions.proof.url)&&same.discussions.proof.url!==p.discussions.proof.url){
    same.discussions.records.push(p.discussions.proof)
    same.discussions.count++
   }
  }
  stats.verified=out.size
  return [...out.values()]
 }
 return {intent,repoOK,changes,docLines,patch,compile,plan,search}
})()
