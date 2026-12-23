export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function addDays(dateKey: string, delta: number): string {
  const dt = parseDateKey(dateKey);
  dt.setDate(dt.getDate() + delta);
  return toDateKey(dt);
}

export function getDateRange(endDateKey: string, days: number): string[] {
  const result: string[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    result.push(addDays(endDateKey, -i));
  }
  return result;
}

export function formatShortDate(dateKey: string, monthsShort: string[]): string {
  const dt = parseDateKey(dateKey);
  const month = monthsShort[dt.getMonth()] ?? '';
  return `${dt.getDate()} ${month}`;
}

export function getWeekdayLabel(dateKey: string, weekdays: string[]): string {
  const dt = parseDateKey(dateKey);
  return weekdays[dt.getDay()] ?? '';
}

export function compareDateKeys(a: string, b: string): number {
  return a.localeCompare(b);
}
