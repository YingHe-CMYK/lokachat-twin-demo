// Offline replay uses only the previously displayed information. It cannot
// measure recall of new candidates. Pass the directory of first browser traces.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const root=path.join(__dirname,'..')
const ctx=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance})
for(const f of ['market','intent','net','social','x','scope','answers','guides','fixes','discovery','capital','topics','posts']){
 vm.runInContext(fs.readFileSync(path.join(root,'scout-'+f+'.js'),'utf8'),ctx)
}
const {I,O,S,C}=vm.runInContext('({I:ScoutIntent,O:OpenScout,S:ScoutScope,C:ScoutCapital})',ctx)
const plan=q=>I.portrait(q,{},O.norm,O.terms)
const read=name=>JSON.parse(fs.readFileSync(path.join(process.argv[2],name+'.json')))
const inputs=[2,5].map(id=>read('firstcustom'+id))
const screened=inputs.map(s=>{
 const brief=S.adapt({...plan(s.q),ctx:s.ctx},I.infer(s.q).required)
 assert(brief.scopeOK)
 const kept=s.results.filter(x=>brief.scopeOK([x.work,x.title,x.org,x.description].join(' ')))
 return {q:s.q,original:s.results.length,admitted:kept.length,required:brief.ctx.requirements}
})
const capital=read('corecustom11')
assert.equal(capital.results.length,1)
assert(C.strict(I.infer(capital.q).required))
assert.deepEqual(screened.map(r=>[r.original,r.admitted]),[[5,0],[5,0]])
assert(I.infer(read('firstcustom6').q).clarify)
console.log(JSON.stringify(screened,null,2))
