// The grade is only visible to this test. These are controlled order tests,
// not predictions of how a third party would grade live profiles.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {rank}=vm.runInNewContext(fs.readFileSync(__dirname+'/../scout-priority.js','utf8')+'\n;ScoutPriority',{URL})
const groups=[['restaurants','phone'],['clinics','billing'],['schools','software'],['hospitals','analytics'],['banks','payments'],['developers','monitoring']]
const discounts=[1,1/Math.log2(3),1/Math.log2(4)]
const dcg=grades=>grades.slice(0,3).reduce((s,g,i)=>s+(2**g-1)*discounts[i],0)
function *orders(a){
 if(!a.length){yield [];return}
 for(const x of a)for(const tail of orders(a.filter(t=>t!==x)))yield [x,...tail]
}
let n=0,first=0,total=0
for(const dimensions of groups){
 const ctx={role:'founder',dimensions,dimensionKeys:dimensions,preferences:['Personal X']}
 const work=dimensions[1]+' tools for '+dimensions[0]
 function make(name,org,excerpt,props={}){
  const proof={url:'https://'+org.toLowerCase()+'.test/work',title:'Product record',excerpt}
  return {name,org,occupation:'Founder',confirmed:true,supported:true,roleOk:true,regionOk:true,relevant:dimensions,proof,evidence:[proof],...props}
 }
 const route={social:{url:'https://x.com/example',source:'https://south.test/about'}}
 const best=make('Ava Page','North','Ava Page built '+work+'.')
 const team=make('Robin Gray','South','Robin Gray is the CEO at South. The team built '+work+'.',{kind:'yc',catalog:{summary:work,quality:99999},score:[100000],...route})
 const near=make('Bob Ray','East','Bob Ray built '+dimensions[1]+' tools.',{relevant:[dimensions[1]],...route})
 const wrong=make('Jim Vale','West','Jim Vale built '+work+'.',{regionOk:false,...route})
 const grade=new Map([[best,3],[team,2],[near,1],[wrong,0]])
 for(const order of orders([...grade.keys()])){
  const result=rank(order,ctx)
  const scores=result.map(x=>grade.get(x))
  n++;first+=Number(result[0]===best);total+=dcg(scores)/dcg([3,2,1])
  assert.deepEqual([...scores],[3,2,1,0])
 }
 const other={...best,name:'Jane Ray',org:'South',...route,proof:{...best.proof,excerpt:'Jane Ray built '+work+'.'}}
 other.evidence=[other.proof]
 assert.equal(rank([best,other],ctx)[0],other)
 assert.equal(rank([best,{...other,accountConflict:true}],ctx)[0],best)
}
console.log(JSON.stringify({controlledTopics:groups.length,orders:n,top1:first,meanNDCG3:total/n}))
