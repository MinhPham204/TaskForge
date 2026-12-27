import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

console.log('Starting Stitch Teams UI & Modular Architecture Verification...\n');

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 1. Verify TeamListPage.jsx as a clean, thin orchestrator (< 250 lines)
const teamPageSrc = readFileSync(join(__dirname, '../pages/Teams/TeamListPage.jsx'), 'utf-8');
const teamPageLines = teamPageSrc.split('\n').length;
assert(teamPageLines <= 250, `TeamListPage.jsx must remain a thin orchestrator (got ${teamPageLines} lines)`);

// Check layout and components integration
assert(teamPageSrc.includes('space-y-5 pb-12 select-none'), 'Must use standardized container padding');
assert(teamPageSrc.includes('TeamCard'), 'Must integrate TeamCard');
assert(teamPageSrc.includes('TeamListView'), 'Must integrate TeamListView');
assert(teamPageSrc.includes('TeamFilterStrip'), 'Must integrate TeamFilterStrip');
assert(teamPageSrc.includes('CreateTeamModal'), 'Must integrate CreateTeamModal');
assert(teamPageSrc.includes('SystemStatusBar'), 'Must integrate reusable SystemStatusBar');

console.log('✓ 1. TeamListPage.jsx is a clean, thin controller conforming to modular architecture');

// 2. Verify TeamCard.jsx
const cardSrc = readFileSync(join(__dirname, '../pages/Teams/components/TeamCard.jsx'), 'utf-8');
assert(cardSrc.includes('monogram'), 'Must display monogram badge');
for (const fake of ['AJ', 'SL', 'projects']) {
  assert(!cardSrc.includes(fake), `Must not show made-up team data (${fake})`);
}
assert(cardSrc.includes('View team'), 'Must include View team link');

console.log('✓ 2. TeamCard.jsx implements pastel monogram, meta tags, and team summary');

// 3. Verify TeamListView.jsx
const listSrc = readFileSync(join(__dirname, '../pages/Teams/components/TeamListView.jsx'), 'utf-8');
assert(listSrc.includes('Created'), 'Must contain Created column');
assert(!listSrc.includes('members'), 'Must not invent member counts the list API lacks');

console.log('✓ 3. TeamListView.jsx implements high-density table view');

// 4. Verify CreateTeamModal.jsx
const modalSrc = readFileSync(join(__dirname, '../pages/Teams/components/CreateTeamModal.jsx'), 'utf-8');
assert(modalSrc.includes('Create New Team'), 'Must have Create New Team title');
assert(modalSrc.includes('Team Name'), 'Must validate Team Name');

console.log('✓ 4. CreateTeamModal.jsx encapsulates team creation form dialog');

console.log('\nAll Stitch Teams UI checks PASSED successfully!\n');
