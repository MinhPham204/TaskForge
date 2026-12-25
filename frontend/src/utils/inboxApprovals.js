/**
 * Find the live approval request behind an Inbox notification.
 *
 * Notifications outlive the request they announce, so only an entry in the
 * server's approval queue (pending, assigned to this user) can be acted on.
 */
export const findPendingApproval = (notification, queue) => {
  if (!notification || !Array.isArray(queue)) return null;
  const { resourceType, resourceId } = notification;
  if (!resourceId) return null;

  if (resourceType === 'TASK_APPROVAL_REQUEST') {
    return queue.find((approval) => approval.id === resourceId) ?? null;
  }
  if (resourceType === 'TASK') {
    return queue.find((approval) => approval.taskId === resourceId) ?? null;
  }
  return null;
};
