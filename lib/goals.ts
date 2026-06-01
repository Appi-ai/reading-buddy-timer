import { ReadingSession } from "./types";

// ─── Types & defaults ────────────────────────────────────────────────────────

export interface ReadingGoals {
  dailyMinutes: number;
  weeklyMinutes: number;
  weeklyPages: number;
}

export const DEFAULT_GOALS: ReadingGoals = {
  dailyMinutes: 20,
  weeklyMinutes: 100,
  weeklyPages: 50,
};

const GOALS_KEY = "readingBuddy_goals";

// ─── Goal storage ────────────────────────────────────────────────────────────

export function getGoals(): ReadingGoals {
  if (typeof window === "undefined") return { ...DEFAULT_GOALS };
  try {
    const raw = localStorage.getItem(GOALS_KEY);
    if (!raw) return { ...DEFAULT_GOALS };
    return { ...DEFAULT_GOALS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_GOALS };
  }
}

export function saveGoals(goals: ReadingGoals): void {
  localStorage.setItem(GOALS_KEY, JSON.stringify(goals));
}

// ─── Date helpers ────────────────────────────────────────────────────────────

/** "YYYY-MM-DD" in the user's local timezone */
export function toLocalDateStr(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** Parse "YYYY-MM-DD" back to a local noon Date to avoid DST issues */
function fromLocalDateStr(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

/** Monday of the current week at midnight */
export function getWeekStart(): Date {
  const now = new Date();
  const day = now.getDay(); // 0 = Sun, 1 = Mon…
  const daysFromMonday = day === 0 ? 6 : day - 1;
  const monday = new Date(now);
  monday.setDate(now.getDate() - daysFromMonday);
  monday.setHours(0, 0, 0, 0);
  return monday;
}

// ─── Session filters ─────────────────────────────────────────────────────────

export function getTodaySessions(sessions: ReadingSession[]): ReadingSession[] {
  const today = toLocalDateStr(new Date());
  // Convert each session's UTC ISO date to the user's local date for comparison
  return sessions.filter((s) => toLocalDateStr(new Date(s.date)) === today);
}

export function getThisWeekSessions(
  sessions: ReadingSession[]
): ReadingSession[] {
  const weekStart = getWeekStart();
  return sessions.filter((s) => new Date(s.date) >= weekStart);
}

// ─── Aggregations ────────────────────────────────────────────────────────────

export function getTotalMinutes(sessions: ReadingSession[]): number {
  const secs = sessions.reduce((sum, s) => sum + s.readingTimeSeconds, 0);
  return Math.floor(secs / 60);
}

export function getTotalSeconds(sessions: ReadingSession[]): number {
  return sessions.reduce((sum, s) => sum + s.readingTimeSeconds, 0);
}

export function getTotalPages(sessions: ReadingSession[]): number {
  return sessions.reduce((sum, s) => sum + s.pagesRead, 0);
}

/** Returns 0–100, capped at 100 */
export function getGoalPercent(current: number, goal: number): number {
  if (goal <= 0) return 0;
  return Math.min(100, Math.round((current / goal) * 100));
}

// ─── Reading streak ──────────────────────────────────────────────────────────

/**
 * Counts consecutive days with at least one session, ending today.
 * If today has no session yet but yesterday does, the streak is still
 * considered "alive" — we count backward from yesterday.
 */
export function getReadingStreak(sessions: ReadingSession[]): number {
  if (sessions.length === 0) return 0;

  // Convert UTC ISO dates to local dates before building the set
  const dateSet = new Set(sessions.map((s) => toLocalDateStr(new Date(s.date))));
  const today = toLocalDateStr(new Date());
  // Use setDate to get yesterday — avoids DST-edge-case with raw ms subtraction
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = toLocalDateStr(yesterdayDate);

  // Streak anchor: today if read, yesterday if not
  const anchor = dateSet.has(today)
    ? today
    : dateSet.has(yesterday)
    ? yesterday
    : null;

  if (!anchor) return 0;

  let streak = 0;
  let cursor = fromLocalDateStr(anchor);

  while (true) {
    const ds = toLocalDateStr(cursor);
    if (!dateSet.has(ds)) break;
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export function getStreakMessage(streak: number): string {
  if (streak === 0) return "Start your streak today!";
  if (streak === 1) return "Great start! 🌱";
  if (streak < 7) return "You're building a great habit! 🔥";
  return "Amazing reading streak! 🏆";
}
