// Project functionality and personal attribution are distinct checks. Read
// documentation from the public raw host; use only GitHub's public search API
// for repository and commit records. Never infer a direct personal inbox.
const ScoutCli=(()=>{
 const zh=/[\u3400-\u9fff]/
 function intent(input){
  if(!/命令行|终端工具|\b(?:cli|command[- ]line|terminal tool)\b/i.test(input)||
   !/找|请教|哪位|谁|\b(?:find|ask|who|developer|contributor|engineer)\b/i.test(input)||
   !/开发|实现|贡献|编写|写过|做过|\b(?:developed|built|implemented|contributed|wrote|worked on|author|commits?)\b/i.test(input)||
   /不要|除外|限定|只限|在职|位于|独立|现任|最近|邮箱|创始人|维护者|攻击|安全漏洞|破解|@|https?:|\b(?:based in|except|only|current|since|before|after|recently|last year|maintainer|founder|email|exploit|attack|malware|password|crypto|security|20\d\d)\b/i.test(input))return
  const langs=input.match(/\b(?:Rust|Go|Java|TypeScript|JavaScript|Ruby|Python|Swift|Kotlin)\b/ig)||[]
  if(new Set(langs.map(s=>s.toLowerCase())).size!==1)return
  const lang=langs[0],cn=zh.test(input)
  const regex=/正则|\b(?:regex(?:p)?|regular expressions?)\b/i.test(input)
  const ignore=/git\s*ignore|git.{0,9}忽略|忽略.{0,10}git|git[- ]ignored/i.test(input)
  const files=/目录|代码库|文件|\b(?:directories|directory|files|codebase|tree|folder|repo)\b/i.test(input)
  const direct=regex&&ignore&&files&&/搜|查找|检索|\b(?:search\w*|grep|scan\w*)\b/i.test(input)
  const terms=Array.from(input.matchAll(/["“]([a-z][a-z0-9 -]{2,30})["”]/gi),m=>m[1].toLowerCase())
  if(direct&&/PCRE|负向|多行|模糊|二进制|替换|multiline|fuzzy|replace|binary|Windows|Linux|macOS/i.test(input))return
  if(!direct&&(new Set(terms).size!==2||terms.length!==2||regex||ignore))return
  if(direct&&/不跳过|不要跳过|不遵守|包括被|也搜被|搜索被|不忽略|include git[- ]ignored|don't skip|without skipping|ignore gitignore/i.test(input))return
  const search=direct?['regex','gitignore']:terms
  const labels=direct?(cn?['递归搜索正则表达式','默认遵守 gitignore']:['Recursive regex search','Respects gitignore by default']):terms
  const fast=direct&&/快速|高速|高性能|\b(?:fast|quickly|high[- ]performance)\b/i.test(input)
  if(fast)labels.push(cn?'项目的搜索性能说明':'Documented search performance')
  const minimum=/两位|二位|2位|\btwo\b/i.test(input)?2:/三位|3位|\bthree\b/i.test(input)?3:1
  return {route:'cli',role:'developer',minimum,lang,search,direct,fast,dimensions:[lang,cn?'命令行工具':'CLI',...labels],
   dimensionKeys:[lang,'cli',...search,...(fast?['speed']:[])],requireGitHub:true,requireX:/\b(?:Twitter|X)\b|推特/i.test(input)}
 }
 const repo=(r,c)=>r?.id>0&&Number.isSafeInteger(r.id)&&r.private===false&&!r.disabled&&!r.fork&&!r.archived&&r.has_issues===true&&
  /^[a-z0-9-]{1,39}\/[a-z0-9_][a-z0-9_.-]{0,80}$/i.test(r.full_name)&&!r.full_name.includes('..')&&
  r.full_name===r.owner?.login+'/'+r.name&&r.html_url==='https://github.com/'+r.full_name&&
  /^(?:main|master|trunk|develop)$/.test(r.default_branch)&&r.language?.toLowerCase()===c.lang.toLowerCase()&&
  !/(?:awesome|tutorial|examples|lessons|workshop|cheatsheet)/i.test(r.name)
 function documentation(raw,c){
  if(!raw||raw.length>220000)return
  const text=raw.replace(/<!--[^]*?-->/g,' ').replace(/```[^]*?```/g,' ').replace(/!\[[^\]]*\](?:\([^)]+\)|\[[^\]]*\])/g,' ')
   .replace(/\[([^\]]*)\](?:\([^)]+\)|\[[^\]]*\])/g,'$1').replace(/^\s*\[.*?\]:\s*https?:.*$/gm,' ')
   .replace(/<[^>]+>/g,' ').replace(/[*_`#]/g,'').replace(/\n\s*\n/g,'\n').replace(/[^\S\n]+/g,' ').trim()
  if(!/\b(?:CLI|command[- ]line|terminal|command line interface|shell|man page|command[- ]line tool|usage:|flags?|--help)\b/i.test(text))return
  const sentences=text.split(/(?<=[.!?])\s+/).map(s=>s.replace(/\s+/g,' ').trim()).filter(s=>s.length>=9&&s.length<440&&!/https?:|@|password|token=|secret|not yet|does not|doesn't|cannot|unsupported|roadmap|planned|will not/i.test(s))
  const evidence=c.direct?[
   sentences.find(s=>/recursiv|director(?:y|ies)|file tree/i.test(s)&&/search|grep|scan/i.test(s)&&/regex|regular expression/i.test(s)),
   sentences.find(s=>/\bdefault\b/i.test(s)&&/gitignore|git[- ]ignored/i.test(s)&&/respect|honou?r|skip|exclude|filter|obey/i.test(s)&&!/(?:disable|without|never|not |ignores? (?:the )?(?:\.gitignore|gitignore rules))/i.test(s))
  ]:c.search.map(t=>sentences.find(s=>s.toLowerCase().includes(t)))
  if(c.fast)evidence.push(sentences.find(s=>/\b(?:fast|faster|fastest|speeds?|performance|benchmarks?)\b/i.test(s)&&/search|grep|regex|pattern|codebase|director(?:y|ies)/i.test(s)&&!/\b(?:slow|slower|poor|penalty)\b/i.test(s)))
  if(evidence.every(Boolean))return [...new Set(evidence)].join(' ')
 }
 function attribution(a,r,c){
  const p=a?.author,name=a?.commit?.author?.name?.trim(),title=String(a?.commit?.message||'').split('\n')[0].trim()
  if(a?.repository?.id!==r.id||a.repository.full_name!==r.full_name||a.repository.html_url!==r.html_url||
   !/^[a-f0-9]{40}$/.test(a.sha)||a.html_url!==r.html_url+'/commit/'+a.sha||a.parents?.length!==1||
   p?.type!=='User'||!(p.id>0)||!Number.isSafeInteger(p.id)||!/^[\w-]{1,39}$/.test(p.login)||p.html_url!=='https://github.com/'+p.login||
   !name||!ScoutSocial.full(name)||/\bbot\b|dependabot|copilot|automation|claude|codex/i.test(p.login+' '+name)||
   title.length<9||title.length>175||/^(?:[\w./-]+[- :]+)?v?\d+\.\d+(?:\.\d+)+(?:[-+][\w.-]+)?$/i.test(title)||/https?:|@|[<>]|\b(?:merge|revert|docs?|documentation|manual|readme|examples?|tests?|benchmarks?|bump|changelog|typo|release|version|dependencies|upgrade|vendor|ci|build|update|translations?|formatting|manpage)\b/i.test(title))return
  const match=c.direct?[/regex|regular expression|regexp/i,/gitignore|git[- ]ignore|ignore (?:files?|rules?)/i]:c.search.map(t=>({test:s=>s.toLowerCase().includes(t)}))
  const axes=match.map(re=>re.test(title))
  if(!axes.some(Boolean))return
  return {name,id:p.id,login:p.login,url:p.html_url,title,axes,link:a.html_url}
 }
 function verify(r,c,doc,items){
  if(!repo(r,c)||!doc)return []
  const by=new Map()
  for(const a of items){
   const v=attribution(a,r,c)
   if(!v)continue
   if(!by.has(v.id))by.set(v.id,new Map())
   by.get(v.id).set(v.link,v)
  }
  const people=[]
  for(const values of by.values()){
   const rows=[...values.values()],first=rows[0]
   if(rows.length<2||rows.some(v=>v.name!==first.name||v.login!==first.login)||new Set(rows.map(v=>v.title)).size<2)continue
   const primary=rows.find(v=>v.axes[0]&&rows.some(w=>w!==v&&w.axes[1]&&w.title!==v.title))
   if(!primary)continue
   const hits=[primary,rows.find(v=>v!==primary&&v.axes[1]&&v.title!==primary.title)]
   const {name,login,url}=first,org=r.full_name,headline='Developer · '+org,issues=r.html_url+'/issues'
   const [proof,...records]=[...new Set([...hits,...rows])].slice(0,4).map(v=>({title:org+' · '+v.title,url:v.link,excerpt:v.title}))
   records.push({title:org+' · README',url:r.html_url+'/blob/'+r.default_branch+'/README.md',excerpt:doc},
    {title:org+' · Issues',url:issues,excerpt:'Public project channel · @'+login})
   people.push({name,org,url,headline,jobs:[headline],via:'github',place:'',about:doc,text:doc+' '+rows.map(x=>x.title).join(' '),
    github:{login,url,source:proof.url},verifiedFocus:c.dimensions.length,cli:{verified:true,proof,records,issues,count:rows.length}})
  }
  return people
 }
 async function search(o,{ctx:c}){
  const stats=c.cliScan={read:0,checked:0,commits:0,verified:0}
  const read=async(type,params)=>(await (await o.get('https://api.github.com/search/'+type+'?'+new URLSearchParams(params),{},10500)).json()).items||[]
  const terms=c.search.map(s=>s.includes(' ')?'"'+s+'"':s)
  const q=terms.join(' ')+' language:'+c.lang+' in:readme archived:false fork:false'
  const projects=await o.tool('work','GitHub · '+c.lang+' CLI',()=>read('repositories',{q,per_page:50,sort:'stars'}),[])
  stats.read=projects.length
  const shortlist=projects.filter(r=>repo(r,c)).slice(0,6)
  const docs=await Promise.all(shortlist.map(r=>o.tool('work',r.full_name+' · README',async()=>{
   let f
   try{
    f=await o.get('https://raw.githubusercontent.com/'+r.full_name+'/'+r.default_branch+'/README.md',{redirect:'error'},9000)
   }catch(error){
    if(o.signal?.aborted||error.name!=='TimeoutError')throw error
    // A timeout on the raw file host must not invalidate every repository.
    // Use the repository Contents API for the same path and revision only.
    f=await o.get('https://api.github.com/repos/'+r.full_name+'/contents/README.md?ref='+encodeURIComponent(r.default_branch),
     {redirect:'error',headers:{Accept:'application/vnd.github.raw+json'}},6200)
   }
   if(f.redirected||Number(f.headers?.get('content-length'))>220000)return
   return documentation(await f.text(),c)
  },null)))
  const pool=shortlist.filter((r,i)=>docs[i])
  stats.checked=shortlist.length
  if(!pool.length)return []
  while(pool.map(r=>'repo:'+r.full_name).join(' ').length>212)pool.pop()
  const prefix=pool.map(r=>'repo:'+r.full_name).join(' ')
  const commits=(await Promise.all(terms.map(t=>o.tool('identity','GitHub · '+t,()=>read('commits',{q:prefix+' '+t,per_page:100}),[])))).flat()
  stats.commits=new Set(commits.map(v=>v.html_url)).size
  const out=new Map()
  for(const r of pool)for(const x of verify(r,c,docs[shortlist.indexOf(r)],commits))if(!out.has(x.github.login))out.set(x.github.login,x)
  stats.verified=out.size
  return [...out.values()]
 }
 return {intent,repo,documentation,attribution,verify,search}
})()
