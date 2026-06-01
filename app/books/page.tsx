"use client";

import { useEffect, useState } from "react";
import { displayMinutes, getBookSummaries, getSessions } from "@/lib/storage";
import Link from "next/link";

export default function BooksPage() {
  const [summaries, setSummaries] = useState<
    ReturnType<typeof getBookSummaries>
  >([]);

  useEffect(() => {
    setSummaries(getBookSummaries(getSessions()));
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-800">
          📚 Book Summary
        </h1>
        <p className="text-gray-500 mt-1">
          All the books you&apos;ve read, in one place.
        </p>
      </div>

      {summaries.length === 0 ? (
        <div className="card text-center py-14 border-dashed border-2 border-orange-200">
          <div className="text-5xl mb-4">📕</div>
          <p className="text-gray-500 font-semibold text-lg">No books yet!</p>
          <p className="text-gray-400 mt-2">
            Log a reading session to see books here.
          </p>
          <Link href="/session" className="inline-block mt-6">
            <button className="btn-primary">📖 Start Reading</button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {summaries.map((book) => (
            <div
              key={`${book.bookTitle}-${book.author}`}
              className="card flex flex-col gap-3"
            >
              <div>
                <h2 className="font-extrabold text-lg text-gray-800 leading-tight">
                  {book.bookTitle}
                </h2>
                {book.author && (
                  <p className="text-gray-500 text-sm">by {book.author}</p>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <StatBox
                  emoji="⏱️"
                  value={displayMinutes(book.totalSeconds)}
                  label="minutes"
                  color="bg-orange-50 text-orange-600"
                />
                <StatBox
                  emoji="📄"
                  value={`${book.totalPages}`}
                  label="pages"
                  color="bg-yellow-50 text-yellow-600"
                />
                <StatBox
                  emoji="✅"
                  value={`${book.sessionCount}`}
                  label={book.sessionCount === 1 ? "session" : "sessions"}
                  color="bg-green-50 text-green-600"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatBox({
  emoji,
  value,
  label,
  color,
}: {
  emoji: string;
  value: string;
  label: string;
  color: string;
}) {
  return (
    <div className={`rounded-2xl p-2 ${color}`}>
      <div className="text-lg">{emoji}</div>
      <div className="font-extrabold text-lg">{value}</div>
      <div className="text-xs font-semibold opacity-75">{label}</div>
    </div>
  );
}
