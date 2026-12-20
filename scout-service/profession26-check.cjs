// node scout-service/profession26-check.cjs [path/to/people.jsonl]
// Public Exa sample is optional. The first 700 prompts are the development
// set. This measures intent parsing only, never live retrieval or precision.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const root=path.join(__dirname,'..')
const P=vm.runInNewContext(fs.readFileSync(path.join(root,'scout-profession.js'),'utf8')+';ScoutProfession',{URL})
const examples=[
 ['Find three senior software engineers in London','Senior Software Engineer','London'],
 ['SREs near NYC','SRE','NYC'],
 ['Paris head of marketing','Head of Marketing','Paris'],
 ['Sales team leads working in West Virginia','Sales Team Lead','West Virginia'],
 ['ML Engineers near Greater Boston Area','ML Engineer','Greater Boston'],
 ['Find a director of product management in the Netherlands','Director of Product Management','Netherlands'],
 ['Developer relations in Singapore','Developer Relations','Singapore'],
 ['Head of UX in CA','Head of UX','CA'],
 ['Director of sales in Greater New York','Director of Sales','Greater New York'],
 ['Trust & safety managers in Bogotá','Trust & Safety Manager','Bogotá'],
 ['Sydney product designers','Product Designer','Sydney'],
 ['UX researchers in London at biotech','UX Researcher','London'],
 ['Sales engineers covering South America','Sales Engineer','South America'],
 ['Find software engineers with 5+ years of experience in Berlin',null],
 ['Senior software engineer in Paris or London',null],
 ['Who maintains an open source tool for Boston hospitals?',null],
 ['Find developers in NLP',null],
 ['Find the person who onboarded the first buyers in Chicago',null],
 ['I am trying to launch a marketplace in New York',null],
 ['Find a developer in London with an X account',null],
 ['Find developers who built React in California',null],
 ['A seed investor in Munich',null],
 ['Show me the CTO of Acme in London',null],
 ['Find engineers in Berlin at Acme',null],
 ['A founder or a UX designer in Japan',null],
 ['Researchers in artificial intelligence',null]
]
for(const [text,title,region] of examples){
 const p=P.plan(text)
 if(!title){assert.equal(p,null,text);continue}
 assert.equal(p?.title,title,text)
 assert.equal(p?.region,region,text)
 assert.equal(P.brief(p,text).ctx.region,region,text)
}
assert.equal(P.plan(examples[0][0]).minimum,3)
const person={supported:true,name:'Ada Morgan',url:'https://profiles.example/ada',occupation:'Senior Machine Learning Engineer',place:'San Francisco, CA',headline:'Senior ML Engineer at Example',proof:{near:'Ada Morgan is a senior ML engineer at Example.',url:'https://other.example/speakers/ada',titleOK:true}}
const q='Find senior ML engineers in San Francisco',senior=P.plan(q),brief=P.brief(senior,q)
assert.equal(brief.roleOK('Senior Machine Learning Engineer - Example'),true)
assert.equal(brief.placeOK('SF, California'),true)
assert.equal(brief.placeOK('Formerly based in SF'),false)
assert.equal(brief.placeOK('I work with clients in San Francisco'),false)
assert.equal(P.brief(P.plan('Sales engineers covering South America'),'').placeOK('South America'),false)
assert.equal(P.brief(P.plan('Sales engineers covering South America'),'').placeOK('Covers South America'),true)
assert.equal(P.brief(P.plan('Data researchers in OR'),'').placeOK('Boston or Berlin'),false)
assert.equal(P.brief(P.plan('Content designers in York'),'').placeOK('New York City'),false)
assert.equal(P.brief(P.plan('UX designers in NYC'),'').placeOK('New York, NY'),true)
assert.equal(P.brief(P.plan('TAM in California'),'').roleOK('Tax Manager'),false)
assert.equal(P.brief(P.plan('UX designers in NYC'),'').roleOK('Head of UX Design'),false)
assert.equal(P.meets(senior,person),true)
const wrong=[
 {supported:false},{occupation:'Machine Learning Engineer'},{occupation:'Machine Learning Researcher'},
 {place:'London'},{place:'Previously based in San Francisco'},{place:'Serving San Francisco'},
 {place:'',headline:'Senior Machine Learning Engineer at San Francisco Labs'},
 {proof:{...person.proof,near:'Ada Morgan introduced Pat Jones, a Senior Machine Learning Engineer.'}},
 {proof:{...person.proof,near:'Ada Morgan was previously a senior ML engineer at Example.'}},
 {proof:{...person.proof,near:'Pat Morgan is a Senior Machine Learning Engineer.'}},
 {proof:{...person.proof,stale:true}},
 {proof:{...person.proof,url:'https://www.profiles.example/people/ada'}},
 {proof:{...person.proof,url:'https://other.example/jobs/machine-learning'}},
 {url:'https://profiles.example/company/example'},{conflict:true}
]
for(const v of wrong)assert.equal(P.meets(senior,{...person,...v}),false,JSON.stringify(v))
const experienced=P.plan('Senior ML engineers in SF with 5+ years of experience')
assert.equal(P.meets(experienced,person),false)
assert.equal(P.meets(experienced,{...person,about:'Seven hobbies. 15 years in teaching.'}),false)
assert.equal(P.meets(experienced,{...person,about:'Senior ML Engineer, 6 years of experience.'}),true)
assert.equal(P.meets(P.plan('Senior ML engineers in SF with SQL'),person),false)
assert.equal(P.meets(P.plan('Senior ML engineers in SF with SQL'),{...person,about:'Skilled in SQL.'}),true)
assert.equal(P.meets(P.plan('Senior ML engineers in SF at biotech'),person),false)
console.log(examples.length+' role requests and '+wrong.length+' counterexamples passed, plus territory, skill, experience and corroboration checks.')
if(process.argv[2]){
 const rows=fs.readFileSync(process.argv[2],'utf8').split(/\r?\n/).slice(0,700).map(s=>JSON.parse(s))
 assert.equal(rows.length,700)
 const counts={development:rows.length,parsed:0,title:0,region:0,both:0}
 for(const row of rows){
  const p=P.plan(row.text)
  if(!p)continue
  counts.parsed++
  const title=p.title.toLowerCase()===row.metadata.role_title.toLowerCase()
  const region=p.region.toLowerCase()===row.metadata.geo_name.toLowerCase()
  counts.title+=Number(title);counts.region+=Number(region);counts.both+=Number(title&&region)
 }
 console.log(counts)
}

