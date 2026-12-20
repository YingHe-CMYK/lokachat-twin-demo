'use strict';

// Run node scout-service/build-roster.cjs after refreshing the public directory.
// Each short English note summarizes the corresponding directory.json project.
// Names, titles, links and photos are resolved from the same profile key.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const profiles = require('../profiles.json');
const projects = new Map(require('../directory.json').projects.map(project => [project.domain, project]));
const base = path.resolve(__dirname, '..');

const lists = [
  ['Marketplace builders', [
    ['candidately.com|Daniel Bartakovics', 'Co-founded Gustav, a hiring marketplace that reached over 5,000 staffing firms before its acquisition in 2023.', 'Gustav'],
    ['kita.ai|Carmel Limcaoco', 'Co-founded DAHA and helped launch a marketplace at Stanford.', 'DAHA'],
    ['peoplebox.ai|Abhinav Chugh', 'Built Waybiz, a B2B marketplace spanning more than 80,000 businesses in 110 countries.', 'Waybiz'],
    ['avoice.co|Chawin Asavasaetakul', 'Co-founded Yindii, a surplus food marketplace with over 700,000 users across four countries.', 'Yindii'],
    ['joincarma.com|Suleyman Alasgarli', 'Built Slabkick, a marketplace for graded cards with over 10,000 active users.', 'Slabkick'],
    ['getqlo.com|Ryan Hu', 'Built a commercial insurance marketplace that received an acquisition offer from a public insurer.', 'commercial insurance marketplace'],
    ['thebillow.ai|Philip Moniaga', 'Co-founded a trading platform as CTO. His profile reports over $1 billion in trading volume.', 'trading platform'],
    ['anyalpha.ai|Shirley (Shiyi) Peng', 'Built trading systems at Coinbase and LSEG before co-founding AnyAlpha, a platform for automated trading.', 'Coinbase and LSEG'],
    ['stoaexchange.com|Kaan Yigit', 'Built oil and gas trading systems at Uniper and co-founded Stoa, a marketplace for GPUs and AI hardware.', 'trading systems'],
    ['maingen.com|Phillip Yan', 'Shipped exchange infrastructure supporting over $150 million in volume, according to his profile.', 'exchange infra'],
    ['superserve.ai|Pavitra Bhalla', 'Built capital markets software as a founding engineer and engineering director at Long-Term Stock Exchange.', 'Long-Term Stock Exchange'],
    ['orchestra.ai|Aamir Poonawalla', 'Built the auction platform and ad delivery infrastructure at Instacart.', 'auction platform'],
  ]],
  ['Voice AI founders', [
    ['assemblyai.com|Dylan Fox', 'AssemblyAI builds speech models that transcribe audio and extract insights from conversations.'],
    ['knowtex.ai|Caroline Zhang', 'Knowtex uses voice AI to automate clinical documentation for healthcare teams.'],
    ['aquavoice.com|Finnian Brown', 'Aqua Voice offers private dictation on phones and computers and takes meeting notes without a bot.'],
    ['issen.com|Mariano Sorgente', 'ISSEN gives language learners spoken practice with a voice tutor that corrects them as they talk.'],
    ['vahan.ai|Madhav Krishna', 'Vahan uses voice AI to find, screen and onboard workers in India.'],
    ['elbic.com|Viktor Presber', 'Elbic develops voice models for live conversations, speech synthesis, transcription and noise removal.'],
    ['sona8.com|Madeleine Malmsten', 'Sona8 conducts multilingual voice interviews by phone or browser and identifies recurring themes across an organization.'],
    ['featherhq.com|Saurabh Jain', 'Feather builds voice models, telephony and infrastructure for contact centers.'],
    ['talkingcomputers.ai|Zayaan Mulla', 'Talking Computers builds interaction models for voice agents.'],
  ]],
  ['Developer tool founders', [
    ['theneo.io|Ana Robakidze', 'Theneo helps developers write and publish API documentation together, with live editing and changelogs.'],
    ['exa.ai|William Bryk', 'Exa gives AI agents a search API for retrieving live web data and structured research results.'],
    ['recall.ai|David Gu', 'Recall.ai gives developers access to meeting recordings, transcripts and metadata from Zoom, Google Meet and Teams.'],
    ['replicas.dev|Connor Loi', 'Replicas runs coding agents in isolated cloud environments that teams can start from Slack, Linear or GitHub.'],
    ['joincurrent.io|Alon Zuman', 'Current lets developers run multiple coding agents on one computer and review each session separately.'],
    ['graphify.com|Safi Shamsi', 'Graphify helps developers and coding agents check which parts of a codebase a change might break.'],
    ['vespin.dev|Charles Pan', 'Vespin gives software teams and their coding agents a shared workspace for engineering tasks.'],
    ['codag.ai|Michael Zhou', 'Codag helps Claude Code and Codex process large tool outputs more efficiently to reduce the cost of coding tasks.'],
    ['useclick.ai|Aditya Asgaonkar', 'Click offers an API for managing agents, persistent sessions and isolated environments for running code.'],
  ]],
  ['Sales tech founders', [
    ['usesimple.ai|Catheryn Li', 'Simple AI builds agents that answer sales calls, book appointments and take orders.'],
    ['artisan.co|Jaspar Carmichael-Jack', 'Artisan builds an AI platform for automating outbound sales.'],
    ['coldreach.ai|Xiaohan Shen', 'Coldreach uses buying signals to identify potential customers, research them and send outreach.'],
    ['happenstance.ai|Alex Teichman', 'Happenstance helps sales teams find shared connections and paths to warm introductions.'],
    ['usergems.com|Christian Kletzl', 'UserGems helps teams identify potential buyers and personalize sales outreach and advertising.'],
    ['getrevamp.ai|Stephen Campbell', 'Revamp uses AI agents to research accounts, reconnect with prospects and schedule sales meetings.'],
    ['inaccord.com|Ross Rich', 'Accord turns successful sales practices into playbooks that sales teams can follow on each deal.'],
    ['caretta.so|Kayra Bahadir', 'Caretta helps sales reps respond to questions and objections in real time during calls.'],
    ['getcoach.com|Mathieu Perez', 'Coach gives field sales reps personalized feedback after each customer meeting.'],
  ]],
  ['Researchers turned founders', [
    ['outerport.com|Towaki Takikawa', 'Worked on neural fields and 3D vision for simulation as a research scientist at NVIDIA.', 'NVIDIA'],
    ['blank.bio|Ian Shi', 'Develops models for RNA therapeutics at Blank Bio after a computer science PhD at the University of Toronto.', 'RNA therapeutics'],
    ['sync.so|Rudrabha Mukhopadhyay', 'Co-authored Wav2Lip and now builds audio and video models at Sync Labs.', 'Wav2Lip'],
    ['lightscreen.ai|Gavin Saldanha', 'Co-founded Lightscreen AI and published research on text generation with IBM Watson.', 'IBM Watson'],
    ['aemon.ai|Ray Xu', 'Worked on language model training and retrieval and published papers at ICLR and EMNLP.', 'ICLR'],
    ['tryandai.com|Herbert Turner', 'Worked on applied machine learning and fine-tuned language models at Google before co-founding &AI.', 'Google'],
    ['inkbox.ai|Dima Vremenko', 'Co-authored six publications and built clinical prediction tools using pathology images and health records at Harvard Medical School.', 'Harvard Medical School'],
    ['osium.ai|Sarah Najmark', 'Led AI research at Stanford and worked on complex systems at Google X before co-founding Osium AI.', 'Stanford University'],
    ['research.repovive.com|Shayan Chashm Jahan', 'Published papers at NeurIPS and ICLR and built math datasets with proofs checked in Lean for AI labs.', 'NeurIPS and ICLR'],
  ]],
];

