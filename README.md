# HSK1 Flashcards

A personal flashcard app for *HSK Standard Course 1*. The deck is scoped to how far
you've actually read: you tell it the page you've reached, and it only shows words
introduced up to that page — nothing ahead of you.

## Running it

```bash
cd app
npm install
npm run dev      # http://localhost:5173
```

Other scripts (from `app/`):

- `npm test` — unit tests for the word-scoping and quiz logic
- `npm run build` — typecheck + production build into `app/dist/`
- `npm run preview` — serve the production build locally

## How progress tracking works

- **One control drives everything:** on the home screen, set "I've read up to page ___"
  (the *printed* page number in the book). The deck is computed as every word with
  `page <= currentPage`, cumulative. Reach page 30 and you get Lessons 1–5; nothing
  from page 31 onward appears until you advance the number.
- **Study modes:**
  - *Flashcards* — see the character, flip (click / space / enter) to reveal pinyin +
    meaning, then self-report "Got it" or "Still learning" (keys 1 / 2). Arrow keys step
    back and forth. A toggle puts pinyin on the front for an easier pass.
  - *Review missed* — only words currently in Leitner box 1–2.
  - *Quiz* — shown the English, you type the pinyin; tone marks and spacing are optional
    (`nu`, `nv`, `nü` all match 女).
- **Spaced repetition:** each word sits in a Leitner box 1–5. "Got it" promotes it one
  box; "Still learning" drops it back to box 1. Sessions surface low-box and
  least-recently-seen words first.
- **Persistence:** your page and per-word stats live in `localStorage` (key
  `hsk1-flashcards:progress:v1`), so progress survives reloads. "Reset all progress" on
  the home screen clears it.

## Pronunciation audio (ElevenLabs)

Each flashcard (and the quiz reveal) has a 🔊 button that plays the word spoken in
Mandarin; in flashcard mode the `P` key plays the current word. Audio is served as
pre-generated static MP3s in `app/public/audio/<word-id>.mp3` — the app never calls
ElevenLabs at runtime, so **no API key ever ships to the browser.**

### One-time setup

1. Put your ElevenLabs key where the script can read it — either export it, or copy
   `.env.example` to `.env` (which is gitignored) and fill it in:

   ```bash
   cp .env.example .env      # then edit .env and set ELEVENLABS_API_KEY=...
   ```

2. Generate the MP3s (run from the repo root):

   ```bash
   node scripts/generate-audio.mjs          # only words without a file yet
   node scripts/generate-audio.mjs --force  # regenerate everything
   ```

   Defaults to the `eleven_multilingual_v2` model. Override the voice or model with
   `ELEVENLABS_VOICE_ID` / `ELEVENLABS_MODEL_ID` (in `.env` or the environment).

3. Commit the generated files and push — the deploy workflow ships them with the site:

   ```bash
   git add app/public/audio && git commit -m "Add pronunciation audio" && git push
   ```

Until the files exist, the speaker button shows a muted icon and does nothing (there is
no browser-speech fallback). Add words later? Re-run step 2 — it only generates the new
ones.

## The data

`data/vocab.json` is the whole dataset — one row per New Word, all 15 lessons
(171 entries: 163 words + 8 proper nouns). Each row:

```json
{
  "id": "L05-04",
  "lesson": 5,
  "page": 31,
  "order_in_table": 4,
  "hanzi": "女儿",
  "pinyin": "nǚ'ér",
  "pos": "n.",
  "english": "daughter",
  "notes": null
}
```

`page` is the printed book page the word's sidebar appears on — the field the entire
progress model hinges on. Proper nouns carry `pos: "pn."`; words the textbook marks
with `*` (beyond the HSK1 syllabus) note that in `notes`.

Validate the data at any time:

```bash
node scripts/validate.mjs   # unique ids, non-empty fields, page monotonicity, pinyin chars
```

`app/src/vocab.ts` also re-validates the shape at startup, so a malformed data file
fails loudly instead of rendering blank cards.

## Adding more vocabulary later

The schema and app aren't capped at HSK1 — to extend, append rows to `data/vocab.json`
following the shape above (keep `page` as the printed page and give each row a unique
`id`), then run `node scripts/validate.mjs`. No app changes are needed; the page slider,
lesson labels, and counts all derive from the data. See `data/extraction-notes.md` for
how the current entries were transcribed from the textbook (including the
printed-page = PDF-page − 20 offset used for that book).
