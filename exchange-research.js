/* The Exchange contributes public company records to the owner's existing Twin chat. */
(() => {
  const isLocal = typeof location !== 'undefined' && ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const origin = isLocal ? location.protocol+'//'+location.hostname+':4876' : 'https://loka-round-exchange.pages.dev';
  const domain = /^(?=.{1,253}$)(?:(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}|id\d{8,12})$/;
  const urlFor = id => origin + '/#company/' + encodeURIComponent(id);
  const validId = value => domain.test(value || '');
  function source(value) {
    try { const u = new URL(value); return /^https?:$/.test(u.protocol) ? u.href : ''; } catch { return ''; }
  }
  function request(href) {
    const p = new URL(href).searchParams;
    const action = p.get('action');
    if (!['chat', 'research'].includes(action)) return null;
    const id = (p.get('company') || '').trim().toLowerCase();
    return {action, id: validId(id) ? id : ''};
  }
  const money = n => new Intl.NumberFormat('en-US', {style:'currency', currency:'USD', maximumFractionDigits:2, minimumFractionDigits:0}).format(n);
  const chip = (id, label, hint, project) => ({id, label, hint, project});
  const chips = {
    revenue: ['Trace the revenue', 'Read the disclosure and its date'],
    renewal: ['Check customer renewals', 'Separate repeat business from new sales'],
    margin: ['Review delivery margin', 'Check model and delivery costs'],
    growth: ['Read the growth evidence', 'Find the period behind the change'],
    ask: ['Prepare a founder question', 'Turn the evidence gap into a request'],
    valuation: ['Check the valuation', 'See what the public evidence supports'],
    browse: ['Explore more projects', 'Return to the Exchange directory'],
    leaders: ['Start with disclosed revenue', 'See projects with dated revenue evidence'],
    movers: ['Find growth disclosures', 'See projects with a reported change']
  };
  const picks = (ids, project) => ids.map(id => chip(id, ...chips[id], project?.id));
  function topic(text) {
    const s = text.trim().toLowerCase();
    if (/founder question|ask (?:the |a |its |their )?(?:founder|team)|what (?:would|should|can) (?:i|we) ask|contact|follow.?up|next step|下一步|问.{0,4}(创始人|团队)|联系/.test(s)) return 'ask';
    if (/renew|retention|retained|repeat|churn|cohort|留存|续费|复购|流失/.test(s)) return 'renewal';
    if (/margin|delivery cost|profit|inference cost|model cost|cost of|毛利|模型成本|交付成本/.test(s)) return 'margin';
    if (/valuat|fair value|worth|估值/.test(s)) return 'valuation';
    if (/growth|grow|trend|month.over.month|\bmom\b|增长|增速|趋势|环比/.test(s)) return 'growth';
    if (/revenue|\bmrr\b|source|evidence|cash flow|receipts|收入|依据|来源|回款|证据/.test(s)) return 'revenue';
    if (/other (companies|projects)|more projects|browse|leaderboard|list projects|排行榜|其他项目|更多项目/.test(s)) return 'browse';
    if (/what (do(es)?|is) |business|product|overview|介绍|做什么/.test(s)) return 'overview';
    return '';
  }
  function catalogProject(p, originLabel) {
    return {id:p.key, name:p.name, summary:p.summary, category:p.category, mrr:p.disclosureDate&&source(p.disclosureUrl)?p.mrr:null, growth:p.disclosureDate&&source(p.disclosureUrl)?p.growth:null,
      period:p.growthPeriod, basis:p.metricBasis, date:p.disclosureDate, disclosure:source(p.disclosureUrl),
      website:source(p.officialUrl), url:urlFor(p.key), originLabel};
  }
  const percentage = n => new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(n) + '%';
  const focusName = {renewal:'customer renewals', margin:'delivery margin', revenue:'reported revenue', growth:'growth', valuation:'valuation'};
  const founderQuestions = {
    renewal:'How many paying customers were due to renew last period, and how many renewed?',
    margin:'For the same reporting period, what were revenue and total direct delivery costs, including model usage and delivery labor?',
    growth:'What were the month-end MRR balances for the last two consecutive months, measured on the same basis?',
    revenue:'What was recurring revenue at the last month-end, and can you share the corresponding subscription export?',
    valuation:'Which dated round or comparable transaction supports the proposed price?'
  };
  function reportedDate(value){
    const match=String(value||'').match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/);
    if(!match)return '';
    return new Intl.DateTimeFormat('en-US',{year:'numeric',month:'long',...(match[3]?{day:'numeric'}:{}),timeZone:'UTC'}).format(new Date(Date.UTC(+match[1],+match[2]-1,+(match[3]||1))));
  }
  function contactLink(id){
    if(!validId(id))return null;
    const contact=new URL(location.href);contact.search='';contact.hash='';
    contact.searchParams.set('action','contact');contact.searchParams.set('company',id);
    return {label:'Open founder contact in Twin',href:contact.href};
  }
  const copyVersion=2;
  function reply(p,intent,focus='revenue'){
    const date=reportedDate(p.date);
    const mrr=Number.isFinite(p.mrr)?money(p.mrr):'';
    const dated=date?' in '+date:'';
    const disclosure=p.disclosure?{label:'Revenue disclosure'+(date?' · '+date:''),href:p.disclosure}:null;
    const listing={label:'Exchange profile',href:p.url};
    let body=[], links=[], missing=false;
    if(intent==='overview'){
      if(p.summary)body.push(p.summary);
      if(mrr)body.push((p.basis||'Reported MRR')+(p.date?' ('+p.date+')':'')+' · '+mrr+' per month.');
      links=[disclosure,listing];
    }else if(intent==='revenue'){
      missing=!mrr;
      body=[mrr?p.name+' reported '+mrr+' in monthly recurring revenue'+dated+'.':p.name+'’s public record does not list monthly recurring revenue. Ask for the latest month-end MRR and the subscription export that supports it.'];
      links=[disclosure||listing];
    }else if(intent==='renewal'||intent==='margin'){
      const metric=p[intent],renew=intent==='renewal';
      const subject=renew?'customer renewal rate':'gross margin after delivery costs';
      if(metric&&Number.isFinite(metric.value)&&source(metric.source)){
        const when=reportedDate(metric.date);
        body=[p.name+' reported a '+percentage(metric.value)+' '+subject+(when?' for '+when:'')+'.'+(metric.definition?' '+metric.definition:'')];
        links=[{label:'Operating disclosure'+(when?' · '+when:''),href:source(metric.source)}];
      }else{
        missing=true;
        const gap=p.directoryOnly?'The available directory entry for '+p.name+' does not show '+subject+'.':p.name+'’s public record does not disclose '+(renew?'a renewal rate':'a gross margin after delivery costs')+'.';
        const disclosed=mrr?' Its '+(date?date+' ':'')+'disclosure reports '+mrr+' MRR.':'';
        const request=renew?' To calculate renewal, ask how many customers were due to renew last period and how many renewed.':' To calculate margin, ask for revenue and direct delivery costs for the same period, including model usage and delivery labor.';
        body=[gap+disclosed+request];links=[mrr&&disclosure?disclosure:listing];
      }
    }else if(intent==='growth'){
      missing=!Number.isFinite(p.growth);
      if(!missing)body=[p.name+' reported '+percentage(p.growth)+' growth'+(p.period?' over '+p.period:'')+dated+'.'];
      else{
        const observations=(p.history||[]).slice(0,2);
        const points=observations.map(row=>money(row.amount)+' in '+(reportedDate(row.period)||row.period));
        body=[p.name+'’s public record does not give a growth rate.'+(points.length?' It reports MRR of '+points.join(' and ')+'.':'')+' Ask for two consecutive month-end MRR balances on the same basis.'];
        links=observations.map(row=>({label:'MRR disclosure · '+row.period,href:row.source}));
      }
      if(!links.length)links=[disclosure||listing];
    }else if(intent==='valuation'){
      missing=!Number.isFinite(p.valuation);
      body=[missing?p.name+'’s public record does not establish a transaction price. Ask which dated financing or comparable transaction supports the proposed valuation.':'The Exchange lists a base estimate of '+money(p.valuation)+' for '+p.name+'.'];
      links=[listing];
    }else{
      body=['For '+p.name+'’s founders: “'+(founderQuestions[focus]||founderQuestions.revenue)+'”'];
    }
    if(missing||intent==='ask')links.push(contactLink(p.id));
    const cards=intent==='overview'&&window.ExchangeResearchCards?['revenue','renewal','margin'].map(kind=>window.ExchangeResearchCards.describe(p,kind)):undefined;
    return {title:intent==='overview'?p.name:p.name+' · '+(focusName[intent]||'founder follow-up'),body,links:links.filter(Boolean),actions:[],tag:p.originLabel,researchCards:cards,deckScope:intent==='overview'?{kind:'company',id:p.id}:undefined,compact:intent!=='overview',intent,copyVersion};
  }

  function isPersonalTurn(text) {
    return /(?:my (?:twin|memory|profile|contacts|sources)|about me|my (?:notes|journal|experience|childhood)|upload|teach you|train my|我的(?:分身|记忆|资料|联系人)|上传|我过去的|教你)/i.test(text);
  }
  function matchProject(text, projects) {
    const needle = text.toLowerCase();
    // Match whole tokens so names such as “AI” cannot capture a different company.
    return [...projects].sort((a,b)=>b.name.length-a.name.length).find(p => [p.name,p.key].some(v=>{
      const key=v?.trim().toLowerCase();
      if(!key || key.length<3) return false;
      const i=needle.indexOf(key);
      return i>=0 && !/[a-z0-9]/.test(needle[i-1]||'') && !/[a-z0-9]/.test(needle[i+key.length]||'');
    }));
  }
  function catalogView(dir, intent) {
    let projects = dir.projects.filter(p => p.sourceKind==='exchange' && validId(p.key));
    const label = dir.origin==='snapshot'?'Directory snapshot · '+dir.snapshotDate:'Round Exchange · public directory';
    if(intent==='leaders') projects=projects.filter(p=>Number.isFinite(p.mrr)&&p.disclosureUrl&&p.disclosureDate).sort((a,b)=>b.mrr-a.mrr);
    else if(intent==='movers') projects=projects.filter(p=>Number.isFinite(p.growth)&&p.disclosureUrl&&p.disclosureDate).sort((a,b)=>b.growth-a.growth);
    else {
      const disclosed=projects.filter(p=>p.disclosureUrl&&p.disclosureDate);
      const revenue=disclosed.filter(p=>Number.isFinite(p.mrr)).sort((a,b)=>b.mrr-a.mrr);
      const growth=disclosed.filter(p=>Number.isFinite(p.growth)).sort((a,b)=>b.growth-a.growth);
      projects=[...new Map([revenue[0],growth[0],...revenue,...disclosed,...projects].filter(Boolean).map(p=>[p.key,p])).values()];
    }
    const shown=projects.slice(0,3);
    const recommendations=shown.map(p=>{
      let fact=p.category;
      if(intent==='movers'||(intent==='browse'&&Number.isFinite(p.growth)))fact=percentage(p.growth)+' reported growth';
      else if(Number.isFinite(p.mrr))fact=money(p.mrr)+' MRR';
      return chip('project',p.name,fact+(p.disclosureDate?' · '+p.disclosureDate:''),p.key);
    });
    const title=intent==='leaders'?'Disclosed monthly revenue':intent==='movers'?'Reported growth':'What would you like to research?';
    const body=shown.length?[]:['The loaded directory has no dated '+(intent==='leaders'?'MRR':'growth')+' figures with source links.'];
    const researchCards=window.ExchangeResearchCards?shown.map((row,i)=>{
      const kind=intent==='movers'?'growth':intent==='leaders'||i===0?'revenue':i===1&&Number.isFinite(row.growth)?'growth':'renewal';
      return window.ExchangeResearchCards.describe({...catalogProject(row,label),directoryOnly:true},kind,true);
    }):undefined;
    return {title,body,tag:label,links:[{label:'Open Round Exchange',href:origin+'/#new-projects'}],actions:recommendations,secondary:shown.length?[]:picks(['browse']),researchCards,deckScope:{kind:'market'},copyVersion};
  }

  function projectRecord(response, id) {
    const p = response?.project;
    if(!p || p.domain!==id || !validId(id) || !p.name) throw new Error('Invalid company record');
    const entries = Array.isArray(response.operating) ? response.operating : [];
    const history = (Array.isArray(response.history)?response.history:[]).filter(row=>Number.isFinite(row.amount)&&row.period&&source(row.source)).sort((a,b)=>String(b.period).localeCompare(String(a.period)));
    const result = {id, name:p.name, summary:p.description, category:p.category, date:p.metric_date, mrr:Number.isFinite(p.mrr)&&p.metric_date&&source(p.metric_source)?p.mrr:null,
      growth:Number.isFinite(p.growth)&&p.metric_date&&source(p.metric_source)?p.growth:null, period:p.growth_period, basis:p.metric_basis || history.find(x=>x.period===p.metric_date&&x.amount===p.mrr)?.basis,
      originLabel:'Round Exchange · public record', disclosure:source(p.metric_source), website:source(p.url), url:urlFor(id), history:history.slice(0,10)};
    for(const kind of ['renewal','margin']) {
      const row=entries.filter(r=>r.kind===kind&&r.month&&Number.isFinite(r.amount)&&r.amount>=0&&Number.isFinite(r.total)&&r.total>0&&(kind!=='renewal'||r.amount<=r.total)&&source(r.source)).sort((a,b)=>String(b.month).localeCompare(String(a.month)))[0];
      if(row) result[kind]={source:row.source,date:row.month,value:100*(kind==='margin'?1-row.amount/row.total:row.amount/row.total),
        definition:kind==='renewal'?row.amount+' customers renewed out of '+row.total+' due for renewal.':'Direct delivery costs were '+money(row.amount)+' on '+money(row.total)+' of revenue.'};
    }
    return result;
  }

  function refreshSavedView(v,p){
    if(!v||v.copyVersion===copyVersion)return;
    // Preserve every user message and historical source. Remove suggestions from earlier layouts.
    if(['What would you like to research?','Disclosed monthly revenue','Reported growth'].includes(v.title)){
      v.secondary=(v.secondary||[]).filter(a=>a.id==='browse'&&!v.actions?.length);
      if(v.actions?.length)v.body=[];
    }else if(v.title?.includes(' · ')){
      const label=v.title.split(' · ').at(-1);
      const intent=Object.keys(focusName).find(key=>focusName[key]===label)||(label==='founder follow-up'?'ask':'');
      if(intent){
        const id=v.projectId||v.actions?.find(a=>validId(a.project))?.project;
        v.compact=true;v.actions=[];v.secondary=[];
        if(id===p?.id&&intent!=='ask'){
          // Reformat from this saved project's own snapshot, with its original dates and links.
          const concise=reply(p,intent);
          v.body=concise.body;v.links=concise.links;
        }else{
          const sourceBody=v.body||[];
          v.body=intent==='ask'?[sourceBody.at(-1)].filter(Boolean):[sourceBody[0],sourceBody.find(t=>/^Ask for evidence/.test(t))?.replace(/^Ask for evidence · /,'')].filter(Boolean);
          v.body=[v.body.join(' ')];
          const refs=(v.links||[]).filter(l=>!/^Open founder contact/.test(l.label)&&l.label!=='Exchange profile');
          const existing=(v.links||[]).find(l=>l.label==='Exchange profile');
          v.links=(refs.length?refs:[existing].filter(Boolean)).slice(0,2);
          if(intent==='ask'||/does not|no disclosed|no sourced|doesn.t|missing/.test(v.body[0])){const to=contactLink(id);if(to)v.links.push(to);}
        }
      }else if(label==='research scope'){
        v.compact=true;v.body=['The available disclosures do not establish that.'];v.actions=[];v.secondary=[];
      }else if(label==='reporting date'){v.compact=true;v.actions=[];v.secondary=[];}
    }
    v.copyVersion=copyVersion;
  }
  function deckScope(v){
    if(!v||v.compact)return null;
    if(v.deckScope)return v.deckScope;
    if(v.intent==='overview'&&validId(v.projectId))return {kind:'company',id:v.projectId};
    if(v.title===v.projectName&&validId(v.projectId))return {kind:'company',id:v.projectId};
    if(v.researchCards?.length||['What would you like to research?','Disclosed monthly revenue','Reported growth'].includes(v.title))return {kind:'market'};
    return null;
  }
  const storageKey = profileId => 'loka:exchange:research:v1:'+profileId;
  function hasConversation(storage,profileId){
    if(!profileId)return false;
    try{return Boolean(JSON.parse(storage?.getItem(storageKey(profileId))||'null')?.turns?.length);}catch{return false;}
  }
  function create({profileId, transport, loadDirectory, onTurn, onUpdate, modelReply, storage, endpoint=origin+'/api/twin-research/'}) {
    const key=storageKey(profileId);
    let turns=[], project=null, focus='revenue', directory=null, op=0, pendingId='', lastView='', lastEntry='';
    try {
      const saved=JSON.parse(storage?.getItem(key)||'null');
      if(Array.isArray(saved?.turns)) turns=saved.turns.filter(t=>typeof t?.text==='string'&&['Twin','You'].includes(t.who)).slice(-35);
      if(saved?.project && validId(saved.project.id)) project=saved.project;
      if(focusName[saved?.focus]) focus=saved.focus;
      lastView=saved?.lastView||'';lastEntry=saved?.lastEntry||'';
      for(const t of turns)refreshSavedView(t.exchangeResearch,project);
      if(project&&window.ExchangeResearchCards){
        for(const t of turns){
          const v=t.exchangeResearch;
          if(v?.title===project.name&&!v.compact&&!v.researchCards?.length)
            v.researchCards=reply(project,'overview').researchCards;
        }
      }
    } catch { /* An unavailable or old store should not block the chat. */ }
    function save() { try{storage?.setItem(key,JSON.stringify({turns:turns.slice(-35),project,focus,lastView,lastEntry}));}catch{} }
    function append(who,content){
      const t=typeof content==='string'?{who,text:content}:{who,text:content.title||'',exchangeResearch:content};
      turns.push(t); if(turns.length>35)turns.shift();
      save(); onTurn(t);
    }
    function answer(intent){
      if(!project)return;
      const r=reply(project,intent,focus);
      r.projectId=project.id;r.projectName=project.name;
      if(project.directoryOnly){
        r.tag=project.originLabel+' · limited record';
        if(intent==='overview')r.secondary=[chip('project','Retry company record','',project.id)];
      }
      if(focusName[intent])focus=intent;
      append('Twin',r);
    }
    async function catalog() {
      if(!directory)directory=Promise.resolve().then(loadDirectory).catch(e=>{directory=null;throw e;});
      return directory;
    }
    async function browse(intent, sequence) {
      pendingId='';project=null;lastView='browse';
      try { const dir=await catalog(); if(sequence===op)append('Twin',catalogView(dir,intent)); }
      catch { if(sequence===op)append('Twin',{title:'Directory unavailable',body:['I couldn’t load the Exchange directory. Try the directory again or open the Exchange directly.'],actions:picks(['browse']),links:[{label:'Round Exchange',href:origin+'/'}]}); }
    }
    async function openProject(id,intent,sequence,questionFocus) {
      if(!validId(id)){if(sequence===op)await browse('browse',sequence);return;}
      pendingId=id;
      let next;
      try {
        const res=await transport(endpoint+encodeURIComponent(id),{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(6500)});
        if(!res.ok)throw new Error('Project unavailable');
        next=projectRecord(await res.json(),id);
      }catch{
        try{
          const dir=await catalog(), row=dir.projects.find(p=>p.key===id);
          if(row)next={...catalogProject(row,dir.origin==='snapshot'?'Directory snapshot · '+dir.snapshotDate:'Round Exchange directory'),directoryOnly:true};
        }catch{}
      }
      if(sequence!==op)return;
      pendingId='';
      if(!next){project=null;lastView='';append('Twin',{title:'Company record unavailable',body:['I couldn’t retrieve the public record for '+id+'. You can retry or browse other companies.'],actions:[chip('project','Retry company record','',id),...picks(['browse'])]});return;}
      if(project?.id!==next.id)focus='revenue';
      if(intent==='ask'&&focusName[questionFocus])focus=questionFocus;
      project=next;lastView='project';
      answer(intent||'overview');
    }
    async function start(entry) {
      const seq=++op;
      const entryKey=entry.action+':'+entry.id;
      const latestDeck=deckScope(turns.findLast(t=>deckScope(t.exchangeResearch))?.exchangeResearch);
      const showSaved=entry.action==='research'
        ? Boolean(entry.id&&lastView==='project'&&project?.id===entry.id&&latestDeck?.kind==='company'&&latestDeck.id===entry.id)
        : lastEntry===entryKey;
      if(showSaved&&turns.at(-1)?.who==='Twin'&&lastView&&!project?.directoryOnly){
        lastEntry=entryKey;
        if(entry.action==='chat'&&window.ExchangeResearchCards){
          const old=turns.findLast(t=>t.exchangeResearch?.title==='What would you like to research?')?.exchangeResearch;
          if(old&&!old.researchCards?.length){
            try{
              const data=await catalog();if(seq!==op)return;
              Object.assign(old,catalogView(data,'browse'));onUpdate?.();
            }catch{}
          }
        }
        save();return;
      }
      lastEntry=entryKey;
      if(entry.action==='research' && !entry.id){project=null;append('Twin',{title:'Choose a company to research',body:['This link has no valid company identifier. Open the directory to choose the company.'],actions:picks(['browse'])});return;}
      if(entry.action==='research') {await openProject(entry.id,'overview',seq);return;}
      if(entry.action==='chat')await browse('browse',seq);
    }
    async function choose(action){
      const seq=++op;
      append('You',action.label);
      if(['browse','leaders','movers'].includes(action.id)){await browse(action.id,seq);return;}
      if(action.id==='project'){await openProject(action.project,'overview',seq);return;}
      if(action.id==='ask'&&focusName[action.focus])focus=action.focus;
      if(!validId(action.project))return;
      if(project?.id!==action.project){await openProject(action.project,action.id,seq,action.focus);return;}
      answer(action.id);
    }
    async function ask(text) {
      const seq=++op;
      append('You',text); const intent=topic(text);
      if(pendingId&&intent&&intent!=='browse'){await openProject(pendingId,intent,seq);return;}
      // Only fetch the directory for a free-text lookup if this looks like a named company request.
      // “What about their customers?” must retain the existing company.
      const wantsLookup=!project||/[a-z0-9-]+\.[a-z]{2,}|\b(?:compare|analy[sz]e|review|research|how about|what about)\s+[A-Z]|看看|研究.{0,2}[a-z]/.test(text);
      let match;
      if(wantsLookup||directory)try{match=matchProject(text,(await catalog()).projects);}catch{}
      if(seq!==op)return;
      if(match && project?.id!==match.key){await openProject(match.key,intent||'overview',seq);return;}
      if(intent==='browse'||(!project&&['growth','revenue'].includes(intent))){await browse(intent==='growth'?'movers':intent==='revenue'?'leaders':'browse',seq);return;}
      if(!project&&['renewal','margin'].includes(intent)){
        try{
          const dir=await catalog();if(seq!==op)return;
          const list=catalogView(dir,'browse');
          const targets=list.actions.slice(0,3).map(a=>chip(intent,a.label,'Check disclosed '+focusName[intent],a.project));
          if(targets.length){append('Twin',{title:'Where should we check '+focusName[intent]+'?',body:['These companies have public Exchange records. Choose one to see what is disclosed and what the founder would need to verify.'],actions:targets,tag:list.tag,links:list.links});return;}
        }catch{}
      }
      if(!project){
        const note='Choose a company by name or browse the public directory.';
        append('Twin',{title:'Which company should we look at?',body:[note],actions:picks(['browse','leaders'])});return;
      }
      if(intent){answer(intent);return;}
      if(/which period|when|多[久长]|日期|什么时候|哪(个|一)个?月/i.test(text)){
        const reading=project[focus];
        let detail='This record has no dated '+focusName[focus]+' observation.';
        if(reading?.date)detail='The '+focusName[focus]+' observation is dated '+reading.date+'.';
        else if(focus==='revenue'&&Number.isFinite(project.mrr)&&project.date)detail='The MRR disclosure is dated '+project.date+'.';
        else if(focus==='growth'&&Number.isFinite(project.growth)&&project.date)detail='Growth is reported as of '+project.date+(project.period?' over '+project.period:'')+'.';
        append('Twin',{title:project.name+' · reporting date',compact:true,body:[detail],links:[{label:'Exchange profile',href:project.url}]});return;
      }
      if(/what (would|should) (we|i) (check|look)|what is missing|what.s missing|证据缺口|还缺|还要|why\??$|why does that matter|为什么|怎么算/i.test(text)){answer('ask');return;}
      if(modelReply){
        try{
          const textReply=await modelReply({text,project,turns:turns.slice(-7)});
          if(seq!==op)return;
          if(textReply){append('Twin',{title:project.name,compact:true,body:[textReply],links:[{label:'Exchange profile',href:project.url}]});return;}
        }catch{}
      }
      if(seq===op)append('Twin',{title:project.name,compact:true,body:['I can’t verify that from '+project.name+'’s available disclosures.'],links:[{label:'Exchange profile',href:project.url}]});
    }
    return {history:()=>turns.slice(),start,choose,ask,active:()=>project?.id||lastView};
  }
  const docNode = (tag,cls,text) => {
    const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;
  };
  function render(view, choose) {
    const panel=docNode('section','exchange-research');
    panel.setAttribute('aria-label',view.title||'Exchange research');
    if(!view.compact){
      if(view.tag)panel.append(docNode('div','xr-source',view.tag));
      panel.append(docNode('h3','xr-title',view.title));
    }else panel.classList.add('xr-note');
    for(const text of view.body||[])panel.append(docNode('p','xr-body',text));
    if(view.links?.length){
      const links=docNode('div','xr-links');
      for(const l of view.links){
        const url=source(l.href);if(!url)continue;
        const el=docNode('a','',l.label);el.href=url;
        if(new URL(url).origin!==location.origin){el.target='_blank';el.rel='noopener noreferrer';}
        links.append(el);
      }panel.append(links);
    }
    const rich=view.researchCards?.length&&window.ExchangeResearchCards;
    if(rich)panel.append(window.ExchangeResearchCards.renderDeck(view.researchCards,choose));
    for(const [cls,actions] of [['xr-choices',rich?[]:view.actions],['xr-followups',view.secondary]]){
      if(!actions?.length)continue;
      const list=docNode('div',cls);
      for(const a of actions){
        const b=docNode('button','');b.type='button';
        b.append(docNode('strong','',a.label));
        if(cls==='xr-choices'&&a.hint)b.append(docNode('small','',a.hint));
        const arrow=docNode('span','xr-arrow','↗');arrow.setAttribute('aria-hidden','true');b.append(arrow);
        b.onclick=()=>choose(a);list.append(b);
      }panel.append(list);
    }
    return panel;
  }
  window.ExchangeTwinResearch={request,create,render,projectRecord,reply,catalogView,topic,matchProject,isPersonalTurn,hasConversation};
})();
