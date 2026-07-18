import type { Box, Progress, WordStat } from "./types";
import { DEFAULT_STAT } from "./selectors";

const KEY = "hsk1-flashcards:progress:v1";

export const EMPTY_PROGRESS: Progress = { currentPage: 0, wordStats: {} };

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw) as unknown;
    if (typeof parsed !== "object" || parsed === null) return EMPTY_PROGRESS;
    const p = parsed as Partial<Progress>;
    return {
      currentPage: typeof p.currentPage === "number" ? p.currentPage : 0,
      wordStats: sanitizeStats(p.wordStats),
    };
  } catch {
    // Corrupt or unavailable storage shouldn't block studying.
    return EMPTY_PROGRESS;
  }
}

export function saveProgress(progress: Progress): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota/private-mode failures — the session still works in memory.
  }
}

export function clearProgress(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // nothing to do
  }
}

function sanitizeStats(stats: unknown): Record<string, WordStat> {
  if (typeof stats !== "object" || stats === null) return {};
  const out: Record<string, WordStat> = {};
  for (const [id, value] of Object.entries(stats as Record<string, unknown>)) {
    if (typeof value !== "object" || value === null) continue;
    const s = value as Partial<WordStat>;
    const box = typeof s.box === "number" && s.box >= 1 && s.box <= 5 ? (Math.round(s.box) as Box) : DEFAULT_STAT.box;
    out[id] = {
      box,
      seenCount: typeof s.seenCount === "number" ? s.seenCount : 0,
      correctCount: typeof s.correctCount === "number" ? s.correctCount : 0,
      lastSeen: typeof s.lastSeen === "number" ? s.lastSeen : null,
    };
  }
  return out;
}
