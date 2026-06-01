export interface QuestionAnswer {
  question: string;
  answer: string;
}

export type ReadingLevel = "Early Reader" | "Elementary" | "Middle School" | "Advanced" | "";

export interface ReadingSession {
  id: string;
  date: string;
  bookTitle: string;
  author: string;
  startPage: number;
  endPage: number;
  pagesRead: number;
  readingTimeSeconds: number;
  chapterTitle: string;
  readingLevel: ReadingLevel;
  readingSummary: string;
  generatedQuestions: QuestionAnswer[];
}

export interface SessionDraft {
  bookTitle: string;
  author: string;
  startPage: number;
  endPage: number;
  pagesRead: number;
  readingTimeSeconds: number;
  chapterTitle: string;
  readingLevel: ReadingLevel;
  readingSummary: string;
}
