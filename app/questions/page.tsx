"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  clearDraft,
  formatDuration,
  generateId,
  getDraft,
  saveSession,
  saveDraft,
} from "@/lib/storage";
import { generateQuestions } from "@/lib/questionGenerator";
import { ReadingLevel, SessionDraft } from "@/lib/types";

const READING_LEVELS: ReadingLevel[] = [
  "Early Reader",
  "Elementary",
  "Middle School",
  "Advanced",
];

const LEVEL_EMOJIS: Record<string, string> = {
  "Early Reader": "🌱",
  Elementary: "📗",
  "Middle School": "📘",
  Advanced: "🎓",
};

// ─── Step 1: Reading Summary form ────────────────────────────────────────────

function SummaryStep({
  draft,
  onNext,
}: {
  draft: SessionDraft;
  onNext: (updated: SessionDraft, questions: string[]) => void;
}) {
  const [chapterTitle, setChapterTitle] = useState(draft.chapterTitle ?? "");
  const [readingLevel, setReadingLevel] = useState<ReadingLevel>(
    draft.readingLevel ?? ""
  );
  const [readingSummary, setReadingSummary] = useState(
    draft.readingSummary ?? ""
  );
  const [error, setError] = useState("");

  function handleNext() {
    if (!readingSummary.trim()) {
      setError("Please write a short summary before continuing.");
      return;
    }
    setError("");

    const updated: SessionDraft = {
      ...draft,
      chapterTitle: chapterTitle.trim(),
      readingLevel,
      readingSummary: readingSummary.trim(),
    };

    const questions = generateQuestions({
      bookTitle: updated.bookTitle,
      author: updated.author,
      pagesRead: updated.pagesRead,
      chapterTitle: updated.chapterTitle,
      readingLevel: updated.readingLevel,
      readingSummary: updated.readingSummary,
    });

    onNext(updated, questions);
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <div className="text-4xl mb-2">🌟</div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-800">
          Great Reading!
        </h1>
        <p className="text-gray-500 mt-1 text-lg">
          Tell us a little about what you just read — then we&apos;ll ask you
          some questions!
        </p>
      </div>

      {/* Session recap */}
      <div className="bg-orange-50 border-2 border-orange-200 rounded-2xl px-5 py-4 flex flex-wrap gap-4">
        <div>
          <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide">
            Book
          </p>
          <p className="font-bold text-gray-800">{draft.bookTitle}</p>
          {draft.author && (
            <p className="text-sm text-gray-500">by {draft.author}</p>
          )}
        </div>
        <div>
          <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide">
            Time
          </p>
          <p className="font-bold text-orange-600">
            {formatDuration(draft.readingTimeSeconds)}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide">
            Pages
          </p>
          <p className="font-bold text-orange-600">
            {draft.pagesRead > 0
              ? `pp. ${draft.startPage}–${draft.endPage} (${draft.pagesRead} pages)`
              : "Pages not recorded"}
          </p>
        </div>
      </div>

      {/* Reading Summary — required */}
      <div className="card">
        <label className="label text-lg" htmlFor="readingSummary">
          📝 What happened in the part you read today?{" "}
          <span className="text-red-400">*</span>
        </label>
        <p className="text-gray-400 text-sm mb-3">
          Write a few sentences about the story — mention characters and what
          they did. The more you write, the better your questions will be!
        </p>
        <textarea
          id="readingSummary"
          rows={5}
          className="input-field resize-none"
          placeholder={`e.g. "Wilbur felt lonely in the barn and didn't have any friends. Then he met Charlotte, a spider who lived in the corner. She seemed kind and Wilbur hoped she would be his friend."`}
          value={readingSummary}
          onChange={(e) => {
            setReadingSummary(e.target.value);
            if (e.target.value.trim()) setError("");
          }}
        />
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
      </div>

      {/* Optional fields */}
      <div className="card flex flex-col gap-5">
        <h2 className="font-bold text-gray-600 text-base">
          Additional Details{" "}
          <span className="text-gray-400 font-normal">(help us make better questions)</span>
        </h2>

        <div>
          <label className="label" htmlFor="chapterTitle">
            📖 Chapter Title
          </label>
          <input
            id="chapterTitle"
            className="input-field"
            placeholder="e.g. Chapter 3: The Barn"
            value={chapterTitle}
            onChange={(e) => setChapterTitle(e.target.value)}
          />
        </div>

        <div>
          <label className="label">📚 Reading Level</label>
          <div className="flex flex-wrap gap-2 mt-1">
            {READING_LEVELS.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() =>
                  setReadingLevel((prev) => (prev === level ? "" : level))
                }
                className={`px-4 py-2 rounded-2xl font-semibold text-sm border-2 transition-all ${
                  readingLevel === level
                    ? "bg-orange-500 border-orange-500 text-white shadow-md"
                    : "bg-white border-orange-200 text-gray-600 hover:border-orange-400"
                }`}
              >
                {LEVEL_EMOJIS[level]} {level}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button onClick={handleNext} className="btn-primary text-xl py-4">
        ✨ Generate My Questions →
      </button>
    </div>
  );
}

// ─── Step 2: Answer generated questions ──────────────────────────────────────

