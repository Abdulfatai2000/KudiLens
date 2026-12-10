const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function toDate(value: string | Date): Date {
  return value instanceof Date ? value : new Date(value);
}

/**
 * Check whether two timestamps fall on the same local calendar day.
 */
export function isSameLocalDay(a: string | Date, b: string | Date): boolean {
  const da = toDate(a);
  const db = toDate(b);
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  );
}

/**
 * Format a short local time string (e.g. "2:15 PM").
 */
export function formatTime(value: string | Date): string {
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const period = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${minutes} ${period}`;
}

/**
 * Format a day group heading (e.g. "Today · Dec 9", "Yesterday · Dec 8", or "Mon · Dec 7").
 */
export function formatDayHeading(value: string | Date, now: Date = new Date()): string {
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const monthDay = `${MONTH_SHORT[date.getMonth()]} ${date.getDate()}`;
  if (isSameLocalDay(date, now)) {
    return `Today · ${monthDay}`;
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameLocalDay(date, yesterday)) {
    return `Yesterday · ${monthDay}`;
  }
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return `${weekdays[date.getDay()]} · ${monthDay}`;
}

/**
 * Format a short date with optional time (e.g. "Dec 9, 2026").
 */
export function formatShortDate(value: string | Date): string {
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return `${MONTH_SHORT[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

export interface DateRangeIso {
  startIso: string;
  endIso: string;
}

/**
 * Local day bounds (00:00:00.000 to 23:59:59.999) per BR-01.
 */
export function getLocalDayRange(reference: Date = new Date()): DateRangeIso {
  const start = new Date(
    reference.getFullYear(),
    reference.getMonth(),
    reference.getDate(),
    0,
    0,
    0,
    0
  );
  const end = new Date(
    reference.getFullYear(),
    reference.getMonth(),
    reference.getDate(),
    23,
    59,
    59,
    999
  );
  return { startIso: start.toISOString(), endIso: end.toISOString() };
}

/**
 * Local week bounds starting Monday (NFR-LC-02).
 */
export function getLocalWeekRange(
  reference: Date = new Date(),
  offsetWeeks = 0
): DateRangeIso {
  const day = reference.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const start = new Date(
    reference.getFullYear(),
    reference.getMonth(),
    reference.getDate() + diffToMonday + offsetWeeks * 7,
    0,
    0,
    0,
    0
  );
  const end = new Date(
    start.getFullYear(),
    start.getMonth(),
    start.getDate() + 6,
    23,
    59,
    59,
    999
  );
  return { startIso: start.toISOString(), endIso: end.toISOString() };
}

/**
 * Local calendar month bounds starting on the 1st (BR-03).
 */
export function getLocalMonthRange(
  reference: Date = new Date(),
  offsetMonths = 0
): DateRangeIso {
  const start = new Date(
    reference.getFullYear(),
    reference.getMonth() + offsetMonths,
    1,
    0,
    0,
    0,
    0
  );
  const end = new Date(
    start.getFullYear(),
    start.getMonth() + 1,
    0,
    23,
    59,
    59,
    999
  );
  return { startIso: start.toISOString(), endIso: end.toISOString() };
}

export function formatCsvDate(value: string | Date): string {
  const d = toDate(value);
  if (Number.isNaN(d.getTime())) {
    return '';
  }
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function formatCsvTime(value: string | Date): string {
  const d = toDate(value);
  if (Number.isNaN(d.getTime())) {
    return '';
  }
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

