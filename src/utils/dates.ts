export function getTodayISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

export function isOverdue(isoDate: string | null): boolean {
  if (!isoDate) return false;
  return isoDate < getTodayISO();
}

export function isToday(isoDate: string | null): boolean {
  if (!isoDate) return false;
  return isoDate === getTodayISO();
}

export function isUpcoming(isoDate: string | null): boolean {
  if (!isoDate) return false;
  return isoDate > getTodayISO();
}

export function formatDueDate(isoDate: string | null): string {
  if (!isoDate) return '';
  const today = getTodayISO();
  if (isoDate === today) return 'Today';

  const target = parseLocalDate(isoDate);
  const now = parseLocalDate(today);
  const diffDays = Math.round((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';

  const sameYear = target.getFullYear() === now.getFullYear();
  return target.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}
