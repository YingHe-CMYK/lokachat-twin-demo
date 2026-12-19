import {neurips} from './proceedings.mjs'
import assert from 'node:assert/strict'
let calls=0
const stub=async(url,opt)=>{
 calls++
 assert.equal(new URL(url).hostname,'proceedings.neurips.cc')
 assert.equal(opt.redirect,'manual')
 return new Response('<head><meta name="citation_author" content="Public Author"><meta name="other" content="not a citation"></head><script>x</script>',{headers:{'Content-Type':'text/html'}})
}
const row={year:2020,id:'1'.repeat(32),suffix:''}
for(const diff of [{id:'x'.repeat(32)},{id:'../'},{year:'2020'},{year:100},{suffix:'?q=x'},{suffix:'//host'}])assert.equal(await neurips({...row,...diff},stub),null)
assert.equal(calls,0)
const page=await neurips(row,stub)
assert.equal(page.citation,'<meta name="citation_author" content="Public Author">')
assert.equal(calls,1)
assert.equal(await neurips(row,async()=>Response.redirect('https://example.org/')),null)
console.log('PASS proceedings metadata, hostname, identifier, content and redirect restrictions')
