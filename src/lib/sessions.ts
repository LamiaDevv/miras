import type { CriterionId } from "./questions";

export type Session = {
  id: string; date: string; trackId: string; question: string;
  seconds: number; limit: number; scores: Record<CriterionId, number>; note: string;
};

const KEY = "interview-coach:sessions";

export function loadSessions(): Session[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Session[]; } catch { return []; }
}
export function saveSession(s: Session) {
  localStorage.setItem(KEY, JSON.stringify([...loadSessions(), s]));
}
export function clearSessions() { localStorage.removeItem(KEY); }

export function average(s: Session): number {
  const v = Object.values(s.scores);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
}
