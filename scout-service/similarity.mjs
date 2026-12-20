// Retrieval only. No generative model or public upload API. The two stages have
// separate bounded quotas so exhausting the text-generation budget doesn't
// disable multilingual search. Recheck the product and its roster in the client.
export const embeddingModel='@cf/baai/bge-m3'
export const rerankerModel='@cf/baai/bge-reranker-base'
export function publicText(value,max){
 if(typeof value!=='string'||value.length>max)return ''
 return value.replace(/https?:\/\/\S+|\S+@\S+|\+?\d[\d ().-]{9,}\d|[\u0000-\u001f]/gi,' ').replace(/\s+/g,' ').trim()
}
export async function similarity(task,data,env,answer){
 const query=publicText(data?.topic,360)
 const rank=task==='passages'
 if(query.length<4||!rank&&task!=='embedding')return answer({},400)
 const rows=rank&&Array.isArray(data.records)?data.records:[]
 if(rank&&(!rows.length||rows.length>12||rows.some(s=>!publicText(s,640))))return answer({},400)
 try{
  if(!await env.BUDGET.getByName('search-'+task).take())return answer({error:'daily'},429)
  if(!rank){
   const v=await env.AI.run(embeddingModel,{text:[query]})
   const values=v?.data?.[0]
   if(values?.length!==1024||!values.every(Number.isFinite))return answer({},503)
   return answer({values:Array.from(values,n=>Math.round(n*100000))})
  }
  const contexts=rows.map(s=>({text:publicText(s,640)}))
  const v=await env.AI.run(rerankerModel,{query,contexts})
  const scores=Array(rows.length).fill(null)
  for(const r of v.response||[]){
   if(!Number.isSafeInteger(r.id)||r.id<0||r.id>=scores.length||scores[r.id]!==null||!Number.isFinite(r.score))return answer({},503)
   scores[r.id]=r.score
  }
  return scores.includes(null)?answer({},503):answer({scores})
 }catch{return answer({error:'unavailable'},503)}
}
