// Numbers shown on Today and Journal, all computed from the history saved in this browser.

const DAY = 24 * 60 * 60 * 1000;
export const dayKey = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${x.getMonth()}-${x.getDate()}`;
};
const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

// Monday of this week, local time.
export function weekStart(now = new Date()) {
  const d = startOfDay(now);
  const back = (d.getDay() + 6) % 7;
  return new Date(d.getTime() - back * DAY);
}

export function thisWeek(history, now = new Date()) {
  const start = weekStart(now);
  const days = Array.from({ length: 7 }, (_, i) => new Date(start.getTime() + i * DAY));
  const done = new Set(history.map((h) => dayKey(h.at)));
  const inWeek = history.filter((h) => new Date(h.at) >= start);
  return {
    days: days.map((d) => ({ date: d, trained: done.has(dayKey(d)), today: dayKey(d) === dayKey(now), future: d > now })),
    sessions: inWeek.length,
    minutes: inWeek.reduce((s, h) => s + (h.minutes || 0), 0),
  };
}

// Days in a row with at least one session, ending today or yesterday.
export function streak(history, now = new Date()) {
  const done = new Set(history.map((h) => dayKey(h.at)));
  let d = startOfDay(now);
  if (!done.has(dayKey(d))) d = new Date(d.getTime() - DAY);
  let n = 0;
  while (done.has(dayKey(d))) {
    n += 1;
    d = new Date(d.getTime() - DAY);
  }
  return n;
}

export function greeting(now = new Date()) {
  const h = now.getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export const fmtDay = (d) => new Date(d).toLocaleDateString("en-US", { weekday: "short" });
export const fmtShort = (d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
