'use strict'
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const env=vm.createContext({URL,URLSearchParams})
for(const f of ['social','cli'])vm.runInContext(fs.readFileSync(__dirname+'/../scout-'+f+'.js','utf8'),env)
const M=vm.runInContext('ScoutCli',env)
const q='我需要在很大的代码目录里快速搜正则表达式，默认跳过被 git 忽略的文件。找一位亲手开发过这种 Rust 命令行工具的人，附源码贡献和提问入口。'
const c=M.intent(q)
assert.equal(c.route,'cli')
assert.equal(c.lang,'Rust')
assert(!M.intent('找一位开发过 Python 命令行工具的人。'))
assert(!M.intent(q+'还需要获取本人邮箱。'))
assert(!M.intent(q+'只找能在 Windows 上运行的版本。'))
assert(M.intent('Find a developer who built a Rust CLI to search directories for regex patterns and skip git-ignored files.').direct)
assert.equal(M.intent('Who built a Go command-line tool with “adaptive compression” and “parallel uploads”?').direct,false)
const owner={login:'project-example',type:'Organization',id:71}
const r={id:45,name:'cli-example',full_name:'project-example/cli-example',owner,language:'Rust',private:false,has_issues:true,default_branch:'master',html_url:'https://github.com/project-example/cli-example'}
const raw='[![CI](https://example.org/ci)](https://example.org/project)\n\nA fast CLI that recursively searches a directory for regex patterns. By default, the tool respects .gitignore rules and skips hidden files.'
const note=M.documentation(raw,c)
assert(note)
for(const d of ['No source here.',raw.replace('By default','With a special flag'),raw.replace('respects','does not respect'),raw.replace('regex','string'),raw.replace('CLI','library'),raw.replace('fast','slow')])assert(!M.documentation(d,c))
const developer={id:98,login:'dev-example',html_url:'https://github.com/dev-example',type:'User'}
const make=(id,message)=>({sha:id.repeat(40),html_url:r.html_url+'/commit/'+id.repeat(40),repository:r,author:developer,parents:[{}],commit:{author:{name:'Alex Taylor'},message}})
const a=make('a','regex: implement multiline pattern matching')
const b=make('b','ignore: fix handling of nested gitignore rules')
const ok=M.verify(r,c,note,[a,b])[0]
assert(ok.cli.verified&&ok.cli.count===2&&ok.cli.issues===r.html_url+'/issues')
assert.equal(ok.github.source,a.html_url)
for(const change of [{fork:true},{private:true},{disabled:true},{archived:true},{has_issues:false},{default_branch:'../../evil'},{language:'Go'}])assert(!M.repo({...r,...change},c))
for(const bad of [a,{...a,sha:b.sha,html_url:b.html_url},make('c','docs: explain gitignore'),{...b,author:{...developer,type:'Bot'}},{...b,author:{...developer,id:11}},{...b,repository:{...r,id:22}},{...b,parents:[{},{}]},{...b,html_url:'https://github.com/other/example/commit/'+b.sha}])assert.equal(M.verify(r,c,note,[a,bad]).length,0)
assert.equal(M.verify(r,c,note,[make('c','grep-regex-0.1.14'),b]).length,0)
async function run(body,more,timeout=false){
 const visited=[]
 const o={tool:async(stage,label,fn,fallback)=>{try{return await fn()}catch{return fallback}},get:async u=>{
  const url=new URL(u)
  visited.push(url.pathname)
  if(url.hostname==='raw.githubusercontent.com'&&url.pathname==='/'+r.full_name+'/master/README.md'){
   if(timeout)throw Object.assign(Error('timeout'),{name:'TimeoutError'})
   return {text:async()=>body}
  }
  if(timeout&&url.pathname==='/repos/'+r.full_name+'/contents/README.md'&&url.searchParams.get('ref')==='master')return {text:async()=>body}
  assert.equal(url.hostname,'api.github.com')
  if(url.pathname==='/search/repositories')return {json:async()=>({items:[r]})}
  assert.equal(url.pathname,'/search/commits')
  const query=url.searchParams.get('q')
  assert(query.startsWith('repo:'+r.full_name+' '))
  if(more&&query.endsWith('gitignore'))throw Error('403')
  return {json:async()=>({items:query.endsWith('gitignore')?[b]:[a]})}
 }}
 const result=await M.search(o,{ctx:c})
 assert.equal(result.length,body===raw&&!more?1:0)
 assert.equal(c.cliScan.verified,result.length)
 assert.equal(visited.length,(body===raw?4:2)+Number(timeout))
}
;(async()=>{
 await run(raw,false)
 await run(raw,false,true)
 await run(raw,true)
 await run('A CLI tool for searching files.',false)
 console.log('PASS CLI discovery, explicit default behavior, two relevant public commits by a single author, Issues route, incomplete evidence and API throttling. Local fixtures only.')
})().catch(e=>{console.error(e);process.exitCode=1})
