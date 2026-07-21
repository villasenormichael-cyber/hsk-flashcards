import { useEffect, useMemo, useRef, useState } from "react";
import type { Progress, SessionType, Word } from "../types";
import { buildQueue, pinyinMatches } from "../selectors";
import { playWord } from "../audio";
import { Flashcard } from "./Flashcard";
import { SpeakerButton } from "./SpeakerButton";

type Props = {
  words: Word[];
  progress: Progress;
  sessionType: SessionType;
  onGrade: (word: Word, gotIt: boolean) => void;
  onExit: () => void;
};

type Result = { word: Word; gotIt: boolean };

export function Study({ words, progress, sessionType, onGrade, onExit }: Props) {
  // Build the queue once per session so grading mid-session doesn't reshuffle under you.
  const [queue] = useState<Word[]>(() => buildQueue(words, progress));
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showPinyinOnFront, setShowPinyinOnFront] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState<null | boolean>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const word = queue[index];
  const done = index >= queue.length;
  const isQuiz = sessionType === "quiz";

  const advance = (gotIt: boolean) => {
    if (!word) return;
    onGrade(word, gotIt);
    setResults((r) => [...r, { word, gotIt }]);
    setFlipped(false);
    setAnswer("");
    setChecked(null);
    setIndex((i) => i + 1);
  };

  // Keyboard: space/enter flips, arrows step, 1/2 grade.
  useEffect(() => {
    if (isQuiz || done) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "ArrowRight") {
        setFlipped(false);
        setIndex((i) => Math.min(queue.length, i + 1));
      } else if (e.key === "ArrowLeft") {
        setFlipped(false);
        setIndex((i) => Math.max(0, i - 1));
      } else if (e.key === "p" || e.key === "P") {
        playWord(word.id);
      } else if (flipped && (e.key === "1" || e.key === "2")) {
        advance(e.key === "1");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (isQuiz && !done) inputRef.current?.focus();
  }, [isQuiz, done, index]);

  const correct = useMemo(() => results.filter((r) => r.gotIt).length, [results]);

  if (done) {
    const missed = results.filter((r) => !r.gotIt);
    return (
      <div className="mx-auto w-full max-w-2xl px-5 py-14">
        <h2 className="text-2xl font-medium">Session complete</h2>
        <p className="mt-2 text-muted">
          {results.length} cards reviewed · {correct} got it ·{" "}
          {results.length > 0 ? Math.round((correct / results.length) * 100) : 0}% self-reported
        </p>

        {missed.length > 0 && (
          <div className="mt-8">
            <h3 className="text-sm font-medium text-muted uppercase tracking-wide">Still learning</h3>
            <ul className="mt-3 divide-y divide-divider rounded-xl border border-line bg-elevated">
              {missed.map(({ word: w }) => (
                <li key={w.id} className="flex items-baseline gap-3 px-4 py-3">
                  <span className="font-hanzi text-2xl">{w.hanzi}</span>
                  <span className="text-sm text-accent">{w.pinyin}</span>
                  <span className="text-sm text-muted">{w.english}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-8 flex gap-3">
          <button
            type="button"
            onClick={onExit}
            className="glow-violet rounded-full bg-ink px-6 py-2.5 text-sm font-medium text-paper hover:opacity-95 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
          >
            Back to home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-8 sm:py-12">
      <div className="mb-6 flex items-center justify-between gap-4">
        <button type="button" onClick={onExit} className="text-sm text-muted hover:text-ink">
          ← Home
        </button>
        <div className="flex-1">
          <div className="h-1.5 overflow-hidden rounded-full bg-track">
            <div
              className="bg-brand h-full rounded-full transition-[width] duration-300"
              style={{ width: `${(index / queue.length) * 100}%` }}
            />
          </div>
        </div>
        <span className="text-sm tabular-nums text-muted">
          {index + 1}/{queue.length}
        </span>
      </div>

      {isQuiz ? (
        <div className="aura rounded-3xl border border-line bg-surface p-8">
          <p className="text-xs tracking-wide text-muted uppercase">Type the pinyin</p>
          <p className="mt-4 text-3xl">{word.english}</p>
          {word.pos && <p className="mt-1 text-sm italic text-muted">{word.pos}</p>}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (checked === null) setChecked(pinyinMatches(answer, word.pinyin));
              else advance(checked);
            }}
            className="mt-6"
          >
            <input
              ref={inputRef}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              readOnly={checked !== null}
              placeholder="e.g. nu er  (tone marks optional)"
              aria-label="Your pinyin answer"
              className="w-full rounded-lg border border-line bg-paper px-4 py-3 text-xl focus:border-accent focus:ring-2 focus:ring-accent focus:outline-none"
            />

            {checked !== null && (
              <div className={`mt-4 rounded-lg border border-line px-4 py-3 ${checked ? "bg-accent-soft" : "bg-warm-soft"}`}>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium">{checked ? "Correct" : "Not quite"}</p>
                  <SpeakerButton id={word.id} className="size-8" />
                </div>
                <p className="mt-1 flex items-baseline gap-3">
                  <span className="font-hanzi text-2xl">{word.hanzi}</span>
                  <span className="text-lg text-accent">{word.pinyin}</span>
                </p>
              </div>
            )}

            <button
              type="submit"
              className="glow-violet mt-5 w-full rounded-full bg-ink px-5 py-3 font-medium text-paper hover:opacity-95 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              {checked === null ? "Check" : "Next"}
            </button>
          </form>
        </div>
      ) : (
        <>
          <Flashcard
            word={word}
            flipped={flipped}
            showPinyinOnFront={showPinyinOnFront}
            onFlip={() => setFlipped((f) => !f)}
          />

          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={!flipped}
              onClick={() => advance(false)}
              className="rounded-full border border-line bg-surface px-5 py-3 text-sm font-medium transition enabled:hover:border-warm enabled:hover:text-warm disabled:cursor-not-allowed disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              Still learning <span className="text-xs text-muted">(2)</span>
            </button>
            <button
              type="button"
              disabled={!flipped}
              onClick={() => advance(true)}
              className="glow-violet rounded-full bg-ink px-5 py-3 text-sm font-medium text-paper transition enabled:hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
            >
              Got it <span className="text-xs opacity-60">(1)</span>
            </button>
          </div>

          <label className="mt-6 flex items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              checked={showPinyinOnFront}
              onChange={(e) => setShowPinyinOnFront(e.target.checked)}
              className="size-4 accent-accent"
            />
            Show pinyin on the front (easier mode)
          </label>
        </>
      )}
    </div>
  );
}
