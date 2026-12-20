'use strict'
// Offline fixtures exercise the browser's parser, entity join and intent gate.
const assert=require('node:assert/strict'),{test}=require('node:test'),fs=require('node:fs'),vm=require('node:vm')
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8')
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{},localCN:false,setTimeout,clearTimeout})
for(const [,file] of read('scout.html').matchAll(/<script src="(scout-[a-z0-9-]+\.js)/g)){
 vm.runInContext(read(file),env,{filename:file})
 if(file==='scout-net.js')break
}
const [P,S,O,I]=vm.runInContext('[ScoutOpenProducts,ScoutSimilarity,OpenScout,ScoutIntent]',env)
const topic='cloud tax calculator'
const plan=P.details(topic,{task:topic,checks:[topic],products:['Acme','Zephyr']})
const description="'''Acme''' develops a cloud tax calculator for small businesses."
const source='<ref>{{cite news|url=https://example.org/founding}}</ref>'
const founding='Acme was founded by Alice Sample.'
const page=(text,title='Acme',q='Q42',name='Alice Sample')=>({
 title,ns:0,pageprops:{wikibase_item:q},
 revisions:[{slots:{main:{content:'{{Infobox company\n| founder = [['+name+']]\n}}\n'+text}}}]
})
const parse=text=>P.sourcePage(page(text),plan,O)
const claim=value=>[{mainsnak:{datavalue:{value}}}]
const org={id:'Q42',claims:{P112:claim({id:'Q43'}),P856:claim('https://acme.example.org')}}
const alice={id:'Q43',labels:{en:{value:'Alice Sample'}},claims:{
 P31:claim({id:'Q5'}),P2002:claim('alice_example'),P6634:claim('alice-sample')
}}
const join=(text,company=org,human=alice,ctx={})=>{
 const p=parse(text)
 return p&&P.tie(p,company,{Q43:human},O,ctx,{Q42:company})
}
const body=description+'\n'+founding
test('a matching P112 human gets attributed handles and remains an unverified lead',()=>{
 const row=join(body,org,alice,{requireX:true})
 assert.equal(row.person.name,'Alice Sample')
 assert.equal(row.person.social.url,'https://x.com/alice_example')
 assert.equal(row.person.li,'https://www.linkedin.com/in/alice-sample')
 assert.equal(row.person.identity,'https://www.wikidata.org/wiki/Q42#P112')
 const card=P.adapt(row)
 assert(card.profileOnly&&!card.confirmed&&!card.supported)
})
test('without P112, require a citation attached directly to the founding statement',()=>{
 const empty={id:'Q42',claims:{}}
 const valid=join(body+source,empty)
 assert.equal(valid.person.name,'Alice Sample')
 assert.equal(valid.person.reference,'https://example.org/founding')
 assert(!valid.person.identity&&!valid.person.social&&!valid.person.li)
 assert(!join(body+source.replace('example.org','x.com'),empty))
 assert(!join(body,empty))
 assert(!join(body+' Other tools entered the market later.'+source,empty))
 assert(!join(description+'\nAlice Sample reviewed the calculator for a newspaper.'+source,empty))
})
test('a different founder or a nonhuman P112 target cannot support a name',()=>{
 const other={...alice,labels:{en:{value:'Bruce Wayne'}}}
 assert(!join(description+'\nAlice Sample reviewed the calculator for a newspaper.',org,other))
 assert(!join(body+source,org,other))
 assert(!join(body,org,{...alice,claims:{...alice.claims,P31:claim({id:'Q4830453'})}}))
})
test('acquisition clauses cannot become additional people',()=>{
 const parsed=parse(description+'\nAcme was founded by Alice Sample and later acquired by Blue Corp.'+source)
 for(const person of parsed?.names||[])assert.equal(person.name,'Alice Sample')
})
test('only the subject company can supply product evidence',()=>{
 const unrelated='Other providers developed a cloud tax calculator for local businesses.'
 assert(!join("'''Acme''' sells insurance policies to small businesses. "+unrelated+'\n'+founding))
 const valid=join(description+' '+unrelated+'\n'+founding)
 assert(!valid.passage.includes('Other providers'))
})
test('a missing company website cannot crash a valid founder join',()=>{
 const noSite={id:'Q42',claims:{P112:org.claims.P112}}
 const row=join(body,noSite)
 assert.equal(row.person.name,'Alice Sample')
 assert(!row.person.social)
 assert(!join(body,noSite,alice,{requireX:true}))
})
test('search suppresses company-owned X and shared personal profiles across the batch',async()=>{
 const rows=[page(body),page(body.replaceAll('Acme','Zephyr').replaceAll('Alice Sample','Dave Brown'),'Zephyr','Q45','Dave Brown')]
 const entities={Q42:org,Q43:alice,
  Q45:{id:'Q45',claims:{P112:claim({id:'Q46'}),P856:claim('https://zephyr.example.org'),P2002:claim('ALICE_EXAMPLE')}},
  Q46:{id:'Q46',labels:{en:{value:'Dave Brown'}},claims:{P31:claim({id:'Q5'}),P6634:claim('alice-sample')}}
 }
 const offline={...O,get:async url=>{
  const {hostname,searchParams}=new URL(url)
  if(hostname==='en.wikipedia.org')return {json:async()=>({query:{pages:rows}})}
  assert.equal(hostname,'www.wikidata.org')
  const ids=searchParams.get('ids').split('|')
  return {json:async()=>({entities:Object.fromEntries(ids.map(id=>[id,entities[id]]))})}
 }}
 const leads=await P.search(offline,plan,{})
 assert.equal(leads.length,2)
 for(const row of leads)assert(!row.person.social&&!row.person.li,row.person.name)
 for(const ctx of [{requireX:true},{contactNeed:'linkedin'},{contactNeed:'route'}])
  assert.equal((await P.search(offline,plan,ctx)).length,0)
})
test('the market survives paraphrasing and filters unrelated locations',()=>{
 const M=vm.runInContext('ScoutMarket',env)
 const m=M.markets('A founder whose app lets people in Brazil schedule deliveries',true)
 assert.equal(m[0][1],'Brazil')
 assert(S.localFit({passage:'Customers across Brazil use the service.'},m))
 assert(!S.localFit({passage:'The service delivers daily.',p:{all_locations:'London, UK'}},m))
 assert(!S.localFit({passage:'Headquartered in Brazil, we only serve Germany.'},m))
 assert(S.localFit({passage:'Tools for deliveries.',p:{all_locations:'São Paulo, Brazil'}},m))
 assert(S.localFit({passage:'We work with farms in Brazil.'},M.markets('巴西农场使用的工具',true)))
 assert(S.need('Guests only visit occasionally. Who built an app to help with restaurant queue times?'))
 assert(!S.need('Only founders who built an app to help with restaurant queue times.'))
})
test('former entities cannot be presented as living founders or active businesses',()=>{
 const date=claim({time:'+2012-01-01T00:00:00Z'})
 assert(!join(body,{...org,claims:{...org.claims,P576:date}}))
 assert(!join(body,org,{...alice,claims:{...alice.claims,P570:date}}))
})
test('negated acquisition criteria bypass the unrestricted similarity path',()=>{
 const base='Find founders who built software for tracking employee share grants'
 const need=q=>S.need(q,I.portrait(q,{},O.norm,O.terms).ctx)
 assert(need(base))
 for(const clause of ['do not include acquired companies','not acquired by another company','no acquired companies'])
  assert(!need(base+', '+clause+'.'),clause)
})
