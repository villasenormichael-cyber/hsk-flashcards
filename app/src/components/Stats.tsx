import type { Progress, Word } from "../types";
import { statFor } from "../selectors";

type Props = {
  available: Word[];
  progress: Progress;
  onExit: () => void;
};

export function Stats({ available, progress, onExit }: Props) {
  const mastered = available.filter((w) => statFor(progress, w.id).box >= 4).length;
  const learning = available.filter((w) => {
    const s = statFor(progress, w.id);
    return s.seenCount > 0 && s.box < 4;
  }).length;
  const untouched = available.filter((w) => statFor(progress, w.id).seenCount === 0).length;

  const byLesson = [...new Set(available.map((w) => w.lesson))].sort((a, b) => a - b);

  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-10 sm:py-14">
      <button type="button" onClick={onExit} className="text-sm text-muted hover:text-ink">
        ← Home
      </button>
      <h2 className="mt-4 text-2xl font-medium">Progress</h2>
      <p className="mt-1 text-sm text-muted">Across the {available.length} words you've unlocked so far.</p>

      <div className="mt-6 grid grid-cols-3 gap-3">
        <Tile label="Mastered" value={mastered} hint="box 4–5" />
        <Tile label="Learning" value={learning} hint="seen, box 1–3" />
        <Tile label="Not yet seen" value={untouched} hint="never studied" />
      </div>

      <h3 className="mt-10 text-sm font-medium tracking-wide text-muted uppercase">By lesson</h3>
      <ul className="mt-3 divide-y divide-line rounded-xl border border-line bg-surface">
        {byLesson.map((lesson) => {
          const words = available.filter((w) => w.lesson === lesson);
          const done = words.filter((w) => statFor(progress, w.id).box >= 4).length;
          const pct = words.length ? Math.round((done / words.length) * 100) : 0;
          return (
            <li key={lesson} className="flex items-center gap-4 px-4 py-3">
              <span className="w-20 shrink-0 text-sm">Lesson {lesson}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
              </div>
              <span className="w-16 shrink-0 text-right text-sm tabular-nums text-muted">
                {done}/{words.length}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Tile({ label, value, hint }: { label: string; value: number; hint: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4 text-center shadow-sm">
      <p className="text-3xl tabular-nums">{value}</p>
      <p className="mt-1 text-sm font-medium">{label}</p>
      <p className="text-xs text-muted">{hint}</p>
    </div>
  );
}
