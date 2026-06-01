"use client";

import { useEffect, useRef, useState } from "react";

interface Props {
  onTimeUpdate: (seconds: number) => void;
  initialSeconds?: number;
}

export default function Timer({ onTimeUpdate, initialSeconds = 0 }: Props) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  // Sync elapsed time to parent outside the state updater
  useEffect(() => {
    onTimeUpdate(seconds);
  }, [seconds, onTimeUpdate]);

  function handleReset() {
    setRunning(false);
    setSeconds(0);
    onTimeUpdate(0);
  }

  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const display = h > 0
    ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
    : `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Clock face */}
      <div
        className={`w-48 h-48 rounded-full flex flex-col items-center justify-center shadow-inner border-4 transition-all ${
          running
            ? "bg-green-50 border-green-400"
            : seconds > 0
            ? "bg-yellow-50 border-yellow-400"
            : "bg-orange-50 border-orange-200"
        }`}
      >
        <span className="text-4xl font-extrabold tabular-nums text-gray-800">
          {display}
        </span>
        <span className="text-sm text-gray-400 font-semibold mt-1">
          {running ? "reading..." : seconds > 0 ? "paused" : "ready"}
        </span>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-3 justify-center">
        {!running ? (
          <button
            type="button"
            onClick={() => setRunning(true)}
            className="btn-primary"
          >
            {seconds === 0 ? "▶ Start" : "▶ Resume"}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setRunning(false)}
            className="btn-secondary"
          >
            ⏸ Pause
          </button>
        )}
        <button
          type="button"
          onClick={handleReset}
          disabled={seconds === 0 && !running}
          className="btn-danger"
        >
          ↺ Reset
        </button>
      </div>
    </div>
  );
}
