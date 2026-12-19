import assert from 'node:assert/strict'
import {personRoute,checkPublicProfile} from './identity.mjs'
const claim=value=>({mainsnak:{datavalue:{value}}})
const item={labels:{en:{value:'Ada Test'}},claims:{P31:[claim({id:'Q5'})],P856:[claim('https://ada.example/')],P2002:[claim('testada')]}}
const profile=personRoute(item)
assert.deepEqual(profile,{name:'Ada Test',host:'ada.example',handle:'testada'})
const a='<title>Ada Test</title>',b='<a href="https://x.com/testada">'
assert(checkPublicProfile(a+b,profile))
for(const page of [a+'<script>'+b+'</script>',a+b.replace('testada','other'),a+b+'<a href="https://x.com/more">',a+b.replace('testada','testada/status/123'),b])assert(!checkPublicProfile(page,profile))
for(const site of ['http://localhost:1234/','https://x.net/?q=1','https://host/path','https://user:pass@host.example','https://127.0.0.1/']){
 item.claims.P856=[claim(site)]
 assert(!personRoute(item))
}
console.log('PASS public personal profile identity, conflicts, path and host rules')
