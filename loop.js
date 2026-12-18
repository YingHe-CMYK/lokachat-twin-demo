function twinJourney(m,box,refresh){
 const step=m.step, p=prefs;
 const group=()=>{const g=node("div","","guideRow");box.append(g);return g};
 const info=t=>box.append(node("div",t,"guideInset"));
 function go(i){m.step=i;refresh();requestAnimationFrame(()=>document.querySelector("#stream .journeyTop")?.scrollIntoView({block:"nearest"}))}
 box.append(node("small","TWIN RECOMMENDATION · DEMO","journeyTop"));
 const founder=p.role==="Founder";
 const goal=founder?"Raise a seed round":p.role==="Fund"?"Review investment opportunities":"Meet founders";
 const people=founder?window.TwinPeopleCollections.find(c=>c.ranked).entries.map(e=>{
 const person=window.TwinInvestorContacts[e.rank].person;
 return {...window.TwinInvestorContacts[e.rank],...person,organization:e.name,source:person.profile,purpose:person.reason};
 }):exchangeDemoTeams;
 const score=c=>[...new Set((p.focus+" "+(p.goal||"").replace(/seed|raise|round|meet|founders|investment|opportunities/gi,"")).toLowerCase().match(/[a-z]{2,}/g)||[])].reduce((n,t)=>n+Number((c.purpose+" "+c.organization).toLowerCase().split(/[^a-z]+/).includes(t)),0);
 const pool=people.slice().sort((a,b)=>score(b)-score(a)).filter(c=>!p.skip?.includes(c.name)&&!c.note?.includes("unsolicited"));
 const chosen=m.chosen||pool[0]||people[0];
 const intro=p.tone==="Warm"?"I’d love to hear your perspective. ":p.tone==="Formal"?"I’m reaching out to request a brief discussion. ":"";
 const goalText=p.goal||goal;
 const funding=/fundrais|raise|funding|capital|seed round|融资/i.test(goalText);
 const c=chosen;
 let route;
 if(funding&&c.apply)route=["Founder application",c.apply,c.note||"The firm has a dedicated submission route for fundraising. It reaches the review team directly."];
 else if(c.email?.kind==="direct")route=["Direct email",c.email.source,"The directory lists a professional address for "+c.name+" ("+c.email.address+"). A short note can go straight to them."];
 else if(c.linkedin)route=["LinkedIn",c.linkedin,"I found a profile for "+c.name+" but no individual email in this list. Send a short note about "+p.focus+" instead of using a general inbox."];
 else route=["Company website","https://"+c.domain,"I only have a public company record for this founder. Check the company’s contact page and address the note to "+c.name+". I can’t verify a personal inbox."];
 const [channel,url,why]=route;
 const greeting=channel==="Founder application"?"Hello "+c.organization+" team,":"Hi "+c.name.split(" ")[0]+",";
 const draft=greeting+"\n\n"+intro+(p.background?p.background+"\n":"")+"My focus is "+p.focus+". My goal is to "+goalText.replace(/^./,x=>x.toLowerCase()).replace(/[.!]$/,"")+". "+(p.response==="Share context first"&&p.resources?"I can share "+p.resources+". ":"")+(p.response==="Ask what they need first"?"What information would you like to see first?":channel==="Founder application"?"Could you review our fit for your current program?":founder?"Would you be open to a short conversation about fit?":"Could we discuss "+c.purpose.replace(/^Discuss /,"")+"?");
 if(m.paused){
 box.append(node("div","Whenever you’re ready, tell me who you’d like to meet."));
 action(group(),"Show suggestion",()=>{m.paused=false;refresh()});return;
 }
 if(step<4){
 const reset=()=>{m.chosen=null;m.draft=null;m.follow=null;m.done=false;go(0)};
 const details=node("details","");details.append(node("summary",p.role+" · "+goalText+" · "+p.focus+"  ✎"));box.append(details);
 const roles=group();details.append(roles);
 for(const role of ["Investor","Founder","Fund"])action(roles,role,()=>{if(p.role!==role){p.role=role;p.goal="";p.skip=[];reset()}}).setAttribute("aria-pressed",role===p.role);
 const change=node("input","");change.placeholder="What would you like to do instead?";change.setAttribute("aria-label","Change goal");details.append(change);
 const update=()=>{
 const v=change.value.trim();if(!v)return;
 if(/raise|fundraising|find investors|融资|找投资人/i.test(v))p.role="Founder";
 else if(/meet founders|find founders|找创始人|找项目/i.test(v)&&p.role==="Founder")p.role="Investor";
 p.goal=v;p.skip=[];reset();
 };
 change.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();update()}};
 action(details,"Update",update);
 if(!pool.length){info("No more examples in this list.");action(group(),"Restore profiles",()=>{p.skip=[];reset()});action(group(),"Return to Twin",()=>{m.step=null;refresh()});return}
 const link=node("a",channel+" ↗");link.href=url||c.source;link.target="_blank";link.rel="noopener noreferrer";
 const panel=node("div","","guideInset");
 panel.append(node("strong",c.name+" · "+c.organization),node("small",c.role+" · "+c.purpose),link,node("div",why));
 box.append(panel);
 box.append(node("small","Suggested message · Edit directly"));
 const edit=node("textarea","");edit.rows=4;edit.value=m.draft??draft;edit.setAttribute("aria-label","Introduction");edit.oninput=()=>m.draft=edit.value;box.append(edit);
 const buttons=group();
 if(channel==="Direct email"&&!demoSearchEmailConnected)action(buttons,"Connect Gmail · Demo",()=>{demoSearchEmailConnected=true;go(0)});
 else action(buttons,channel==="Direct email"?"Simulate send":"Simulate outreach",()=>{if(!edit.value.trim())return;m.chosen=c;m.draft=edit.value;p.goal=goalText;p.lastContact=c.name;p.lastAction="Introduction simulated";go(4)});
 action(buttons,"Next match",()=>{p.skip=[...(p.skip||[]),c.name];reset()});
 action(buttons,"Not now",()=>{m.resume=m.step;m.step=null;refresh()});
 box.append(node("small","Preview only. No message or application will be sent."));return;
 }
 const context=p.resources||p.background;
 const share=context&&p.response!=="Ask what they need first";
 const reply=(p.tone==="Warm"?"Thanks so much for getting back to me! ":p.tone==="Formal"?"Thank you for your response. ":"Thanks. ")+(share?"Here’s some context: "+context+" Would that be useful?":"I’m focused on "+p.focus+". Which details would help you assess the fit before a call?");
 if(!m.done){
 const sent=node("details","");sent.append(node("summary",channel+" · Outreach simulated"),node("p",m.draft));box.append(sent);
 info(chosen.name+" · Sample reply\n“Can you share what you bring to the conversation before we schedule a call?”");
 box.append(node("small",share?"I used the background you shared.":"I’d ask what they need before sharing more."));
 const edit=node("textarea","");edit.rows=4;edit.value=m.follow??reply;edit.setAttribute("aria-label","Follow-up");edit.oninput=()=>m.follow=edit.value;box.append(edit);
 const row=group();
 action(row,"Simulate reply",()=>{if(!edit.value.trim())return;
 m.follow=edit.value;m.done=true;p.lastAction="Follow-up simulated";
 if(edit.value!==reply){p.tone=/dear|regards|sincerely/i.test(edit.value)?"Formal":/!|thanks so much/i.test(edit.value)?"Warm":edit.value.length<110?"Concise":p.tone}
 if(!m.other&&edit.value===reply)p.response=share?"Share context first":"Ask what they need first";
 go(5)});
 action(row,"Try another draft",()=>{m.other=true;m.follow="Thanks for the reply. My goal is to "+goalText.replace(/^./,x=>x.toLowerCase())+". Would a brief overview of my work on "+p.focus+" help?";go(4)});
 action(row,"Later",()=>{m.resume=m.step;m.step=null;refresh()});
 }else{
 info("Reply simulated · "+chosen.name+"\n"+m.follow);
 const row=group();
 action(row,"Find another match",()=>{p.skip=[...(p.skip||[]),chosen.name];m.done=false;m.other=false;m.follow=null;m.chosen=null;m.draft=null;go(0)});
 action(row,"Done",()=>{m.resume=m.step;m.step=null;refresh()});
 }
}
