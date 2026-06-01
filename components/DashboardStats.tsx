import { displayMinutes } from "@/lib/storage";

interface Props {
  totalSeconds: number;
  totalPages: number;
  sessionCount: number;
}

export default function DashboardStats({
  totalSeconds,
  totalPages,
  sessionCount,
}: Props) {
  const stats = [
    {
      emoji: "⏱️",
      label: "Minutes Read",
      value: displayMinutes(totalSeconds),
      color: "bg-orange-50 border-orange-200",
      valueColor: "text-orange-600",
    },
    {
      emoji: "📄",
      label: "Pages Read",
      value: totalPages,
      color: "bg-yellow-50 border-yellow-200",
      valueColor: "text-yellow-600",
    },
    {
      emoji: "✅",
      label: "Sessions",
      value: sessionCount,
      color: "bg-green-50 border-green-200",
      valueColor: "text-green-600",
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-3 sm:gap-4">
      {stats.map(({ emoji, label, value, color, valueColor }) => (
        <div
          key={label}
          className={`rounded-3xl border-2 p-4 text-center ${color}`}
        >
          <div className="text-2xl sm:text-3xl mb-1">{emoji}</div>
          <div className={`text-2xl sm:text-4xl font-extrabold ${valueColor}`}>
            {value}
          </div>
          <div className="text-xs sm:text-sm text-gray-500 font-semibold mt-1">
            {label}
          </div>
          <div className="text-xs text-gray-400">this week</div>
        </div>
      ))}
    </div>
  );
}
