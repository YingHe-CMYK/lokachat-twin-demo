const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const env=vm.createContext({URL,URLSearchParams})
for(const file of ['social','examples'])vm.runInContext(fs.readFileSync(require.resolve('../scout-'+file+'.js'),'utf8'),env)
const E=vm.runInContext('ScoutExamples',env)
const ctx=E.intent('找一位独立创作者，能用互动演示讲解 SVG 路径，给我作者的 X 账号')
assert(ctx.independent&&ctx.requireX&&ctx.subjects.includes('paths'))
assert(!E.intent('Find me a CSS developer on X'))
assert(!E.intent('Find a founder with interactive CSS tutorials'))
const feed={url:'https://visuals.site/rss.xml',profile:'https://visuals.site/about/'}
const profile={url:feed.profile,author:'Alice A. Miller',bio:'I am an independent educator.',github:'https://github.com/visua11y/',dev:'https://dev.to/illustrator',
 directory:{byline:'Alice Miller',source:'https://publisher.org/author/a-miller',website:'https://visuals.site/',github:'https://github.com/visua11y',social:'https://twitter.com/DrawIt'}}
const user={type_of:'user',username:'illustrator',github_username:'visua11y',twitter_username:'DrawIt'}
const xml='<rss><channel><item><title><![CDATA[Interactive SVG paths]]></title><link>https://visuals.site/path/</link><dc:creator>Alice A. Miller</dc:creator></item></channel></rss>'
const [row]=E.items(xml,feed,ctx)
assert(row)
const html='<title>Interactive SVG paths • Alice A. Miller</title><meta name="author" content="Alice A. Miller"><input type="range" min="1" max="8"><a href="https://github.com/visua11y/">Account</a>'
const check=(body=html,p=profile,u=user)=>E.verify(row,body,ctx,p,u)
const hit=check()
assert.equal(hit?.xAccount.url,'https://x.com/drawit')
assert.equal(hit?.demo.url,row.url)
assert.equal(hit?.url,feed.profile)
assert(hit.builder.verified&&hit.builder.records.length>=2)
for(const [a,b] of [['type="range"','type="email"'],['<input','<input disabled'],['<input','<script><input'],['visua11y','unrelated'],['content="Alice','content="Faye'],['SVG paths','CSS grid']]){
 const changed=html.replace(a,b)+(b.startsWith('<script>')?'</script>':'')
 assert(!check(changed))
}
for(const change of [{author:'Wrong Person'},{bio:'Formerly a solo indie hacker.'},{directory:{...profile.directory,website:'https://external.site/'}},{directory:{...profile.directory,social:'https://x.com/intent'}}])assert(!check(html,{...profile,...change}))
for(const change of [{twitter_username:'NeverGuessed'},{github_username:'other'},{username:'different'}])assert(!check(html,profile,{...user,...change}))
assert(!check(html+'<meta name="twitter:creator" content="@other">'))
assert(!E.items(xml.replace('visuals.site','external.site'),feed,ctx).length)
assert(!E.items(xml.replace('SVG','CSS'),feed,ctx).length)
assert(!E.items(xml.replace('Interactive','Guest post, interactive'),feed,ctx).length)
assert(!E.items(xml.replace('Alice A. Miller','Company Team'),feed,ctx).length)
const second=E.intent('Who teaches animation with interactive demos? Give their Twitter.')
const alt='<feed><title>Ann Example’s blog</title><entry><title type="html"><![CDATA[Animation techniques]]></title><id>https://visuals.site/animation</id></entry></feed>'
const [r2]=E.items(alt,feed,second)
const page='<title>Animation techniques • Ann Example</title><meta name="twitter:creator" content="@otherName"><a href="https://x.com/othername">X</a>Try this! <input type="range">'
assert.equal(E.verify(r2,page,second)?.xAccount.handle,'othername')
assert(!E.verify(r2,page.replace('x.com/othername','x.com/different'),second))
const article={user:{name:'Alice A. Miller',user_id:123,username:'illustrator',twitter_username:'DrawIt',website_url:'https://visuals.site/'},title:'Interactive SVG paths',url:'https://dev.to/illustrator/begin',canonical_url:row.url}
const [dynamic]=E.discover([article],ctx)
assert(dynamic.direct)
const identity={...user,...article.user,id:123,summary:'I am a freelance developer'}
assert.equal(E.verify(dynamic,html,ctx,null,identity).url,article.user.website_url)
for(const diff of [{id:129},{summary:'Seeking freelance developers'},{website_url:'https://another.city/'},{twitter_username:'different'}])assert(!E.verify(dynamic,html,ctx,null,{...identity,...diff}))
for(const diff of [{organization:{id:1}},{canonical_url:'https://external.site/other/'},{url:'https://dev.to/other/post'}])assert(!E.discover([{...article,...diff}],ctx).length)
const alternate='<link rel="alternate" type="application/rss+xml" href="/feed/rss.xml">'
assert.equal(E.alternate(alternate,dynamic).url,'https://visuals.site/feed/rss.xml')
assert(!E.alternate(alternate.replace('/feed/','https://external.site/'),dynamic))
const dev='<meta name="twitter:creator" content="@DrawIt"><a href="https://twitter.com/DrawIt">Social</a><a href="https://github.com/visua11y">GitHub</a>'
assert.equal(E.devProfile(dev,profile.dev).twitter_username,'drawit')
assert(!E.devProfile(dev.replace('@DrawIt','@different'),profile.dev))
assert(!E.devProfile(dev+'<a href="https://github.com/a-team">Team</a>',profile.dev))
console.log('PASS creator byline, controls, RSS, Atom, cross-links, aliases, conflicting accounts, independence and off-site rejection')
if(process.argv.includes('--live'))(async()=>{
 const get=async (url,options={},ms=12000)=>{
  if(url.startsWith('scout-examples.json'))return {json:()=>require('../scout-examples.json')}
  const r=await fetch(url,{...options,signal:AbortSignal.timeout(ms),headers:{'User-Agent':'Mozilla/5.0'}})
  if(!r.ok)throw Error(r.status+' '+r.url)
  return r
 }
 const tool=async(l,n,fn,fallback)=>{try{const v=await fn();console.log(n,Array.isArray(v)?v.length:'OK');return v}catch(e){console.error(n,e.message,e.cause?.message);return fallback}}
 const qs=process.argv.slice(3)
 for(const q of qs.length?qs:['Find an independent creator on X who teaches CSS layout with interactive demos.', 'Who explains spring animations with interactive demos on Twitter?']){
  const result=await E.search({get,tool,b:{cn:false}},{ctx:E.intent(q)})
  console.log(result.map(({name,xAccount,demo})=>[name,xAccount.url,demo.url,demo.excerpt]))
  if(!result.length)process.exitCode=1
 }
})().catch(e=>{console.error(e);process.exitCode=1})
