// Project discovery for open-ended developer requests. Project scope is
// established from the README. A specific source change identifies the person.
const ScoutMaintainer=(()=>{
 const lang=/\b(?:python|rust|ruby|typescript|javascript|java|kotlin|swift|go|scala|php|dart|haskell|elixir)\b/ig
 const noise=new Set('i we our want would like find looking for recommend me need please suggest introduce connect contact can you give show share send their his her who which someone people a an the one two three four five has have is are was were in on of to from and with that open source opensource engineer engineers developer developers programmer programmers contributor contributors author authors person built builds building implemented wrote written made created developed develops contributed contributions worked helped participating designed project projects github profiles profile link links account accounts public evidence proof code github'.split(' '))
 function intent(input){
  if(!/开源|\bopen[- ]?source\b/i.test(input)||!/工程师|开发者|程序员|贡献者|亲自|写过|开发过|做过|实现过|\b(?:developers?|engineers?|programmers?|contributors?|built|implemented|developed|created|wrote)\b/i.test(input)||
   /[@:/]|限定|只有|只找|位于|除了|不要|排除|最近|现任|创始人|维护者|邮箱|独立|研究员|攻击|漏洞|密码|破解|推特|\b(?:not|never|only|or|must|without|except|exclude|based|located|since|before|after|last|recent|currently|founder|maintain\w*|researcher|email|twitter|linkedin|x|security|exploit|attack|malware|password|crypto\w*|20\d\d)\b/i.test(input))return
  const cn=/[\u3400-\u9fff]/.test(input)
  const languages=[...new Set((input.match(lang)||[]).map(t=>t.toLowerCase()))]
  if(languages.length>1)return
  const count=input.match(/([一两二三四五1-5])\s*(?:名|位|个)|\b(one|two|three|four|five|[1-5])\b/i)
  const n=(count?.[1]||count?.[2]||'1').toLowerCase()
  const minimum=Number(n)||Math.max('〇一二三四五'.indexOf(n.replace('两','二')),['','one','two','three','four','five'].indexOf(n))
  const text=input.toLowerCase().replace(lang,' ').replace(/open[- ]?source/g,' ').replace(/分析型?数据库|分析式数据库|数据分析数据库/g,' analytical database ')
   .replace(/数据库/g,' database ').replace(/数据分析|分析型|分析用|分析/g,' analytics ').replace(/列式|列存/g,' columnar ')
   .replace(/向量/g,' vector ').replace(/时序|时间序列/g,' time series ').replace(/搜索引擎/g,' search engine ').replace(/自然语言处理/g,' natural language processing ')
   .replace(/语音识别/g,' speech recognition ').replace(/文本编辑器/g,' text editor ').replace(/图像处理|图片处理/g,' image processing ')
   .replace(/数据可视化/g,' data visualization ').replace(/图像|图片/g,' image ').replace(/压缩/g,' compression ').replace(/工具/g,' tool ').replace(/框架/g,' framework ')
   .replace(/一位|两位|二位|三位|四位|五位|[1-5一两二三四五][个位名]|帮我|工程师|开发人员|程序员|开发者|贡献者|开源|参与|亲自|实际|实现过?|开发过?|贡献过?|写过?|做过?|项目|寻找|推荐|请教|联系|本人|个人|主页|链接|账号|证据|提供|给我|附上|请|找|的|想|需要|我|用于|做|有|过|和|把|能|谁/g,' ')
  if(/[\u3400-\u9fff]|[+#]|(?:^|\s)\d{2,}/.test(text))return
  let terms=[...new Set((text.match(/[a-z][a-z0-9]*/g)||[]).filter(w=>!noise.has(w)))]
  if(!terms.length||terms.length>7||terms.some(w=>w.length<2||w.length>32))return
  const database=terms.some(w=>/^databases?$/.test(w))
  const analytic=database&&terms.some(w=>/^(?:analytics|analytic|analytical|olap)$/.test(w))
  if(analytic)terms=['analytical','database',...terms.filter(w=>!/^(?:analytics|analytic|analytical|olap|databases?)$/.test(w))]
  if(terms.every(w=>/^(?:tools?|libraries|library|frameworks?|apps?|software|applications?|platforms?)$/.test(w)))return
  const language=languages[0]||''
  const topic=terms.join(' ')
  const dimensions=[cn?'开源项目':'Open source',...(language?[language]:[]),cn&&analytic&&terms.length===2?'分析型数据库':topic,cn?'本人代码贡献':'Source contribution']
  return {route:'maintainer',role:'developer',minimum,requireGitHub:true,dimensions,dimensionKeys:[topic],terms,language,analytic,database,cn}
 }
 const gh='https://github.com/',api='https://api.github.com/'
 // Keep only public evidence in this page's memory. No search terms, answer
 // objects, request headers, contact fields, message bodies or disk writes.
 // Expire in 20 minutes. A new brief must pass the same verification again.
 const evidenceStore=()=>({entries:new Map(),queue:Promise.resolve(),pauseUntil:0})
 const page=evidenceStore(),ttl=20*60*1000
 const sensitive=/@|https?:|(?:\+?\d[ ().-]*){10,}|\b(?:e-?mail|tel|phone|contact|password|token|secret|api[_ -]?key|authorization|bearer|credential)\b/i
 function reader(o,stats,kind){
  const store=o.publicEvidence||page
  const purge=()=>{for(const [key,rec] of store.entries)if(rec.at>Date.now()||Date.now()-rec.at>=ttl)store.entries.delete(key)}
  const guard=async(url,options,ms)=>{
   if(o.signal?.aborted)throw o.signal.reason
   if(store.pauseUntil>Date.now()){stats.pausedUntil=store.pauseUntil;throw Error('429')}
   try{
    const res=await o.get(url,options,ms)
    const headers=res.headers
    if(headers?.get?.('X-RateLimit-Remaining')==='0'){
     const reset=Number(headers.get('X-RateLimit-Reset'))*1000
     store.pauseUntil=reset>Date.now()?reset:Date.now()+60000
    }
    return res
   }catch(e){
    if(!o.signal?.aborted&&/^(?:403|429)$/.test(e.message)){
     // OpenScout propagates Retry-After as an absolute timestamp. Without
     // one, avoid probing for the rest of an entire anonymous core window.
     store.pauseUntil=stats.pausedUntil=e.retryAt>Date.now()?e.retryAt:Date.now()+3600000
    }
    throw e
   }
  }
  function get(url,options={},ms){
   if(!url.startsWith(api))return o.get(url,options,ms)
   const job=store.queue.then(()=>guard(url,options,ms))
   store.queue=job.catch(()=>{})
   return job
  }
  function save(r,doc,items,install=''){
   if(!doc||doc.length>520||sensitive.test(doc)||sensitive.test(r.description||''))return
   const {id,full_name,name,default_branch,private:privateRepo,fork,archived,disabled,language,has_issues,description}=r
   const meta={id,full_name,name,default_branch,private:privateRepo,fork,archived,disabled,language,has_issues,description,
    license:{spdx_id:r.license.spdx_id},owner:{id:r.owner.id,login:r.owner.login,type:r.owner.type}}
   const commits=[]
   for(const a of items){
    const u=a.author,byline=a.commit?.author?.name,title=a.commit?.message?.split('\n')[0]
    if(!u||u.html_url!==gh+u.login||a.html_url!==gh+full_name+'/commit/'+a.sha||a.parents?.length!==1||
       !title||!byline||sensitive.test(title+' '+byline)||!ScoutSocial.full(byline))continue
    const files=[]
    for(const f of a.files||[]){
     if(!f.patch||sensitive.test(f.filename))continue
     // Re-run the implementation check on added source lines only.
     const patch=f.patch.split('\n').filter(l=>/^\+(?!\+)/.test(l)&&!sensitive.test(l)&&l.length<=360).slice(0,36).join('\n')
     if(patch)files.push({filename:f.filename,status:f.status,additions:f.additions,patch})
    }
    commits.push({sha:a.sha,author:{id:u.id,type:u.type,login:u.login},commit:{author:{name:byline},message:title},files})
   }
   if(!commits.length)return
   purge()
   const key=kind+'/'+id+'/'+commits[0].sha
   const at=Date.now()
   store.entries.set(key,{at,kind,meta,doc,install,commits})
   if(typeof window!=='undefined'&&window.setTimeout)window.setTimeout(()=>{
    if(store.entries.get(key)?.at===at)store.entries.delete(key)
   },ttl)
   while(store.entries.size>16)store.entries.delete(store.entries.keys().next().value)
  }
  function replay(c,test){
   if(o.signal?.aborted)throw o.signal.reason
   purge()
   const rows=[],seen=new Set()
   for(const v of store.entries.values()){
    if(v.kind!==kind)continue
    const r={...v.meta,html_url:gh+v.meta.full_name,owner:{...v.meta.owner,html_url:gh+v.meta.owner.login}}
    const commits=v.commits.map(a=>({...a,html_url:r.html_url+'/commit/'+a.sha,parents:[{}],author:{...a.author,html_url:gh+a.author.login}}))
    const row=test(r,v.doc,commits,v.install)
    if(!row||seen.has(row.github.login))continue
    seen.add(row.github.login)
    const time=new Date(v.at).toISOString().slice(0,16).replace('T',' ')+' UTC'
    const label=((c.cn??/[\u3400-\u9fff]/.test(c.topic||''))?'公开记录缓存，核验于 ':'Cached public evidence, verified ')+time
    const record=row.changes||row.maintenance
    row.evidenceCachedAt=v.at
    record.proof.title=label+' · '+record.proof.title
    record.proof.excerpt=label+' · '+record.proof.excerpt
    if(row.engineering)row.engineering.why=label+' · '+row.engineering.why
    rows.push(row)
   }
   if(rows.length<(c.minimum||1))return []
   stats.cached=rows.length
   const projects=new Set(rows.map(v=>v.org)).size
   if(kind==='code')Object.assign(stats,{read:rows.length,matched:rows.length,authors:rows.length,checked:rows.length,files:rows.length,projects,documented:projects})
   else Object.assign(stats,{read:rows.length,checked:rows.length,commits:rows.reduce((n,v)=>n+v.maintenance.count,0),verified:rows.length})
   return rows
  }
  return {get,save,replay}
 }
 const positive=n=>Number.isSafeInteger(n)&&n>0
 function repo(r,c){
  return positive(r?.id)&&r.private===false&&r.fork===false&&!r.archived&&!r.disabled&&
   /^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9_][a-z0-9_.-]{0,86}$/i.test(r.full_name)&&!r.full_name.includes('..')&&
   r.full_name===r.owner?.login+'/'+r.name&&r.html_url===gh+r.full_name&&/^[a-z0-9][a-z0-9_-]{0,60}$/i.test(r.default_branch)&&
   /^(?:MIT|Apache-2\.0|BSD-[23]-Clause|ISC|MPL-2\.0|EPL-2\.0|Zlib|(?:A|L)?GPL-[23]\.0(?:-only|-or-later)?)$/.test(r.license?.spdx_id)&&
   (!c.language||r.language?.toLowerCase()===c.language)&&
   !/awesome|tutorial|workshop|examples?|cheatsheet|benchmark|curated list|collection of|handbook|sample project|coursework/i.test(r.name+' '+r.description)
 }
 const stem=w=>w.replace(/ies$/,'y').replace(/([^s])s$/,'$1')
 const words=s=>(s.toLowerCase().match(/[a-z][a-z0-9]*/g)||[]).map(stem)
 const dbType=/\b(?:analyt(?:ic|ical|ics)|olap)(?:[ -](?:sql|columnar|query|relational|embedded|column[- ]oriented|real[- ]time|processing|management)){0,3}[ -](?:database|dbms)\b|\b(?:database|dbms)\b.{0,65}\b(?:analytics|analytical (?:queries|workloads|processing)|olap)\b/i
 const secondary=/\b(?:client|driver|connector|adapter|wrapper|dashboard|benchmark|integration|tutorial|guide|course|compar(?:e|ison)|connects? to|based on|powered by|plugin|extension|bindings?|proxy|interface (?:to|for)|visualization (?:tool|platform))\b/i
 function documentation(raw,c,r){
  if(typeof raw!=='string'||raw.length>250000||c.database&&secondary.test(r.description||''))return
  const clean=raw.slice(0,12000).replace(/<!--[^]*?-->|[\x60]{3}[^]*?[\x60]{3}|!\[[^\]]*\](?:\([^)]*\)|\[[^\]]*\])/g,' ')
   .replace(/\[([^\]]*)\](?:\([^)]*\)|\[[^\]]*\])/g,'$1').replace(/<[^>]+>/g,' ').replace(/[*#_\x60]/g,'')
  const mandatory=c.terms.slice(c.analytic?2:0).filter(w=>!/^(?:tools?|library|libraries|software|applications?|apps?)$/.test(w)).map(stem)
  const sentences=clean.split(/\n\s*\n|(?<=[.!?])\s+|\n(?=[A-Z][a-z]* is )/).map(v=>v.replace(/\s+/g,' ').trim())
  return sentences.find(s=>{
   if(s.length<10||s.length>430||/https?:|@|[<>]|\b(?:not|never|unsupported|cannot|planned|roadmap|coming soon|password|secret|token|sponsor|alternative to|examples? of|list of)\b/i.test(s))return false
   if(c.database&&(secondary.test(s)||c.analytic&&!dbType.test(s)))return false
   const bag=new Set(words(s))
   return mandatory.every(t=>bag.has(t))
  })
 }
 function lead(a,r){
  const u=a?.author,name=a?.commit?.author?.name?.trim(),title=a?.commit?.message?.split('\n')[0].trim()
  if(!positive(u?.id)||u.type!=='User'||!/^[a-z0-9][a-z0-9-]{0,38}$/i.test(u.login)||u.html_url!==gh+u.login||
   !name||!ScoutSocial.full(name)||!/^(\p{Lu}[\p{L}.'’-]+)(?: (?:de |van |von )?\p{Lu}[\p{L}.'’-]+){1,3}$/u.test(name)||
   /bot\b|dependabot|automation|claude|copilot|codex|github actions/i.test(name+' '+u.login)||
   !/^[a-f0-9]{40}$/.test(a.sha)||a.html_url!==r.html_url+'/commit/'+a.sha||a.parents?.length!==1||
   !title||title.length<10||title.length>180||/[@<>]|https?:|\b(?:merge|revert|docs?|documentation|readme|typo|tests?|testing|release|changelog|benchmark|bump|dependencies|examples?|formatting|ci|chore|lint|license|translation|vendor|rename)\b/i.test(title))return
  const score=Number(/\b(?:implement\w*|add|support|feat|introduce|optimi[zs]\w*|improve|enable|reduce|speed)\b/i.test(title))*2+Number(/\bfix\b/i.test(title))
  if(!score)return
  return {name,title,score,sha:a.sha,id:u.id,login:u.login,url:u.html_url,link:a.html_url}
 }
 const generic=/^(?:tools?|library|libraries|software|applications?|apps?|frameworks?|platforms?)$/
 const root=w=>stem(w).replace(/([a-z]{4,})(?:ing|ion|ed|er)$/,'$1')
 function linked(c,text){
  const keys=c.terms.filter(w=>!generic.test(w)).map(root)
  const signals=words(text.replace(/([a-z])([A-Z])/g,'$1 $2')).map(root)
  return keys.some(k=>signals.some(t=>t===k||k.length>=5&&t.startsWith(k)))
 }
 function implementation(file,c,title=''){
  const p=file?.filename
  if(!/^[a-z0-9_][a-z0-9_./-]{1,200}\.(?:[cm]?[jt]sx?|py|go|rs|java|vue|svelte|rb|cs|c|cpp|cc|cxx|h|hpp|swift|kt|scala|php|dart|hs|ex|exs|jl|lua|zig)$/i.test(p)||
   p.includes('..')||p.includes('//')||/(?:^|[./_-])(?:tests?|__tests__|testing|benchmarks?|docs?|examples?|samples?|tutorial|generated|fixtures?|mocks?|specs?|node_modules|vendor|third.party|dist|build|scripts?|demo|min|ci)(?:[./_-]|$)/i.test(p)||
   !['added','modified'].includes(file.status)||!Number.isInteger(file.additions)||file.additions<3||typeof file.patch!=='string')return false
  const ext={python:'py',rust:'rs',ruby:'rb',typescript:'tsx?',javascript:'[cm]?jsx?',kotlin:'kt',haskell:'hs',elixir:'exs?'}
  if(c.language&&!new RegExp('\\.(?:'+(ext[c.language]||c.language)+')$','i').test(p))return false
  const code=file.patch.split('\n').filter(l=>/^\+(?!\+\+)\s*\S/.test(l)&&!/^\+\s*(?:#|\/\/|\/\*|\*|<!--|import |package |using )/.test(l)&&/[a-z]{2}/i.test(l))
  if(code.length<3)return false
  if(!c.database)return linked(c,p+' '+title+' '+code.join(' '))
  return /\b(?:sql|dbms|storage|column\w*|query|parser|plann\w*|optimizer|execution|processor\w*|interpreter\w*|operators?|functions?|aggregate\w*|index|join\w*|vector\w*|tables?|scan|segment\w*|transaction\w*|catalog)\b/i.test((p+' '+code.join(' ')).replace(/_/g,' '))
 }
 function verify(r,c,doc,d,detail){
  const v=lead(detail,r)
  if(!repo(r,c)||!doc||!d||!v||['id','login','name','title','sha','link'].some(k=>v[k]!==d[k])||!Array.isArray(detail.files))return
  const source=detail.files.find(f=>implementation(f,c,d.title))
  if(!source)return
  const org=r.full_name,headline='Developer · '+org,license=r.license.spdx_id
  const proof={title:org+' · '+d.title,url:d.link,excerpt:d.title}
  const file={url:r.html_url+'/blob/'+d.sha+'/'+source.filename,title:org,excerpt:source.filename}
  const readme={url:r.html_url+'/blob/'+r.default_branch+'/README.md',title:org+' · README',excerpt:doc}
  const records=[file,readme,{title:org+' · '+license,url:r.html_url},{title:d.name+' · @'+d.login,url:d.url}]
  const why=c.cn?'项目文档说明用途，提交记录将 @'+d.login+' 与 '+source.filename+' 的源码改动关联。能确认参与开发，无法据此判断是否为最初作者。':
   'The README describes the project. The commit credits @'+d.login+' with changes in '+source.filename+'. This establishes a code contribution. Original authorship is unconfirmed.'
  return {name:d.name,org,headline,jobs:[headline],via:'github',url:d.url,place:'',text:doc+' '+d.title,about:d.title,verifiedFocus:c.dimensions.length,
   github:{login:d.login,url:d.url,source:d.link},engineering:{why,detail:doc,features:c.dimensions,slug:org},
   changes:{verified:true,proof,records,depth:c.dimensions.length,count:1},contribution:file,specs:[readme]}
 }
 async function readme(o,r,stats){
   const api='https://api.github.com/'
   const raw='https://raw.githubusercontent.com/'+r.full_name+'/'+r.default_branch+'/README.md'
   let res
   try {
    res=await o.get(raw,{redirect:'error'},2800)
   } catch(error) {
    if(o.signal?.aborted||/^(403|404|429)$/.test(error.message))throw error
    // Network failures only. A public distribution copy must identify the
    // exact branch. Do not retry an explicit refusal or a missing document.
    if(!/^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9_][a-z0-9_.-]{0,86}$/i.test(r.full_name)||r.full_name.includes('..')||!/^[a-z0-9_-]+$/i.test(r.default_branch))return
    try{
     const url='https://cdn.jsdelivr.net/gh/'+r.full_name+'@'+r.default_branch+'/README.md'
     res=await o.get(url,{redirect:'error'},5200)
     if(res.headers?.get('x-jsd-version')!==r.default_branch||res.headers?.get('x-jsd-version-type')!=='branch'||res.url&&res.url!==url)return
     stats.distributedDocs=(stats.distributedDocs||0)+1
    }catch(e){
     if(o.signal?.aborted||/^(403|404|429)$/.test(e.message))throw e
     res=await o.get(api+'repos/'+r.full_name+'/contents/README.md?ref='+r.default_branch,
       {redirect:'error',headers:{Accept:'application/vnd.github.raw+json'}},6900)
    }
    stats.alternateReads=(stats.alternateReads||0)+1
   }
   if(res.redirected||Number(res.headers?.get('content-length'))>250000)return
   const body=await res.text()
   if(body.length>250000||/^\s*(?:\{\s*"|<!doctype|<html\b)/i.test(body))return
   return body
 }
 async function search(o,{ctx:c}){
  const stats=c.changeScan={read:0,matched:0,authors:0,checked:0,files:0,projects:0,documented:0}
  const readerForSearch=reader(o,stats,'code')
  const cached=readerForSearch.replay(c,(r,doc,[a])=>verify(r,c,documentation(doc,c,r),lead(a,r),a))
  if(cached.length)return cached
  const term=c.analytic?'"analytical database" '+c.terms.slice(2).join(' '):c.terms.filter(w=>!/^(?:tools?|library|libraries|software|apps?)$/.test(w)).join(' ')
  const q=term.trim()+' in:name,description archived:false fork:false'+(c.language?' language:'+c.language:'')
  const get=async url=>readerForSearch.get(url,{redirect:'error'},8200)
  const json=async url=>(await get(api+url)).json()
  const list=await o.tool('work','GitHub · '+term,async()=>(await json('search/repositories?'+new URLSearchParams({q,sort:'stars',per_page:30}))).items||[],[])
  const projects=list.filter(r=>repo(r,c)).slice(0,4)
  stats.projects=projects.length
  const pool=await Promise.all(projects.map(r=>o.tool('work',r.full_name+' · README',async()=>{
   const body=await readme({signal:o.signal,get:readerForSearch.get},r,stats)
   if(!body)return
   const doc=documentation(body,c,r)
   if(doc)return {r,doc}
  },null)))
  const selected=pool.filter(Boolean).slice(0,2)
  stats.documented=selected.length
  const groups=await Promise.all(selected.map(({r,doc})=>o.tool('identity',r.full_name+' · commits',async()=>{
   const arr=await json('repos/'+r.full_name+'/commits?per_page=65')
   if(!Array.isArray(arr))return []
   stats.read+=arr.length
   const credits=arr.map(a=>lead(a,r)).filter(Boolean)
   return credits.map(d=>{
    const specific=c.database?/\b(?:query|sql|optimizer|storage|join|aggregate|parser|execution|planner|index|column\w*|scan)\b/i.test(d.title):linked(c,d.title)
    const repeated=new Set(credits.filter(a=>a.id===d.id&&a.name===d.name).map(a=>a.sha)).size
    return {r,doc,d:{...d,score:d.score+3*Number(specific)+Math.min(2,repeated-1)}}
   }).sort((a,b)=>b.d.score-a.d.score)
  },[])))
  const leads=groups.flat()
  stats.matched=leads.length
  stats.authors=new Set(leads.map(x=>x.d.id)).size
  const byUser=new Map()
  for(const group of groups)group.forEach((v,rank)=>{
   const prev=byUser.get(v.d.id)
   if(!prev||prev.d.score<v.d.score)byUser.set(v.d.id,{...v,rank})
  })
  const queue=Array.from(byUser.values()).sort((a,b)=>b.d.score-a.d.score||a.rank-b.rank).slice(0,5)
  const result=[]
  for(const {r,doc,d} of queue){
   if(result.length>=c.minimum||stats.pausedUntil)break
   stats.checked++
   const row=await o.tool('identity',r.full_name+' · '+d.sha.slice(0,8),async()=>{
    const detail=await json('repos/'+r.full_name+'/commits/'+d.sha)
    const row=verify(r,c,doc,d,detail)
    if(row){
     stats.files++
     readerForSearch.save(r,doc,[{...detail,files:detail.files.filter(f=>f.filename===row.contribution.excerpt)}])
    }
    return row
   },null)
   if(row)result.push(row)
  }
  return result
 }
 return {intent,repo,documentation,lead,implementation,verify,readme,search,reader,evidenceStore}
})()
