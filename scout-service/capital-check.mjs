import assert from 'node:assert/strict'
import {library,identity,signed,capital,roster,thesis} from './capital.mjs'
const u='https://www.heavybit.com',org='Heavybit'
const index='- [Data Project]('+u+'/portfolio/data): SQL database'
const press='- [Heavybit Welcomes New Member: Data Project]('+u+'/press/data) (2025-01-28): New open source software'
const team='- [Anna Test]('+u+'/team/at): General Partner'
const faq='**Source:** '+u+'/faq\nOur typical initial check size is $100 in a Pre-Seed round.'
const doc=library(index,press,team,faq)
assert.equal(doc.entries.length,1)
assert(!library(index,press.replace('Data Project','Data Project Plus'),team,faq))
assert(!library(index,press,team.replace('General Partner','Former Partner'),faq))
assert(!library(index,press,team,faq.replace('heavybit','fake')))
const bio='# Anna Test\n**Position:** General Partner\n**Organization:** '+org+'\n**Source:** '+u+'/team/at\n**Links:** [X](https://twitter.com/annatest)\n[X](https://twitter.com/different)'
const article='# Heavybit Welcomes New Member: Data Project\n**Authors:** Anna Test\n**Published:** 2025-01-28\n**Source:** '+u+'/press/data\nWe have not confirmed an investment.'
const entry=signed(doc.entries[0],doc.staff,article)
assert.equal(entry.partner.name,'Anna Test')
assert(!entry.round)
assert(!signed(entry,doc.staff,article.replace('Anna Test','Anna Tester')))
assert(!signed(entry,doc.staff,article.replace('2025','2024')))
assert(!signed(entry,doc.staff,article.replace('Project','Project Plus')))
assert.equal(identity(entry.partner,bio).x,'annatest')
assert(!identity(entry.partner,bio.replace('Anna Test','Annie Test')))
assert(!identity(entry.partner,bio.replace('General Partner','Advisor')))
const html='<a class="team-member-card mb-8" href="https://lowercarbon.com/team/sam-sun/"><h3>Sam Sun</h3>Partner</a>'
const [sam]=roster(html)
const line='Sam Sun is a Partner at Lowercarbon Capital and leads carbon removal. His expertise includes direct air capture.'
assert(thesis(sam,line,['direct air capture']))
assert(!thesis(sam,line.replace('includes','does not include'),['direct air capture']))
assert(!thesis(sam,line.replace('Sam Sun','Tom Sun'),['direct air capture']))
assert(!roster(html.replace('lowercarbon.com','example.net')).length)
for(const bad of [{feed:'https://example.com',terms:['ai']},{feed:'climate',terms:['../page']},{feed:'software',terms:[]}]){
 assert.equal(await capital(bad,()=>assert.fail()),null)
}
console.log('PASS firm, partner, author, company and stage boundaries, unrelated social links and forbidden inputs')
