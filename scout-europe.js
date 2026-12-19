// Find corresponding authors from public publication records. The caller passes
// only topical keywords, never an invitation, contact name or message body.
(() => {
  'use strict'
  const norm = value => String(value || '').normalize('NFKD').replace(/\p{M}/gu,'')
    .toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
  const doi = value => String(value || '').toLowerCase().replace(/^https?:\/\/(?:dx\.)?doi\.org\//,'')
  const words = text => ' ' + norm(text) + ' '
  const addresses = text => [...new Set((String(text).match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b/gi) || []).map(s => s.toLowerCase()))]
  async function get(url, signal) {
    const timer = AbortSignal.timeout(18000)
    const r = await fetch(url, {signal:signal ? AbortSignal.any([signal,timer]) : timer, credentials:'omit',referrerPolicy:'no-referrer'})
    if (!r.ok) throw Error('Publication lookup HTTP '+r.status)
    return r.json()
  }
  // Reject addresses linked to more than one author and entries that give
  // several addresses on one author. Never construct an address from a name.
  function unique(rows) {
    const counts = new Map()
    for (const row of rows) {
      row.emails = addresses(row.aff.join(' '))
      for (const email of row.emails) counts.set(email,1+(counts.get(email)||0))
    }
    return rows.filter(x=>x.emails.length===1 && counts.get(x.emails[0])===1 &&
      !/^(?:contact|research|admin|info|support|editor|office|team|correspondence|noreply|no-reply)@/.test(x.emails[0]))
  }
  function prepare(rec,terms) {
    if (!/^10\.\d{4,9}\/[a-z0-9._;()/-]+$/i.test(rec.doi||'') || !rec.title || rec.isRetracted==='Y' || /^(?:retract|correction\s*:|erratum|corrigendum|author correction)/i.test(rec.title)) return null
    const url=/^\d+$/.test(rec.pmid) ? 'https://pubmed.ncbi.nlm.nih.gov/'+rec.pmid+'/' :
      /^PMC\d+$/.test(rec.pmcid) ? 'https://pmc.ncbi.nlm.nih.gov/articles/'+rec.pmcid+'/' : ''
    if (!url) return null
    const primary = unique((rec.authorList?.author||[]).map(a=>({
      name:[a.firstName,a.lastName].filter(Boolean).join(' '), first:a.firstName, last:a.lastName,
      aff:(a.authorAffiliationDetailsList?.authorAffiliation||[]).map(x=>x.affiliation||'')
    }))).filter(a=>a.first && a.last && norm(a.first).length>1)
    if (!primary.length) return null
    const title=words(rec.title), full=words(rec.title+' '+(rec.abstractText||''))
    const hits=terms.filter(t=>full.includes(' '+t+' ')).length
    if (hits<Math.ceil(terms.length*.75)) return null
    const score=Number(((.7*hits+.3*terms.filter(t=>title.includes(' '+t+' ')).length)/terms.length).toFixed(3))
    return {rec,url,primary,score}
  }
  function join(candidate,work) {
    const {rec,url,primary,score}=candidate
    if (work.is_retracted || norm(work.title)!==norm(rec.title) || doi(work.doi)!==doi(rec.doi) ||
        !/^https:\/\/openalex\.org\/W\d+$/.test(work.id)) return []
    const authors=work.authorships||[]
    const verified=unique(authors.map(a=>({a,aff:a.raw_affiliation_strings||[]})))
    const out=[]
    for (const p of primary) {
      const email=p.emails[0]
      const same=verified.filter(x=>x.emails[0]===email && x.a.is_corresponding===true &&
        norm(x.a.author?.display_name)===norm(p.name))
      if (same.length!==1) continue
      const a=same[0].a
      const affiliation=(a.institutions||[]).slice().sort((a,b)=>Number(b.type==='education')-Number(a.type==='education')).map(i=>i.display_name).find(i=>
        norm(i).length>5 && p.aff.some(s=>s.toLowerCase().includes(email) && words(s).includes(words(i))))
      if (!affiliation) continue
      out.push({name:p.name,affiliation,email,title:rec.title,url,proof:work.id,score})
    }
    return out
  }
  // Reuse the independent author/affiliation check for a paper discovered by
  // Crossref. Only the public DOI leaves this tab in this follow-up request.
  window.paperCorrespondents=async function(work,load) {
    const id=doi(work.doi)
    if(!/^10\.\d{4,9}\/[a-z0-9._;()/-]+$/i.test(id)||work.is_retracted!==false)return []
    const params=new URLSearchParams({query:'DOI:"'+id+'"',format:'json',resultType:'core',pageSize:2})
    const data=await (await load('https://www.ebi.ac.uk/europepmc/webservices/rest/search?'+params,{},10500)).json()
    const rows=(data.resultList?.result||[]).filter(row=>doi(row.doi)===id)
    if(rows.length!==1)return []
    const candidate=prepare(rows[0],norm(work.title).split(' ').filter(Boolean).slice(0,10))
    return candidate?join(candidate,work):[]
  }
  window.findCorrespondents=async function(topic,signal) {
    const raw=String(topic||'').trim()
    if (!raw || raw.length>120 || /[@:\n\r/]/.test(raw)) return []
    const terms=[...new Set(norm(raw).split(' ').filter(x=>x.length>1&&!/^(the|with|for|and|from|to|in|on|of|an|or|who|find|researchers?|experts?)$/.test(x)))]
    if (!terms.length || terms.length>10) return []
    const phrases=raw.match(/"[^"]+"|[a-z0-9-]+/gi)||[]
    const parts=phrases.filter(x=>norm(x).split(' ').some(k=>terms.includes(k))).map(x=>x.replace(/[^a-z0-9 -]/gi,'').trim()).filter(Boolean)
    const query=parts.map(t=>'TITLE_ABS:"'+t+'"').join(' AND ')+' AND OPEN_ACCESS:y'
    const data=await get('https://www.ebi.ac.uk/europepmc/webservices/rest/search?query='+encodeURIComponent(query)+'&resultType=core&pageSize=3&format=json',signal)
    const papers=(data.resultList?.result||[]).map(r=>prepare(r,terms)).filter(Boolean).sort((a,b)=>b.score-a.score).slice(0,4)
    if (!papers.length) return []
    const attempts=await Promise.allSettled(papers.map(async x=>
      join(x,await get('https://api.openalex.org/works/https://doi.org/'+encodeURI(x.rec.doi),signal))))
    signal?.throwIfAborted()
    if (attempts.every(x=>x.status==='rejected')) throw attempts[0].reason
    const found=attempts.flatMap(x=>x.status==='fulfilled'?x.value:[])
    const kept=[]
    for (const c of found) {
      if (found.some(other=>other.email===c.email && norm(other.name)!==norm(c.name))) continue
      if (!kept.some(other=>other.email===c.email || norm(other.name)===norm(c.name))) kept.push(c)
    }
    return kept.slice(0,2)
  }
})()
