'use strict'
const assert=require('node:assert/strict')
;(async()=>{
 const {productPlan,planOutput}=await import('./product-plan.mjs')
 const t={task:'Tools for splitting and settling shared bills',checks:['split bills','settle debts'],products:['Some Brand','Url.example','https://example.com','<script>','Some Brand','x.com/account','A|B']}
 const budget=[],calls=[]
 const env={BUDGET:{getByName:key=>({take:n=>{budget.push([key,n]);return true}})},AI:{run:async(m,r)=>{calls.push(r);return {response:JSON.stringify(t)}}}}
 const plan=topic=>productPlan({topic},env,(v,status=200)=>({v,status}),'test')
 for (const q of ['tiny','hello@example.com','https://example.com','a'.repeat(361),null,{}])assert.equal((await plan(q)).status,400)
 assert.equal(calls.length,0)
 const ok=await plan('Sharing expenses with +1 415 555 6767 for a hike.')
 assert.equal(ok.status,200)
 assert.deepEqual(ok.v.products,['Some Brand'])
 assert.deepEqual(budget,[['founder-plan',40]])
 assert(!JSON.stringify(calls).includes('555'))
 assert(calls[0].max_tokens<=185)
 for(const raw of [null,'not valid',{}, {task:{replace:1}}, {...t,checks:[]}, {...t,task:'bad'}])assert.equal(planOutput(raw),null)
 env.BUDGET.getByName=()=>({take:()=>false})
 assert.equal((await plan('travel budget tracking')).status,429)
 assert.equal(calls.length,1)
 console.log('PASS: task planning, constrained outputs, quota, redaction and malformed responses')
})().catch(e=>{console.error(e);process.exitCode=1})
