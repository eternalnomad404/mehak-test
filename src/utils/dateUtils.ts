/**
 * Utility functions for formatting and evaluating task due dates
 */

export function getTodayISO(): string {
  const today = new Date();
  return today.toISOString().split('T')[0];
}

export function getRelativeISO(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split('T')[0];
}

export function formatDueDate(dateString: string): string {
  if (!dateString) return 'No due date';

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const parts = dateString.split('-');
  if (parts.length !== 3) return dateString;

  const target = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
  target.setHours(0, 0, 0, 0);

  const diffTime = target.getTime() - today.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';
  if (diffDays < -1) {
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    return target.toLocaleDateString('en-US', options);
  }

  const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
  return target.toLocaleDateString('en-US', options);
}

export function isOverdue(dateString: string, completed: boolean): boolean {
  if (completed || !dateString) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const parts = dateString.split('-');
  if (parts.length !== 3) return false;

  const target = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
  target.setHours(0, 0, 0, 0);

  return target.getTime() < today.getTime();
}

export function isDueToday(dateString: string, completed: boolean): boolean {
  if (completed || !dateString) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const parts = dateString.split('-');
  if (parts.length !== 3) return false;

  const target = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
  target.setHours(0, 0, 0, 0);

  return target.getTime() === today.getTime();
}
