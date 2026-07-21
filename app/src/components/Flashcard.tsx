import type { Word } from "../types";
import { SpeakerButton } from "./SpeakerButton";

type Props = {
  word: Word;
  flipped: boolean;
  showPinyinOnFront: boolean;
  onFlip: () => void;
};

export function Flashcard({ word, flipped, showPinyinOnFront, onFlip }: Props) {
  return (
    <div className="flip-scene relative w-full">
      <SpeakerButton id={word.id} className="absolute top-3 right-3 z-10 shadow-sm" />
      <button
        type="button"
        onClick={onFlip}
        aria-label={flipped ? "Show the character side" : "Reveal the meaning"}
        className="flip-scene block w-full cursor-pointer text-left"
      >
        <div className={`flip-inner relative h-72 w-full sm:h-80 ${flipped ? "is-flipped" : ""}`}>
          {/* Front — hanzi */}
          <div className="flip-face absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-line bg-surface px-6 shadow-sm">
            {showPinyinOnFront && <p className="mb-3 text-xl text-muted">{word.pinyin}</p>}
            <p className="font-hanzi text-center text-7xl leading-tight sm:text-8xl">{word.hanzi}</p>
            <p className="mt-6 text-xs tracking-wide text-muted uppercase">Tap or press space to flip</p>
          </div>

          {/* Back — reading and meaning */}
          <div className="flip-face flip-face-back absolute inset-0 flex flex-col items-center justify-center gap-3 overflow-y-auto rounded-2xl border border-line bg-surface px-6 py-8 shadow-sm">
            <p className="font-hanzi text-3xl text-muted">{word.hanzi}</p>
            <p className="text-3xl text-accent sm:text-4xl">{word.pinyin}</p>
            <div className="flex flex-wrap items-baseline justify-center gap-2">
              {word.pos && <span className="text-sm italic text-muted">{word.pos}</span>}
              <span className="text-center text-xl sm:text-2xl">{word.english}</span>
            </div>
            {word.notes && <p className="max-w-md text-center text-xs text-muted">{word.notes}</p>}
          </div>
        </div>
      </button>
    </div>
  );
}
