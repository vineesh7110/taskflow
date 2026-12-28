// Due dates are calendar dates ("YYYY-MM-DD"), so they are compared as such, without times.
const DAY_MS = 24 * 60 * 60 * 1000;

const toDateString = (date) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');

export const today = () => toDateString(new Date());

export const formatDate = (dateString) =>
  new Date(`${dateString}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

export const formatTimestamp = (iso) => formatDate(toDateString(new Date(iso)));

export const daysUntil = (dateString) => Math.round((Date.parse(dateString) - Date.parse(today())) / DAY_MS);

export const isOverdue = (task) => task.status !== 'Completed' && daysUntil(task.due_date) < 0;

export function describeDeadline(dateString) {
  const days = daysUntil(dateString);
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  if (days > 1) return `Due in ${days} days`;
  return days === -1 ? '1 day overdue' : `${-days} days overdue`;
}
