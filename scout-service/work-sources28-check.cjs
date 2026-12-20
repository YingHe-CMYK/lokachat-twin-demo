'use strict'
// Offline integrity check. The date records when a human-readable source
// was reviewed. It does not establish a current role or a publication date.
const assert=require('node:assert/strict')
const rows=require('../scout-work-sources.json')
const names=new Set(),profiles=new Set(),organizations=new Set(),sources=new Set()
const day=new Date().toISOString().slice(0,10)
const key=v=>v.toLowerCase().replace(/[^a-z0-9]+/g,'')
const fields=(item,expected)=>{
 assert(item&&typeof item==='object'&&!Array.isArray(item))
 assert.deepEqual(Object.keys(item).sort(),expected.sort())
}
function https(value){
 assert.equal(typeof value,'string')
 assert.match(value,/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}\//)
 const u=new URL(value)
 assert.equal(u.href,value)
 assert(!u.port&&!u.username&&!u.password&&!u.search&&!u.hash)
 assert(!/\.(?:example|invalid|localhost|local|test)$/.test(u.hostname))
 return u
}
assert(Array.isArray(rows)&&rows.length)
let passages=0
for(const item of rows){
 const {name,org,title,site,roleSource,date,work,social}=item
 fields(item,['name','org','title','site','roleSource','work','date',...('social' in item?['social']:[])])
 assert.match(name,/^[A-Z][A-Za-z.' -]+ [A-Za-z.'-]+$/)
 assert.match(org,/^[A-Za-z0-9][\x20-\x7e]{1,79}$/)
 assert(['Co-founder','Founder'].includes(title))
 assert.match(date,/^\d{4}-\d{2}-\d{2}$/)
 assert.equal(new Date(date).toISOString().slice(0,10),date)
 assert(date<=day)
 const company=https(site)
 assert.equal(company.pathname,'/')
 const root=company.hostname.replace(/^www\./,'')
 const official=url=>url.hostname===root||url.hostname.endsWith('.'+root)
 const owner=key(name)+'|'+root
 assert(!names.has(owner),name)
 names.add(owner)
 organizations.add(root)
 const role=https(roleSource)
 assert(official(role)||/^https:\/\/www\.ycombinator\.com\/companies\/[a-z0-9-]+$/.test(roleSource),name)
 sources.add(roleSource)
 assert(Array.isArray(work)&&work.length)
 const seen=new Set()
 let firstParty=false
 for(const entry of work){
  fields(entry,['url','text'])
  const {url,text}=entry,link=https(url)
  firstParty||=official(link)
  assert(official(link)||['www.ycombinator.com','github.com','apps.shopify.com','techcrunch.com'].includes(link.hostname))
  assert(!seen.has(url)&&url!==roleSource&&url!==social?.url,org)
  seen.add(url)
  sources.add(url)
  assert.equal(typeof text,'string')
  assert.match(text,/^[A-Z][\x20-\x7e]{35,299}\.$/)
  assert(!/https?:|\?|\b(?:benchmark|criterion|ranking|question id|answer key|test case|query)\b/i.test(text))
  passages++
 }
 assert(firstParty||official(role),org)
 if('social' in item){
  fields(social,['url','source'])
  https(social.source)
  https(social.url)
  assert.match(social.url,/^https:\/\/x\.com\/[A-Za-z0-9_]{1,15}$/)
  assert(!/^(?:www\.)?(?:twitter|x)\.com$/i.test(https(social.source).hostname))
  const handle=social.url.split('/').at(-1).toLowerCase()
  assert(!profiles.has(handle)&&key(handle)!==key(org)&&key(handle)!==key(root.split('.')[0]),name)
  profiles.add(handle)
  sources.add(social.source)
 }
}
console.log('PASS offline structure and provenance checks for '+names.size+' people, '+organizations.size+' products, '+passages+' descriptions, '+sources.size+' source URLs and '+profiles.size+' personal X references')
