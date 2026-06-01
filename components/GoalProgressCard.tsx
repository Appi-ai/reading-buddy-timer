"use client";

interface Props {
  emoji: string;
  label: string;
  current: number;
  goal: number;
  unit: string;
  accent: string; // tailwind color name, e.g. "orange" | "blue" | "green"
}

const ACCENT = {
  orange: {
    bar: "bg-orange-400",
    track: "bg-orange-100",
    text: "text-orange-600",
    badge: "bg-orange-50 border-orange-200",
  },
  blue: {
    bar: "bg-blue-400",
    track: "bg-blue-100",
    text: "text-blue-600",
    badge: "bg-blue-50 border-blue-200",
  },
  green: {
    bar: "bg-green-400",
    track: "bg-green-100",
    text: "text-green-600",
    badge: "bg-green-50 border-green-200",
  },
  purple: {
    bar: "bg-purple-400",
    track: "bg-purple-100",
    text: "text-purple-600",
    badge: "bg-purple-50 border-purple-200",
  },
} as const;

type AccentKey = keyof typeof ACCENT;

export default function GoalProgressCard({
  emoji,
  label,
  current,
  goal,
  unit,
  accent,
}: Props) {
  const pct = goal > 0 ? Math.min(100, Math.round((current / goal) * 100)) : 0;
  const done = pct >= 100;
  const colors = ACCENT[(accent as AccentKey) ?? "orange"];

  return (
    <div className={`card border-2 ${colors.badge} flex flex-col gap-2`}>
      {/* Header row */}
      <div className="flex items-center justify-between">
        <span className="text-base font-bold text-gray-700 flex items-center gap-1.5">
          <span className="text-xl">{emoji}</span>
          {label}
        </span>
        {done && (
          <span className="text-xs font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded-full border border-green-200">
            ✅ Done!
          </span>
        )}
      </div>

      {/* Counts */}
      <div className="flex items-baseline gap-1">
        <span className={`text-3xl font-extrabold ${colors.text}`}>
          {current}
        </span>
        <span className="text-gray-400 font-semibold text-sm">
          / {goal} {unit}
        </span>
      </div>

      {/* Progress bar */}
      <div className={`w-full h-3 rounded-full ${colors.track} overflow-hidden`}>
        <div
          className={`h-full rounded-full transition-all duration-500 ${colors.bar}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Percentage */}
      <p className="text-xs text-gray-400 font-semibold text-right">
        {pct}% of goal
      </p>
    </div>
  );
}
