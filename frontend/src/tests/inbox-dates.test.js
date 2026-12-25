import assert from 'node:assert/strict';
import { describeNotificationDate } from '../utils/inboxDates.js';

const now = new Date(2026, 0, 2, 0, 1);
const frame = (date) => describeNotificationDate(date.toISOString(), now).timeframe;

assert.equal(frame(new Date(2026, 0, 2, 0, 0)), 'today');
assert.equal(frame(new Date(2026, 0, 1, 23, 59)), 'yesterday');
assert.equal(frame(new Date(2026, 0, 1, 0, 0)), 'yesterday');
assert.equal(frame(new Date(2025, 11, 31, 23, 59)), 'earlier');
assert.equal(frame(new Date(2026, 0, 2, 9, 0)), 'today', 'server clock slightly ahead');
assert.equal(describeNotificationDate(new Date(2025, 8, 26).toISOString(), now).timestamp, 'Sep 26, 2025');
assert.equal(describeNotificationDate(new Date(2026, 8, 26).toISOString(), new Date(2026, 11, 25)).timestamp, 'Sep 26');
assert.equal(describeNotificationDate(undefined, now).timeframe, 'today');
assert.equal(describeNotificationDate('not-a-date', now).timeframe, 'today');

console.log('Inbox date grouping checks passed.');
