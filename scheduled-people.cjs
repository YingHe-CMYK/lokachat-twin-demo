const fs = require('node:fs');

global.window = {};
require('./people-criteria.js');
require('./people-collections-data.js');
require('./investor-contacts.js');
require('./people-outreach.js');
require('./people-finder.js');

const request = fs.readFileSync(0, 'utf8').trim();
const flow = { outreach: {} };
window.peopleFinder.beginRequest(flow, request, { allowClarification: false });
const ids = flow.outreach.search.ids;
const people = window.peopleOutreach.allCandidates(flow.outreach)
  .map(({ id, name, organization, role }) => ({ id, name, organization, role }));
process.stdout.write(JSON.stringify({ ids, criteria: flow.criteria, people }));
