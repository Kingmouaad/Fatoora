/**
 * Calendar dates are "YYYY-MM-DD" strings and months are "YYYY-MM" strings.
 * "Today" is always today in Algiers, wherever the server runs.
 */
export const DEADLINE_DAY = 20;

const algiersDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Algiers",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function todayInAlgiers(now = new Date()): string {
  return algiersDay.format(now);
}

export function monthOf(date: string): string {
  return date.slice(0, 7);
}

export function addMonths(month: string, count: number): string {
  const [year, index] = month.split("-").map(Number);
  return new Date(Date.UTC(year, index - 1 + count, 1)).toISOString().slice(0, 7);
}

/** First day of the month and first day of the next one, for "issueDate >= from AND < to". */
export function monthDates(month: string): { from: Date; to: Date } {
  return { from: toDbDate(`${month}-01`), to: toDbDate(`${addMonths(month, 1)}-01`) };
}

/** The same month as real instants, for timestamps such as createdAt. Algeria is UTC+1 all year. */
export function monthInstants(month: string): { from: Date; to: Date } {
  return {
    from: new Date(`${month}-01T00:00:00+01:00`),
    to: new Date(`${addMonths(month, 1)}-01T00:00:00+01:00`),
  };
}

/** A Postgres DATE column travels through Prisma as midnight UTC. */
export function toDbDate(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

export function fromDbDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** The next 20th that is still ahead. On the 20th itself "before the 20th" has passed, so it moves on. */
export function nextDeadline(today: string): { date: string; daysLeft: number } {
  const month = monthOf(today);
  const day = Number(today.slice(8));
  const date = `${day < DEADLINE_DAY ? month : addMonths(month, 1)}-${DEADLINE_DAY}`;
  const daysLeft = (toDbDate(date).getTime() - toDbDate(today).getTime()) / 86_400_000;
  return { date, daysLeft };
}

function format(date: string, options: Intl.DateTimeFormatOptions): string {
  return toDbDate(date).toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });
}

export function formatDate(date: string): string {
  return format(date, { day: "2-digit", month: "short", year: "numeric" });
}

export function formatDayMonth(date: string): string {
  return format(date, { day: "numeric", month: "short" });
}

export function formatMonth(month: string): string {
  return format(`${month}-01`, { month: "long", year: "numeric" });
}
