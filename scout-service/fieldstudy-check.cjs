const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const env=vm.createContext({URL,URLSearchParams,window:{}})
for(const key of ['social','papers','fieldstudy'])vm.runInContext(fs.readFileSync(__dirname+'/../scout-'+key+'.js','utf8'),env)
const S=vm.runInContext('ScoutFieldStudy',env)
const req='Find a scientist for a podcast. How do trees on city streets affect summer heat? I want a study that measured air temperature.'
const spec=S.plan(req)
assert(spec&&!spec.query.includes('podcast'))
const brief=S.adapt({ctx:{topic:req,dimensions:['podcast']}},req,false)
assert.equal(brief.ctx.fieldStudy,true)
assert.equal(brief.ctx.dimensions.join(), 'air temperature,street,tree,summer')
assert(!S.plan('Find a scientist who published an article about trees.'))
assert(!S.plan('Find a professor who measured air temperature in parks.'))
assert(!S.plan('Find a researcher who personally measured air temperature in parks.'))
assert(S.plan('帮我找一位在夏天测量行道树周围气温的研究者。'))
const method='We measured air temperature under trees in three streets during summer.'
const rec={doi:'10.1234/study',title:'Urban heat and shade',abstractText:method,pmid:'987',pubYear:'2022',
 authorList:{author:[{firstName:'Morgan',lastName:'River',authorId:{type:'ORCID',value:'0000-0000-0000-0001'}}]}}
assert.equal(S.qualify(rec,spec),method)
const river=S.plan('需要从实际河流采样监测淡水鱼类多样性的环境 DNA 研究者')
const lake=S.plan('Find a researcher who sampled lakes using environmental DNA to study amphibian diversity.')
const observed='We collected water samples from 20 sites in the river. We used environmental DNA to measure freshwater fish diversity.'
assert(S.qualify({...rec,abstractText:observed},river))
assert(S.qualify({...rec,abstractText:'We collected samples in two lakes. We used environmental DNA to measure amphibian diversity.'},lake))
for(const text of [
 observed.replace('river','estuary')+' We discussed how this applies to rivers.',
 observed.replace('collected','reviewed archived'),
 observed.replace('collected','did not collect'),
 observed.replace('freshwater fish','freshwater mussel'),
 observed.replace('used','plan to use'),
 observed.replace('river','lake')])
 assert(!S.qualify({...rec,abstractText:text},river),text)
const alternate=S.plan('Who has published a paper that measured water temperature in rivers during winter?')
assert(alternate&&S.qualify({...rec,abstractText:'We monitored water temperature in three rivers in winter.'},alternate))
for(const text of [
 'Air temperature is important. We measured surface temperature under street trees by satellite in summer.',
 'We simulated air temperature directly under street trees in summer. We measured soil moisture in autumn.',
 'We did not measure air temperature directly under street trees in summer.',
 'We measured air temperature in summer in parks. Streets with trees are a research priority.',
 'We measured air temperature on streets under trees in spring.',
 'We measured summer air temperature under trees in parks.',
 'Systematic review. We measured air temperature under street trees in summer.'])
 assert(!S.qualify({...rec,abstractText:text},spec),text)
assert(!S.qualify({...rec,isRetracted:'Y'},spec))
const work={id:'https://openalex.org/W12',title:rec.title,is_retracted:false,doi:'https://doi.org/'+rec.doi,publication_year:2022,
 authorships:[{author:{display_name:'Morgan River',id:'https://openalex.org/A1234',orcid:'https://orcid.org/0000-0000-0000-0001'}}]}
const provider={norm:s=>s.toLowerCase(),tool:(_,__,fn)=>fn(),get:async url=>({json:async()=>url.includes('europepmc')?{resultList:{result:[rec]}}:work})}
for(const change of [{id:'invalid'}, {is_retracted:true}, {doi:'10.1234/other'}, {title:'Other study'}, {publication_year:2021},
 {authorships:[{author:{display_name:'Morgan River',orcid:'https://orcid.org/0000-0000-0000-0002'}}]}, {authorships:[{author:{display_name:'River Morgan'}}]}])
 assert.equal(S.join(rec,{...work,...change},provider).length,0)
;(async()=>{
 const rows=await S.search(provider,brief)
 assert.equal(rows.length,1)
 assert.equal(rows[0].fieldstudy.proof.excerpt,method)
 assert.equal(rows[0].methods.records.length,2)
 assert.equal(rows[0].paperContact,undefined)
 assert.equal(brief.ctx.methodScan.checked,1)
 const contact='Lab for Experimental Science, University of Research. Electronic address: morgan@example.org.'
 rec.authorList.author[0].authorAffiliationDetailsList={authorAffiliation:[{affiliation:contact}]}
 const a=work.authorships[0]
 a.raw_affiliation_strings=[contact]
 assert(!S.corresponding(rows[0],rec,work,provider.norm))
 a.is_corresponding=true
 assert.equal(S.corresponding(rows[0],rec,work,provider.norm).email,'morgan@example.org')
 a.raw_affiliation_strings=[contact.replace('Research','Other')]
 assert(!S.corresponding(rows[0],rec,work,provider.norm))
 a.raw_affiliation_strings=[contact.replace('morgan','river')]
 assert(!S.corresponding(rows[0],rec,work,provider.norm))
 a.raw_affiliation_strings=[contact]
 work.authorships.push({raw_affiliation_strings:[contact]})
 assert(!S.corresponding(rows[0],rec,work,provider.norm))
 console.log('Field measurements, researcher byline, exclusions and abstract matching passed.')
})().catch(e=>{console.error(e);process.exitCode=1})

const relation=S.plan('我想请一位研究城市夜间照明对候鸟迁徙影响的论文作者来做分享。')
const light='We assessed the effect of light pollution on migrating birds in urban centers.'
assert(relation.relationship&&S.qualify({...rec,abstractText:light},relation))
for(const s of [light.replace('birds','insects'),light.replace('light pollution','heat'),light.replace('urban centers','forests')+' These effects are not limited to urban areas.',light.replace('We assessed','We propose to study')])
 assert(!S.qualify({...rec,abstractText:s},relation))
assert(!S.plan('谁研究了城市夜间照明对儿童睡眠质量的影响？请找论文作者'))
assert(S.qualify({...rec,title:'Diversity of riverine fish species.',abstractText:'We collected environmental DNA samples across 48 riverine sites. Our results showed freshwater fish diversity.'},river))
