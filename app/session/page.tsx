"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import Timer from "@/components/Timer";
import ReadingForm from "@/components/ReadingForm";
import { saveDraft } from "@/lib/storage";

interface FormData {
  bookTitle: string;
  author: string;
  startPage: string;
  endPage: string;
}

export default function SessionPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormData>({
    bookTitle: "",
    author: "",
    startPage: "",
    endPage: "",
  });
  const [timeSeconds, setTimeSeconds] = useState(0);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>(
    {}
  );

  const handleTimeUpdate = useCallback((s: number) => {
    setTimeSeconds(s);
  }, []);

  function validate(): boolean {
    const errs: Partial<Record<keyof FormData, string>> = {};
    if (!form.bookTitle.trim()) errs.bookTitle = "Book title is required.";
    const start = parseInt(form.startPage) || 0;
    const end = parseInt(form.endPage) || 0;
    if (form.endPage !== "" && end < start) {
      errs.endPage = "Ending page must be ≥ starting page.";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleFinish() {
    if (!validate()) return;
    const start = parseInt(form.startPage) || 0;
    const end = parseInt(form.endPage) || 0;
    const pagesRead = form.endPage !== "" ? Math.max(0, end - start + 1) : 0;
    saveDraft({
      bookTitle: form.bookTitle.trim(),
      author: form.author.trim(),
      startPage: start,
      endPage: end,
      pagesRead,
      readingTimeSeconds: timeSeconds,
      chapterTitle: "",
      readingLevel: "",
      readingSummary: "",
    });
    router.push("/questions");
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-800">
          📖 New Reading Session
        </h1>
        <p className="text-gray-500 mt-1">
          Fill in your book details and start the timer when you&apos;re ready!
        </p>
      </div>

      {/* Book info */}
      <div className="card">
        <h2 className="text-lg font-bold text-gray-700 mb-4">Book Details</h2>
        <ReadingForm data={form} onChange={setForm} errors={errors} />
      </div>

      {/* Timer */}
      <div className="card flex flex-col items-center gap-2">
        <h2 className="text-lg font-bold text-gray-700 mb-2">
          ⏱️ Reading Timer
        </h2>
        <Timer onTimeUpdate={handleTimeUpdate} />
      </div>

      {/* Finish */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={handleFinish}
          className="btn-success flex-1 text-center text-xl py-4"
        >
          ✅ Finish Reading
        </button>
        <button
          onClick={() => router.push("/")}
          className="btn-secondary"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
