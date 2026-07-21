import type { Box, Progress, Word, WordStat } from "./types";
import { LESSON_STARTS } from "./vocab";

export const DEFAULT_STAT: WordStat = { box: 1, seenCount: 0, correctCount: 0, lastSeen: null };

/**
 * The deck: every word introduced up through `currentPage`, cumulative.
 * This is the whole progress model — nothing beyond the page you've read is in play.
 */
export function getAvailableWords(vocab: Word[], currentPage: number): Word[] {
  if (!Number.isFinite(currentPage) || currentPage < 0) return [];
  return vocab.filter((w) => w.page <= currentPage);
}

/** How many words exist beyond the current page (for the "X still locked" hint). */
export function getLockedCount(vocab: Word[], currentPage: number): number {
  return vocab.length - getAvailableWords(vocab, currentPage).length;
}

/** Fallback scoping by lesson, in case page numbers ever need bypassing. */
export function getWordsByLesson(vocab: Word[], maxLesson: number): Word[] {
  return vocab.filter((w) => w.lesson <= maxLesson);
}

/** Highest lesson fully or partly reached at this page — powers "covers through Lesson N". */
export function lessonForPage(currentPage: number): number | null {
  let found: number | null = null;
  for (const { lesson, page } of LESSON_STARTS) {
    if (page <= currentPage) found = lesson;
  }
  return found;
}

export function statFor(progress: Progress, id: string): WordStat {
  return progress.wordStats[id] ?? DEFAULT_STAT;
}

/** Leitner: "Got it" promotes one box (max 5); "Still learning" drops straight back to box 1. */
export function nextBox(box: Box, gotIt: boolean): Box {
  if (!gotIt) return 1;
  return Math.min(5, box + 1) as Box;
}

/**
 * Session order: lowest box first (least known), then least-recently-seen,
 * with a shuffle inside each box so it isn't the same run every time.
 */
export function buildQueue(words: Word[], progress: Progress): Word[] {
  const shuffled = shuffle(words);
  return shuffled.sort((a, b) => {
    const sa = statFor(progress, a.id);
    const sb = statFor(progress, b.id);
    if (sa.box !== sb.box) return sa.box - sb.box;
    return (sa.lastSeen ?? 0) - (sb.lastSeen ?? 0);
  });
}

export function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Words whose most recent self-report was "Still learning".
 * "Still learning" resets a word to box 1; "Got it" always pushes it to box >= 2.
 * So a seen word sitting in box 1 is exactly one you last marked "Still learning".
 * (Unseen words default to box 1 too, hence the seenCount guard — otherwise the
 * whole deck would count as "missed" and marking a card would appear to do nothing.)
 */
export function getMissedWords(words: Word[], progress: Progress): Word[] {
  return words.filter((w) => {
    const s = statFor(progress, w.id);
    return s.seenCount > 0 && s.box === 1;
  });
}

export function getMasteredWords(words: Word[], progress: Progress): Word[] {
  return words.filter((w) => statFor(progress, w.id).box >= 4);
}

/** Compare a typed pinyin answer, tolerating missing tone marks and spacing. */
export function pinyinMatches(input: string, expected: string): boolean {
  return stripTones(input) === stripTones(expected);
}

const TONE_MAP: Record<string, string> = {
  ā: "a", á: "a", ǎ: "a", à: "a",
  ē: "e", é: "e", ě: "e", è: "e",
  ī: "i", í: "i", ǐ: "i", ì: "i",
  ō: "o", ó: "o", ǒ: "o", ò: "o",
  ū: "u", ú: "u", ǔ: "u", ù: "u",
  ǖ: "u", ǘ: "u", ǚ: "u", ǜ: "u", ü: "u",
};

/**
 * Normalize for lenient quiz comparison: drop tone marks, spaces and apostrophes,
 * and fold ü / v both onto "u" so a learner can type "nu", "nv", or "nü" for 女.
 */
function stripTones(s: string): string {
  return s
    .toLowerCase()
    .split("")
    .map((c) => TONE_MAP[c] ?? c)
    .join("")
    .replace(/v/g, "u")
    .replace(/[\s'’]/g, "");
}
