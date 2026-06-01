"use client";

import { useEffect, useState } from "react";
import { deleteSession, getSessions } from "@/lib/storage";
import { ReadingSession } from "@/lib/types";
import ReadingLogCard from "@/components/ReadingLogCard";
import Link from "next/link";

export default function LogPage() {
  const [sessions, setSessions] = useState<ReadingSession[]>([]);

  useEffect(() => {
    setSessions(getSessions());
  }, []);

  function handleDelete(id: string) {
    deleteSession(id);
    setSessions(getSessions());
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-800">
            📖 Reading Log
          </h1>
          <p className="text-gray-500 mt-1">
            {sessions.length} session{sessions.length !== 1 ? "s" : ""} recorded
          </p>
        </div>
        <Link href="/session">
          <button className="btn-primary text-base py-2 px-5">
            + New Session
          </button>
        </Link>
      </div>

      {sessions.length === 0 ? (
        <div className="card text-center py-14 border-dashed border-2 border-orange-200">
          <div className="text-5xl mb-4">📭</div>
          <p className="text-gray-500 font-semibold text-lg">
            No sessions yet!
          </p>
          <p className="text-gray-400 mt-2">
            Start a reading session to see it here.
          </p>
          <Link href="/session" className="inline-block mt-6">
            <button className="btn-primary">📖 Start Reading</button>
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {sessions.map((s) => (
            <ReadingLogCard key={s.id} session={s} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
