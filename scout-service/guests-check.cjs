'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const env=vm.createContext({URL,URLSearchParams})
for(const key of ['social','interviews','guests','linkedin'])vm.runInContext(fs.readFileSync(__dirname+'/../scout-'+key+'.js','utf8'),env)
const {G,I}=vm.runInContext('({G:ScoutGuests,I:ScoutInterviews})',env)
const p=G.plan('帮我找两位做碳移除的创始人，附上公开访谈。')
assert.equal(p.minimum,2)
assert.equal(p.topic,'carbon removal')
assert.equal(G.plan('Find the founders of regenerative agriculture startups. Include podcast interviews and X.').topic,'regenerative agriculture')
assert(G.plan('谁创办的？')===undefined)
for(const q of ['在北京做碳移除的创始人，附上访谈','目前在职的美国创始人，访谈','Exclude creators, find founders of software startups','Find founders with an email address','找在台北办活动的负责人和访谈'])assert(!G.plan(q))
const sample=(id,description,g='Science Podcast '+id)=>I.episode({collectionId:id,trackViewUrl:'https://podcasts.apple.com/us/podcast/series/id'+id+'?i='+id,
 collectionName:g,trackName:'A conversation on climate',description,releaseDate:'2025-03-01'})
const a=sample(1,'We meet Ellen Jones, founder of Oak Systems, a carbon removal company.\nFollow Host Tyler on X: https://x.com/unrelated')
const b=sample(2,'Our guest Ellen Jones is the founder and CEO of Oak Systems. Today she discusses changes at work.\nEllen Jones on X: https://twitter.com/ellenexample')
const [lead]=G.extract(a,p)
assert.equal(lead.org,'Oak Systems')
for(const other of [a,sample(3,a.body),sample(4,b.body,a.guest),sample(5,b.body.replace('Oak Systems','Oak Labs')),sample(6,b.body.replace('Ellen Jones','Emily Jones')),sample(7,b.body.replace('founder','director'))])assert(!G.corroborate(lead,[other]))
const x=G.corroborate(lead,[b])
assert.equal(x.guests.count,2)
assert.equal(x.xAccount.url,'https://x.com/ellenexample')
const conflict=G.corroborate(lead,[b,sample(8,'In the studio Ellen Jones, co-founder of Oak Systems, shares a lesson.\nEllen Jones on Twitter: https://x.com/mismatch')])
assert(!conflict.xAccount&&conflict.accountConflict)
assert(!G.corroborate(lead,[sample(9,b.body.replace('Ellen Jones on','Someone Else on'))]).xAccount)
for(const s of ['We meet Ellen Jones, founder of Oak Systems, a company that makes toys. Her new company makes carbon removal machinery.',
 'We meet Ellen Jones, CEO of Oak Systems, a carbon removal company.',
 'We meet Ellen Jones, founder of Oak Systems. Sponsors: carbon removal now.',
 'We meet Ellen Jones, founder of Oak Systems. A company that has never worked on carbon removal.'])assert(!G.extract(sample(10,s),p).length)
const context={ctx:{},preference:()=>[]}
const brief=G.adapt(context,'Find two carbon removal founders. Include public podcast interviews and X.')
assert(brief.ctx.requireX&&brief.ctx.guestPlan.interview)
assert(brief.taskOK('carbon removal solutions')&&!brief.taskOK('carbon reporting'))
assert.equal(G.adapt({ctx:{route:'maintenance'}},'Find carbon removal founders').ctx.route,'maintenance')
console.log('Founder search passed. Distinct shows, exact company, attribution, title, sponsor and conflicting account checks.')
