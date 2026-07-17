# Extraction notes — HSK Standard Course 1

Source PDF: `~/Desktop/MV Root/Personal/Chinese Lessons/hsk1 - 副本.pdf` (527 PDF pages, 51.4 MB).
The textbook itself occupies roughly the first ~140 PDF pages; the remainder of the
file appears to be additional bundled material (not yet inventoried). Extraction was
vision-based (pages rendered to images and read directly), per the plan — the PDF's
text layer is unusable for Chinese glyphs.

## PDF page ↔ printed page mapping

Constant offset throughout the textbook body: **printed page = PDF page − 20**.
(Verified: Lesson 1 opens on printed page 2 = PDF page 22; Lesson 8 opens on
printed page 56 = PDF page 76.)

## Lesson → printed page map (from the table of contents, PDF pp. 16–20)

| Lesson | Title | Starts on printed page |
|---|---|---|
| 1 | 你好 Hello | 2 |
| 2 | 谢谢你 Thank you | 8 |
| 3 | 你叫什么名字 What's your name | 14 |
| 4 | 她是我的汉语老师 She is my Chinese teacher | 22 |
| 5 | 她女儿今年二十岁 Her daughter is 20 this year | 30 |
| 6 | 我会说汉语 I can speak Chinese | 40 |
| 7 | 今天几号 What's the date today | 48 |
| 8 | 我想喝茶 I'd like some tea | 56 |
| 9 | 你儿子在哪儿工作 Where does your son work | 64 |
| 10 | 我能坐这儿吗 Can I sit here | 72 |
| 11 | 现在几点 What's the time now | 82 |
| 12 | 明天天气怎么样 What will the weather be like tomorrow | 90 |
| 13 | 他在学做中国菜呢 He is learning to cook Chinese food | 98 |
| 14 | 她买了不少衣服 She has bought quite a few clothes | 104 |
| 15 | 我是坐飞机来的 I came here by air | 112 |

Back matter: Culture note p. 119, full Vocabulary index p. 120, Characters p. 128,
Radicals p. 129.

## What's extracted so far

Lessons 1–7 complete (printed pages 2–55) → `vocab.json`, 66 entries
(63 words + 3 proper nouns). This covers the plan's "pages 1–50" scope; Lesson 7
straddles the page-50 boundary and was completed rather than cut mid-lesson.

Structure notes:

- New Words are **not** one table per lesson — they appear as numbered sidebars
  beside each dialogue situation, numbered continuously within the lesson.
  `order_in_table` preserves the book's own numbering; `page` is the printed page
  the word's sidebar appears on.
- Words marked `*` in the book are beyond the HSK1 syllabus (Level 2/3 words);
  they're flagged in `notes`.
- Proper nouns (李月, 中国, 美国) are listed separately by the book; they carry
  `pos: "pn."` ids like `L03-PN1`, so the app can filter them out if desired.

## Extending to Lesson 8+

Re-run the same read-and-transcribe pass starting at PDF page 76 (printed 56)
and append to `vocab.json`, then run `node scripts/validate.mjs`.
