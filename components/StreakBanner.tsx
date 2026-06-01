"use client";

import { getStreakMessage } from "@/lib/goals";

interface Props {
  streak: number;
}

const FLAME_COLORS = [
  "text-gray-400",   // 0
  "text-yellow-500", // 1
  "text-orange-500", // 2-6
  "text-red-500",    // 7+
];

function flameColor(streak: number) {
  if (streak === 0) return FLAME_COLORS[0];
  if (streak === 1) return FLAME_COLORS[1];
  if (streak < 7)  return FLAME_COLORS[2];
  return FLAME_COLORS[3];
}

export default function StreakBanner({ streak }: Props) {
  const message = getStreakMessage(streak);
  const color = flameColor(streak);

  return (
    <div className="card bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200 flex items-center gap-4">
      <div className={`text-5xl ${color} shrink-0`}>🔥</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-3xl font-extrabold text-gray-800">
            {streak}
          </span>
          <span className="text-gray-500 font-semibold text-lg">
            {streak === 1 ? "day" : "days"} reading streak
          </span>
        </div>
        <p className="text-amber-700 font-semibold text-sm mt-0.5">
          {message}
        </p>
      </div>
    </div>
  );
}
