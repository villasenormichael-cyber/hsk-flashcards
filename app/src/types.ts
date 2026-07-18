export type Word = {
  id: string;
  lesson: number;
  page: number;
  order_in_table: number;
  hanzi: string;
  pinyin: string;
  pos: string | null;
  english: string;
  notes: string | null;
};

/** Leitner box: 1 = brand new / just missed, 5 = mastered. */
export type Box = 1 | 2 | 3 | 4 | 5;

export type WordStat = {
  box: Box;
  seenCount: number;
  correctCount: number;
  lastSeen: number | null; // epoch ms
};

export type Progress = {
  currentPage: number;
  wordStats: Record<string, WordStat>;
};

export type SessionType = "flashcards" | "review" | "quiz";
