// Run with node. No model, external API or personal network required.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const read=file=>fs.readFileSync(__dirname+'/../'+file,'utf8')
const scope=vm.createContext({URL,window:{},fetch:async path=>({json:async()=>JSON.parse(read(path))}),decode:s=>s})
for(const file of ['investor-contacts','people-collections-data','scout-roster','scout-linkedin','scout-connections','scout-recommend','scout-related']){
 vm.runInContext(read(file+'.js'),scope)
}
const {r,s}=vm.runInContext('({r:ScoutRecommend,s:ScoutRelated})',scope)
const lists=r.collections()
assert(lists.every(x=>x.people.length>=9))
const all=r.rank(lists)
assert.equal(all.length,98)
assert.equal(new Set(all.map(p=>p.name)).size,98)
assert(all.every(p=>p.source&&p.linkedin))
r.save(r.infer('Venture partner looking for voice AI founders to back'))
assert(r.rank(lists).slice(0,9).every(p=>p.field==='voice'))
r.save({role:'founder',goal:'fundraise'})
assert(r.rank(lists).slice(0,9).every(p=>p.investor))
const cases=[
 ['Find marketplace founders who brought in the first buyers.',{role:'founder',route:'exchange',exchange:{need:'buyers',market:'cash'}}],
 ['我要找到做交易所最牛的人',{route:'exchange',exchange:{market:'cash'}}],
 ['We build AI infrastructure and are raising a seed round. Who should we meet?',{role:'investor'}],
 ['Find voice AI founders',{role:'founder'}]
]
;(async()=>{
 for(const [q,ctx] of cases){
  const data={b:{topic:q},ctx,candidates:[],reason:'ok'}
  const initial=await s.suggest(data)
  assert.equal(initial.people.length,9,q)
  const lead=initial.people[0]
  const second={...data,candidates:[{name:lead.name,li:lead.linkedin,confirmed:true}]}
  const related=await s.suggest(second)
  assert.equal(related.people.length,8,q)
  assert(!related.people.some(p=>p.name===lead.name||p.linkedin===lead.linkedin))
  assert.equal(new Set(related.people.map(p=>p.company)).size,8)
  assert.equal(second.candidates.length,1)
  for(const rule of [{minimum:1},{org:'AssemblyAI'},{name:'Alex'},{contactNeed:'email'}]){
   const narrow=await s.suggest({...data,ctx:{...ctx,...rule}})
   assert.equal(narrow.people.length,0)
  }
 }
 console.log('Nine opening recommendations, deduplication, explicit constraints and role matching passed.')
})().catch(e=>{console.error(e);process.exitCode=1})
