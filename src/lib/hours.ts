import type { DayHours, Outlet } from "@/content/types";

export type OpenStatus =
  | { state: "unknown" }
  | { state: "open"; until: string }
  | { state: "opens-today"; at: string }
  | { state: "opens-later"; at: string; day: number }
  | { state: "closed" };

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Weekday (0 = Sunday) and minutes since midnight in Nashik, whatever the visitor's own zone. */
export function istClock(now: Date): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const read = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return {
    day: WEEKDAYS.indexOf(read("weekday")),
    minutes: Number(read("hour")) * 60 + Number(read("minute")),
  };
}

const toMinutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

const runsPastMidnight = (hours: NonNullable<DayHours>) =>
  toMinutes(hours.close) <= toMinutes(hours.open);

export function openStatus(outlet: Pick<Outlet, "hours">, now: Date): OpenStatus {
  const week = outlet.hours;
  if (!week || week.length !== 7) return { state: "unknown" };
  const { day, minutes } = istClock(now);

  // Still inside last night's shift?
  const yesterday = week[(day + 6) % 7];
  if (yesterday && runsPastMidnight(yesterday) && minutes < toMinutes(yesterday.close)) {
    return { state: "open", until: yesterday.close };
  }

  const today = week[day];
  if (today) {
    const opens = toMinutes(today.open);
    const closes = runsPastMidnight(today) ? 24 * 60 : toMinutes(today.close);
    if (minutes >= opens && minutes < closes) return { state: "open", until: today.close };
    if (minutes < opens) return { state: "opens-today", at: today.open };
  }

  for (let ahead = 1; ahead <= 7; ahead++) {
    const next = week[(day + ahead) % 7];
    if (next) return { state: "opens-later", at: next.open, day: (day + ahead) % 7 };
  }
  return { state: "closed" };
}

/** "22:30" → "10:30 PM" */
export function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const suffix = h % 24 >= 12 ? "PM" : "AM";
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export type HoursRow = { from: number; to: number; hours: DayHours };

/** Monday-first rows with equal days merged: Mon–Fri, Sat, Sun. `null` when not confirmed. */
export function hoursRows(outlet: Pick<Outlet, "hours">): HoursRow[] | null {
  const week = outlet.hours;
  if (!week || week.length !== 7) return null;
  const rows: HoursRow[] = [];
  for (const day of [1, 2, 3, 4, 5, 6, 0]) {
    const hours = week[day];
    const last = rows.at(-1);
    if (last && last.hours?.open === hours?.open && last.hours?.close === hours?.close) last.to = day;
    else rows.push({ from: day, to: day, hours });
  }
  return rows;
}

type HoursWords = { status: { days: string[]; closed: string }; outletsPage: { every: string } };

export function rowDays({ from, to }: HoursRow, t: HoursWords): string {
  const { days } = t.status;
  if (from === 1 && to === 0) return t.outletsPage.every;
  return from === to ? days[from] : `${days[from]}–${days[to]}`;
}

/** "Every day 11:00 AM–10:30 PM" */
export function hoursSummary(outlet: Pick<Outlet, "hours">, t: HoursWords): string | null {
  const rows = hoursRows(outlet);
  if (!rows) return null;
  return rows
    .map((row) =>
      [rowDays(row, t), row.hours ? `${formatTime(row.hours.open)}–${formatTime(row.hours.close)}` : t.status.closed].join(" "),
    )
    .join(", ");
}
