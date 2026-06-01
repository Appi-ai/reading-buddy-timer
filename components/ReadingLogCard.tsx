"use client";

import { ReadingSession } from "@/lib/types";
import { formatDuration } from "@/lib/storage";
import { useState } from "react";

interface Props {
  session: ReadingSession;
  onDelete?: (id: string) => void;
}

const LEVEL_EMOJIS: Record<string, string> = {
  "Early Reader": "🌱",
  Elementary: "📗",
  "Middle School": "📘",
  Advanced: "🎓",
};

const QUESTION_EMOJIS = ["🔍", "🧑‍🤝‍🧑", "🔮"];

export default function ReadingLogCard({ session, onDelete }: Props) {
  const [expanded, setExpanded] = useState(false);

  const date = new Date(session.date).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  // Support both old `questions` field and new `generatedQuestions`
  const qas =
    session.generatedQuestions ??
    (session as unknown as { questions?: { question: string; answer: string }[] })
      .questions ??
    [];

  return (
    <div className="card flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-extrabold text-lg text-gray-800 leading-tight">
            {session.bookTitle}
          </h3>
          {session.author && (
            <p className="text-gray-500 text-sm">by {session.author}</p>
          )}
          {session.chapterTitle && (
            <p className="text-gray-400 text-xs mt-0.5 italic">
              {session.chapterTitle}
            </p>
          )}
          <p className="text-gray-400 text-xs mt-0.5">{date}</p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => setExpanded((v) => !v)}
            className="text-orange-500 hover:text-orange-700 font-semibold text-sm px-3 py-1 rounded-xl hover:bg-orange-50 transition-all"
          >
            {expanded ? "Hide ▲" : "Details ▼"}
          </button>
          {onDelete && (
            <button
              onClick={() => {
                if (confirm("Delete this session?")) onDelete(session.id);
              }}
              className="text-red-400 hover:text-red-600 font-semibold text-sm px-3 py-1 rounded-xl hover:bg-red-50 transition-all"
            >
              🗑
            </button>
          )}
        </div>
      </div>

      {/* Stats pills */}
      <div className="flex flex-wrap gap-2">
        <Pill emoji="⏱️" label={formatDuration(session.readingTimeSeconds)} />
        <Pill emoji="📄" label={`${session.pagesRead} pages`} />
        <Pill emoji="🔖" label={`pp. ${session.startPage}–${session.endPage}`} />
        {session.readingLevel && (
          <Pill
            emoji={LEVEL_EMOJIS[session.readingLevel] ?? "📚"}
            label={session.readingLevel}
          />
        )}
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="flex flex-col gap-4 pt-2 border-t border-orange-100">
          {/* Reading summary */}
          {session.readingSummary && (
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">
                📝 What They Read
              </p>
              <p className="text-gray-700 text-sm bg-orange-50 rounded-xl px-3 py-2 italic">
                &ldquo;{session.readingSummary}&rdquo;
              </p>
            </div>
          )}

          {/* Q&A */}
          {qas.length > 0 && (
            <div className="flex flex-col gap-3">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">
                💬 Reflection Questions
              </p>
              {qas.map((qa, i) => (
                <div key={i} className="flex flex-col gap-1">
                  <p className="text-sm font-bold text-gray-600">
                    {QUESTION_EMOJIS[i] ?? "❓"} {qa.question}
                  </p>
                  <p className="text-gray-700 text-sm bg-orange-50 rounded-xl px-3 py-2">
                    {qa.answer || (
                      <span className="italic text-gray-400">No answer</span>
                    )}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Pill({ emoji, label }: { emoji: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1 bg-orange-50 text-orange-700 text-sm font-semibold px-3 py-1 rounded-full border border-orange-200">
      {emoji} {label}
    </span>
  );
}