const seen = new Set();
const roster = lists.map(([title, entries]) => ({
  title,
  people: entries.map(([key, description, prior]) => {
    const [domain, name] = key.split('|');
    const person = profiles[key];
    const project = projects.get(domain);
    assert(person && project?.description && person.title?.startsWith('Founder'), key);
    assert(project.founder?.includes(name) && project.founder_source?.startsWith('https://'), key);
    if (prior) assert(person.founder_bio.includes(prior), key);
    const photo = 'portraits/' + person.photo + '.jpg';
    assert(/^[0-9a-f]+$/.test(person.photo) && fs.statSync(path.join(base, photo)).size > 0, key);
    const linkedin = person.linkedin_url;
    const x = person.twitter_url || '';
    const website = project.url;
    assert(/^https:\/\/(www\.)?linkedin\.com\/in\/[^/]+/.test(linkedin), key);
    assert(!x || /^https:\/\/(www\.)?(twitter|x)\.com\/[^/]+/.test(x), key);
    assert.equal(new URL(website).hostname.replace(/^www\./, ''), domain, key);
    for (const value of [linkedin, photo, name]) {
      assert(!seen.has(value), 'Duplicate in roster: ' + value);
      seen.add(value);
    }
    const role = person.title.replace('Founder/', 'Founder & ');
    const company = project.name.replace(/ \(formerly .+\)$/, '');
    return { name, role, company, photo, linkedin, x, website, source: project.founder_source, description, prior };
  }),
}));

const output = '// Generated by scout-service/build-roster.cjs from public directory records.\n' +
  'window.ScoutRoster = ' + JSON.stringify(roster, null, 2) + ';\n';
fs.writeFileSync(path.join(base, 'scout-roster.js'), output);
