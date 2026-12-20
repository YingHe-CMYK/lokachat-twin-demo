'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const data=require('./field29.json')
const entries=data.cases
assert.equal(entries.length,12)
assert.equal(new Set(entries.map(x=>x.query)).size,12)
assert.equal(entries.filter(x=>x.lang==='zh').length,6)
assert.equal(entries.filter(x=>x.group==='external').length,6)
for(const key of ['v28','v29','replay29']){
 const totals=data.summary[key],rows=entries.map(x=>x[key])
 assert.equal(rows.filter(x=>x.firstFullRank===1).length,totals.top1)
 assert.equal(rows.filter(x=>x.firstFullRank).length,totals.top3)
 assert.equal(rows.filter(x=>x.firstRole).length,totals.firstRole)
 assert.equal(rows.filter(x=>!x.cards.length).length,totals.noCards)
 assert.equal(rows.reduce((n,x)=>n+x.firstMust.length,0),totals.firstMust)
 for(const [i,x] of rows.entries()){
  assert.equal(entries[i].must.length,3)
  assert.equal(x.firstMust.length,new Set(x.firstMust).size)
  assert(x.firstMust.every(n=>Number.isInteger(n)&&n>=1&&n<=3))
  if(!x.firstFullRank)continue
  assert(x.firstFullRank>=1&&x.firstFullRank<=3)
  const hit=x.cards[x.firstFullRank-1]
  assert(hit?.name&&hit.sources.some(url=>/^https?:\/\//.test(url)))
  if(x.firstFullRank===1)assert(x.firstRole&&x.firstMust.length===3)
 }
}
const ui=fs.readFileSync(__dirname+'/../scout-people-ui.js','utf8')
const excerpt=vm.runInNewContext(ui.slice(ui.indexOf('function productExcerpt('),ui.indexOf('function renderPeople('))+'\nproductExcerpt')
const relevant='For mobile users the app renders animation frames directly on the device.'
const text='Our team works with design studios and digital agencies worldwide. We have years of experience with creative projects. '+relevant+' We are hiring designers and artists for our next project.'
assert.equal(excerpt(text,{searchHints:[{words:['renders']},{words:['animation']}]}),relevant)
assert.equal(excerpt(relevant,{}),relevant)
console.log('PASS: first-run and replay scores, supporting URLs and product excerpts')
