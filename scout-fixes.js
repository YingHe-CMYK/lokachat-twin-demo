// Search by the defect, then verify the merged change and its public submitter.
// Only normalized engineering terms are sent. Never send the raw brief or retain patches.
const ScoutFixes=(()=>{
 const anchors=[
  ['iOS',/\bios\b|iPhone|苹果手机/i,/\bios\b|iPhone|AVAudioSession/i,/\.swift$|\.mm?$|\bios\b|AVAudioSession/i],
  ['Android',/\bandroid\b|安卓/i,/\bandroid\b/i,/\.kt$|\bandroid\b/i],
  ['Bluetooth',/bluetooth|蓝牙/i,/bluetooth|\bbt\b/i,/bluetooth|routeChange|oldDeviceUnavailable|AudioDevice|AVAudioSessionRoute|routeChanged/i],
  ['recording',/recordings?|records? (?:audio|interviews?|voice)|录音|录制音频/i,/record(?:ing|er|s)?\b|audio capture|microphone input/i,/record|audioengine|installtap|inputnode|audio.?capture|microphone|inputformat/i],
  ['disconnect',/disconnect|断连|断开|掉线/i,/disconnect|unplug|route.?change|change.{0,8}route|device.{0,8}(?:loss|removed)|oldDeviceUnavailable/i,/disconnect|unplug|route.?change|oldDeviceUnavailable|deviceRemoved|onLost|onClose|connectionLost/i],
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
    /(?:^|-)(bot|agent|automation)$|dependabot|renovate|copilot|claude-code/i.test(u.login)||!title||title.length>180||/[@<>]|https?:|^(?:test|chore|docs?|revert|bump|release|ci|deps|proposal|example|refactor|build)\b/i.test(title))return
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
  return {url,user:u,title,slug:m[1],n:p.number,merged:merged.slice(0,10),score:platform+direct*6+5*Number(fix.test(title))+6*Number(direct===specs.length)+Number(/recover|resume|rebuild|restart/i.test(text))}
 }
 function implementation(files,c){
  if(!Array.isArray(files))return
  const specs=defs(c)
  for(const f of files){
   const file=f?.filename||''
   if(!/^[a-z0-9_./-]+\.(?:swift|mm?|kt|java|dart|go|rb|cpp|cc|rs|py|[jt]sx?|c|cs|php|vue|scala)$/i.test(file)||/\.\.|tests?|specs?\.|examples?|mocks?|fixtures?|vendor|generated|samples?|node_modules|\.min\.|\.d\.ts$/i.test(file)||f.status==='removed'||!(f.additions>0))continue
   const code=String(f.patch||'').split('\n').filter(l=>/^\+(?!\+\+)\s*\S/.test(l)&&!/^\+\s*(?:#|\/\/|\/\*|\*|import |from |export \{|console\.|print\(|log\.)/.test(l)).join('\n')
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
   const {slug,n,title,url,merged}=d
   const proof={title:slug+' #'+n,url,excerpt:title+' · '+merged}
   const record={title:file,url:url+'/files',excerpt:file},profile={url:p.html_url,title:p.name+' · @'+p.login}
   const xAccount=typeof ScoutGitHub!=='undefined'?ScoutGitHub.account(p,slug.split('/')[0],s=>s.toLowerCase().replace(/\W+/g,'')):undefined
   return {name:p.name,url:p.html_url,org:slug,via:'github',jobs:['Developer · '+slug],headline:'Developer · '+slug,place:'',
    text:[title,slug,file].join(' '),about:title,verifiedFocus:c.dimensions.length,fixes:{verified:true,proof,record,records:[record,profile],slug,detail:file},
    github:{url:p.html_url,login:p.login,source:url},contribution:record,xAccount}
 }
 async function search(o,{ctx}){
  const api=async path=>(await o.get('https://api.github.com/'+path,{},8500)).json()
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
  const rows=[],aliases=[]
  for(let i=0;i<Math.min(6,selected.length)&&rows.length<(ctx.minimum||1);i+=3){
   const group=await Promise.all(selected.slice(i,i+3).map(async d=>{
    stats.checked++
    const files=await o.tool('work',d.slug+' #'+d.n,()=>api('repos/'+d.slug+'/pulls/'+d.n+'/files?per_page=60'),[])
    const file=implementation(files,ctx)
    if(!file)return
    stats.files++
    const p=await o.tool('identity','GitHub · @'+d.user.login,()=>api('users/'+d.user.login),null)
    if(validProfile(d,p)&&!ScoutSocial.full(p.name||''))aliases.push({name:'@'+p.login+' · '+d.slug+' #'+d.n,url:d.url,profile:p.html_url,excerpt:d.title+' · '+file,missing:[o.b?.cn?'公开账号已核对，姓名待核实':'Public account verified, full name unconfirmed']})
    return verify(d,p,files,ctx)
   }))
   rows.push(...group.filter(Boolean))
  }
  if(!rows.length)ctx.softwareLeads=aliases.length?aliases:selected.slice(0,2).map(d=>({name:d.slug+' #'+d.n,url:d.url,excerpt:d.title,missing:[o.b?.cn?'尚未同时核对到本人署名和对应修复代码':'Author profile and relevant fix not both verified']}))
  return rows
 }
 return {intent,lead,verify,search}
})()
