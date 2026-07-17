// Validates data/vocab.json per the extraction plan:
// - unique ids
// - non-empty hanzi/pinyin/english on every row
// - page values monotonically non-decreasing as lesson increases
// - pinyin restricted to valid pinyin letters / tone-marked vowels
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const vocab = JSON.parse(readFileSync(join(root, "data", "vocab.json"), "utf8"));

const errors = [];

const ids = new Set();
for (const w of vocab) {
  if (ids.has(w.id)) errors.push(`duplicate id: ${w.id}`);
  ids.add(w.id);
}

for (const w of vocab) {
  for (const field of ["hanzi", "pinyin", "english"]) {
    if (typeof w[field] !== "string" || w[field].trim() === "") {
      errors.push(`${w.id}: empty or missing ${field}`);
    }
  }
  if (!Number.isInteger(w.lesson) || w.lesson < 1) errors.push(`${w.id}: bad lesson`);
  if (!Number.isInteger(w.page) || w.page < 1) errors.push(`${w.id}: bad page`);
}

// pages non-decreasing across increasing lessons
let prev = { lesson: 0, maxPage: 0 };
const byLesson = new Map();
for (const w of vocab) {
  const cur = byLesson.get(w.lesson) ?? { min: Infinity, max: -Infinity };
  cur.min = Math.min(cur.min, w.page);
  cur.max = Math.max(cur.max, w.page);
  byLesson.set(w.lesson, cur);
}
const lessons = [...byLesson.keys()].sort((a, b) => a - b);
for (const l of lessons) {
  const { min } = byLesson.get(l);
  if (min < prev.maxPage) {
    errors.push(`lesson ${l} starts on page ${min}, before lesson ${prev.lesson} max page ${prev.maxPage}`);
  }
  prev = { lesson: l, maxPage: byLesson.get(l).max };
}

// pinyin character whitelist (tone-marked vowels, plain letters, space, apostrophe)
const pinyinOk = /^[a-zA-ZüÜāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙ' ]+$/;
for (const w of vocab) {
  if (!pinyinOk.test(w.pinyin)) errors.push(`${w.id}: pinyin has unexpected characters: "${w.pinyin}"`);
}

if (errors.length) {
  console.error(`FAIL — ${errors.length} problem(s):`);
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}

const total = vocab.length;
const pn = vocab.filter((w) => w.pos === "pn.").length;
const star = vocab.filter((w) => w.notes?.includes("*")).length;
console.log(`OK — ${total} entries (${total - pn} words + ${pn} proper nouns), ${star} beyond-syllabus (*) words`);
console.log(`lessons: ${lessons.join(", ")}`);
console.log(`page range: ${Math.min(...vocab.map((w) => w.page))}–${Math.max(...vocab.map((w) => w.page))}`);
