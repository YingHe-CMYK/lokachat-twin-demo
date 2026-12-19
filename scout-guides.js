// Search from technical topics, never an account list. An account attribution
// on a byline is not proof of a post on X, a job title or teaching experience.
const ScoutGuides=(()=>{
 function intent(input){
  if(!/教程|技术文章|tutorials?|technical (?:articles?|guides?)/i.test(input)||/互动|交互|人气|最近|近期|上周|去年|今年|曾在|发帖|推文|在\s*(?:X|推特)|独立|不要|博主|代码库|开源|至少|@|https?:|\b(?:last|recent|top|live|posting|on x|interactive|independent|202\d)\b/i.test(input))return
  const simplified=input.replace(/(?:带有|带|含有|含)?代码(?:示例|实例)?|技术文章|教程|写过|想请教|请教|撰写|作者|分享|讲解|演示|原创文章|文章|想请|写了|写的|请他|邀请|一人|附上|他|她|示例|学习|技术|帮忙|希望|当嘉宾/g,' ').replace(/\b(?:authors?|writers?|who|wrote|written|published|tutorials?|technical|articles?|guides?|examples?|snippets?|wrote|teaching|demonstrate|teach)\b/ig,' ')
  const c=ScoutAnswers.intent('回答过 '+simplified)
  if(!c||c.dimensions.length>4||c.dimensions.some(k=>!/^[a-z][a-z0-9.]{1,28}$/i.test(k)))return
  return {...c,route:'guides',role:'educator',requireCode:/代码|示例|\b(?:examples?|code|snippets?)\b/i.test(input)}
 }
 const flat=t=>String(t||'').toLowerCase().replace(/react\.?js\b/g,'react').replace(/node\.?js\b/g,'nodejs').replace(/vue\.?js\b/g,'vue').replace(/next\.?js\b/g,'nextjs').replace(/\bjs\b/g,'javascript')
 const tokens=t=>new Set((flat(t).match(/[a-z][a-z0-9]*/g)||[]).map(k=>k.replace(/(?<!s)s$/,'')))
 const covers=(t,c)=>c.dimensions.every(k=>[...tokens(k)].every(w=>tokens(t).has(w)))
 function lead(a,c){
  const u=a?.user
  if(!Number.isSafeInteger(a?.id)||a.id<=0||!Number.isSafeInteger(u?.user_id)||u.user_id<=0||!ScoutSocial.full(u.name||'')||
    !/^[\w-]{1,40}$/.test(u.username)||!a.url?.startsWith('https://dev.to/'+u.username+'/')||!/^https:\/\/dev\.to\/[\w-]+\/[\w-]+$/.test(a.url)||
    a.organization||a.canonical_url&&a.canonical_url!==a.url||!a.title||!a.published_at||!Number.isFinite(Date.parse(a.published_at))||Date.parse(a.published_at)>Date.now()||
    !covers(a.title+' '+a.description,c)||!c.dimensions.some(k=>covers(a.title,{dimensions:[k]}))||
    /(?:job listings?|weekly roundup|roadmap|interview questions|cheat ?sheet|top \d+|resources? for|best .* tools|sponsored|promoted)/i.test(a.title))return
  const handle=ScoutSocial.xAccount('https://x.com/'+(u.twitter_username||''))
  if(c.requireX&&!handle)return
  return {id:a.id,url:a.url,title:a.title,user:u,handle,exact:Number(covers(a.title,c)),year:a.published_at.slice(0,10)}
 }
 function verify(d,a,p,c,cn){
  const row=lead(a,c),u=d.user
  if(!row||row.id!==d.id||row.url!==d.url||row.year!==d.year||row.title!==d.title||!p||p.id!==u.user_id||p.id!==row.user.user_id||
    p.name!==u.name||p.name!==row.user.name||p.username!==u.username||p.username!==row.user.username||
    a.canonical_url&&a.canonical_url!==d.url)return
  const handle=d.handle
  if(handle&&(p.twitter_username!==handle||row.handle!==handle||/^(?:team_|support|helpdesk)|careers$|support$/i.test(handle)))return
  const md=String(a.body_markdown||'').slice(0,100000)
  const examples=(md.match(/^```[^\n]*\n[\s\S]*?^```/gm)||[]).filter(block=>block.length>=45&&block.split('\n').length>=5&&/[{}()=<>]|(?:\b(?:from|import|SELECT|print)\b)/.test(block))
  const text=md.replace(/^```[^\n]*\n[\s\S]*?^```/gm,' ').replace(/https?:\/\/\S+|<[^>]+>/gi,' ')
  if(text.length<450||!covers(text,c)||!examples.length||!/\b(?:steps?|let['’]s|how to|in this (?:article|tutorial)|we(?:['’]ll| will)|guide|tutorial|first,|you can|walk through|example)\b/i.test(text))return
  const name=u.name,url='https://dev.to/'+u.username
  const title=d.title,proof={url:d.url,title,excerpt:title+' · '+d.year}
  const xAccount=handle?{url:'https://x.com/'+handle,handle,source:url,method:'profile'}:null
  const headline=cn?'技术教程作者 · DEV':'Technical writer · DEV'
  return {via:'guides',name,url,org:'',jobs:[headline],headline,text:title,about:title,place:'',xAccount,publicNameOnly:true,
   verifiedFocus:c.dimensions.length,guides:{verified:true,proof,record:{url,title:name+' · DEV'},examples:examples.length,exact:d.exact,year:d.year}}
 }
 let next=0,limitedUntil=0
 async function search(o,{ctx:c}){
  const scan=c.guideScan={read:0,match:0,reviewed:0,verified:0}
  const tags=[...new Set(c.dimensions.map(flat).filter(k=>/^[a-z][a-z0-9]{1,27}$/.test(k)))].slice(0,2)
  const read=async path=>{
   if(Date.now()<limitedUntil)throw Error('429')
   const at=Math.max(next,Date.now())
   next=at+1150
   if(at>Date.now())await new Promise(resolve=>setTimeout(resolve,at-Date.now()))
   if(Date.now()<limitedUntil)throw Error('429')
   try{return await (await o.get('https://dev.to/api/'+path,{redirect:'error'},7200)).json()}
   catch(e){if(e.message==='429')limitedUntil=Date.now()+60000;throw e}
  }
  const groups=await Promise.all(tags.map(tag=>o.tool('work','DEV · #'+tag,async()=>{
   const data=await read('articles?'+new URLSearchParams({tag,top:'3650',per_page:'100'}))
   return Array.isArray(data)?data:[]
  },[])))
  const list=[...new Map(groups.flat().map(a=>[a.id,a])).values()]
  scan.read=list.length
  const matched=list.map(a=>lead(a,c)).filter(Boolean).sort((a,b)=>b.exact-a.exact||b.year.localeCompare(a.year))
  scan.match=matched.length
  const selected=matched.filter((a,i,arr)=>arr.findIndex(b=>a.user.user_id===b.user.user_id)===i).slice(0,5)
  scan.reviewed=0
  const found=[]
  for(let i=0;i<selected.length;i++){
   const group=await Promise.all(selected.slice(i,i+1).map(a=>o.tool('identity','DEV · '+a.user.username,async()=>{
    scan.reviewed++
    const post=await read('articles/'+a.id)
    if(!post?.body_markdown?.includes('\x60\x60\x60')||post.canonical_url&&post.canonical_url!==a.url)return []
    const user=await read('users/by_username?url='+a.user.username)
    const row=verify(a,post,user,c,o.b.cn)
    return row?[row]:[]
   },[])))
   found.push(...group.flat())
   if(found.length>=c.minimum||Date.now()<limitedUntil)break
  }
  scan.verified=found.length
  return found
 }
 return {intent,lead,verify,search}
})()
