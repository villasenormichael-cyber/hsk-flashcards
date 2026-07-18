import raw from "../../data/vocab.json";
import type { Word } from "./types";

/**
 * Runtime shape check so a malformed vocab.json fails loudly at startup
 * rather than producing blank cards deep in a session.
 */
function validate(data: unknown): Word[] {
  if (!Array.isArray(data)) throw new Error("vocab.json: expected a top-level array");

  const seen = new Set<string>();
  return data.map((row, i) => {
    const where = `vocab.json[${i}]`;
    if (typeof row !== "object" || row === null) throw new Error(`${where}: not an object`);
    const w = row as Record<string, unknown>;

    for (const key of ["id", "hanzi", "pinyin", "english"] as const) {
      if (typeof w[key] !== "string" || (w[key] as string).trim() === "") {
        throw new Error(`${where}: "${key}" must be a non-empty string`);
      }
    }
    for (const key of ["lesson", "page", "order_in_table"] as const) {
      if (typeof w[key] !== "number" || !Number.isInteger(w[key])) {
        throw new Error(`${where}: "${key}" must be an integer`);
      }
    }
    if (w.pos !== null && typeof w.pos !== "string") throw new Error(`${where}: "pos" must be a string or null`);
    if (w.notes !== null && typeof w.notes !== "string") throw new Error(`${where}: "notes" must be a string or null`);

    const id = w.id as string;
    if (seen.has(id)) throw new Error(`${where}: duplicate id "${id}"`);
    seen.add(id);

    return w as unknown as Word;
  });
}

export const VOCAB: Word[] = validate(raw);

export const MIN_PAGE = Math.min(...VOCAB.map((w) => w.page));
export const MAX_PAGE = Math.max(...VOCAB.map((w) => w.page));

/** Printed page each lesson's FIRST new word appears on, ascending by lesson. */
export const LESSON_STARTS: { lesson: number; page: number }[] = (() => {
  const firstPage = new Map<number, number>();
  for (const w of VOCAB) {
    const seen = firstPage.get(w.lesson);
    if (seen === undefined || w.page < seen) firstPage.set(w.lesson, w.page);
  }
  return [...firstPage.entries()]
    .map(([lesson, page]) => ({ lesson, page }))
    .sort((a, b) => a.lesson - b.lesson);
})();
