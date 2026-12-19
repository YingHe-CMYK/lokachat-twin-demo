// Start with a requested capability, not a preselected organization or person.
// A pull request is a lead until its author ID, public profile, merged state
// and implementation files agree. Separate records here share one publisher.
const ScoutChanges=(()=>{
 const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
 const compact=s=>norm(s).replace(/ /g,'')
 const topics=[
  [/提示词?缓存|prompt[ -]cach(?:e|ing)/i,'prompt caching',/cache.control|cachecontrol|prompt.?cach|cache.?breakpoint/i],
  [/滑动窗口|sliding[ -]windows?/i,'sliding window',/sliding.?window|window.?size|window.?left/i],
  [/断点续传|resumable uploads?/i,'resumable upload',/resumable|upload.?offset|upload.?id|content.range|upload.?part/i],
  [/工具调用|tool calling/i,'tool calling',/tool.?(?:call|use|choice|result)/i],
  [/函数调用|function calling/i,'function calling',/function.?(?:call|declaration|name)/i],
  [/批量推理|batch inference/i,'batch inference',/batch/i],
  [/负载均衡|load balanc(?:ing|er)/i,'load balancing',/balance|round.?robin|weight/i],
  [/故障转移|failover/i,'failover',/failover|fallback|retry/i],
  [/离线同步|offline sync/i,'offline sync',/offline|sync.?queue/i],
  [/热更新|hot reload/i,'hot reload',/reload|hot.?update/i],
  [/速率限制|限流|rate limiting/i,'rate limiting',/rate.?limit|token.?bucket|throttle/i],
  [/推测解码|speculative decoding/i,'speculative decoding',/speculat|draft.?model/i],
  [/向量检索|vector search/i,'vector search',/vector|embedding/i],
  [/张量并行|tensor parallel/i,'tensor parallel',/tensor.?parallel|tp.?size/i],
  [/模型量化|quantization/i,'quantization',/quantiz|int.?[48]/i],
  [/字幕生成|automatic captions/i,'automatic captions',/caption|subtitle/i]
 ]
 function plan(input){
  if(!/工程师|开发者|程序员|亲自实现|实现过|代码贡献|亲手|合并过|\b(?:engineers?|developers?|implemented|implementers?|merged changes|pull requests?)\b/i.test(input)||
     /创始人|研究者|投资人|论文|现任|任职|不包括|排除|仅限|位于|常驻|工作地点|来自|维护者|\b(?:founders?|researchers?|investors?|authors?|maintainers?|employed|based in|exclude|except|only in|located in|without|not just|from [A-Z][a-z]+)\b/i.test(input))return
  const [main,soft='']=input.split(/(?:优先|最好有|加分|如果可以|ideally|preferably|preferred|bonus if)/i)
  const matches=topics.filter(([r])=>r.test(main))
  const quoted=[...main.matchAll(/["“「]([a-zA-Z0-9][a-zA-Z0-9 ._-]{2,40})["”」]/g)].map(m=>m[1].trim())
  if(!matches.length&&!quoted.length)return
  const anchor=s=>[...s.matchAll(/\b(?:flash[ -]?attention|anthropic|claude|openai|gemini|pytorch|tensorflow|typescript|python|rust|kotlin|golang|react|swift|docker|kubernetes|postgresql|android|ios|webgpu|onnx|[A-Z][A-Z0-9]{1,11})\b/g)].map(m=>m[0])
  const terms=s=>[...new Set([...anchor(s),...s.match(/\b(?:flash[ -]?attention|anthropic|claude|openai|gemini|pytorch|tensorflow|typescript|python|rust|kotlin|golang|react|swift|docker|kubernetes|postgresql|android|ios|webgpu|onnx)\b/ig)||[]].map(v=>v.toLowerCase()).filter(v=>! /^(?:ai|llms?|pr|api|ceo|cto|git|ui|id|url|us|uk|eu|sdk)$/.test(v)))]
  const keys=[...matches.map(m=>m[1]),...quoted,...terms(main)].filter((k,i,a)=>!a.slice(0,i).some(t=>compact(t).replace(/s$/,'')===compact(k).replace(/s$/,'')))
  if(keys.length>4||!keys.length||keys.some(t=>!norm(t)))return
  const optional=terms(soft).filter(t=>!keys.includes(t))
  return {keys,optional,checks:matches.map(m=>m[2]),requireX:/\b(?:X|Twitter)\b|推特/i.test(main)}
 }
 function contains(s,k){return (' '+norm(s)+' ').includes(' '+norm(k)+' ')||(' '+norm(s)+' ').includes(' '+norm(k)+'s ')}
 function brief(plan,base,input,normalize){
  const {keys,optional,requireX}=plan
  const ctx={role:'developer',route:'changes',name:'',org:'',topic:input,region:'',must:keys.join(' '),
   requireGitHub:true,requireX,minimum:base.ctx.minimum||0,distinctTeams:base.ctx.distinctTeams,
   dimensions:keys,dimensionKeys:keys,preferences:optional,excluded:[]}
  const features=s=>keys.filter(k=>contains(s,k))
  return {ctx,plan,features,taskOK:s=>features(s).length===keys.length,preference:s=>optional.filter(k=>contains(s,k)),
   roleOK:s=>/^Developer\b/.test(s),placeOK:()=>true,has:(s,k)=>!!k&&normalize(s).includes(normalize(k)),query:keys.join(' ')}
 }
 function lead(p,b){
  const url=p?.html_url,match=String(url).match(/^https:\/\/github\.com\/([a-z\d-]+\/[a-z\d_][a-z\d_.-]*)\/pull\/([1-9]\d*)$/i)
  const u=p?.user,title=String(p?.title||'').replace(/\s+/g,' ').trim()
  if(!match||match[1].includes('..')||p.number!==Number(match[2])||p.pull_request?.html_url!==url||!Number.isFinite(Date.parse(p.pull_request?.merged_at))||
     u?.type!=='User'||!Number.isSafeInteger(u.id)||!/^[a-z0-9][a-z0-9-]{0,38}$/i.test(u.login)||/(?:^|-)(bot|agent|automation)$|dependabot|renovate|copilot|claude-code/i.test(u.login)||
     u.html_url!=='https://github.com/'+u.login||!b.taskOK(title)||/[@<>]|https?:|(?:^|\W)(?:bump|examples?|tests?|docs?|documentation|readme|typo|chore|ci|revert|remove|disable|releases?|deps|upgrade|fix|refactor|ignore|workaround|bypass|fallback|proposal|benchmark|without|disable|prevent|reverting|skip|dependency|mock|sample|tutorial)\b|[- ]free\b/i.test(title))return
  if(!/\b(?:adds?|added|enable[ds]?|implement(?:ed|s|ation)?|introduce[ds]?|integrate[ds]?|feat(?:ure)?|support(?:s|ed)?|apply|ship)\b/i.test(title))return
  const slug=match[1],quality=Number(/\b(?:implement(?:ed|s|ation)?|enable[ds]?|add(?:ed|s)?|introduce[ds]?|integrate[ds]?|feat)\b/i.test(title))
  return {url,slug,title,n:p.number,user:u,merged:p.pull_request.merged_at.slice(0,10),
   score:10*b.preference(title+' '+slug).length+quality+Number(/^(?:MEMBER|COLLABORATOR|CONTRIBUTOR)$/.test(p.author_association))}
 }
 function changed(files,b){
  if(!Array.isArray(files))return
  for(const f of files){
   const file=f?.filename||''
   if(!/\.(?:py|rs|cc|cpp|c|cuh?|h|hpp|go|java|rb|jsx?|tsx?|[cm]js|svelte|vue|kt|swift|cs|scala|php|ex|dart|zig|m|mm|sh|lua)$/i.test(file)||/(?:^|[\/._-])(?:docs?|examples?|tests?|testing|specs?|mock|vendor|generated|fixtures?|benchmarks?|__tests__|samples?|playground|stories|mocks?|dist|node_modules)(?:[\/._-]|$)|\.min\.|\.d\.ts$/i.test(file)||f.status==='removed'||!(f.additions>0))continue
   const lines=String(f.patch||'').split('\n').filter(l=>/^\+(?!\+\+)\s*\S/.test(l)&&!/^\+\s*(?:#|\/\/|\/\*|\*|\*\/|import |from |export \{)/.test(l)).join('\n')
   if(!lines)continue
   const ok=b.plan.checks.length?b.plan.checks.every(r=>r.test(lines)):b.ctx.dimensions.some(t=>compact(t).length>=4&&compact(lines).includes(compact(t)))
   if(ok)return file
  }
 }
 function person(d,p,files,b,normalize){
  const {user}=d
  if(!p||p.type!=='User'||p.id!==user.id||p.login!==user.login||p.html_url!==user.html_url||!ScoutSocial.full(p.name||'')||/bot\b|agent\b|[<>@]/i.test(p.name))return
  const file=changed(files,b)
  if(!file)return
  return confirmed(d,p,file,normalize)
 }
 function confirmed(d,p,file,normalize){
  const {url,slug,title,n,merged}=d
  const proof={title:slug+' #'+n,url,excerpt:title+' · '+merged}
  const contribution={title:file,url:url+'/files',excerpt:file}
  const xAccount=ScoutGitHub.account(p,slug.split('/')[0],normalize)
  const profile={url:p.html_url,title:p.name+' · @'+p.login}
  return {name:p.name,url:p.html_url,org:slug,via:'github',jobs:['Developer · '+slug],headline:title,
   text:[title,slug,file].join(' '),about:title,changes:{verified:true,proof,records:[contribution,profile],depth:1,count:d.count||1},
   github:{url:p.html_url,login:p.login,source:url},website:p.blog||'',contribution,xAccount}
 }
 function collect(items,b){
  const candidates=items.map(p=>lead(p,b)).filter(Boolean).sort((a,c)=>c.score-a.score)
  const unique=new Map()
  for(const d of candidates){
   const seen=unique.get(d.user.id)
   if(seen)seen.count++
   else unique.set(d.user.id,{...d,count:1})
  }
  const selected=[...unique.values()].sort((a,c)=>c.score-a.score||c.count-a.count)
  return {candidates,selected}
 }
 const evidence=new WeakMap()
 async function restore(o,d,b){
  if(o.signal.aborted)return
  if(!evidence.has(o))evidence.set(o,o.tool('identity','GitHub · archived metadata',async()=>{
   const data=await (await o.get('scout-service/merged-evidence.json?v=1',{},4500)).json()
   const stamp=Date.parse(data.asOf)
   if(!Number.isFinite(stamp)||stamp>Date.now()+86400000||Date.now()-stamp>30*86400000)return
   return data
  },null))
  const data=await evidence.get(o)
  const r=data?.records?.[d.url]
  if(!r||r.author!==d.user.id||r.login!==d.user.login||r.merged!==d.merged||r.title!==d.title||
    !Array.isArray(r.terms)||!r.terms.every(v=>b.ctx.dimensions.includes(v))||
    !b.plan.checks.length||b.plan.checks.length!==r.terms.length||!r.file||!ScoutSocial.full(r.name))return
  const p={type:'User',html_url:d.user.html_url,id:r.author,login:r.login,name:r.name,twitter_username:r.handle}
  return {p,file:r.file,asOf:data.asOf}
 }
 async function search(o,b){
  const {ctx}=b,cn=o.b.cn
  const api=async path=>(await o.get('https://api.github.com/'+path,{},8000)).json()
  const q='is:pr is:merged is:public in:title '+ctx.dimensions.map(s=>'"'+s+'"').join(' ')
  const lookup=async query=>o.tool('work','GitHub · '+query.slice(query.indexOf('"')),async()=>{
   const data=await api('search/issues?'+new URLSearchParams({q:query,per_page:80}))
   return data.items||[]
  },[])
  const pages=await Promise.all([lookup(q),...(ctx.preferences.length?[lookup(q+' "'+ctx.preferences[0]+'"')]:[])])
  const items=[...new Map(pages.flat().map(v=>[v.html_url,v])).values()]
  const {candidates,selected}=collect(items,b)
  ctx.changeScan={read:items.length,matched:candidates.length,authors:selected.length,checked:0,files:0}
  ctx.softwareLeads=selected.slice(0,2).map(d=>({name:d.slug+' #'+d.n,url:d.url,excerpt:d.title,missing:[cn?'本人署名、实现文件或联系渠道':'Author, implementation or contact evidence']}))
  // Inspect changed files and the submitter independently. Only public,
  // source-linked identity fields are retained, never patch text or email.
  const results=[]
  for(let start=0;start<Math.min(selected.length,6);start+=3){
   const group=selected.slice(start,start+3)
   const rows=await Promise.all(group.map(async d=>{
    ctx.changeScan.checked++
    let limited=false
    const read=async path=>{try{return await api(path)}catch(e){if(['403','429'].includes(e.message))limited=true;throw e}}
    const [profile,files]=await Promise.all([
     o.tool('identity','GitHub · @'+d.user.login,()=>read('users/'+d.user.login),null),
     o.tool('work',d.slug+' #'+d.n,()=>read('repos/'+d.slug+'/pulls/'+d.n+'/files?per_page=40'),[])
    ])
    if(limited){
     const saved=await restore(o,d,b)
     if(saved){
      const p=profile||saved.p
      if(p.id!==d.user.id||p.login!==d.user.login||p.html_url!==d.user.html_url||p.name!==saved.p.name||p.type!=='User')return
      const file=files?.length?changed(files,b):saved.file
      if(!file)return
      ctx.changeScan.files++
      return {...confirmed(d,p,file,o.norm),sourceDate:saved.asOf}
     }
    }
    if(changed(files,b))ctx.changeScan.files++
    return person(d,profile,files,b,o.norm)
   }))
   results.push(...rows.filter(Boolean))
   if(results.filter(x=>!ctx.requireX||x.xAccount).length>=Math.max(2,ctx.minimum||2))break
   if(o.log?.some(v=>v.status==='limited'&&v.name.startsWith('GitHub · @')))break
  }
  return results
 }
 return {plan,brief,lead,changed,person,search,collect}
})()
