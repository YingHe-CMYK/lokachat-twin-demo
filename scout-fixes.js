// Search by the defect, then verify the merged change and its public submitter.
// Only normalized engineering terms are sent. Never send the raw brief or retain patches.
const ScoutFixes=(()=>{
 const anchors=[
  ['iOS',/\bios\b|iPhone|苹果手机/i,/\bios\b|iPhone|AVAudioSession/i,/\.swift$|\.mm?$|\bios\b|AVAudioSession/i],
  ['Android',/\bandroid\b|安卓/i,/\bandroid\b/i,/\.kt$|\bandroid\b/i],
  ['Bluetooth',/bluetooth|蓝牙/i,/bluetooth|\bbt\b/i,/bluetooth|routeChange|oldDeviceUnavailable|AudioDevice|AVAudioSessionRoute|routeChanged/i],
  ['recording',/recordings?|records? (?:audio|interviews?|voice)|录音|录制音频/i,/record(?:ing|er|s)?\b|audio capture|microphone input/i,/record|audioengine|installtap|inputnode|audio.?capture|microphone|inputformat/i],
  ['disconnect',/disconnect|断连|断开|掉线/i,/disconnect|unplug|route.?change|change.{0,8}route|device.{0,8}(?:loss|removed)|oldDeviceUnavailable|(?:leave|leaves|removed from) (?:the )?route/i,/disconnect|unplug|route.?change|oldDeviceUnavailable|deviceRemoved|onLost|onClose|connectionLost/i],
  ['WebSocket',/websocket/i,/websocket/i,/websocket|socket\b/i],
  ['reconnect',/reconnect|重连/i,/reconnect/i,/reconnect|retry|backoff|connect\(/i],
  ['SQLite',/sqlite/i,/sqlite/i,/sqlite|database|\bdb\b|transaction/i],
  ['deadlock',/deadlock|死锁/i,/deadlock/i,/lock|sync|mutex|transaction|await|queue/i],
  ['memory leak',/memory leak|内存泄漏|内存泄露/i,/memory leak|leaking memory/i,/cleanup|dispose|release|remove|free\(|cancel|weak |deinit|destroy|close\(/i],
  ['crash',/crash|闪退|崩溃/i,/crash|segfault/i,/guard |if\s*\(|catch|unwrap|throw |null|nil|return /i],
  ['React Native',/react native/i,/react.native/i,/react|native|\.[jt]sx?$/i],
  ['Flutter',/flutter/i,/flutter/i,/flutter|\.dart$/i],
  ['playback',/播放|playback/i,/playback/i,/playback|player|resume|outputNode/i],
  ['cache',/缓存|\bcache\b/i,/\bcache\b/i,/cache/i],
  ['timeout',/超时|timeout/i,/timeout|timed out/i,/timeout|deadline|cancel/i],
  ['upload',/上传|upload/i,/upload/i,/upload|multipart|putobject/i],
  ['pagination',/分页|pagination/i,/pagination/i,/page|cursor|offset/i],
  ['scroll',/滚动|scroll/i,/scroll/i,/scroll|offset/i]
 ]
 const fix=/\b(?:fix(?:es|ed|ing)?|recover(?:y|ing|s)?|resolve[sd]?|restor(?:e|es|ing)|resume[sd]?|prevent[sd]?|handl(?:e|es|ing)|restart[sd]?|repair[sd]?|rebuild[sd]?)\b/i
 const highRisk=/\b(?:exploit|vulnerability|malware|bypass|CVE|attack|crypto|password)\b|漏洞|破解|攻击|密码/i
 function intent(input){
  if(!/谁|找|请教|工程师|开发者|\b(?:who|find|engineers?|developers?|someone)\b/i.test(input)||!/(?:fix(?:ed|es|ing)?|solved|repair|bug\b|debug|修复|解决|排查|处理过)/i.test(input)||
    /@|https?:|现任|排除|不要|创始人|研究员|维护者|仅限|所在地|\b(?:except|exclude|based in|founder|researcher|maintainer|located in|only in)\b/i.test(input)||highRisk.test(input))return null
  const keys=anchors.filter(([,re])=>re.test(input)).map(a=>a[0])
  if(keys.length<2||keys.length>6||!keys.some(k=>['disconnect','deadlock','memory leak','timeout','crash','reconnect'].includes(k)))return null
  const n=input.match(/([两二三四五1-9])(?:位|个|名)|\b(two|three|four|five|[1-9]) (?:developers?|people|engineers?)\b/i)
  const count=n?.[1]||n?.[2]?.toLowerCase()
  const minimum=Math.max(1,Number(count)||0,'〇一二三四五'.indexOf(count?.replace('两','二')),['','one','two','three','four','five'].indexOf(count))
  return {role:'developer',route:'fixes',dimensions:keys,dimensionKeys:keys,minimum,requireGitHub:true,requireX:/\b(?:X|Twitter)\b|推特/i.test(input)}
 }
 const defs=c=>anchors.filter(a=>c.dimensions.includes(a[0]))
 function lead(p,c){
  const url=p?.html_url||'',m=url.match(/^https:\/\/github\.com\/([a-z0-9-]+\/[a-z0-9_][a-z0-9_.-]*)\/pull\/([1-9]\d*)$/i)
  const u=p?.user,title=String(p?.title||'').trim().replace(/\s+/g,' '),merged=p?.pull_request?.merged_at
  if(!m||m[1].includes('..')||+m[2]!==p.number||p.pull_request?.html_url!==url||!Number.isFinite(Date.parse(merged))||p.state!=='closed'||p.draft||
    u?.type!=='User'||!Number.isSafeInteger(u.id)||!/^[a-z0-9][a-z0-9-]{0,38}$/i.test(u.login)||u.html_url!=='https://github.com/'+u.login||
    /(?:^|-)(bot|agent|automation)$|dependabot|renovate|copilot|claude-code/i.test(u.login)||!title||title.length>180||/[@<>]|https?:|^\[(?:draft|wip)\]|^(?:test|chore|docs?|revert|bump|release|ci|deps|proposal|example|refactor|build)\b/i.test(title))return
  const body=String(p.body||'').slice(0,4500).replace(/<!--[\s\S]*?-->|https?:\/\/\S+/g,' ').replace(/\s+/g,' ')
  const text=title+' '+body
  const specs=defs(c)
  if(!specs.length||specs.length!==c.dimensions.length||!specs.every(a=>a[2].test(text))||!fix.test(text)||/\b(?:reverted|rolled back|abandoned|nonfunctional)\b|not (?:yet )?(?:fixed|resolved|supported)|does not (?:fix|resolve)|still (?:broken|fails)/i.test(text))return
  const direct=specs.filter(a=>a[2].test(title)).length
  if(!direct)return
  const audio=c.dimensions.includes('recording')&&c.dimensions.includes('disconnect')
  if(audio&&!/(?:disconnect|route.?change|unplug|oldDeviceUnavailable).{0,180}(?:record|audio.?capture|mic(?:rophone)?\b)|(?:record|audio.?capture|mic(?:rophone)?\b).{0,180}(?:disconnect|route.?change|unplug|oldDeviceUnavailable)/i.test(text))return
  const iosAudio=audio&&c.dimensions.includes('iOS')
  const platform=iosAudio?4*Number(/\bios\b|iPhone/i.test(title))+4*Number(/AVAudio(?:Session|Engine|Recorder)|oldDeviceUnavailable|routeChangeNotification/i.test(text))-5*Number(/\b(?:desktop|windows|macos|android|linux)\b/i.test(title)&&!/\bios\b/i.test(title)):0
  // A title about a different audio feature can mention all the keywords in
  // a long changelog. Prefer an explicit failure + remedy in one short passage.
  const localized=audio&&/(?:disconnect|route.?change|unplug|oldDeviceUnavailable).{0,100}(?:record|audio.?capture|microphone)|(?:record|audio.?capture|microphone).{0,100}(?:disconnect|route.?change|unplug|oldDeviceUnavailable)/i.test(text)
  const recovery=audio&&/(?:resum|restart|recover|rebuild|continu|preserv|reconfigur|restor|reinstall|recreat)\w*.{0,42}(?:mic\b|tap\b|record|audio.?engine|audio.?capture|session)|(?:recorder|recording|tap|engine|capture).{0,42}(?:resum|restart|recover|rebuild|continu|preserv|reconfigur|restor|reinstall|recreat)/i.test(text)
  const remedy=/\b(?:resum|restart|recover|rebuild|restor|reconfigur)\w*\b.{0,54}(?:audio|record|tap\b|mic(?:rophone)?\b|route|session)|(?:audio|record|tap\b|mic(?:rophone)?\b|route|session).{0,54}\b(?:resum|restart|recover|rebuild|restor|reconfigur)\w*/i
  const incidental=/picker|pairing|playback|speaker|permission|dictation|\blog(?:ging)?\b|\bdisplay\b|\btell\b|\bindicator\b|list (?:the )?devices/i
  const priority=audio?8*Number(localized)+8*Number(recovery)+18*Number(remedy.test(title))+10*Number(specs.some(a=>a[0]==='disconnect'&&a[2].test(title)))-16*Number(incidental.test(title)&&!remedy.test(title)):0
  const socket=c.dimensions.includes('WebSocket')&&c.dimensions.includes('reconnect')
  const transport=socket?10*Number(/websocket/i.test(title)&&/reconnect|recover|retry|backoff/i.test(title))-12*Number(/\bsample\b|\bexample\b|demo\b|exercise\b/i.test(title)):0
  return {url,user:u,title,slug:m[1],n:p.number,merged:merged.slice(0,10),score:priority+transport+platform+direct*6+5*Number(fix.test(title))+6*Number(direct===specs.length)+Number(/recover|resume|rebuild|restart/i.test(text))}
 }
 function implementation(files,c){
  if(!Array.isArray(files))return
  const specs=defs(c)
  if(!specs.length||specs.length!==c.dimensions.length)return
  for(const f of files){
   const file=f?.filename||''
   if(!/^[a-z0-9_.+/-]+\.(?:swift|mm?|kt|java|dart|go|rb|cpp|cc|rs|py|[jt]sx?|c|cs|php|vue|scala)$/i.test(file)||/\.\.|tests?|specs?\.|examples?|mocks?|fixtures?|vendor|generated|samples?|node_modules|\.min\.|\.d\.ts$/i.test(file)||f.status==='removed'||!(f.additions>0))continue
   const code=String(f.patch||'').split('\n').map(line=>line.replace(/\s+\/\/.*$/,'')).filter(l=>/^\+(?!\+\+)\s*\S/.test(l)&&!/^\+\s*(?:#|\/\/|\/\*|\*|import |from |export \{|console\.|print\(|log(?:ger)?\.|NSLog\(|os_log\(|debugPrint\()/.test(l)).join('\n')
   if(!code||!specs.every(([term,,,re])=>re.test(code)||/^(?:iOS|Android|React Native|Flutter)$/.test(term)&&re.test(file)))continue
   if(c.dimensions.includes('recording')&&c.dimensions.includes('disconnect')&&!/resume|start\w*\(|restart|rebuild|reconfigur|recover|installTap|recreate|setActive|reinit|reset\(/i.test(code))continue
   return file
  }
 }
 function validProfile(d,p){
  const u=d.user
  return p&&p.type==='User'&&p.id===u.id&&p.login===u.login&&p.html_url===u.html_url&&!/bot\b|agent\b|[<>@]/i.test(p.name||'')
 }
 function verify(d,p,files,c){
   if(!validProfile(d,p)||!ScoutSocial.full(p.name||''))return
   const file=implementation(files,c)
   if(!file)return
   return person(d,p,file,c)
 }
 function person(d,p,file,c,change){
   const {slug,n,title,url,merged}=d
   const proof={title:slug+' #'+n,url,excerpt:title+' · '+merged}
   const record={title:file,url:change||url+'/files',excerpt:file},profile={url:p.html_url,title:p.name+' · @'+p.login}
   const xAccount=typeof ScoutGitHub!=='undefined'?ScoutGitHub.account(p,slug.split('/')[0],s=>s.toLowerCase().replace(/\W+/g,'')):undefined
   return {name:p.name,url:p.html_url,org:slug,via:'github',jobs:['Developer · '+slug],headline:'Developer · '+slug,place:'',
    text:[title,slug,file].join(' '),about:title,verifiedFocus:c.dimensions.length,fixes:{verified:true,proof,record,records:[record,profile],slug,detail:file},
    github:{url:p.html_url,login:p.login,source:url},contribution:record,xAccount}
 }
 async function search(o,{ctx}){
  let coreBlocked=false,limited=false
  async function api(path){
   const index=path.startsWith('search/')
   if(limited||!index&&coreBlocked)throw Error('429')
   try{
    const res=await o.get('https://api.github.com/'+path,{},8500)
    if(!index&&res.headers?.get('x-ratelimit-remaining')==='0')coreBlocked=true
    return await res.json()
   }catch(e){
    if(e.message==='429')limited=true
    if(!index&&e.message==='403')coreBlocked=true
    throw e
   }
  }
  const terms=ctx.dimensions
  if(!terms?.length||defs(ctx).length!==terms.length)return []
  const queries=[terms]
  if(terms.includes('disconnect')&&terms.some(t=>['Bluetooth','recording','playback'].includes(t)))queries.push(terms.map(v=>v==='disconnect'?'route change':v))
  const pages=await Promise.all(queries.map(v=>o.tool('work','GitHub · '+v.join(' '),async()=>{
   const q='is:pr is:merged is:public in:title,body '+v.map(k=>'"'+k+'"').join(' ')
   return (await api('search/issues?'+new URLSearchParams({q,per_page:60}))).items||[]
  },[])))
  const items=[...new Map(pages.flat().map(p=>[p.html_url,p])).values()]
  const candidates=items.map(p=>lead(p,ctx)).filter(Boolean).sort((a,b)=>b.score-a.score||b.merged.localeCompare(a.merged))
  const users=new Set(),selected=candidates.filter(d=>!users.has(d.user.id)&&users.add(d.user.id))
  const stats=ctx.changeScan={read:items.length,matched:candidates.length,authors:selected.length,checked:0,files:0}
  const rows=[],aliases=[],pending=new Map()
  // Check one file listing before launching the remaining bounded batches.
  // A blocked core endpoint costs one failed request, never six.
  for(const [start,end] of [[0,1],[1,3],[3,6]]){
   if(start>=selected.length||coreBlocked||limited||rows.length>=(ctx.minimum||1))break
   const group=await Promise.all(selected.slice(start,end).map(async d=>{
    stats.checked++
    const files=await o.tool('work',d.slug+' #'+d.n,()=>api('repos/'+d.slug+'/pulls/'+d.n+'/files?per_page=60'),null)
    if(!Array.isArray(files)){pending.set(d.url,d);return}
    const file=implementation(files,ctx)
    if(!file)return
    const p=await o.tool('identity','GitHub · @'+d.user.login,()=>api('users/'+d.user.login),null)
    if(!p){pending.set(d.url,d);return}
    if(validProfile(d,p)&&!ScoutSocial.full(p.name||''))aliases.push({name:'@'+p.login+' · '+d.slug+' #'+d.n,url:d.url,profile:p.html_url,excerpt:d.title+' · '+file,missing:[o.b?.cn?'公开账号已核对，姓名待核实':'Public account verified, full name unconfirmed']})
    return verify(d,p,files,ctx)
   }))
   rows.push(...group.filter(Boolean))
  }
  const clues=selected.slice(0,6).map(d=>({name:d.slug+' #'+d.n,url:d.url,profile:d.user.html_url,excerpt:d.title,missing:[o.b?.cn?'尚未同时核对到本人署名和对应修复代码':'Author profile and relevant fix not both verified']}))
  if(o.api&&!limited&&rows.length<(ctx.minimum||1)&&(pending.size||coreBlocked)){
   // The public commit index can corroborate a PR with its actual author.
   // Never substitute a repository owner or a merger. A signed-off name
   // alone is insufficient; verify the immutable patch before promoting.
   const wanted=selected.slice(0,6).filter((d,i)=>pending.has(d.url)||coreBlocked&&i>=stats.checked)
   const repos=[]
   for(const {slug} of wanted)if(!repos.includes(slug)&&repos.join(' ').length+slug.length<190)repos.push(slug)
   const keyword=terms.includes('recording')?'recording':terms.find(k=>!['iOS','Android','React Native','Flutter','disconnect'].includes(k))||terms[0]
   if(repos.length){
    const q=repos.map(k=>'repo:'+k).join(' ')+' "'+keyword+'"'
    const commits=await o.tool('work','GitHub · '+keyword+' · commits',async()=>(await api('search/commits?'+new URLSearchParams({q,per_page:80}))).items||[],[])
    stats.commits=commits.length
    const byline=wanted.map(d=>{
     for(const item of commits){
      const {author:a,commit,repository:r,sha,html_url:change}=item||{}
      const name=commit?.author?.name?.trim(),title=commit?.message?.split('\n')[0]?.trim()||''
      if(!name||!ScoutSocial.full(name)||!validProfile(d,{...a,name})||!r?.id||r.full_name!==d.slug||r.private||r.fork||
       !/^[a-f0-9]{40}$/.test(sha)||change!=='https://github.com/'+d.slug+'/commit/'+sha||
       !title.endsWith(' (#'+d.n+')')||/^merge |^revert |^docs?\b/i.test(title)||!fix.test(title)||!defs(ctx).some(f=>f[2].test(title)))continue
      return {d,change,sha,profile:{id:a.id,type:a.type,login:a.login,html_url:a.html_url,name}}
     }
    }).filter(Boolean).slice(0,3)
    stats.bylines=byline.length
    const check=await Promise.all(byline.map(async({d,change,sha,profile})=>{
     const clue=clues.find(r=>r.url===d.url)
     if(!pending.has(d.url))stats.checked++
     Object.assign(clue,{change,name:profile.name+' · '+clue.name,missing:[o.b?.cn?'已匹配署名提交，仍需核对实际修复代码':'Commit byline matched, implementation unverified']})
     const input={slug:d.slug,hash:sha,dimensions:ctx.dimensions,author:profile.name}
     return o.tool('identity',d.slug+' · '+sha.slice(0,7),async()=>{
      const res=await o.get(o.api+'/repair',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)},10500)
      const result=await res.json()
      if(result?.slug!==input.slug||result.hash!==sha||result.author!==profile.name||typeof result.file!=='string'||!/^[a-z0-9_][a-z0-9_.+/-]+\.[a-z]+$/i.test(result.file)||result.file.includes('..'))return
      return person(d,profile,result.file,ctx,change)
     },null)
    }))
    rows.push(...check.filter(Boolean))
   }
  }
  stats.files=rows.length
  if(!rows.length)ctx.softwareLeads=[...aliases,...clues.sort((a,b)=>Number(!!b.change)-Number(!!a.change))].filter((x,i,a)=>a.findIndex(y=>y.url===x.url)===i).slice(0,2)
  return rows
 }
 return {intent,lead,verify,search,implementation,keys:anchors.map(a=>a[0])}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=ScoutFixes
