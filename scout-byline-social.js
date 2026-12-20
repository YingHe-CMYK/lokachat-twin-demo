// Resolve explicit public profile credits in articles, interview transcripts
// and staff bios. This has no network access and never generates a username.
const ScoutBylineSocial=(()=>{
 const clean=s=>String(s||'').replace(/\s+/g,' ').trim()
 const quote=s=>s.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&')
 const slug=s=>String(s||'').match(/^https:\/\/(?:[a-z]+\.)?linkedin\.com\/in\/([\w%-]+)\/?(?:[?#].*)?$/i)?.[1]?.toLowerCase()
 const role='(?:co ?founder|founder|ceo|cfo|coo|cto|cmo|chief (?:financial|technology|executive|operating) officer|director|president|partner|engineer|researcher|professor|author|editor|designer|developer|scientist|head of (?:product|growth|operations|engineering))'
 const token=/(?:^|[\s:([“"'])(@([A-Za-z0-9_]{1,15})|(?:https?:\/\/)?(?:www\.|mobile\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/?)(?=$|[\s)\]”"'|,;!?。]|[.#](?:\s|$))/gi
 const channel='(?:Twitter|X)(?:\\s*\\((?:formerly )?(?:Twitter|X)\\))?(?: (?:account|handle|profile))?'
 function resolve(o,person,pages,onConflict){
  if(!person||person.conflict||person.accountConflict||person.confirmed===false||person.eligible===false||!Array.isArray(pages))return
  const name=clean(person.name),org=clean(person.org).replace(/\.(?:com|io|org|ai|net)$/i,'')
  if(!ScoutSocial.full(name)||name.length>90||org.length<2||org.length>90)return
  const compact=s=>o.norm(s).replace(/ /g,'')
  const n=quote(o.norm(name)),c=quote(o.norm(org)),company=compact(org),known=slug(person.li)
  if(!n||!c||company.length<2)return
  const position='(?:(?:is|as|the|a|an|was|former|who|s) ){0,4}'+role+'(?: and '+role+')?'
  // The person and employer must be credited together. An organisation listed
  // as a sponsor or another guest's affiliation cannot license a profile link.
  const credit=new RegExp(' (?:'+n+' (?:'+position+' )?(?:of |at |for )?'+c+'|'+c+' (?:s )?'+position+' '+n+'|'+n+' (?:co )?founded '+c+') ')
  const team=new RegExp(' '+n+' '+position+' ')
  const otherRole=new RegExp(' '+n+' '+position+' (?:of|at|for) (?!'+c+' )','u')
  const endsWithCredit=new RegExp(credit.source+'$')
  const endsWithTeam=new RegExp(team.source+'$')
  const stripChannel=new RegExp('[ |·•:–—-]*'+channel+'[ :–—(-]*$','i')
  const channelLabel=new RegExp(channel+'[: (]*$','i')
  const boundary='(?<![\\p{L}\\p{N}_])',full=boundary+quote(name),first=quote(name.split(' ')[0])
  const titled=new RegExp(full+'(?![\\p{L}\\p{N}_])','iu')
  const label=new RegExp(full+"(?:[’']s)?[,:|·•—–( -]*(?:(?:on|at) )?"+channel+'(?: is| at)?[\\s:([—–-]*$','iu')
  const givenLabel=new RegExp(boundary+first+"(?:[’']s)? on "+channel+'[: (]*$','iu')
  const byline=new RegExp('(?:^|\\b)(?:by|author:|written by) '+full+'(?![\\p{L}\\p{N}_])','iu')
  const writtenSelf=new RegExp('(?:^|[.!?…] )(?:[Yy]ou can )?(?:find|follow|reach) me on '+channel+'(?: at)?[: (]*$','iu')
  const notGuest=new RegExp('\\b(?:host|moderator|interviewer|sponsor)(?:ed)?(?: by)?[: ,–-]+'+first+'\\b[^.!?]{0,55}$','iu')
  const direct=new RegExp(full+'[,:|·•—–( -]+$','iu')
  const paired=new RegExp(full+"[ :|·•–-]*LinkedIn[ :–-]+(https://(?:[a-z]+\\.)?linkedin\\.com/in/[\\w%-]+/?)[ |·•,–-]+"+channel+'[ :–-]*$','iu')
  const self='\\s*:\\s*(?:(?:yes|sure|well)[,.!] )?(?:my (?:personal )?'+channel+'(?: is|[ :])|(?:you can )?(?:find|follow|reach) me on '+channel+'(?: at)?)[: (]*$'
  const namedSpeaker=new RegExp(full+self,'iu'),givenSpeaker=new RegExp(boundary+first+self,'iu')
  const sameFirst=new RegExp(boundary+first+' (\\p{Lu}[\\p{L}’\\x27.-]+)\\s*:', 'u')
  const ballots=new Map()
  for(const p of pages){
   const url=o.valid(p?.url)
   if(!url||ScoutSocial.mirror(url))continue
   const host=o.root(url),title=clean(p.title),text=clean(p.text).slice(0,30000)
   if(!host||/^(?:x|twitter|contactout|signalhire|rocketreach|zoominfo|exa)\./i.test(host)||/phone number|email finder|email address|contact info/i.test(title))continue
   const site=compact(host.split('.')[0])===company
   const normalized=s=>' '+o.norm(s.replace(/â€™/g,'’').replace(token,' ').replace(/\((?:Twitter|X)\s*:?\s*\)/ig,' '))+' '
   const attributed=s=>credit.test(s)||site&&team.test(s)
   const heading=normalized(title),body=normalized(text)
   if((!attributed(heading)&&!attributed(body))||otherRole.test(body)||otherRole.test(heading))continue
   const nameInTitle=titled.test(title)
   const repeated=sameFirst.test((title+' '+text).replaceAll(name+':',''))
   const author=byline.test(text.slice(0,450))||o.norm(p.author||'')===n
   const fingerprint=o.norm(text.slice(0,650).replace(/^Title:.*? Highlights: /,'')).slice(0,350)
   for(const m of text.matchAll(token)){
    const handle=(m[2]||m[3]).toLowerCase(),key=compact(handle)
    if(!key||!ScoutSocial.xAccount('https://x.com/'+handle)||key.includes(company)||/^(?:team|support|help|official)_|(?:official|team|updates|careers|jobs|news|support|press)$/i.test(handle))continue
    const index=m.index+m[0].length-m[1].length
    const before=text.slice(Math.max(0,index-220),index).replace(/\[(Twitter|X)\]\($/i,'$1').trimEnd()
    const pair=before.match(paired)
    if(pair&&known&&slug(pair[1])!==known)continue
    if(notGuest.test(before))continue
    const firstCredit=nameInTitle&&!repeated&&givenLabel.test(before)
    const speaker=namedSpeaker.test(before)||nameInTitle&&!repeated&&givenSpeaker.test(before)
    const signed=author&&writtenSelf.test(before)&&titled.test(before)&&!/\b(?:interview|transcript|panel|moderator|speaker|guest|host|quote|says|said)\b/i.test(title+' '+before)
    const exactLabel=label.test(before)
    const bio=normalized(before.replace(stripChannel,''))
    const namedBio=(site||nameInTitle)&&endsWithCredit.test(bio)||site&&endsWithTeam.test(bio)
    const marked=channelLabel.test(before)
    // An unattributed @mention can belong to any network. The byline alone
    // is insufficient unless it points to an actual profile URL.
    if(!speaker&&!signed&&!firstCredit&&!pair&&!exactLabel&&!(m[3]&&direct.test(before))&&!(namedBio&&(m[3]||marked)))continue
    const strong=speaker||signed||!!(pair&&known)||namedBio&&site||
     (exactLabel||m[3]&&direct.test(before))&&key===compact(name)&&(nameInTitle||site)
    const excerpt=text.slice(Math.max(0,index-168),index+m[1].length)
    if(!ballots.has(handle))ballots.set(handle,[])
    ballots.get(handle).push({host,strong,fingerprint,url,title:title.slice(0,130)||host,excerpt})
   }
  }
  if(ballots.size!==1){if(ballots.size>1)onConflict?.();return}
  const [[handle,votes]]=ballots
  votes.sort((a,b)=>Number(b.strong)-Number(a.strong))
  const best=votes[0],second=votes.find(v=>v.host!==best.host&&v.fingerprint!==best.fingerprint)
  if(!best.strong&&!second)return
  if(person.social?.handle&&handle!==person.social.handle.toLowerCase()){onConflict?.();return}
  const evidence=[best,second].filter(Boolean).map(({url,title,excerpt})=>({url,title,excerpt}))
  return {social:{url:'https://x.com/'+handle,handle,source:best.url},evidence}
 }
 return {resolve}
})()
