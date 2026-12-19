// Run with Node 22+ from the repository root. Supply a local copy as argv[2]
// or download the public company directory. Only publish search postings,
// batch/slug, company IDs and domains. No biographies or contact fields.
const fs=require('node:fs')
const origin='https://yc-oss.github.io/api/companies/all.json'
async function main(){
 const data=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2])):await (await fetch(origin,{signal:AbortSignal.timeout(180000)})).json()
 const items=[],postings=new Map()
 const sourceDate=process.argv[2]?fs.statSync(process.argv[2]).mtime:new Date()
 const tokens=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
  .replace(/https?:\/\/\S+|\S+@\S+/g,' ').match(/\b[a-z][a-z0-9]{1,26}\b/g)||[]
 for(const p of data){
  if(!['Active','Public','Acquired'].includes(p.status)||!Number.isInteger(p.id)||!p.website||!p.api)continue
  const batch=p.api.match(/^https:\/\/yc-oss\.github\.io\/api\/batches\/([a-z]+-\d{4})\/([a-z0-9-]+)\.json$/)
  if(!batch||batch[2]!==p.slug)continue
  let host
  try{host=new URL(p.website).hostname.toLowerCase().replace(/^www\./,'')}catch{continue}
  const i=items.length
  items.push([p.id,batch[1],p.slug,host])
  const topic=[p.one_liner,...(p.tags||[])].join(' ')
  const pool=new Set(tokens([topic,p.long_description,p.all_locations].join(' ')))
  for(const term of pool){
   if(!postings.has(term))postings.set(term,[])
   postings.get(term).push(i)
  }
 }
 if(items.length<3000)throw Error('Unexpected number of projects')
 // Delta encoding keeps the download small. Common words add no ranking signal.
 const terms=Object.create(null)
 for(const [word,ids] of Array.from(postings).sort()){
  if(ids.length>items.length*.46)continue
  terms[word]=ids.map((id,i)=>(id-(ids[i-1]||0)).toString(36)).join('.')
 }
 const body=JSON.stringify({origin,asOf:sourceDate.toISOString().slice(0,10),items,terms})
 fs.writeFileSync('scout-projects.json',body+'\n')
 console.log({projects:items.length,terms:Object.keys(terms).length,bytes:Buffer.byteLength(body)})
}
main().catch(e=>{console.error(e);process.exitCode=1})
