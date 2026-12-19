// Fictional bylines and feed excerpts only.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const scope=vm.createContext({URL,URLSearchParams,window:{}})
for(const file of ['net','social','book'])vm.runInContext(fs.readFileSync(__dirname+'/../scout-'+file+'.js','utf8'),scope)
const [B,N]=vm.runInContext('[ScoutBook,OpenScout]',scope)
const topic='The author of Piano Notes, Early Mornings also co-founded Cedar River. Which account is theirs on X?'
const chinese='《Piano Notes, Early Mornings》的作者也是 Cedar River 的联合创始人。他的推特是什么？'
const expected=B.intent(topic)
assert.equal(expected.org,'Cedar River')
assert.equal(expected.book,'Piano Notes, Early Mornings')
assert.equal(B.intent(chinese).org,expected.org)
assert.equal(B.intent('Find the author of a book on X.'),null)
assert.equal(B.intent(topic.replace('on X','on LinkedIn')),null)
const episode=(i,description)=>({description,trackName:'Interview with Elise Morgen',collectionId:i,collectionName:'Station '+i,trackViewUrl:'https://podcasts.apple.com/us/podcast/sounds/id'+i+'?i='+i})
const writing=episode(18,"Pat talks with Elise Morgen. Elise is the author of several books, including Voice Notes and Piano Notes Early Mornings.\nElise Morgen's Twitter: https://twitter.com/guestmakerElise's Book: https://press.example.org\nPat Holder's Twitter: @ignore_host")
const founded=episode(27,'Elise Morgen is an inventor. She is the co-founder of Cedar River, a software firm.')
async function run(results,q=topic){
 const ctx=B.intent(q),queries=[]
 const o={b:{topic:q},norm:N.norm,valid:N.valid,tool:async(l,n,f)=>f(),get:async url=>{
  const u=new URL(url)
  assert.equal(u.hostname,'itunes.apple.com')
  queries.push(u.searchParams.get('term'))
  return {json:()=>({results})}
 }}
 const r=await B.search(o,{ctx})
 assert.deepEqual(queries.sort(),[expected.org+' author',expected.book].sort())
 return r
}
;(async()=>{
 const [x]=await run([writing,founded])
 assert.equal(x.name,'Elise Morgen')
 assert.equal(x.url,'https://x.com/guestmaker')
 assert.equal(x.xAccount.source,writing.trackViewUrl)
 assert.equal(x.xEvidence.url,writing.trackViewUrl)
 assert.equal(x.xRecord.url,founded.trackViewUrl)
 assert.notEqual(x.xEvidence.url,x.url)
 assert.equal((await run([writing,founded],chinese))[0].name,x.name)
 const edit=(r,a,b)=>({...r,description:r.description.replace(a,b)})
 for(const records of [[writing],[founded],[writing,{...founded,collectionId:writing.collectionId}],
  [writing,edit(founded,'co-founder','employee')],[writing,edit(founded,'co-founder','founder')],
  [writing,edit(founded,'Cedar River','Cedar Ridge')],[writing,edit(founded,'She is','She is not')],
  [edit(writing,'Elise Morgen\'s Twitter','Pat Holder\'s Twitter'),founded],
  [edit(writing,'Piano Notes','Orchard Notes'),founded],[edit(writing,'guestmaker','cedarriver'),founded],
  [writing,founded,episode(35,'Elise Morgen on X: @other_guest')],[writing,{...founded,trackViewUrl:'https://example.org/post'}]
 ])assert.equal((await run(records)).length,0)
 console.log('PASS book, independent founder evidence, named X link, bilingual intent, no host, duplicates, ambiguous or incomplete claims')
})().catch(e=>{console.error(e);process.exitCode=1})
