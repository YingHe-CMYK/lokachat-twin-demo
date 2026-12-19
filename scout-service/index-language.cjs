// Input: the unzipped CC-CEDICT dictionary. See scout-language.NOTICE.md.
// This derivative is separate from the code and company records. Keep senses
// that occur in the public project vocabulary. Do not export query logs.
const fs=require('node:fs')
const index=require('../scout-projects.json')
const dictionary=fs.readFileSync(process.argv[2],'utf8')
const date=dictionary.match(/^#! date=([\d-]+)/m)?.[1]
if(!date||!dictionary.includes('creativecommons.org/licenses/by-sa/4.0'))throw Error('Check source')
const stop=new Set('also almost and any around back between both but can could day else each end etc even for from get give good have his her how into its know last lead like live lot long may more most much must new off old one only other out over part people person place real same see short some such take than them then there these they thing this those through time too top use user very want was way well what when where which who whom will with work year you your somebody someone oneself something kind type make made company market product help team find founder need including able often first second use create building developed particular modern generally example usually speak showing used that large small right left since others under set best known highest important often really different main many jobs often true less based become doing show put come chief head start sb sth formerly'.split(' '))
const lookup=Object.create(null)
const observed=w=>w.length>2&&!stop.has(w)&&Object.hasOwn(index.terms,w)&&index.terms[w].split('.').length<900
for(const line of dictionary.split(/\r?\n/)){
 const parts=line.match(/^(\S+) ([\u3400-\u9fff]{2,8}) \[.+?\] \/(.*)\/$/)
 if(!parts)continue
 const [,traditional,zh,senses]=parts
 const pool=[]
 for(const meaning of senses.split(/[;/]/).slice(0,5)){
  const value=meaning.replace(/\([^)]*\)/g,'').trim()
  if(!value||value.length>37||/[A-Z\u3400-\u9fff]|abbr\.|variant of|surname|classifier|phonetic|fig\.|archaic|literary/.test(value))continue
  const words=value.match(/[a-z]{3,}/g)||[]
  if(!words.length||words.length>4)continue
  const terms=words.filter(w=>observed(w)||observed(w+'s'))
  if(!terms.length||terms.length>3)continue
  for(const w of terms)if(!pool.includes(w))pool.push(w)
 }
 if(pool.length)for(const key of new Set([zh,traditional]))lookup[key]=[...new Set([...(lookup[key]||[]),...pool])].slice(0,6)
}
if(Object.keys(lookup).length<10000)throw Error('Unexpected vocabulary')
const data={date,source:'https://www.mdbg.net/chinese/dictionary?page=cc-cedict',copyright:'CC-CEDICT contributors · MDBG',license:'https://creativecommons.org/licenses/by-sa/4.0/',changes:'Selected Chinese headwords and English keyword senses, no examples or phonetic data',lookup}
fs.writeFileSync('scout-language.json',JSON.stringify(data)+'\n')
console.log(date,Object.keys(lookup).length,'headwords')
