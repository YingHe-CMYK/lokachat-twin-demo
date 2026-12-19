const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const env=vm.createContext({URL,URLSearchParams})
for(const key of ['social','papers','experiments'])vm.runInContext(fs.readFileSync(__dirname+'/../scout-'+key+'.js','utf8'),env)
const E=vm.runInContext('ScoutExperiments',env)
const index=s=>s.split(' ').reduce((a,w,i)=>{(a[w]||=[]).push(i);return a},{})
const sentence='We used smartphone video to measure gravitational acceleration in a free fall experiment.'
const article=(s=sentence)=>({id:'https://openalex.org/W135',doi:'https://doi.org/10.1234/test',title:'Local measurements',publication_year:2024,is_retracted:false,
 abstract_inverted_index:index(s),authorships:[{author:{display_name:'Morgan Lane',orcid:'https://orcid.org/0000-0000-0000-0001',id:'https://openalex.org/A1'}}]})
const ctx=E.intent('想用手机拍摄物体下落，分析重力加速度。请找一位有关的论文作者。')
assert(ctx&&E.qualify(article(),ctx)===sentence)
assert.equal(E.abstract({Hello:[999999]}),'')
for(const s of ['This theoretical synthesis covers free fall, smartphone video and gravitational acceleration experiments.',
 'A smartphone experiment to measure gravitational acceleration during free fall using voice memos.',
 'We did not use smartphone video in our gravitational acceleration free fall experiment.',
 'The video illustrates free fall. An unrelated smartphone experiment measures gravitational acceleration.'])assert(!E.qualify(article(s),ctx))
assert(!E.qualify({...article(),is_retracted:true},ctx))
assert(!E.qualify(article(),E.intent('找用手机慢动作拍摄小球自由落体并测重力加速度的论文作者。')))
const match=E.intent('Find a researcher with an experiment on "walking speed" and "eye tracking".')
assert(match&&E.qualify(article('The experiment used eye tracking while measuring walking speed.'),match))
assert(!E.qualify(article('Eye tracking was used in an experiment.'),match))
const research=async(extra={})=>{
 const item={title:['Local measurements'],type:'journal-article',DOI:'10.1234/test',author:[{given:'M',family:'Lane',ORCID:'https://orcid.org/0000-0000-0000-0001'}],...extra}
 return E.search({norm:s=>s.toLowerCase(),tool:(_,__,f)=>f(),get:async url=>({json:async()=>url.includes('crossref')?{message:item}:{results:[article()]}})},{ctx})
}
;(async()=>{
 assert.equal((await research())[0].name,'Morgan Lane')
 assert.equal((await research({title:['Another experiment']})).length,0)
 assert.equal((await research({DOI:'10.1234/other'})).length,0)
 assert.equal((await research({author:[{given:'M',family:'Lane'}]})).length,0)
 assert.equal((await research({author:[{given:'M',family:'Lane',ORCID:'https://orcid.org/0000-0000-0000-0002'}]})).length,0)
 console.log('Method, document, scope and researcher identity checks passed.')
})().catch(e=>{console.error(e);process.exitCode=1})
