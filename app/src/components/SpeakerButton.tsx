import { useState } from "react";
import { playWord } from "../audio";

type Props = {
  id: string;
  className?: string;
};

/** Play-pronunciation button. Stops event bubbling so it won't flip the card it sits on. */
export function SpeakerButton({ id, className = "" }: Props) {
  const [state, setState] = useState<"idle" | "playing" | "error">("idle");

  const play = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setState("playing");
    playWord(id, {
      onEnd: () => setState("idle"),
      onError: () => setState("error"),
    });
  };

  const label = state === "error" ? "Audio not generated yet" : "Play pronunciation";

  return (
    <button
      type="button"
      onClick={play}
      aria-label={label}
      title={label}
      className={`inline-flex size-10 items-center justify-center rounded-full border border-line bg-surface transition hover:bg-accent-soft focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none ${
        state === "error" ? "text-muted" : "text-accent"
      } ${state === "playing" ? "animate-pulse" : ""} ${className}`}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5">
        <path
          d="M11 5 6 9H3v6h3l5 4V5z"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="currentColor"
          fillOpacity="0.12"
        />
        {state === "error" ? (
          <path d="m17 9 4 6M21 9l-4 6" strokeLinecap="round" />
        ) : (
          <>
            <path d="M15.5 8.5a5 5 0 0 1 0 7" strokeLinecap="round" />
            <path d="M18 6a8 8 0 0 1 0 12" strokeLinecap="round" />
          </>
        )}
      </svg>
    </button>
  );
}
