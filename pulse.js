function pulse(m,box,refresh){
 const p=prefs;
 box.classList.add("pulse");
 const make=(tag,t,cls)=>node(tag,t,cls);
 const row=root=>{const r=make("div","","guideRow");root.append(r);return r};
 const pane=(tag,title,text)=>{
 const a=make("section","","pulseItem");a.append(make("small",tag),make("strong",title),make("div",text));box.append(a);return a;
 };
 const history=state.peopleSearchHistory?.[0];
 const recent=[...state.messages].reverse().find(x=>!x.deleted&&x.who==="You"&&x.text&&!x.trainingFeedback);
 const pending=window.peopleWorkbench.directoryEntries(state.peopleWorkbench).filter(c=>!c.archived&&["draft","needs-you"].includes(c.progress.stage));
 const learned=state.memory.filter(x=>x.trainingSession&&!x.guide).at(-1);
 const goal=p.goal||(p.role==="Founder"?"Grow my project":"Evaluate new projects");
 const words=new Set((goal+" "+p.focus+" "+(recent?.text||history?.request||"")+" "+(learned?.text||"")).toLowerCase().match(/[a-z]{3,}/g)||[]);
 const rank=c=>[...new Set((c.summary+" "+c.name+" "+c.tags.join(" ")).toLowerCase().match(/[a-z]{3,}/g)||[])].filter(w=>words.has(w)&&!["and","the","for","with","that","from","what","your","how","are","can"].includes(w));
 const projects=window.TwinCashflowCatalog.publicSnapshot;
 const favorite=projects.find(x=>x.key===p.liked);
 const score=c=>rank(c).length*3+(favorite&&favorite.category===c.category?1:0)+(p.liked===c.key?5:0)+(p.decision==="Evidence"&&c.disclosureUrl?2:0);
 const list=projects.filter(c=>!p.dismissed?.includes(c.key)).sort((a,b)=>score(b)-score(a));
 const c=list[0],evidence=p.decision==="Evidence"||(!p.decision&&p.role!=="Founder");
 const next=(view,text)=>{
 state.messages.push({who:"Twin",thread:"owner",exampleFinderWelcome:true,view,text,step:view==="person"?0:null});
 render();requestAnimationFrame(()=> $("stream").lastElementChild?.scrollIntoView({block:"nearest"}));
 };
 const projectTitle=evidence?"Review the evidence":"Test demand";
 if(m.view==="notice"){
 const note=pane("Sample inbox","New reply",m.text);
 action(row(note),"Review reply",()=>{openPeopleDirectory("contacts");openDirectoryConversation(m.noticeKey)});return;
 }
 if(!m.view){
 box.classList.add("pulseHome");
 const talk=t=>{const b=make("div",t,"softTalk");box.append(b);return b};
 const latest=history?history.resultCount+" results for "+history.request:p.work||(p.lastContact&&p.lastAction+" · "+p.lastContact);
 talk(latest?"Welcome back. Your last update was “"+latest+"”.":"Hi, I’m "+state.name+". I’ve been looking at what could help you "+goal.replace(/^./,x=>x.toLowerCase())+".");
 talk(pending.length?pending[0].name+" needs a response. I’d start there, then "+(evidence?"review the evidence for ":"test interest in ")+(c?.name||p.focus)+".":"You’re caught up on replies. I’d use this time to explore "+(c?.name||p.focus)+".");
 const tray=talk("Here’s what I can take care of today.");
 const tile=(icon,title,sub,view)=>{
 const b=action(tray,"",()=>next(view,title));b.className="ideaTile";
 const copy=make("span","");copy.append(make("strong",title),make("small",sub));
 b.append(make("i",icon),copy,make("span","›"));
 };
 tile("🪞","How I see you",p.role+" · "+p.focus+" · "+p.tone,"train");
 tile("📬","Catch up on replies",pending.length+" pending"+(history?" · "+history.resultCount+" search results":" · Sample inbox"),"activity");
 tile("🔎",c?projectTitle+" · "+c.name:"Explore projects",matchesText(),"project");
 tile("🤝",p.role==="Founder"?"Meet an investor":"Meet a founder","I’ll suggest an approach and draft a note.","person");
 const controls=row(box);
 action(controls,"✦ More ideas",()=>next("ideas","More ideas"));
 action(controls,"Train Twin",()=>next("train","Train Twin"));
 return;
 }
 function matchesText(){return recent&&c&&rank(c).length?"Related to "+rank(c).slice(0,3).join(", "):history?"From your search for "+history.request.slice(0,48):"A project to explore for "+p.focus}
 if(m.view==="ideas"){
 const ideas=pane("Next steps","Let’s try a different angle.",p.work||"I can model a downside scenario or prepare a post for your audience.");
 const r=row(ideas);
 action(r,"Model a downside",()=>{p.work="Scenario calculated · LokaWorld";saveGuide();next("scenario","LokaWorld")});
 action(r,"Draft a post",()=>openTwinApp("reach"));
 action(r,"Find people",()=>openTwinApp("people"));return;
 }
 if(m.view==="scenario"){
 pane("LokaWorld · Sample scenario","What if revenue falls 20%?",runConnectedApp("world",2,"Compare $20,000 and $12,000 with a 20% decline.").text);
 action(row(box),"Try my numbers",()=>openTwinApp("world"));return;
 }
 if(m.view==="activity"){
 const tasks=pane("Activity · Sample workspace",pending.length?pending.length+" conversations need attention":"You’re caught up",[
 pending.length?pending[0].name+" · "+pending[0].status:"No pending replies.",
 history?"Last search · "+history.resultCount+" results for “"+history.request+"”":"",p.lastAction?p.lastAction+" · "+p.lastContact:"",p.work||""].filter(Boolean).join("\n"));
 const ops=row(tasks);
 if(pending.length)action(ops,"Review reply",()=>{openPeopleDirectory("contacts");openDirectoryConversation(pending[0].key)});
 action(ops,"Orbit summary",()=>{m.summary=!m.summary;refresh()});
 if(m.summary)tasks.append(make("div",runConnectedApp("orbit",1,"").text,"guideInset"));
 if(history)action(row(tasks),"Repeat search",()=>openPeopleFinder(history.request,{allowClarification:false}));
 action(row(tasks),"Next opportunity",()=>next("project","Next opportunity"));return;
 }
 if(m.view==="project"){
 if(c){
 const matches=rank(c).slice(0,3);
 const project=pane("Cash Flow Exchange · Directory snapshot",c.name+" · "+c.category,c.summary);
 project.append(make("small",(matches.length?"Based on "+matches.join(", "):"An example to explore")+" · "+(evidence?"Check supporting evidence first.":"Test audience interest first.")));
 const actions=row(project);
 action(actions,evidence?"Review evidence":"Draft with Loka Reach",()=>{
 m.output=evidence?"report":"post";m.project=c.key;
 m.copy=evidence?"":runConnectedApp("reach",1,c.name+" — "+c.summary.replace(/\.$/,"")).text;
 p.work=(evidence?"Review checklist ready":"Post drafted")+" · "+c.name;refresh();
 });
 action(actions,p.liked===c.key?"♥ Saved":"♡ Save",()=>{p.liked=p.liked===c.key?null:c.key;saveGuide();render()});
 action(actions,"Not relevant",()=>{p.dismissed=[...(p.dismissed||[]),c.key];m.output=null;saveGuide();render()});
 if(m.project===c.key&&m.output){
 if(m.output==="report"){
 const report=make("div",c.checks.join("\n"),"guideInset");
 const a=make("a",c.disclosureUrl?"View disclosure ↗":"Exchange profile ↗");a.href=c.disclosureUrl||c.sourceUrl;a.target="_blank";a.rel="noopener";report.append(document.createElement("br"),a);project.append(report);
 }else{
 const edit=make("textarea","");edit.rows=4;edit.value=m.copy;edit.setAttribute("aria-label","Post draft");edit.oninput=()=>m.copy=edit.value;project.append(edit);
 action(row(project),"Simulate publishing",()=>{if(!m.copy.trim())return;if(m.copy!==runConnectedApp("reach",1,c.name+" — "+c.summary.replace(/\.$/,"")).text){p.tone=m.copy.includes("!")?"Warm":m.copy.length<100?"Concise":p.tone}p.work="Publishing simulated · "+c.name;m.output=null;saveGuide();next("activity","Publishing simulated")});
 }
 }
 }else action(row(box),"Restore projects",()=>{p.dismissed=[];refresh()});
 action(row(box),"Correct my assumptions",()=>next("train","Correct my assumptions"));return;
 }
 const training=pane("Train Twin · Saved in this browser","What I’ve learned",p.role+" · "+goal+" · "+p.focus+" · "+p.tone+(learned?"\nYou told me: "+learned.text:""));
 if(p.background||p.resources)training.append(make("small",[p.background,p.resources].filter(Boolean).join(" · ")));
 training.append(make("div",p.decision?"I’ll prioritize "+(evidence?"evidence reviews":"audience tests")+" for the next project.":"A project looks promising. What should I do first?"));
 const buttons=row(training);
 for(const [label,value] of [["Check evidence","Evidence"],["Test demand","Demand"]])action(buttons,label,()=>{p.decision=value;m.output=null;saveGuide();next("project","Next project")}).setAttribute("aria-pressed",p.decision===value);
 action(buttons,"Correct me",()=>{m.correct=!m.correct;refresh()});
 if(m.correct){
 const select=make("select","");select.setAttribute("aria-label","What should change?");
 for(const [key,name] of Object.entries({goal:"Goal",focus:"Interests",role:"Role",background:"Experience",resources:"Network & resources",tone:"Writing style"}))select.append(new Option(name,key));
 const input=make("input","");input.setAttribute("aria-label","Correction");input.placeholder="What should I remember?";
 select.onchange=()=>{input.value=p[select.value]||"";input.placeholder=select.value==="role"?"Founder, Investor or Fund":"What should I remember?"};
 training.append(select,input);
 action(row(training),"Remember this",()=>{let v=input.value.trim();if(!v)return;
 if(select.value==="role"){v=["Founder","Investor","Fund"].find(x=>x.toLowerCase()===v.toLowerCase());if(!v){input.value="";return}}
 p[select.value]=v;if(select.value==="role"){p.goal="";p.skip=[]}m.correct=false;m.output=null;saveGuide();next("train","Updated preferences")});
 }
 const end=row(box);action(end,"See my next suggestion",()=>next("project","Next suggestion"));
 action(end,"Find people",()=>openTwinApp("people"));
 action(end,"Suggest an introduction",()=>{m.chosen=null;m.follow=null;m.draft=null;m.done=false;m.resume=null;m.step=0;m.paused=false;refresh()});
 if(m.resume===4)action(end,"Resume outreach",()=>{m.step=m.resume||0;m.paused=false;refresh()});
}
