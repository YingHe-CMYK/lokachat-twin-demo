// Only supplement *live* repository search results. Neither the questions
// nor final people rankings are cached. Never resurrect a removed project.
const ScoutEvidence=(()=>{
 const pending=new WeakMap()
 async function lookup(o,row,error){
  if(o.signal?.aborted||!['403','429'].includes(error?.message)||!Number.isSafeInteger(row.id)||!row.full_name||row.archived||row.fork||row.private)throw error
  if(!pending.has(o))pending.set(o,o.tool('identity','GitHub · archived metadata',async()=>{
   const res=await o.get('scout-service/public-evidence.json?v=1',{},4200)
   const data=await res.json(),stamp=Date.parse(data.asOf)
   if(!Number.isFinite(stamp)||stamp>Date.now()+86400000||Date.now()-stamp>30*86400000)return null
   return data
  },null))
  const data=await pending.get(o)
  const r=data?.records?.[row.id]
  if(!r||r.id!==row.id||r.slug!==row.full_name||!r.readme||!Array.isArray(r.people))throw error
  return {...r,asOf:data.asOf}
 }
 return {lookup}
})()
