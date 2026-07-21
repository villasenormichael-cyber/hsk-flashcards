// Pronunciation playback. Audio files are pre-generated static MP3s under
// public/audio/<id>.mp3 (see scripts/generate-audio.mjs). BASE_URL makes the
// path correct in both dev ("/") and the GitHub Pages build ("/hsk-flashcards/").

export function audioUrl(id: string): string {
  return `${import.meta.env.BASE_URL}audio/${encodeURIComponent(id)}.mp3`;
}

let current: HTMLAudioElement | null = null;

type Handlers = { onEnd?: () => void; onError?: () => void };

/** Play a word's MP3, stopping any clip already playing. Fails quietly if the file is missing. */
export function playWord(id: string, handlers: Handlers = {}): void {
  if (current) {
    current.pause();
    current = null;
  }
  const audio = new Audio(audioUrl(id));
  current = audio;
  audio.addEventListener("ended", () => {
    if (current === audio) current = null;
    handlers.onEnd?.();
  });
  audio.addEventListener("error", () => {
    if (current === audio) current = null;
    handlers.onError?.();
  });
  audio.play().catch(() => {
    if (current === audio) current = null;
    handlers.onError?.();
  });
}
