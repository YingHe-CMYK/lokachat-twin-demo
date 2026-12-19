const fs=require('node:fs'),assert=require('node:assert/strict')
const read=k=>fs.readFileSync(__dirname+'/../scout-'+k+'.js','utf8')
const ScoutSocial=eval(read('social')+';ScoutSocial')
const c=eval(read('creator-search')+';ScoutCreatorSearch')
const p={name:'Jules Demo',login:'demo-user',id:10,html_url:'https://github.com/demo-user',type:'User'}
const r={html_url:p.html_url+'/demo',owner:p,description:'A self-hosted uptime monitor',created_at:'2023-03-14T00:00:00Z'}
const commit={author:p,parents:[],commit:{author:{date:'2023-03-01T12:00:00Z'}},sha:'b'.repeat(40),html_url:r.html_url+'/commit/'+'b'.repeat(40)}
const norm=s=>s.toLowerCase(),license='Copyright (c) 2023 Jules Demo'
assert.equal(c.credited(r,p,license,[commit],norm),commit.html_url)
for(const user of [{id:11},{login:'user'},{name:'Jo Demo'},{type:'Organization'}])assert(!c.credited(r,{...p,...user},license,[commit],norm))
for(const errors of [[],[commit,commit],[{...commit,parents:[{}]}],[{...commit,author:{...p,id:11}}],[{...commit,html_url:'https://github.com/team/demo'}]])assert(!c.credited(r,p,license,errors,norm))
assert(!c.credited(r,p,license+'\nCopyright (c) 2023 Jo Demo',[commit],norm))
const topic='谁开发了能通过 Discord 提醒我的开源自托管 HTTP 监控软件？'
const v=c.intent(topic)
assert.equal(v.route,'creator')
const desc='Monitor HTTP endpoints.\nNotifications via Discord.'
assert(c.match(r,v.needs,desc))
for(const bad of ['HTTP guide\nJoin our Discord','Monitor HTTP\n# Roadmap\nDiscord notifications','Monitor HTTP\nDiscord alerts coming soon'])assert(!c.match(r,v.needs,bad))
assert(!c.intent('Who is the founder of an open source self-hosted uptime monitor for HTTP?'))
console.log('PASS creator search · positive features, negative evidence, ownership, license and root commit')
