// Offline checks with fictional names. No network calls and no reference notes.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{}})
const file=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8')
for(const [,name] of file('scout.html').matchAll(/<script src="(scout-[a-z-]+\.js)/g)){
 vm.runInContext(file(name),env,{filename:name})
 if(name==='scout-net.js')break
}
const [M,E,O,B,P]=vm.runInContext('[ScoutMarketEvidence,ScoutExchange,OpenScout,ScoutBylineSocial,ScoutDemoPost]',env)
const o={...O,root:url=>new URL(url).hostname.split('.').slice(-2).join('.')}
const article=(title,text,org='briefs.example.org')=>M.article(o,{url:'https://'+org+'/podcast',title,text})
const person='Mira Lane',org='AmberBridge'
const credit=article('Starting a marketplace','Mira Lane is the CEO of AmberBridge, a startup acquisition marketplace.','jobs.example.net')
const funds='我把公司挂出去了，聊了半个月，对方才说钱不够，想问问有经验的人'
const payments='我想请教怎么判断有人挂出来卖的 SaaS 到底赚了多少钱，给我他的推特'
const vet='找交易所做过卖方收入审核的'
const query='我要找到做交易所最牛的人'
const check=(text,q=funds,title='Mira Lane (AmberBridge)',rows=[credit])=>{
 const plan=E.plan(q)
 return E.rank([...rows,article(title,text)],[],plan,true,true).candidates
}
const yes='Mira Lane: On the buy side, we ask for proof of funds before introductions.'
assert.equal(check(yes)[0]?.operator.hit.speaker,person)
assert.equal(check(yes)[0].operator.hit.personal,false)
assert.equal(check(yes,funds+'，必须亲自验资').length,0)
assert.equal(check(yes,funds,undefined,[]).length,0)
assert.equal(check(yes,funds,'Mira Lane (AnotherFirm)').length,0)
assert.equal(check('Mira Lane: I personally checked proof of funds from buyers.',funds+'，必须亲自验资').length,1)
for(const text of ['We ask for no proof of funds from buyers.','We require proof of funds only from sellers.','We do not require proof of funds from buyers.','We would ask for proof of funds from buyers?','We cannot ask buyers to provide proof of funds.','We heard another team explain their proof of funds.','Our team screens buyers for interest.'])assert.equal(check('Mira Lane: '+text).length,0,text)
assert.equal(check('Host: We ask buyers for proof of funds. Mira Lane: I handle other things.').length,0)
assert.equal(check('Mira Lane: I handle other things. Host: We ask buyers for proof of funds.').length,0)
assert.equal(check('Mira Lane: We are integrated with Google AdSense but cannot verify seller revenue.',vet).length,0)
assert.equal(check('Mira Lane: We integrated directly with Google AdSense to verify seller revenue.',vet).length,1)
const metrics='Mira Lane [00:26:05]: On AmberBridge we can have them connect through their Stripe metrics to support listings.'
assert.equal(check(metrics,payments,'SaaS exits')[0]?.operator.hit.billing,true)
assert.equal(check(metrics,payments,'Selling websites').length,0)
assert.equal(check('Mira Lane: We integrated directly with Google AdSense to verify ad revenue.',payments,'SaaS with Mira Lane at AmberBridge').length,0)
const plan=E.plan(vet+'，要求公开 X')
const news=article('New Feature — Verified AdSense Revenue','By AmberBridge. Our new feature checks seller reports.','amberbridge.com')
assert.equal(M.followup([news],plan).org,org)
assert.equal(M.followup([news],E.plan(payments)),undefined)
const previous={name:person,org,social:{handle:'lanemira'}}
let conflict=false
const social={url:'https://interviews.example.edu/story',title:'An interview with Mira Lane',text:'Mira Lane is CEO of AmberBridge. Mira Lane: My Twitter is @herownpage.'}
assert.equal(B.resolve(o,previous,[social],()=>{conflict=true}),undefined)
assert(conflict)
assert.equal(E.plan(query+'，人选要有 X，最好贴出交易所原帖').preferPost,true)
assert.equal(E.plan(query).preferPost,false)
async function testPosts(){
 const handle='lanemira',profile='https://x.com/'+handle,url=profile+'/status/1363557541704126464'
 const x={org,name:person,operator:{model:'business'},social:{handle,url:profile,source:social.url}}
 const evaluate=async (name,author,body,ref=url)=>P.marketPost({...o,
  tool:async(lane,name,fn)=>fn(),exa:async()=>[{url:ref.startsWith('https://threadreaderapp.com/')?ref:social.url,title:'Thread by @lanemira on Thread Reader App',text:'See '+ref}],
  get:async()=>({json:async()=>({author_name:name,author_url:author,url,html:'<p>'+body+'</p><a href="'+url+'">Date</a>'})})
 },x,'cash')
 const body='At AmberBridge we found sellers for our new marketplace.'
 assert.equal((await evaluate(person,profile,body))?.url,url)
 const thread='https://threadreaderapp.com/thread/1363557541704126464'
 assert.equal((await evaluate(person,profile,body,thread))?.url,url)
 assert(!await evaluate(person,'https://x.com/other',body,thread))
 assert(!await evaluate('Mira Young',profile,body))
 assert(!await evaluate(person,'https://x.com/another',body))
 assert(!await evaluate(person,profile,'AmberBridge had an anniversary party.'))
 assert(!await evaluate(person,profile,body,url.replace(handle,'other')))
 console.log('PASS discovery, signed replies, funding direction, denials, attribution, personal execution, linked payments, X conflicts and original posts')
}
testPosts().catch(e=>{console.error(e);process.exitCode=1})
