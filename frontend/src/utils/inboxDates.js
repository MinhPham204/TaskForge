/**
 * Place a notification in the Inbox by local calendar day, not by elapsed
 * hours: 23:59 last night is "yesterday" one minute later.
 */
export const describeNotificationDate = (createdAt, now = new Date()) => {
  const parsed = createdAt ? new Date(createdAt) : now;
  const date = Number.isNaN(parsed.getTime()) ? now : parsed;
  const startOfDay = (daysAgo) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo);
  const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (date >= startOfDay(0)) return { timeframe: 'today', timestamp: time };
  if (date >= startOfDay(1)) return { timeframe: 'yesterday', timestamp: time };
  return {
    timeframe: 'earlier',
    timestamp: date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      ...(date.getFullYear() !== now.getFullYear() && { year: 'numeric' }),
    }),
  };
};
