// Offline synthetic data exercises same-firm, same-company evidence linkage.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const scope=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance})
for(const f of ['market','intent','net','social','x','portfolio'])
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..','scout-'+f+'.js'),'utf8'),scope)
const {I,O,F}=vm.runInContext('({I:ScoutIntent,O:OpenScout,F:ScoutPortfolio})',scope)
const p={url:'https://sunrise.vc/portfolio/ambient/',title:'Ambient | Sunrise Ventures',text:'Ambient builds direct air capture systems.'}
const n={url:'https://sunrise.vc/news/financing/',title:'Ambient closes financing',text:'We led Ambient’s seed round in 2025.'}
const member={url:'https://sunrise.vc/team/dana-north/',title:'Dana North | Sunrise Ventures',text:'Dana North General Partner https://www.linkedin.com/in/dana-north'}
async function run(){
 const test=async(announcement=n,portfolio=p,person=member,extra='')=>{
  const q='We are building direct air capture systems and raising a seed round. Who should we approach? '+extra
  const b=I.portrait(q,{},O.norm,O.terms)
  const o={b:{topic:q},valid:O.valid,norm:O.norm,tool:(_l,_n,fn)=>fn(),get:async()=>({json:async()=>({deals:[]})}),
   exa:async(lane,query)=>lane==='identity'?[person]:query.startsWith('site:')?[announcement]:[portfolio]}
  return F.search(o,b)
 }
 const [x]=await test({...n,text:'Title: Ambient closes financing Highlights: '+n.text},{...p,text:'Title: Ambient | Sunrise Ventures Text: '+p.text})
 assert.equal(x.name,'Dana North')
 assert.equal(x.deal,undefined)
 assert.equal(x.catalog.joint.length,3)
 assert.equal(x.catalog.joint[2].url,p.url)
 for(const bad of [{...n,text:'We led Ambient’s pre-seed round.'},{...n,text:'We led Ambient’s Series A round.'},{...n,text:'Other Ventures led Ambient’s seed round.'},{...n,text:'We led Beta’s seed round.'},{...n,url:'https://another.org/news/financing/'}])assert.equal((await test(bad)).length,0)
 assert.equal((await test(n,{...p,text:'Ambient builds exhaust capture systems.'})).length,0)
 assert.equal((await test(n,p,{...member,url:'https://other.vc/team/dana-north/'})).length,0)
 assert.equal((await test(n,p,member,'They personally invested.')).length,0)
 console.log('PASS same issuer and named seed transaction, rejects mismatched stage, company, sector, fund, investor role and personal claims')
}
run().catch(e=>{console.error(e);process.exitCode=1})
