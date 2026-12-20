const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const sandbox=vm.createContext({URL,URLSearchParams})
for(const part of ['social','market','intent','scope','guests','landscape'])vm.runInContext(fs.readFileSync(__dirname+'/../scout-'+part+'.js','utf8'),sandbox)
const [L,I,G,S]=vm.runInContext('[ScoutLandscape,ScoutIntent,ScoutGuests,ScoutScope]',sandbox)
assert(I.infer('我也没有具体方向，想拓展人脉认识些靠谱的人。').clarify)
assert(!I.infer('I am not sure who to hire to improve our subscription conversion').clarify)
for(const vague of ['我想做点新东西，能介绍几个值得聊的人吗？','I want to try something different. Who should I talk to?'])assert(I.infer(vague).clarify)
assert(!I.infer('想找做过资助申请的工程师聊聊。').clarify)
const funding=I.portrait('我们做电芯，想找投过电池技术的种子轮投资人',{},s=>s.toLowerCase(),s=>s.toLowerCase().split(' '))
assert(funding.ctx.investment.sectors.includes('battery')&&funding.ctx.query.includes('battery'))
const n='Alix Bryant',a={url:'https://example.org/work',org:'Tidal Paint',credits:[n],text:'Alix Bryant exchanged weekly hand-drawn postcards containing data.'}
const p=L.plan({},'Find an author of weekly hand-drawn postcards showing data.')
assert.equal(p.query,'postcards data')
for(const c of [{org:'Company'},{name:n},{investment:{}},{route:'book'},{handle:'alias'}])assert(!L.plan(c,'data postcards'))
const episode=(id,body)=>({id,guest:'Show '+id,url:'https://example.org/'+id,title:n+' and her work',intro:n+' co-created Tidal Paint as a designer.',body})
const a1=episode(1,'Alix Bryant\nTwitter: @alixbryant'),a2=episode(2,'alixbryant.com\ntwitter.com/alixbryant')
const check=rows=>L.match(p,a,n,rows,{ctx:{}})
assert.equal(check([a1,a2]).xAccount.handle,'alixbryant')
assert(!L.social([a1,{...a1,url:'https://example.org/reprint'}],n))
assert(!L.social([a1,{...a2,guest:a1.guest}],n))
assert(!L.social([a1,{...a2,title:'Interview with the host'}],n))
assert(!check([{...a1,intro:n+' did not create Tidal Paint. Designer.'}]))
assert(!check([{...a1,intro:n+' created a different work. Designer.'}]))
assert(!L.match(p,{...a,credits:['Elise Dunn']},n,[a1,a2],{ctx:{}}))
assert(!L.match(p,{...a,text:'Weekly data postcards'},n,[a1,a2],{ctx:{}}))
assert(!L.plan({},'reach alix@example.org for data postcards'))
const site='https://tidalpaint.org/'
assert(L.official(site,a.org))
for(const wrong of ['https://other.net/','http://tidalpaint.org/','https://tidalpaint.org:8000/','https://tidalpaint.org@example.org/','https://tidalpaint.org.arpa/','https://localhost/'])assert(!L.official(wrong,a.org))
const ad=url=>L.advertised('<a href="'+url+'">Contact us</a>',site)
assert.equal(ad('/pages/contact'),site+'pages/contact')
for(const url of ['/contact?name=foo','https://external.org/contact','//other.org/contact','/product','/contact#footer','javascript:void(0)'])assert(!ad(url))
console.log('PASS work identity, exclusions, form origin, co-credit, personal handles and one-question clarification')

// Derive real scope/market tests from the brief. The names and shows here are fictional.
const norm=s=>s.toLowerCase().replace(/[^a-z]/g,' ').trim()
const brief=q=>S.adapt(G.adapt(I.portrait(q,{},norm,s=>norm(s).split(/\s+/)),q),q)
const market=q=>L.servicePlan(brief(q).ctx,q)
const query='Which founder has launched a refillable bottle service?'
const b=brief(query),service=market(query)
assert(service.queries.includes('refillable bottles'))
assert(market('想找一位实际推出可重复灌装包装服务的创始人。'))
for(const q of ['Which founder has launched a refillable bottle service in Paris?',query.replace('founder','developer'),
 query.replace('service','service for airlines'),query.replace('launched','planned'),query.replace('service','service before 2020')])assert(!market(q),q)
const intro='Alix McKay is the co-founder of Tidal Paint.'
const announcement={...episode(11,''),title:'A conversation with Alix McKay',intro:intro+' After working in design, Alix and her sister launched a range of refillable aluminum bottles.'}
const active={...episode(12,''),title:'A working return loop',intro:'We speak with Alix McKay, CEO and Co-Founder of Tidal Paint. Tidal Paint delivers containers to customers with a mailer to return empty bottles for washing and refilling.'}
const verify=(first,second,scope=b)=>{
 const owner=L.serviceCredit(first,service,true)
 return owner&&L.serviceMatch(owner,second?[second]:[],service,scope)
}
const proved=verify(announcement,active)
assert.equal(proved.name,'Alix McKay')
assert.equal(proved.guests.proof.excerpt,announcement.intro)
assert.equal(proved.guests.records[0].excerpt,active.intro.slice('We speak with '.length))
assert.equal(proved.guests.count,2)
assert(!verify(announcement))
assert(!verify(announcement,active,{...b,roleOK:()=>false}))
assert(!verify(announcement,active,{...b,taskOK:()=>false}))
assert(!verify(announcement,active,{...b,scopeOK:()=>false}))
for(const change of [{id:announcement.id},{guest:announcement.guest},{title:announcement.title},{url:announcement.url},
 {intro:active.intro.replace('Alix McKay','Alix Kay')},{intro:active.intro.replaceAll('Tidal Paint','Tide Paint')},
 {intro:active.intro.replace('Tidal Paint delivers','Another Brand delivers')},
 {intro:active.intro.replace('delivers','plans to deliver')},
 {intro:intro+' Tidal Paint delivers refillable bottles to customers.'},
 {intro:intro+' Tidal Paint delivers refillable bottles to customers with returns for defects.'},
 {intro:intro+' Tidal Paint offers a design service to customers while Tide Paint collects bottles for refilling.'}
])assert(!verify(announcement,{...active,...change}),JSON.stringify(change))
for(const action of ['The team launched a refillable packaging service.','Alix never launched a refillable packaging service.',
 'Lee launched a refillable packaging service.','Alix launched a trial for refillable packaging.',
 'Alix launched a newsletter while Tidal Paint launched a refillable packaging service.',
 'Alix launched a podcast about refillable containers.','Alix launched a refillable bottle service for Another Brand.',
 'Alix launched a refillable packaging service with a previous employer.','Alix will launch a refillable packaging service.'
])assert(!verify({...announcement,intro:intro+' '+action},active),action)
// Check the general operation using a different market and inline attribution.
const other='Find a founder who launched a print on demand service.'
const print=market(other)
const owner=L.serviceCredit({...announcement,intro:'Alix McKay, founder of Tidal Paint, launched a print on demand service.'},print,true)
const shop={...active,intro:intro+' Tidal Paint offers a print on demand service to customers.'}
assert(L.serviceMatch(owner,[shop],print,brief(other)))
assert(!L.serviceMatch(owner,[active],print,brief(other)))
console.log('PASS named launch and independent operation, mixed-case names, two markets, topic and service exclusions')
