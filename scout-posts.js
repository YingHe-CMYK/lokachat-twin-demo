// An account reference cannot establish recent activity. Require a dated
// status URL on the already-attributed handle, with the requested subject.
const ScoutPosts=(()=>{
 function period(input,now=new Date()){
  if(!/(?:\b(?:X|Twitter)\b|推特)/i.test(input)||!/(?:分享|发(?:帖|过|了|文)|发布|写过|推文|原帖|发推|发动态|原创|posted|tweet(?:ed|ing|s)?|posting|shared|sharing|published)/i.test(input))return ''
  const m=input.match(/(?:过去|最近|近|这|past |last )\s*(半[年]|一年|一个月|三个月|六个月|\d{1,3}\s*(?:年|个?月|天|days?|months?|years?))/i)
  if(!m)return ''
  const date=new Date(now),n=Number(m[1].match(/\d+/)?.[0])||(/半年|六/.test(m[1])?6:/三/.test(m[1])?3:1)
  if(n>366||n<1)return ''
  if(/天|day/i.test(m[1]))date.setUTCDate(date.getUTCDate()-n)
  else{
   const day=date.getUTCDate()
   date.setUTCDate(1)
   date.setUTCMonth(date.getUTCMonth()-n*(/^(?:一年|\d+年|\d+\s*year)/i.test(m[1])?12:1))
   const end=new Date(date);end.setUTCMonth(end.getUTCMonth()+1,0)
   date.setUTCDate(Math.min(day,end.getUTCDate()))
  }
  return date.toISOString().slice(0,10)
 }
 function recent(row,x,brief,since,today=new Date().toISOString().slice(0,10)){
  const id=row.url?.match(/^https:\/\/(?:www\.)?(?:twitter|x)\.com\/([a-z0-9_]{1,15})\/status\/([0-9]{15,22})(?:[?#].*)?$/i)
  if(!id||!x.social||x.accountConflict||x.social.handle.toLowerCase()!==id[1].toLowerCase()||row.url===x.social.source)return null
  const date=row.text?.match(/\bPublished Date:\s*(20\d\d-\d\d-\d\d)/)?.[1]
  if(!date||!Number.isFinite(Date.parse(date))||date<since||date>today||new Date(date).toISOString().slice(0,10)!==date)return null
  const text=row.text.split(/\bText:\s*/)[1]?.trim().slice(0,320)
  if(!text||!brief.ctx.dimensions.length||!brief.taskOK(text)||/\b(?:retweeted|reposted|RT @)|转发自|转推/.test(text))return null
  return {title:'X · @'+id[1]+' · '+date,url:'https://x.com/'+id[1]+'/status/'+id[2],excerpt:text.slice(0,100)}
 }
 return {period,recent}
})()