// Re-run the full professional route with deterministic synthetic profiles.
// Verify that a real name at the right company and a topic keyword alone
// cannot override a wrong location, a different role or another speaker.
async function integration(){
 const scope=vm.createContext({URL,URLSearchParams,performance,AbortController,window:{}})
 for(const script of ['intent','social','profession','linkedin','net']){
  vm.runInContext(fs.readFileSync(path.join(root,'scout-'+script+'.js'),'utf8'),scope)
 }
 const [people,open]=vm.runInContext('[PeopleScout,OpenScout]',scope)
 const current='Technical Account Manager'
 const profiles=[
  ['Alice Lee',current,'New York, NY'],
  ['Jay Wang',current,'London'],
  ['Mark Lin','Tax Manager','New York, NY'],
  ['Sophie Park',current,'New York, NY'],
 ]
 const pages=profiles.map(([name,role,place],i)=>({
  title:name+' | LinkedIn',url:'https://www.linkedin.com/in/test-'+i,
  lines:['Highlights:',role+' at Example',place,'### '+role+' - Example (Current)'],
  text:name+' at Example '+role+' '+place
 }))
 const sources=profiles.map(([name],i)=>({
  title:'The team',url:'https://example.org/team/'+i,
  text:name+(i===3?' invited Chris Smith, ':' is a ')+current+' at Example.'
 }))
 const domain=u=>new URL(u).hostname
 const result=await people.search({b:open.signals('Find TAMs in NYC'),norm:open.norm,terms:open.terms,host:domain,root:domain,
  valid:u=>new URL(u).href,started:performance.now(),log:[],signal:new AbortController().signal,
  progress:()=>{},decide:async()=>({}),tool:async(lane,label,fn,fallback)=>fallback,exa:async lane=>lane==='people'?pages:lane==='work'?sources:[]})
 assert.equal(result.ctx.profession.title,'TAM')
 assert.equal(result.stats.confirmed,1)
 assert.equal(result.candidates.find(v=>v.confirmed).name,'Alice Lee')
 const alone=await people.search({b:open.signals('Find TAMs in NYC'),norm:open.norm,terms:open.terms,host:domain,root:domain,
  valid:u=>new URL(u).href,started:performance.now(),log:[],signal:new AbortController().signal,
  progress:()=>{},decide:async()=>({}),tool:async(lane,label,fn,fallback)=>fallback,exa:async lane=>lane==='people'?pages:[]})
 assert.equal(alone.stats.confirmed,0)
 assert.ok(alone.candidates.some(x=>x.name==='Alice Lee'&&x.profileOnly))
 console.log('1 of 4 synthetic professional profiles matched after cross-source checks.')
}
integration().catch(e=>{console.error(e);process.exitCode=1})
