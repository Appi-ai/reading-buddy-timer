"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSessions } from "@/lib/storage";
import {
  getGoals,
  getReadingStreak,
  getThisWeekSessions,
  getTodaySessions,
  getTotalMinutes,
  getTotalPages,
  getTotalSeconds,
  ReadingGoals,
  DEFAULT_GOALS,
} from "@/lib/goals";
import { ReadingSession } from "@/lib/types";
import GoalProgressCard from "@/components/GoalProgressCard";
import StreakBanner from "@/components/StreakBanner";
import ReadingLogCard from "@/components/ReadingLogCard";

export default function HomePage() {
  const [sessions, setSessions] = useState<ReadingSession[]>([]);
  const [goals, setGoals] = useState<ReadingGoals>(DEFAULT_GOALS);
  const [todayMinutes, setTodayMinutes] = useState(0);
  const [weekMinutes, setWeekMinutes] = useState(0);
  const [weekPages, setWeekPages] = useState(0);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    const all = getSessions();
    setSessions(all);
    setGoals(getGoals());

    const today = getTodaySessions(all);
    const week = getThisWeekSessions(all);
    setTodayMinutes(getTotalMinutes(today));
    setWeekMinutes(getTotalMinutes(week));
    setWeekPages(getTotalPages(week));
    setStreak(getReadingStreak(all));
  }, []);

  const recent = sessions.slice(0, 3);
  const weekSessions = getThisWeekSessions(sessions);
  const weekTotalSeconds = weekSessions.reduce(
    (s, r) => s + r.readingTimeSeconds,
    0
  );

  function displayTime(secs: number) {
    if (secs === 0) return "0";
    if (secs < 60) return "< 1";
    return String(Math.floor(secs / 60));
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Hero */}
      <div className="card bg-gradient-to-br from-orange-400 to-yellow-400 border-0 text-white text-center py-8">
        <div className="text-5xl mb-3">📚</div>
        <h1 className="text-3xl sm:text-4xl font-extrabold">Reading Buddy</h1>
        <p className="text-orange-100 mt-2 text-lg">
          Track your reading and grow every day!
        </p>
        <Link href="/session" className="inline-block mt-6">
          <button className="bg-white text-orange-600 font-extrabold text-xl py-4 px-10 rounded-2xl shadow-lg hover:shadow-xl hover:bg-orange-50 active:scale-95 transition-all">
            📖 Start Reading
          </button>
        </Link>
      </div>

      {/* Streak */}
      <StreakBanner streak={streak} />

      {/* Goal Progress */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-extrabold text-gray-700">
            📊 Goal Progress
          </h2>
          <Link
            href="/goals"
            className="text-orange-500 font-semibold hover:text-orange-700 text-sm"
          >
            Edit goals →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <GoalProgressCard
            emoji="☀️"
            label="Today's Minutes"
            current={todayMinutes}
            goal={goals.dailyMinutes}
            unit="min"
            accent="orange"
          />
          <GoalProgressCard
            emoji="📅"
            label="Weekly Minutes"
            current={weekMinutes}
            goal={goals.weeklyMinutes}
            unit="min"
            accent="blue"
          />
          <GoalProgressCard
            emoji="📄"
            label="Weekly Pages"
            current={weekPages}
            goal={goals.weeklyPages}
            unit="pages"
            accent="green"
          />
        </div>
      </div>

      {/* This week summary pills */}
      <div className="flex flex-wrap gap-2">
        <Pill
          emoji="⏱️"
          label={`${displayTime(weekTotalSeconds)} min this week`}
        />
        <Pill emoji="📄" label={`${weekPages} pages this week`} />
        <Pill
          emoji="✅"
          label={`${weekSessions.length} session${weekSessions.length !== 1 ? "s" : ""} this week`}
        />
      </div>

      {/* Recent sessions */}
      {sessions.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-extrabold text-gray-700">
              Recent Sessions
            </h2>
            <Link
              href="/log"
              className="text-orange-500 font-semibold hover:text-orange-700 text-sm"
            >
              View all →
            </Link>
          </div>
          <div className="flex flex-col gap-3">
            {recent.map((s) => (
              <ReadingLogCard key={s.id} session={s} />
            ))}
          </div>
        </div>
      )}

      {sessions.length === 0 && (
        <div className="card text-center py-10 border-dashed border-2 border-orange-200">
          <div className="text-4xl mb-3">🌱</div>
          <p className="text-gray-500 font-semibold text-lg">
            No sessions yet — start reading to track your progress!
          </p>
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
