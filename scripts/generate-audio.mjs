// Pre-generate one pronunciation MP3 per vocab word using ElevenLabs TTS.
//
// The API key is read from the environment (or a local .env) and is used only here,
// on your machine. It is NEVER written into the app bundle or committed — the app
// just plays the resulting static MP3 files.
//
// Usage (from the repo root):
//   node scripts/generate-audio.mjs            # generate only files that don't exist yet
//   node scripts/generate-audio.mjs --force    # regenerate everything
//
// Requires ELEVENLABS_API_KEY. Set it in your shell (`export ELEVENLABS_API_KEY=...`)
// or put it in a .env file at the repo root (see .env.example). Optional overrides:
// ELEVENLABS_VOICE_ID, ELEVENLABS_MODEL_ID.

import { readFileSync, mkdirSync, existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

// Convenience: load a local, gitignored .env so you don't have to export each time.
const envPath = join(root, ".env");
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const API_KEY = process.env.ELEVENLABS_API_KEY;
const VOICE_ID = process.env.ELEVENLABS_VOICE_ID || "21m00Tcm4TlvDq8ikWAM"; // preset multilingual voice
const MODEL_ID = process.env.ELEVENLABS_MODEL_ID || "eleven_multilingual_v2";
const FORCE = process.argv.includes("--force");

if (!API_KEY) {
  console.error("Missing ELEVENLABS_API_KEY.");
  console.error("Set it before running (it is never committed):");
  console.error("  export ELEVENLABS_API_KEY=your_key_here");
  console.error("  # or copy .env.example to .env and fill it in");
  process.exit(1);
}

const OUT_DIR = join(root, "app", "public", "audio");
mkdirSync(OUT_DIR, { recursive: true });

const VOCAB = JSON.parse(readFileSync(join(root, "data", "vocab.json"), "utf8"));

async function synth(text) {
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
    method: "POST",
    headers: {
      "xi-api-key": API_KEY,
      "Content-Type": "application/json",
      Accept: "audio/mpeg",
    },
    body: JSON.stringify({
      text,
      model_id: MODEL_ID,
      voice_settings: { stability: 0.5, similarity_boost: 0.75 },
    }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status} ${res.statusText} ${detail.slice(0, 300)}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

async function withRetry(fn, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e) {
      if (i === tries - 1) throw e;
      const wait = 1500 * (i + 1);
      console.warn(`    retry in ${wait}ms (${e.message})`);
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}

let made = 0;
let skipped = 0;
let failed = 0;

console.log(`voice ${VOICE_ID} · model ${MODEL_ID}`);
console.log(`${VOCAB.length} words -> ${OUT_DIR}\n`);

// Sequential requests keep us comfortably under rate limits; 171 short words takes ~2 min.
for (const w of VOCAB) {
  const file = join(OUT_DIR, `${w.id}.mp3`);
  if (existsSync(file) && !FORCE) {
    skipped++;
    continue;
  }
  try {
    const buf = await withRetry(() => synth(w.hanzi));
    writeFileSync(file, buf);
    made++;
    console.log(`  ✓ ${w.id}  ${w.hanzi}`);
  } catch (e) {
    failed++;
    console.error(`  ✗ ${w.id}  ${w.hanzi}: ${e.message}`);
  }
}

console.log(`\nDone. generated ${made}, skipped ${skipped} (already existed), failed ${failed}.`);
if (failed) {
  console.error("Some words failed — re-run to retry just those (existing files are kept).");
  process.exit(1);
}
