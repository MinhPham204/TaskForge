import assert from 'node:assert/strict';
import { findPendingApproval } from '../utils/inboxApprovals.js';

const queue = [
  { id: 'request-1', taskId: 'task-1', projectId: 'project-1' },
  { id: 'request-2', taskId: 'task-2', projectId: 'project-1' },
];
const request = (resourceId) => ({ resourceType: 'TASK_APPROVAL_REQUEST', resourceId, safePayload: { taskId: 'task-1' } });

assert.equal(findPendingApproval(request('request-1'), queue), queue[0]);
assert.equal(findPendingApproval({ resourceType: 'TASK', resourceId: 'task-2' }, queue), queue[1]);
// An old notification must not resolve a newer request on the same task.
assert.equal(findPendingApproval(request('request-0'), queue), null);
assert.equal(findPendingApproval({ resourceType: 'PROJECT', resourceId: 'task-1' }, queue), null);
assert.equal(findPendingApproval({ resourceType: 'TASK' }, [{ id: 'x' }]), null);
assert.equal(findPendingApproval(undefined, queue), null, 'sample items have no server notification');
assert.equal(findPendingApproval(request('request-1'), undefined), null);

console.log('Inbox approval matching checks passed.');
