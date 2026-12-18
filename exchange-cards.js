/* Compact, sourced research cards for the existing Twin conversation. */
(() => {
  const local = typeof location !== 'undefined'&&['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const exchange = local ? location.protocol+'//'+location.hostname+':4876' : 'https://loka-round-exchange.pages.dev';
  const usd = n => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:2}).format(n);
  const pct = n => new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(n)+'%';
  const prompts={revenue:'Trace the revenue',growth:'Read the growth evidence',renewal:'Check customer renewals',margin:'Review delivery costs'};
  function el(tag,cls,text){
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(text!=null)node.textContent=text;
    return node;
  }
  function safe(value){
    try{const u=new URL(value);return /^https?:$/.test(u.protocol)?u.href:'';}catch{return '';}
  }
  function publisher(href){
    try{const host=new URL(href).hostname.replace(/^www\./,'');return ({'ycombinator.com':'Y Combinator','sec.gov':'SEC filing','linkedin.com':'LinkedIn','x.com':'X'})[host]||host;}catch{return '';}
  }
  function date(value){
    const m=String(value||'').match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/);
    if(!m)return '';
    const parsed=new Date(Date.UTC(+m[1],+m[2]-1,+(m[3]||1)));
    return new Intl.DateTimeFormat('en-US',{month:'short',year:'numeric',...(m[3]?{day:'numeric'}:{}),timeZone:'UTC'}).format(parsed);
  }
  function guestId(storage) {
    const key='loka:exchange:research-guest:v1';
    try{
      const existing=storage?.getItem(key);
      if(existing&&/^guest:[a-z\d-]{36}$/i.test(existing))return existing;
    }catch{}
    const id='guest:'+crypto.randomUUID();
    try{storage?.setItem(key,id);}catch{}
    return id;
  }
  function material(p,kind){
    const cited=p.disclosure&&p.date;
    const mrr=cited&&Number.isFinite(p.mrr);
    let question,detail,label,value,href,when;
    if(kind==='revenue'){
      question='What supports '+p.name+'’s revenue?';
      detail=mrr?'Trace the reported figure to its original disclosure.':'See which revenue figures the public record establishes.';
      label='Reported MRR';value=mrr?usd(p.mrr):'Not disclosed';href=p.disclosure;when=p.date;
    }else if(kind==='growth'){
      question='How fast is '+p.name+' growing?';detail='Check the reported change, its measurement period and the original evidence.';
      label='Reported growth';value=cited&&Number.isFinite(p.growth)?pct(p.growth):'Not disclosed';href=p.disclosure;when=p.date;
    }else if(kind==='renewal'){
      question='Do '+p.name+' customers renew?';
      detail=p.renewal?'Inspect the published cohort and reporting period.':'Check whether the available evidence separates returning customers from new sales.';
      label='Customer renewal';value=p.renewal?pct(p.renewal.value):p.directoryOnly?'To investigate':'Not disclosed';href=p.renewal?.source;when=p.renewal?.date;
    }else{
      question='What does '+p.name+' keep after delivery?';detail='Review what remains after model usage and direct delivery labor.';
      label='Delivery margin';value=p.margin?pct(p.margin.value):p.directoryOnly?'To investigate':'Not disclosed';href=p.margin?.source;when=p.margin?.date;
    }
    return {question,detail,label,value,href:safe(href)||p.url,source:href?publisher(href):'Exchange profile',date:date(when)};
  }

  function describe(p,kind,market=false){
    const card=material(p,kind);
    if(market&&kind!=='growth'&&p.disclosure&&p.date&&Number.isFinite(p.mrr)){
      Object.assign(card,{label:'Reported MRR',value:usd(p.mrr),href:p.disclosure,source:publisher(p.disclosure),date:date(p.date)});
    }
    const isRevenueSource=(kind==='growth'||kind==='revenue'||(market&&card.label==='Reported MRR'));
    return {...card,id:p.id,name:p.name,basis:isRevenueSource?p.basis||'':'',kind,cta:prompts[kind]};
  }
  function renderDeck(cards,choose){
    const deck=el('div','xr-deck');deck.setAttribute('aria-label','Suggested research');
    for(const c of cards){
      const card=el('article','xr-card'),publisher=el('div','xr-card-publisher');
      const symbol=el('span','xr-card-logo',(c.name||'').trim().slice(0,1).toUpperCase());symbol.setAttribute('aria-hidden','true');
      const logo=el('img');logo.alt='';logo.referrerPolicy='no-referrer';logo.onload=()=>symbol.replaceChildren(logo);
      logo.onerror=()=>logo.remove();logo.src=exchange+'/company-icon/'+encodeURIComponent(c.id);
      publisher.append(symbol,el('strong','',c.name));
      const metric=el('div','xr-card-metric');metric.append(el('span','',c.label),el('strong','',c.value));
      card.append(publisher,el('h4','',c.question),metric,el('p','xr-card-details',c.detail));
      const url=safe(c.href);
      if(url){const link=el('a','xr-card-source',c.source+(c.date?' · '+c.date:''));link.href=url;link.target='_blank';link.rel='noopener noreferrer';
        if(c.basis){link.title=c.basis+' · '+link.textContent;link.setAttribute('aria-label',link.title);}
        card.append(link);
      }
      const b=el('button','xr-card-cta',c.cta);b.type='button';
      const arrow=el('span','','↗');arrow.setAttribute('aria-hidden','true');b.append(arrow);
      b.onclick=()=>choose({id:c.kind,project:c.id,label:c.question});card.append(b);deck.append(card);
    }
    return deck;
  }
  window.ExchangeResearchCards={describe,renderDeck,guestId};
})();