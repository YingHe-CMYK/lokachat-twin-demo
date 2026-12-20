// Offline: use the public catalog and the same sector parser as the search page.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const read=file=>fs.readFileSync(__dirname+'/../'+file,'utf8')
const scope=vm.createContext({URL,window:{},fetch:async path=>({json:async()=>JSON.parse(read(path))}),decode:s=>s})
for(const file of ['investor-contacts','people-collections-data','scout-roster','scout-linkedin','scout-connections','scout-recommend','scout-purpose','scout-intent','scout-net','scout-related']){
 vm.runInContext(read(file+'.js'),scope)
}
const [catalog,related,intent,open]=vm.runInContext('[ScoutRecommend,ScoutRelated,ScoutIntent,OpenScout]',scope)
const observability='Our startup sells observability tools. Who could lead our pre-seed round, preferably with an X profile?'
const monitoring="We've built API monitoring software. Who has invested in seed rounds for similar products?"
const hospitals="We're bootstrapped. We need customers for our voice AI, not investors. Who has sold into hospitals?"
function suggest(topic,ctx=intent.portrait(topic,{},open.norm,open.terms).ctx,candidates=[]){
 return related.suggest({b:{topic},ctx,reason:candidates.length?'ok':'mismatch',candidates})
}
const names=result=>Array.from(result.people,p=>p.name)
;(async()=>{
 // The current public fund list has no specific monitoring mandate.
 const original=[{name:'Confirmed Lead',confirmed:true}]
 assert.deepEqual(names(await suggest(observability,undefined,original)),[])
 assert.deepEqual(original,[{name:'Confirmed Lead',confirmed:true}])
 assert.deepEqual(names(await suggest(monitoring)),[])
 assert.deepEqual(names(await suggest(monitoring,{role:'investor'})),[])
 assert.deepEqual(names(await suggest(hospitals)),[])
 assert.deepEqual(names(await suggest(hospitals,{role:'founder',salesTargets:['hospitals']})),[])
 assert.deepEqual(names(await suggest(hospitals,{role:'founder'})),[])
 assert.deepEqual(names(await suggest('We are building a laser cutting machine. Who can lead our pre-seed round?')),[])
 assert.equal((await suggest('Find seed investors')).people.length,9)
 const fixture=(name,description,focus=[])=>({
  name,description,focus,company:name+' Ventures',role:'Partner',investor:true,
  source:'https://example.org/team/'+name,linkedin:'https://www.linkedin.com/in/'+name.toLowerCase()+'-practice'
 })
 // Only the relevant part of an individual description, or a single focus
 // label, may establish a related interest. None establishes a personal deal.
 catalog.collections=()=>[{people:[
  fixture('Traces','Her work includes distributed tracing.'),
  fixture('Uptime','Our portfolio includes tools that monitor REST APIs.'),
  fixture('Focus','Early software investors.',['API monitoring']),
  fixture('General','AI and developer tools.',['AI','Seed']),
  fixture('Loose','Funds API design and server monitoring.',['API','monitoring']),
  fixture('Denied','Does not invest in API monitoring or observability.'),
  fixture('Adjacent','Focus on cloud computing.',['Infrastructure']),
  fixture('Unsupported','We back API companies. Monitoring is popular.')
 ]}]
 assert.deepEqual(names(await suggest('Find pre-seed investors in voice AI',{role:'investor',investment:{stage:'pre-seed',sectors:['AI']}})),[])
 const obs=await suggest(observability)
 assert.deepEqual(names(obs),['Traces'])
 const api=await suggest(monitoring)
 assert.deepEqual(names(api),['Uptime','Focus'])
 assert.match(api.note,/still need checking/)
 assert(!api.people.some(p=>p.confirmed||p.why.includes('investment record')))
 assert.deepEqual(names(await suggest(monitoring,{role:'investor',investment:{stage:'seed',sectors:['API monitoring','healthcare']}})),[])
 assert.deepEqual(names(await suggest(monitoring,{role:'investor',investment:{stage:'seed',sectors:['API monitoring'],unresolved:true}})),[])
 assert.deepEqual(names(await suggest(monitoring,{role:'investor',requireX:true})),[])
 console.log('Related shelf passed for narrow sectors, excluded claims, sales attribution and broad discovery.')
})().catch(error=>{console.error(error);process.exitCode=1})
