// No model, operator notes or network. Check public planning and source admission
// separately so a plausible category or a generic X account cannot pass for work.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{}})
const source=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8')
for(const [,file] of source('scout.html').matchAll(/<script src="(scout-[a-z-]+\.js)/g)){
 vm.runInContext(source(file),env,{filename:file})
 if(file==='scout-net.js')break
}
const [E,O,P]=vm.runInContext('[ScoutExchange,OpenScout,PeopleScout]',env)
const home='Find marketplace founders who brought in the first buyers.'
const demand='We have 30 SaaS businesses for sale but no one is placing offers. Who has solved the demand side?'
const paid='我不卖公司，只想把未来的年付订阅回款提前拿到，谁真正出过钱？'
const vet='找一位亲自核对过 Stripe 原始支付流水的交易平台负责人，不要只看截图的。'
const recent='Which marketplace founder posted their own account of bringing in first buyers on X within the last 30 days?'
const prove="Someone keeps asking my cofounder for proof of revenue. We're selling our SaaS. Who knows how to do this properly?"
const variants=[
 ['Find marketplace founders who brought in the first sellers, not the first buyers.','business','sellers'],
 ['We have sellers on our marketplace, but no buyers yet. Who’s solved this?','business','buyers'],
 [recent,'business','buyers'],
 [prove,'business','vet'],
 [home,'business','buyers'],
 [demand,'business','buyers'],
 ['Our marketplace has sellers but nobody is bidding. Who solved this?','business','buyers'],
 ['找一位帮双边平台招到第一批买家的创始人。','business','buyers'],
 ['Find a founder of a marketplace who signed up the first few buyers.','business','buyers'],
 ['我们做的双边平台有很多卖家，但没人下单，谁解决过？','business','buyers'],
 [paid,'receivables','buyer'],
 ['我不打算出售公司，想把将来的订阅款变成现金。谁以前出过资？','receivables','buyer'],
 ['Without selling our company, who actually purchased future subscription payments?','receivables','buyer'],
 ['我们正琢磨怎么把还没收回来的会员年费拿出来交易。谁能从掏钱的那边讲讲，当初为什么愿意接下这种回款？','receivables','buyer'],
 [vet,'business','vet'],
 ['Find a marketplace operator who personally verified raw Stripe transactions.','business','vet']
]
for(const [q,type,need] of variants){
 const plan=E.plan(q)
 assert.equal(plan?.need,need,q)
 assert.equal(plan?.type,type,q)
 if(need==='vet'&&q!==prove)assert(plan.proof==='billing'&&plan.handsOn&&plan.rawBilling&&plan.processor==='Stripe',q)
}
const fundCheck='Our marketplace sellers waste time with buyers who can’t pay. Who has asked these buyers to show proof of funds?'
assert.equal(E.plan(fundCheck)?.need,'funds')
assert(!E.plan(fundCheck.replace('marketplace','rental marketplace')))
assert(E.plan(home).founder)
assert(E.plan(prove).software&&E.plan(prove).earnings&&!E.plan(prove).founder)
assert(E.plan(recent).requirePost&&E.plan(recent).requireX)
assert.equal(E.plan(recent).since,new Date(Date.now()-30*86400000).toISOString().slice(0,10))
assert(!E.plan(recent.replace('within the last 30 days','last year')))
assert.equal(E.plan(demand).count,0)
assert.equal(E.plan(demand).minimum,0)
assert(E.plan(home+' Must have a personal X account.').requireX)
assert(!E.plan(home+' Ideally with a personal X account.').requireX)
const unrelated=[
 'Find NFT marketplace founders who brought in their first buyers.',
 'Find the real estate marketplace founder who recruited the first buyers.',
 'Find founders who signed up the first buyers of their software.',
 'Find the first buyers on this marketplace.',
 'We have listed businesses for sale and no bids. Find buyers ready to make us an offer.',
 'I need a marketplace founder who brought in their first buyers in Singapore.',
 'Find a founder who recruited the first buyers before sellers on a marketplace in Germany.',
 'Our marketplace needs a software engineer to onboard the first buyers.',
 'Buyers on our marketplace need a way to pay.',
 '我卖的是二手车，平台上没人出价，找一位解决过这个问题的人。',
 '我不卖公司，只想找做过 Stripe 支付的开发者。',
 '找能从 Stripe 原始支付记录里做对账的财务软件开发者。',
 vet.replace('不要只看截图的','不要美国的'),
 vet.replace('不要只看截图的','不要只看截图的，不要中介')
]
for(const q of unrelated)assert.equal(E.plan(q),undefined,q)
const root=u=>new URL(u).hostname.replace(/^www\./,'')
const team={title:'Team',text:'Elmwell Capital team, Georgia Wood, managing partner.',url:'https://elmwellcapital.com/team'}
const applicant=(name,org,claim,role='founder')=>[
 {title:'Platform profiles',text:name+' is the '+role+' of '+org+', an acquisition marketplace for SaaS startups.',url:'https://press.example.org/'+org},
 {title:name+' ('+org+')',text:name+': '+claim,url:'https://interviews.example.net/'+org}
]
async function run(q,pages,feed){
 const queries=[]
 const result=await P.search({
  b:O.signals(q),started:performance.now(),norm:O.norm,terms:O.terms,valid:O.valid,root,progress(){},log:[],signal:new AbortController().signal,
  tool:(lane,label,fn)=>{assert(!/local/i.test(label));return fn()},
  decide:()=>assert.fail('No external classification'),exa:async(lane,term)=>{
   if(lane==='work'){queries.push(term);return pages}
   if(lane==='x'&&feed){
    assert(term.includes('since:'+E.plan(q).since))
    return feed.posts
   }
   return lane==='identity'?[team]:[]
  },
  get:async url=>({json:async()=>{
   if(feed&&url.startsWith('./scout-exchange-sources'))return feed.notes
   if(feed&&url.startsWith('https://publish.x.com/')){
    const original=new URL(url).searchParams.get('url').replace('twitter.com','x.com')
    const post=feed.posts.find(r=>r.url===original)
    assert(post,'Stale hints must not consume the live read budget')
    return {author_name:'Stella Day',author_url:feed.profile,url:original,html:'<p>'+post.text+'</p><a href="'+original+'">Date</a>'}
   }
   return url.startsWith('./')?[]:{results:[]}
  }})
 })
 assert.equal(result.ctx.route,'exchange',q)
 assert(queries.length&&queries.every(term=>!/Mira Lane|Stella Day|VioletBridge|AmberBridge|Georgia Wood/.test(term)))
 return {rows:Array.from(result.candidates),queries}
}
;(async()=>{
 const founders=[
  ...applicant('Mira Lane','VioletBridge','We recruited our first buyers by reaching out before launch.'),
  ...applicant('Stella Day','AmberBridge','I personally brought in the first buyers through direct outreach.'),
  ...applicant('Ella Stone','BlueStar','I interviewed our first buyers to understand their pricing preferences.'),
  ...applicant('Vera Bell','LimeCity','I never brought in the first buyers.'),
  ...applicant('Anna Parker','FallTrade','I recruited the first buyers from my network.','CEO')
 ]
 const lead=await run(home,founders)
 assert.deepEqual(lead.rows.map(r=>r.name),['Stella Day','Mira Lane'])
 assert.equal(lead.rows[0].operator.hit.personal,true)
 assert.equal(lead.rows[1].operator.hit.personal,false)
 assert(lead.queries.some(q=>/first buyers/.test(q)))
 assert.equal((await run(demand,founders)).rows[0].operator.work[0],'buyers')
 assert.equal((await run(home+' Must have X.',founders)).rows.length,0)
 // Real status parser and author/date checks, with provider replies supplied locally.
 const profile='https://x.com/stellatrade'
 const status=days=>profile+'/status/'+((BigInt(Date.now()-86400000*days-1288834974657)<<22n)+1n)
 const notes=[{name:'Stella Day',org:'AmberBridge',role:['创始人','Founder'],market:'cash',model:'business',
  work:[],x:'stellatrade',refs:[['资料','Profile','https://profiles.example.net/amber']]}]
 const content='At AmberBridge I recruited our first buyers through cold outreach.'
 const messages=applicant('Stella Day','AmberBridge','I brought in the first buyers through direct outreach.')
 messages[0].text+=' Previous links '+[90,120,180].map(status).join(' ')
 const byDate=async(posts=[])=>run(recent,messages,{profile,notes,posts})
 const stale={url:status(50),text:content}
 const other={url:status(2),text:'At AmberBridge we interviewed our first buyers about pricing.'}
 const original={url:status(4),text:content}
 assert.equal((await byDate()).rows.length,0)
 assert.equal((await byDate([stale,other])).rows.length,0)
 assert.equal((await byDate([stale,other,original])).rows[0]?.operator.post.url,original.url)
 const report=text=>({title:'Credit markets',text:'Georgia Wood, managing partner at Elmwell Capital, '+text,url:'https://press.example.org/investing'})
 assert.equal((await run(paid,[report('said her fund bought subscription receivables.')])).rows[0]?.name,'Georgia Wood')
 const annual='找买过年付订阅回款的人'
 assert.equal(E.plan(annual).requireAnnual,true)
 assert.equal((await run(annual,[report('said her fund bought subscription receivables.')])).rows.length,0)
 assert.equal((await run(annual,[report('said her fund bought annual subscription receivables.')])).rows.length,1)
 for(const claimed of ['said her fund purchased trade receivables.','said her fund will buy subscription receivables.','said her fund bought shares in an exchange.','said her fund never purchased receivables.','said her fund bought receivables on behalf of clients.']){
  assert.equal((await run(paid,[report(claimed)])).rows.length,0,claimed)
 }
 assert.equal((await run(paid,founders)).rows.length,0)
 const check=async claim=>(await run(vet,applicant('Mira Lane','VioletBridge',claim)))
 const positive=await check('I personally verified raw Stripe transactions against the seller’s ledger.')
 assert.equal(positive.rows[0]?.operator.hit.rawBilling,true)
 assert(positive.queries.every(q=>/Stripe/i.test(q)))
 for(const claim of [
  'We checked individual Stripe payments against bank statements.',
  'I checked revenue. We reviewed individual Stripe transactions.',
  'I connected Stripe metrics to view revenue.',
  'I connected AdSense to verify ad revenue.',
  'I personally checked individual PayPal payments.',
  'I personally checked original Stripe screenshots.',
  'I never reviewed individual payments from Stripe.',
  'I wish I reviewed individual Stripe payments.',
  'Our partner said I verified raw Stripe payments.',
  'I handle other things. Host: I checked individual Stripe transactions.'
 ])assert.equal((await check(claim)).rows.length,0,claim)
 console.log('PASS public marketplace planning ('+variants.length+' goals, '+unrelated.length+' exclusions), first-party ranking, actual buyer attribution, signed transaction checks and required X')
})().catch(e=>{console.error(e);process.exitCode=1})
