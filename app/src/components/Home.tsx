import { useState } from "react";
import type { Progress, SessionType } from "../types";
import { getAvailableWords, getLockedCount, getMissedWords, lessonForPage } from "../selectors";
import { MAX_PAGE, MIN_PAGE, VOCAB } from "../vocab";
import { Sparkle } from "./Sparkle";

type Props = {
  progress: Progress;
  onPageChange: (page: number) => void;
  onStart: (type: SessionType) => void;
  onViewStats: () => void;
  onReset: () => void;
};

const SESSIONS: { type: SessionType; label: string; hint: string }[] = [
  { type: "flashcards", label: "Flashcards", hint: "See the character, recall the meaning" },
  { type: "review", label: "Review missed", hint: "Words you marked “Still learning”" },
  { type: "quiz", label: "Quiz", hint: "See English, type the pinyin" },
];

export function Home({ progress, onPageChange, onStart, onViewStats, onReset }: Props) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const { currentPage } = progress;

  const available = getAvailableWords(VOCAB, currentPage);
  const locked = getLockedCount(VOCAB, currentPage);
  const missed = getMissedWords(available, progress);
  const lesson = lessonForPage(currentPage);
  const lessons = [...new Set(available.map((w) => w.lesson))];

  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-10 sm:py-14">
      <header className="mb-10">
        <div className="flex items-center gap-2.5">
          <Sparkle size={24} className="shrink-0" />
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Mini Mark companion</h1>
        </div>
        <p className="mt-1.5 text-sm text-muted">Flashcards scoped to how far you've actually read.</p>
      </header>

      <section className="aura rounded-3xl border border-line bg-surface p-6">
        <label htmlFor="page" className="block text-sm font-medium">
          I've read up to page
        </label>
        <p className="mt-1 text-xs text-muted">
          The printed page number in your book, not the PDF page. Pages {MIN_PAGE}–{MAX_PAGE}.
        </p>

        <div className="mt-4 flex items-center gap-4">
          <input
            id="page"
            type="number"
            min={0}
            max={MAX_PAGE}
            value={currentPage}
            onChange={(e) => onPageChange(clampPage(e.target.value))}
            className="w-24 rounded-lg border border-line bg-paper px-3 py-2 text-2xl tabular-nums focus:border-accent focus:ring-2 focus:ring-accent focus:outline-none"
          />
          <input
            type="range"
            min={0}
            max={MAX_PAGE}
            value={currentPage}
            onChange={(e) => onPageChange(clampPage(e.target.value))}
            aria-label="Page read up to"
            className="range-cosmic flex-1"
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-4 text-sm">
          <span className="font-medium text-accent">{available.length} words available</span>
          {lesson !== null ? (
            <span className="text-muted">
              covers through Lesson {lesson}
              {lessons.length > 1 ? ` (Lessons ${lessons[0]}–${lessons[lessons.length - 1]})` : ""}
            </span>
          ) : (
            <span className="text-muted">no lessons reached yet</span>
          )}
          {locked > 0 && <span className="text-muted sm:ml-auto">{locked} still locked</span>}
        </div>
      </section>

      {available.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-line p-8 text-center">
          <p className="font-hanzi text-4xl text-muted">你好</p>
          <p className="mt-3 text-sm text-muted">
            Set your page to at least {MIN_PAGE} to unlock the first words of Lesson 1.
          </p>
        </div>
      ) : (
        <section className="mt-6 grid gap-3">
          {SESSIONS.map(({ type, label, hint }) => {
            const disabled = type === "review" && missed.length === 0;
            const count = type === "review" ? missed.length : available.length;
            return (
              <button
                key={type}
                type="button"
                disabled={disabled}
                onClick={() => onStart(type)}
                className="group flex items-center justify-between rounded-2xl border border-line bg-surface px-5 py-4 text-left transition enabled:hover:border-accent enabled:hover:bg-accent-soft disabled:cursor-not-allowed disabled:text-muted focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
              >
                <span>
                  <span className="block font-medium">{label}</span>
                  <span className="block text-xs text-muted">
                    {disabled ? "Nothing to review — nicely done" : hint}
                  </span>
                </span>
                <span className="text-sm tabular-nums text-muted">{count} cards</span>
              </button>
            );
          })}
        </section>
      )}

      <footer className="mt-8 flex items-center justify-between text-sm">
        <button
          type="button"
          onClick={onViewStats}
          className="text-accent underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        >
          Progress stats
        </button>

        {confirmingReset ? (
          <span className="flex items-center gap-3">
            <span className="text-xs text-muted">Erase page and all word progress?</span>
            <button
              type="button"
              onClick={() => {
                onReset();
                setConfirmingReset(false);
              }}
              className="rounded-md bg-warm px-3 py-1 text-xs font-medium text-paper"
            >
              Yes, reset
            </button>
            <button type="button" onClick={() => setConfirmingReset(false)} className="text-xs text-muted underline">
              Cancel
            </button>
          </span>
        ) : (
          <button type="button" onClick={() => setConfirmingReset(true)} className="text-xs text-muted hover:text-warm">
            Reset all progress
          </button>
        )}
      </footer>
    </div>
  );
}

function clampPage(value: string): number {
  const n = Number.parseInt(value, 10);
  if (Number.isNaN(n)) return 0;
  return Math.max(0, Math.min(MAX_PAGE, n));
}
