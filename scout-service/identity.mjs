// Read only the root listed on an existing public human record. No client
// supplied URLs, headers or redirects. The response never contains page text.
export function personRoute(item){
 const values=k=>[...new Set((item?.claims?.[k]||[]).filter(v=>v.rank!=='deprecated'&&!v.qualifiers?.P582)
  .map(v=>v.mainsnak?.datavalue?.value).filter(Boolean))]
 const sites=values('P856'),handles=values('P2002')
 if(!values('P31').some(v=>v.id==='Q5')||values('P570').length||sites.length!==1||handles.length!==1)return
 const name=item.labels?.en?.value,handle=handles[0]
 if(!/^[\p{L}’.'-]+(?: [\p{L}’.'-]+){1,4}$/u.test(name)||!/^[a-z\d_]{1,15}$/i.test(handle))return
 const match=String(sites[0]).match(/^https?:\/\/((?:[a-z\d-]+\.)+[a-z]{2,24})\/?$/i)
 return match?{name,handle,host:match[1].toLowerCase()}:null
}
export function checkPublicProfile(text,person){
 const normal=s=>s.toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim()
 const links=[...text.replace(/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,'').matchAll(/<a\s[^>]{0,1500}?\bhref\s*=\s*(["'])https?:\/\/(?:www\.)?(?:x|twitter)\.com\/([a-z\d_]{1,15})\/?(?:\?[^"'<>]{0,160})?\1/ig)]
 const handles=new Set(links.map(m=>m[2].toLowerCase()))
 const id=[...text.matchAll(/<title[^>]*>([^<>]{1,200})<\/title>|<h1[^>]*>([^<>]{1,200})<\/h1>|<img\s[^>]{0,480}?\balt\s*=\s*["']([^"'<>]{2,100})["']/ig)].map(m=>m[1]||m[2]||m[3])
 return id.some(n=>(' '+normal(n)+' ').includes(' '+normal(person.name)+' '))&&handles.size===1&&handles.has(person.handle.toLowerCase())
}
