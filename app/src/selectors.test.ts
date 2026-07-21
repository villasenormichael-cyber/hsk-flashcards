import { describe, expect, it } from "vitest";
import { getAvailableWords, getLockedCount, getMissedWords, getWordsByLesson, nextBox, pinyinMatches } from "./selectors";
import type { Progress, Word } from "./types";

const word = (id: string, lesson: number, page: number): Word => ({
  id,
  lesson,
  page,
  order_in_table: 1,
  hanzi: "x",
  pinyin: "x",
  pos: null,
  english: "x",
  notes: null,
});

const VOCAB: Word[] = [
  word("a", 1, 2),
  word("b", 1, 2),
  word("c", 2, 8),
  word("d", 3, 14),
  word("e", 3, 15),
];

describe("getAvailableWords", () => {
  it("returns nothing at page 0 / unset", () => {
    expect(getAvailableWords(VOCAB, 0)).toEqual([]);
  });

  it("is cumulative — every word up through the page, nothing beyond", () => {
    expect(getAvailableWords(VOCAB, 14).map((w) => w.id)).toEqual(["a", "b", "c", "d"]);
  });

  it("handles a page between two lessons", () => {
    // Page 10 is past Lesson 2's start (8) but before Lesson 3's (14).
    expect(getAvailableWords(VOCAB, 10).map((w) => w.id)).toEqual(["a", "b", "c"]);
  });

  it("returns everything for a page past the end of the dataset", () => {
    expect(getAvailableWords(VOCAB, 999)).toHaveLength(VOCAB.length);
  });

  it("treats a negative page as nothing unlocked", () => {
    expect(getAvailableWords(VOCAB, -5)).toEqual([]);
  });
});

describe("getLockedCount", () => {
  it("counts words beyond the current page", () => {
    expect(getLockedCount(VOCAB, 0)).toBe(5);
    expect(getLockedCount(VOCAB, 8)).toBe(2);
    expect(getLockedCount(VOCAB, 999)).toBe(0);
  });
});

describe("getWordsByLesson", () => {
  it("scopes by lesson as a fallback filter", () => {
    expect(getWordsByLesson(VOCAB, 2).map((w) => w.id)).toEqual(["a", "b", "c"]);
  });
});

describe("getMissedWords", () => {
  const progress = (wordStats: Progress["wordStats"]): Progress => ({ currentPage: 999, wordStats });

  it("is empty when nothing has been reviewed (unseen box-1 defaults don't count)", () => {
    expect(getMissedWords(VOCAB, progress({}))).toEqual([]);
  });

  it("includes a word just marked 'Still learning' (seen, box 1)", () => {
    const p = progress({ a: { box: 1, seenCount: 1, correctCount: 0, lastSeen: 1 } });
    expect(getMissedWords(VOCAB, p).map((w) => w.id)).toEqual(["a"]);
  });

  it("excludes a word marked 'Got it' (seen, box >= 2)", () => {
    const p = progress({ a: { box: 2, seenCount: 1, correctCount: 1, lastSeen: 1 } });
    expect(getMissedWords(VOCAB, p)).toEqual([]);
  });

  it("re-includes a word bumped up then missed again (back to box 1)", () => {
    const p = progress({ a: { box: 1, seenCount: 3, correctCount: 1, lastSeen: 3 } });
    expect(getMissedWords(VOCAB, p).map((w) => w.id)).toEqual(["a"]);
  });
});

describe("nextBox", () => {
  it("promotes on success and caps at 5", () => {
    expect(nextBox(1, true)).toBe(2);
    expect(nextBox(5, true)).toBe(5);
  });

  it("drops to box 1 on a miss", () => {
    expect(nextBox(4, false)).toBe(1);
  });
});

describe("pinyinMatches", () => {
  it("accepts the exact answer", () => {
    expect(pinyinMatches("nǚ'ér", "nǚ'ér")).toBe(true);
  });

  it("tolerates missing tone marks, spacing and case", () => {
    expect(pinyinMatches("Nu Er", "nǚ'ér")).toBe(true);
    expect(pinyinMatches("meiguanxi", "méi guānxi")).toBe(true);
  });

  it("rejects a genuinely wrong answer", () => {
    expect(pinyinMatches("nihao", "nǚ'ér")).toBe(false);
  });
});
