import { ReadingSession, SessionDraft } from "./types";

const SESSIONS_KEY = "readingBuddy_sessions";
const DRAFT_KEY = "readingBuddy_draft";

export function getSessions(): ReadingSession[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    return raw ? (JSON.parse(raw) as ReadingSession[]) : [];
  } catch {
    return [];
  }
}

export function saveSession(session: ReadingSession): void {
  const sessions = getSessions();
  sessions.unshift(session);
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
}

export function deleteSession(id: string): void {
  const sessions = getSessions().filter((s) => s.id !== id);
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
}

export function saveDraft(draft: SessionDraft): void {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
}

export function getDraft(): SessionDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as SessionDraft) : null;
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  localStorage.removeItem(DRAFT_KEY);
}

export function getWeekStats(sessions: ReadingSession[]) {
  const now = new Date();
  const weekAgo = new Date(now);
  weekAgo.setDate(now.getDate() - 7);

  const thisWeek = sessions.filter((s) => new Date(s.date) >= weekAgo);
  const totalSeconds = thisWeek.reduce((acc, s) => acc + s.readingTimeSeconds, 0);

  return {
    totalSeconds,
    totalMinutes: Math.floor(totalSeconds / 60),
    totalPages: thisWeek.reduce((acc, s) => acc + s.pagesRead, 0),
    sessionCount: thisWeek.length,
  };
}

export function displayMinutes(totalSeconds: number): string {
  if (totalSeconds === 0) return "0";
  if (totalSeconds < 60) return "< 1";
  return String(Math.floor(totalSeconds / 60));
}

export function getBookSummaries(sessions: ReadingSession[]) {
  const map = new Map<
    string,
    {
      bookTitle: string;
      author: string;
      totalSeconds: number;
      totalMinutes: number;
      totalPages: number;
      sessionCount: number;
    }
  >();

  for (const s of sessions) {
    const key = `${s.bookTitle}|||${s.author}`;
    const existing = map.get(key);
    if (existing) {
      existing.totalSeconds += s.readingTimeSeconds;
      existing.totalMinutes = Math.floor(existing.totalSeconds / 60);
      existing.totalPages += s.pagesRead;
      existing.sessionCount += 1;
    } else {
      map.set(key, {
        bookTitle: s.bookTitle,
        author: s.author,
        totalSeconds: s.readingTimeSeconds,
        totalMinutes: Math.floor(s.readingTimeSeconds / 60),
        totalPages: s.pagesRead,
        sessionCount: 1,
      });
    }
  }

  return Array.from(map.values());
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
