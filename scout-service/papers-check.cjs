const fs=require('fs'),assert=require('node:assert/strict'),root=__dirname+'/../'
const s=fs.readFileSync(root+'scout-net.js','utf8'),{norm,terms}=eval(s.slice(s.indexOf('const tidy='),s.indexOf('const match='))+'\n;({norm,terms})')
const ScoutIntent=eval(fs.readFileSync(root+'scout-intent.js','utf8')+'\n;ScoutIntent')
const ScoutSocial=eval(fs.readFileSync(root+'scout-social.js','utf8')+'\n;ScoutSocial')
const ScoutPapers=eval(fs.readFileSync(root+'scout-papers.js','utf8')+'\n;ScoutPapers')
const PeopleScout=eval(fs.readFileSync(root+'scout-linkedin.js','utf8')+'\n;PeopleScout')
const cr={DOI:'10.1234/sample',type:'journal-article',title:['Trusted execution environments for large language models'],author:[{given:'Jean',family:'Mori',ORCID:'https://orcid.org/0000-0000-0000-0001'}]}
const oa={doi:'https://doi.org/10.1234/SAMPLE',id:'https://openalex.org/W199',title:cr.title[0],publication_year:2024,is_retracted:false,authorships:[{author:{display_name:'Jean Mori',id:'https://openalex.org/A207',orcid:cr.author[0].ORCID},institutions:[{display_name:'Example Institute'}]}]}
async function search(change={},items=[cr],input='找研究可信执行环境的研究者'){
 const ctx=ScoutIntent.portrait(input,{},norm,terms)
 const sent=[]
 const get=async(url,opt,time)=>{
 assert(time>0&&time<=(url.includes('crossref.org')?14500:7800))
 sent.push(url)
 return {json:async()=>url.includes('crossref.org')?{message:{items}}:{...oa,...change}}
 }
 const out=await ScoutPapers.search({norm,get,tool:(lane,label,f,d)=>f()},ctx)
 if(out.length&&!Object.keys(change).length){
  const result=await PeopleScout.search({b:{topic:input,academic:true},signal:new AbortController().signal,progress:()=>{},started:performance.now(),log:[{lane:'people',status:'limited'}],norm,get,terms,tool:(a,b,f,d)=>f(),exa:async()=>[],decide:async()=>({})})
  assert.equal(result.reason,'ok')
  assert.equal(result.candidates[0].kind,'paper')
  assert.equal(result.candidates[0].evidence.length,2)
 }
 assert(sent.filter(u=>/api\.(?:crossref|openalex)\.org/.test(u)).length<=4)
 const extra=sent.filter(u=>!/api\.(?:crossref|openalex)\.org/.test(u))
 assert(extra.length<=2&&extra.every(u=>/^https:\/\/(?:pub\.orcid\.org|www\.wikidata\.org)\//.test(u)))
 return {out,q:sent.length&&new URL(sent[0]).searchParams.get('query.title'),ctx:ctx.ctx}
}
;(async()=>{
 const {out,q}=await search()
 console.log(q,out)
 assert.equal(q,'trusted execution')
 assert.equal(out.length,1);assert.equal(out[0].name,'Jean Mori');assert.equal(out[0].url,cr.author[0].ORCID)
 for(const bad of [{doi:'10.9999/no'},{title:'New trusted execution environments'},{is_retracted:true},{id:'https://openalex.org.not.example/W18'},{authorships:[]},{authorships:[{author:{display_name:'Jean Mori',orcid:'https://orcid.org/0000-0000-0000-0002'}}]},{authorships:[{author:{display_name:'Jeremy Mori'}}]},{authorships:[...oa.authorships,...oa.authorships]}])assert.equal((await search(bad)).out.length,0)
 assert.equal((await search({},[])).out.length,0)
 assert.equal((await search({},[{...cr,type:'grant'}])).out.length,0)
 assert.equal((await search({},[{...cr,title:['Retraction: trusted execution environments']}])).out.length,0)
 assert.equal((await search({},[cr],'找研究量子计算的研究员')).out.length,0)
 assert.equal((await search({},[cr],'Find researchers studying trusted execution environments')).out.length,1)
 console.log('PASS publication checks')
})().catch(e=>{console.error(e);process.exitCode=1})
