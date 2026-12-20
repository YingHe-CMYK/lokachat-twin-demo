// The LinkedIn export stays in this tab. No network, storage or email fields.
// Only a canonical member URL can establish a direct connection.
const ScoutConnections=(()=>{
 const invalid='Choose a LinkedIn Connections.csv or Profile.csv export.'
 let urls=new Set(),companies=new Map()
 function* rows(text){
  // Handle quoted fields, including multiline descriptions and escaped quotes.
  let row=[],value='',quoted=false,closed=false
  for(let i=0;i<=text.length;i++){
   const c=i===text.length?'\n':text[i]
   if(quoted){
    if(c!=='"')value+=c
    else if(text[i+1]==='"'){value+='"';i++}
    else{quoted=false;closed=true}
   }else if(c===','||c==='\r'||c==='\n'){
    row.push(value.trim())
    value='';closed=false
    if(row.length>256)throw Error(invalid)
    if(c!==','){
     if(row.some(Boolean))yield row
     row=[]
     if(c==='\r'&&text[i+1]==='\n')i++
    }
   }else if(c==='"'&&!value.trim()&&!closed)quoted=true
   else if(closed&&!/\s/.test(c))throw Error(invalid)
   else value+=c
  }
  if(quoted)throw Error(invalid)
 }
 const clean=value=>!value||value.includes('@')?'':value.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim()
 const key=value=>clean(value).normalize('NFKC').toLowerCase()
 function employer(value){
  const company=key(value)
  return !/[\p{L}\p{N}]/u.test(company)||/^(?:n\/?a|none|null|unknown|various|self[- ]employed|freelanc(?:e|er)|independent|self|unemployed|private|confidential|stealth(?: startup)?)$/.test(company)?'':company
 }
 function load(text){
  if(typeof text!=='string'||!text||text.length>12*1024*1024)throw Error(invalid)
  const next=new Set(),byCompany=new Map()
  let headers,profile=false,headline='',index=0
  for(const row of rows(text.replace(/^\uFEFF/,''))){
   if(!headers){
    // Connections exports may start with a "Notes" paragraph.
    if(++index>40)throw Error(invalid)
    const columns=row.map(key)
    const has=(...names)=>names.every(name=>columns.includes(name))
    profile=has('headline','industry')
    if(!profile&&!(has('first name','last name','company')&&(has('url')||has('profile url'))))continue
    headers=columns
    continue
   }
   if(row.length!==headers.length)throw Error(invalid)
   const get=name=>row[headers.indexOf(name)]
   if(profile){
    if(headline)throw Error(invalid)
    headline=[clean(get('headline')),clean(get('industry'))].filter(Boolean).join(' · ').slice(0,320)
    if(!headline)throw Error('Your profile needs a headline or industry.')
    continue
   }
   const url=PeopleScout.profileURL(get('url')||get('profile url'))
   if(!url||next.has(url))continue
   next.add(url)
   const company=employer(get('company')),first=clean(get('first name')),last=clean(get('last name'))
   if(!company||!first||!last)continue
   if(!byCompany.has(company))byCompany.set(company,[])
   byCompany.get(company).push(first+' '+last)
  }
  if(!headers)throw Error(invalid)
  if(profile&&headline)return {type:'profile',headline}
  if(!next.size)throw Error(profile?invalid:'No personal LinkedIn URLs found in this export.')
  // Commit only after a complete parse, so an invalid import cannot erase a good one.
  urls=next;companies=byCompany
  return {type:'connections',count:urls.size}
 }
 function match(linkedinUrl,company,name){
  if(urls.has(PeopleScout.profileURL(linkedinUrl)))return {direct:true,via:''}
  const candidates=companies.get(employer(company))||[]
  // A shared employer is only a possible route, never evidence of a mutual connection.
  return {direct:false,via:candidates.find(other=>key(other)!==key(name))||''}
 }
 function clear(){urls.clear();companies.clear()}
 return {load,match,clear,count:()=>urls.size}
})()
