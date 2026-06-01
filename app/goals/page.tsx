"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_GOALS,
  ReadingGoals,
  getGoals,
  saveGoals,
  getThisWeekSessions,
  getTodaySessions,
  getTotalMinutes,
  getTotalPages,
  getReadingStreak,
} from "@/lib/goals";
import { getSessions } from "@/lib/storage";
import GoalProgressCard from "@/components/GoalProgressCard";

export default function GoalsPage() {
  const [goals, setGoals] = useState<ReadingGoals>(DEFAULT_GOALS);
  const [form, setForm] = useState<ReadingGoals>(DEFAULT_GOALS);
  const [saved, setSaved] = useState(false);

  // live stats for preview
  const [todayMinutes, setTodayMinutes] = useState(0);
  const [weekMinutes, setWeekMinutes] = useState(0);
  const [weekPages, setWeekPages] = useState(0);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    const g = getGoals();
    setGoals(g);
    setForm(g);

    const sessions = getSessions();
    setTodayMinutes(getTotalMinutes(getTodaySessions(sessions)));
    setWeekMinutes(getTotalMinutes(getThisWeekSessions(sessions)));
    setWeekPages(getTotalPages(getThisWeekSessions(sessions)));
    setStreak(getReadingStreak(sessions));
  }, []);

  function set(field: keyof ReadingGoals, raw: string) {
    const val = Math.max(1, parseInt(raw) || 1);
    setForm((prev) => ({ ...prev, [field]: val }));
    setSaved(false);
  }

  function handleSave() {
    saveGoals(form);
    setGoals(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  function handleReset() {
    setForm(DEFAULT_GOALS);
    setSaved(false);
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-800">
          🎯 Reading Goals
        </h1>
        <p className="text-gray-500 mt-1">
          Set daily and weekly targets to keep your reader motivated.
        </p>
      </div>

      {/* Current progress preview */}
      <div>
        <h2 className="text-base font-bold text-gray-500 uppercase tracking-wide mb-3">
          Current Progress
        </h2>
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

      {/* Streak */}
      <div className="card bg-amber-50 border-2 border-amber-200 flex items-center gap-4">
        <span className="text-4xl">🔥</span>
        <div>
          <p className="font-extrabold text-gray-800 text-xl">
            {streak} {streak === 1 ? "day" : "days"} streak
          </p>
          <p className="text-amber-700 text-sm font-semibold">
            {streak === 0
              ? "Log a session today to start a streak!"
              : "Keep reading every day to grow it!"}
          </p>
        </div>
      </div>

      {/* Goal settings form */}
      <div className="card flex flex-col gap-6">
        <div>
          <h2 className="text-lg font-extrabold text-gray-800">
            ⚙️ Set Goals
          </h2>
          <p className="text-gray-400 text-sm mt-0.5">
            For parents — adjust the targets below and tap Save.
          </p>
        </div>

        <GoalField
          emoji="☀️"
          label="Daily Reading Goal"
          description="Minutes per day"
          value={form.dailyMinutes}
          onChange={(v) => set("dailyMinutes", v)}
        />

        <GoalField
          emoji="📅"
          label="Weekly Minutes Goal"
          description="Total minutes per week"
          value={form.weeklyMinutes}
          onChange={(v) => set("weeklyMinutes", v)}
        />

        <GoalField
          emoji="📄"
          label="Weekly Pages Goal"
          description="Total pages per week"
          value={form.weeklyPages}
          onChange={(v) => set("weeklyPages", v)}
        />

        <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-gray-100">
          <button onClick={handleSave} className="btn-primary flex-1 text-lg">
            {saved ? "✅ Goals Saved!" : "💾 Save Goals"}
          </button>
          <button onClick={handleReset} className="btn-secondary text-sm">
            Reset to defaults
          </button>
        </div>

        {saved && (
          <p className="text-green-600 font-semibold text-sm text-center -mt-2">
            Goals updated! They&apos;ll show on your dashboard right away.
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Reusable goal input field ────────────────────────────────────────────────

function GoalField({
  emoji,
  label,
  description,
  value,
  onChange,
}: {
  emoji: string;
  label: string;
  description: string;
  value: number;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-4">
      <span className="text-2xl shrink-0">{emoji}</span>
      <div className="flex-1 min-w-0">
        <label className="label text-base">{label}</label>
        <p className="text-gray-400 text-xs">{description}</p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => onChange(String(Math.max(1, value - 5)))}
          className="w-9 h-9 rounded-xl border-2 border-orange-200 text-orange-600 font-bold text-lg hover:bg-orange-50 active:scale-95 transition-all"
        >
          −
        </button>
        <input
          type="number"
          min="1"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-16 text-center font-extrabold text-lg border-2 border-orange-200 rounded-xl py-1.5 focus:outline-none focus:border-orange-400"
        />
        <button
          type="button"
          onClick={() => onChange(String(value + 5))}
          className="w-9 h-9 rounded-xl border-2 border-orange-200 text-orange-600 font-bold text-lg hover:bg-orange-50 active:scale-95 transition-all"
        >
          +
        </button>
      </div>
    </div>
  );
}
