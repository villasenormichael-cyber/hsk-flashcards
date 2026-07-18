import { useEffect, useState } from "react";
import type { Progress, SessionType, Word } from "./types";
import { getAvailableWords, getMissedWords, nextBox, statFor } from "./selectors";
import { EMPTY_PROGRESS, clearProgress, loadProgress, saveProgress } from "./storage";
import { VOCAB } from "./vocab";
import { Home } from "./components/Home";
import { Study } from "./components/Study";
import { Stats } from "./components/Stats";

type View = { name: "home" } | { name: "study"; type: SessionType; words: Word[] } | { name: "stats" };

export default function App() {
  const [progress, setProgress] = useState<Progress>(() => loadProgress());
  const [view, setView] = useState<View>({ name: "home" });

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const available = getAvailableWords(VOCAB, progress.currentPage);

  const start = (type: SessionType) => {
    const words = type === "review" ? getMissedWords(available, progress) : available;
    if (words.length === 0) return;
    setView({ name: "study", type, words });
  };

  const grade = (word: Word, gotIt: boolean) => {
    setProgress((p) => {
      const prev = statFor(p, word.id);
      return {
        ...p,
        wordStats: {
          ...p.wordStats,
          [word.id]: {
            box: nextBox(prev.box, gotIt),
            seenCount: prev.seenCount + 1,
            correctCount: prev.correctCount + (gotIt ? 1 : 0),
            lastSeen: Date.now(),
          },
        },
      };
    });
  };

  if (view.name === "study") {
    return (
      <Study
        words={view.words}
        progress={progress}
        sessionType={view.type}
        onGrade={grade}
        onExit={() => setView({ name: "home" })}
      />
    );
  }

  if (view.name === "stats") {
    return <Stats available={available} progress={progress} onExit={() => setView({ name: "home" })} />;
  }

  return (
    <Home
      progress={progress}
      onPageChange={(currentPage) => setProgress((p) => ({ ...p, currentPage }))}
      onStart={start}
      onViewStats={() => setView({ name: "stats" })}
      onReset={() => {
        clearProgress();
        setProgress(EMPTY_PROGRESS);
      }}
    />
  );
}