const QUESTION_EMOJIS = ["🔍", "🧑‍🤝‍🧑", "🔮"];
const QUESTION_LABELS = ["What Happened", "Character Focus", "Predict & Reflect"];
const PLACEHOLDERS = [
  "Write what you remember happening...",
  "Describe the character in your own words...",
  "Make your best guess — there's no wrong answer!",
];

function QuestionsStep({
  draft,
  questions,
  onSave,
  onBack,
}: {
  draft: SessionDraft;
  questions: string[];
  onSave: (answers: string[]) => void;
  onBack: () => void;
}) {
  const [answers, setAnswers] = useState<string[]>(["", "", ""]);
  const [errors, setErrors] = useState<string[]>(["", "", ""]);

  function setAnswer(i: number, val: string) {
    const next = [...answers];
    next[i] = val;
    setAnswers(next);
    if (val.trim()) {
      const nextErr = [...errors];
      nextErr[i] = "";
      setErrors(nextErr);
    }
  }

  function handleSave() {
    const errs = answers.map((a) =>
      a.trim() ? "" : "Write something — even a short answer is great!"
    );
    setErrors(errs);
    if (errs.some(Boolean)) return;
    onSave(answers);
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="text-4xl mb-2">🔮</div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-800">
          Your Reading Questions
        </h1>
        <p className="text-gray-500 mt-1">
          These questions were made just for you based on what you read!
        </p>
      </div>

      {/* Book summary chip */}
      <div className="bg-green-50 border-2 border-green-200 rounded-2xl px-4 py-3 flex items-start gap-3">
        <span className="text-xl mt-0.5">📖</span>
        <div>
          <p className="font-bold text-green-800 text-sm">
            {draft.bookTitle}
            {draft.chapterTitle && (
              <span className="font-normal text-green-600">
                {" "}
                · {draft.chapterTitle}
              </span>
            )}
          </p>
          <p className="text-green-700 text-sm mt-0.5 italic">
            &ldquo;{draft.readingSummary}&rdquo;
          </p>
        </div>
      </div>

      {/* Questions */}
      {questions.map((q, i) => (
        <div key={i} className="card flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{QUESTION_EMOJIS[i]}</span>
            <span className="bg-orange-100 text-orange-700 text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
              {QUESTION_LABELS[i]}
            </span>
          </div>
          <p className="font-bold text-gray-800 text-lg leading-snug">{q}</p>
          <textarea
            id={`q-answer-${i}`}
            rows={4}
            className="input-field resize-none"
            placeholder={PLACEHOLDERS[i]}
            value={answers[i]}
            onChange={(e) => setAnswer(i, e.target.value)}
          />
          {errors[i] && (
            <p className="text-red-500 text-sm">{errors[i]}</p>
          )}
        </div>
      ))}

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={handleSave}
          className="btn-success flex-1 text-center text-xl py-4"
        >
          💾 Save My Session
        </button>
        <button onClick={onBack} className="btn-secondary">
          ← Back
        </button>
      </div>
    </div>
  );
}

// ─── Page orchestrator ────────────────────────────────────────────────────────

export default function QuestionsPage() {
  const router = useRouter();
  const [draft, setDraft] = useState<SessionDraft | null>(null);
  const [step, setStep] = useState<"summary" | "questions">("summary");
  const [generatedQuestions, setGeneratedQuestions] = useState<string[]>([]);

  useEffect(() => {
    const d = getDraft();
    if (!d) {
      router.replace("/session");
      return;
    }
    // Ensure new fields have defaults for drafts saved before these fields existed.
    // Spread d first so its values win; explicit keys after provide fallbacks.
    setDraft({
      ...d,
      chapterTitle: d.chapterTitle ?? "",
      readingLevel: d.readingLevel ?? "",
      readingSummary: d.readingSummary ?? "",
      pagesRead: d.pagesRead ?? Math.max(0, (d.endPage ?? 0) - (d.startPage ?? 0) + 1),
    });
  }, [router]);

  function handleSummaryNext(updated: SessionDraft, questions: string[]) {
    saveDraft(updated);
    setDraft(updated);
    setGeneratedQuestions(questions);
    setStep("questions");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSave(answers: string[]) {
    if (!draft) return;

    const session = {
      id: generateId(),
      date: new Date().toISOString(),
      bookTitle: draft.bookTitle,
      author: draft.author,
      startPage: draft.startPage,
      endPage: draft.endPage,
      pagesRead: draft.pagesRead,
      readingTimeSeconds: draft.readingTimeSeconds,
      chapterTitle: draft.chapterTitle,
      readingLevel: draft.readingLevel,
      readingSummary: draft.readingSummary,
      generatedQuestions: generatedQuestions.map((q, i) => ({
        question: q,
        answer: answers[i],
      })),
    };

    saveSession(session);
    clearDraft();
    router.push("/log");
  }

  if (!draft) return null;

  if (step === "summary") {
    return <SummaryStep draft={draft} onNext={handleSummaryNext} />;
  }

  return (
    <QuestionsStep
      draft={draft}
      questions={generatedQuestions}
      onSave={handleSave}
      onBack={() => {
        setStep("summary");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
    />
  );
}
