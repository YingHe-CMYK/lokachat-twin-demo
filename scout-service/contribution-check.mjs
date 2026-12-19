import {scan,inspect} from './contribution.mjs'
import assert from 'node:assert/strict'
const hash='a'.repeat(40),slug='studio/product'
const patch='From '+hash+' Mon Sep 17 00:00:00 2001\nFrom: Jamie Sun <public@example.org>\n\ndiff --git a/dialog.ts b/dialog.ts\n+function trapFocus(evt){\n+if (evt.key==="Tab") first.focus()\n+if (evt.key==="Escape") trigger.focus()\n+}\n'
for(const opt of [{slug:'../secret',hash},{slug,hash:'X'},{slug,hash,ref:'https://example.org'},{slug:'a/b.git/trick',hash}])assert.equal(await inspect(opt,()=>assert.fail('Invalid request')),null)
for(const s of [patch.replace(hash,hash.replace('a','f')),patch.replaceAll('dialog.ts','dialog.test.ts'),patch.replaceAll('dialog.ts','docs/dialog.ts'),patch.replaceAll('\n+','\n-')])assert(!scan(s,hash).length)
const data=await inspect({slug,hash,ref:'main'},(url,o)=>{
 assert.equal(o.redirect,'manual')
 assert.equal(new URL(url).hostname,'github.com')
 return url.endsWith('.patch')?new Response(patch,{headers:{'content-type':'text/plain'}}):new Response('<script type="application/json">{"x":{"rawLines":["Self-hosted session replay for customer support."]}}</script>',{headers:{'content-type':'text/html'}})
})
assert(data.files[0].flags.includes('tab')&&data.files[0].flags.includes('return'))
assert(!JSON.stringify(data).includes('Jamie')&&!JSON.stringify(data).includes('example.org')&&!JSON.stringify(data).includes('evt.key'))
assert.equal(data.snippets.length,1)
console.log('PASS public immutable commit, implementation signals only, no author email, code, tests or unrelated URLs')
