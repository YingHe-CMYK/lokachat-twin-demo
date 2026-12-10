/* Fictional practice data for the separate Twin example workspace. */
(() => {
  const goal = 'Find project partners who coordinate volunteer shifts across multiple food pantries and can review a weekend coverage pilot.';
  const prefix = 'example:nora:';
  const minute = 60 * 1000;
  const notes = [
    {
      name: 'Harborcheck pilot',
      source: 'Example project note',
      text: 'Start at one pantry. Track how quickly volunteers cover shifts when someone cancels.',
      raw: 'Harborcheck helps food pantries cover volunteer shifts when someone cancels. For the December pilot, start at one pantry for three weekends. Compare time to fill a shift and ask the coordinator what was still hard.'
    },
    {
      name: 'Who to look for',
      source: 'Example decision note',
      text: 'Look for people who own the volunteer rota across multiple sites.',
      raw: 'Start with operations or volunteer coordinators who set the rota for multiple pantry sites. Someone who covers a shift themselves can tell us what a late change feels like, but the pilot needs a coordinator who can compare how sites handle it.'
    },
    {
      name: 'What Twin can say',
      source: 'Example outreach note',
      text: 'Share the pilot overview. Bring pricing, access to volunteer records, and commitments back to Nora.',
      raw: 'For the first message, Twin can explain the three-weekend pilot and ask for feedback. Share only the short overview. I’ll handle pricing, access to volunteer records, and any promise about a rollout date.'
    }
  ];
  const turns = [
    { who: 'You', thread: 'owner', text: 'Harborcheck helps food pantries cover a volunteer shift when someone cancels. I want to try it for three weekends at one site.' },
    { who: 'Twin', thread: 'owner', text: 'I’d look for the person who builds the volunteer rota across several sites. They can explain what differs between sites and help pick one location for the pilot.' },
    { who: 'You', thread: 'owner', text: 'Yes. Keep the first message about feedback on the pilot. If they ask about pricing or volunteer records, bring that back to me.' },
    { who: 'Twin', thread: 'owner', text: 'I saved those boundaries in Memory. Rhea asked for an overview, so I drafted a reply. Jordan asked about pricing and volunteer records. I’ve left that one for you in Contacts.' }
  ];
  const contacts = [
    {
      id: 'lena',
      name: 'Lena Ortiz',
      role: 'Volunteer operations lead',
      organization: 'Juniper Food Network',
      platform: 'Email',
      email: 'lena@juniper-pantry.example',
      evidence: 'Coordinates the Saturday volunteer rota across three pickup sites.',
      opening: 'Hi Lena, I’d like your feedback on Harborcheck, a tool that helps cover volunteer shifts after a cancellation. Based on your work across three pickup sites, what would you want to see before trying it for three weekends at one pantry?'
    },
    {
      id: 'miles',
      name: 'Miles Tan',
      role: 'Pantry operations coordinator',
      organization: 'Alder Pantry Collective',
      platform: 'LinkedIn',
      evidence: 'Shares responsibility for late shift changes and coverage across two pantries.',
      opening: 'Hi Miles, how do your pantries handle a volunteer cancellation on Saturday morning? I’m testing a smaller way to cover the gap and would value your perspective.',
      sentMinutesAgo: 95
    },
    {
      id: 'rhea',
      name: 'Rhea Mensah',
      role: 'Volunteer scheduling manager',
      organization: 'Bridgeview Food Share',
      platform: 'Email',
      email: 'rhea@bridgeview-food.example',
      evidence: 'Owns scheduling for a pantry network and reviews changes before weekend distribution.',
      opening: 'Hi Rhea, would you review a one-site weekend pilot for Harborcheck? It focuses on what happens when someone drops their volunteer shift at the last minute.',
      sentMinutesAgo: 210,
      reply: 'Could you share an overview with the tasks that a site coordinator would need to do?',
      replyKind: 'materials',
      receivedMinutesAgo: 50
    },
    {
      id: 'jordan',
      name: 'Jordan Vale',
      role: 'Programs and volunteer director',
      organization: 'Northbank Pantry Alliance',
      platform: 'Email',
      email: 'jordan@northbank-pantry.example',
      evidence: 'Supervises volunteer scheduling and adoption of tools across four food pantries.',
      opening: 'Hi Jordan, I’m exploring a three-weekend trial at one food pantry. Could I ask what a volunteer director needs to see before testing a shift-coverage tool?',
      sentMinutesAgo: 185,
      reply: 'Before we choose a site, can you confirm what the annual price would be and whether we would need to share any volunteer records?',
      replyKind: 'owner',
      receivedMinutesAgo: 18
    },
    {
      id: 'imani',
      name: 'Imani Brooks',
      role: 'Community programs coordinator',
      organization: 'Cedar Table Mutual Aid',
      platform: 'Email',
      email: 'imani@cedar-table.example',
      evidence: 'Coordinates community pantry partnerships and weekend volunteer coverage.',
      opening: 'Hi Imani, would you have ten minutes to compare how we try a shift-coverage pilot with how your volunteers work today?',
      sentMinutesAgo: 245,
      meetingHoursAhead: 26,
      receivedMinutesAgo: 70
    },
    {
      id: 'devon',
      name: 'Devon Reed',
      role: 'Volunteer scheduling coordinator',
      organization: 'Westmere Food Collective',
      platform: 'Email',
      email: 'devon@westmere-food.example',
      evidence: 'Leads weekend volunteer scheduling across four pantry sites and reviews last-minute cancellations.',
      recommended: true
    }
  ];

  function seed(bench) {
    const now = Date.now();
    const recommendationCriteria = [{ id: 'multi-site-scheduling', text: 'Coordinates volunteer shifts across multiple pantry sites', required: true }];
    const recommendations = [];
    const keys = contacts.map(({ id, opening, sentMinutesAgo, reply, replyKind, receivedMinutesAgo, meetingHoursAhead, recommended, ...details }) => {
      const key = prefix + id;
      const person = { key, ...details, sample: true, goal, purpose: 'projects', draftSeed: opening };
      if (recommended) {
        const checks = recommendationCriteria.map(criterion => ({ ...criterion, state: 'supported', evidence: details.evidence }));
        recommendations.push({ ...person, match: { checks } });
      }
      if (bench.get(key)) return key;
      bench.ensure(person);
      if (sentMinutesAgo) {
        bench.log(person, {
          id: key + ':sent', direction: 'sent', text: opening, channel: person.platform, to: person.name,
          at: now - sentMinutesAgo * minute, simulated: true
        }, true);
      } else if (opening) {
        window.peopleWorkbench.getOutreachDraft(bench, key, null);
        window.peopleWorkbench.saveOutreachDraft(bench, key, null, opening);
        bench.view.editor = false;
      }
      if (reply) {
        bench.log(person, {
          id: key + ':reply', direction: 'received', text: reply, channel: person.platform,
          kind: replyKind, at: now - receivedMinutesAgo * minute, simulated: true
        });
      }
      if (meetingHoursAhead) {
        const meetingAt = now + meetingHoursAhead * 60 * minute;
        const time = new Date(meetingAt).toISOString().slice(0, 16).replace('T', ' ');
        const thread = bench.log(person, {
          id: key + ':reply', direction: 'received', text: `Confirming our call for ${time} UTC.`,
          channel: person.platform, kind: 'meeting', at: now - receivedMinutesAgo * minute, simulated: true
        }, true);
        bench.schedule(thread, meetingAt);
      }
      return key;
    });
    if (!bench.searchGoal()) bench.setRecommendations(recommendations, goal, recommendationCriteria);
    return keys;
  }

  function portraitFor(key) {
    const index = contacts.findIndex(contact => prefix + contact.id === key);
    if (index < 0) return null;
    const column = index % 3;
    const row = Math.floor(index / 3);
    const crop = `inset(${row * 50}% ${(2 - column) * 100 / 3}% ${(1 - row) * 50}% ${column * 100 / 3}%)`;
    return { url: 'contact-portraits/harborcheck-team.png', crop };
  }

  function continueOutreach(bench, thread, sent, authorityFor) {
    const earlier = thread.records.find(record => record.id === sent.replyToId);
    const firstContact = !sent.replyToId && thread.records.length === 1;
    const followup = earlier?.id.startsWith('example-followup:') && earlier.kind === 'referral';
    if (!firstContact && !followup) return;
    const reply = firstContact
      ? { kind: 'referral', text: 'Thanks for reaching out. I can introduce you to the colleague who handles this.' }
      : { kind: 'owner', text: 'Before I make the introduction, what commercial terms would you be comfortable committing to?' };
    setTimeout(() => {
      const contact = bench.get(thread.key);
      if (!contact || contact.archived || contact.records.at(-1)?.id !== sent.id) return;
      const replyId = 'example-followup:' + sent.id;
      bench.log(contact, {
        ...reply, id: replyId, direction: 'received',
        channel: sent.channel, simulated: true, at: Date.now()
      });
      if (firstContact && authorityFor(contact.key) === 'routine'
          && contact.records.find(record => record.id === replyId)?.kind === 'referral') {
        window.peopleWorkbench.recordOutreachSend(bench, contact.key, replyId);
      }
    }, Math.max(0, sent.at + 1800 - Date.now()));
  }

  window.TwinWorkspaceExample = Object.freeze({ seed, notes, turns, portraitFor, continueOutreach });
})();
