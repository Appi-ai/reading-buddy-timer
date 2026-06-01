"use client";

const QUESTIONS = [
  "What happened in the part you read?",
  "Who was an important character or person in this section?",
  "What do you think might happen next, or what did you learn?",
];

interface Props {
  answers: string[];
  onChange: (answers: string[]) => void;
  errors: string[];
}

const EMOJIS = ["📝", "🧑‍🤝‍🧑", "🔮"];

export default function QuestionForm({ answers, onChange, errors }: Props) {
  function setAnswer(index: number, value: string) {
    const next = [...answers];
    next[index] = value;
    onChange(next);
  }

  return (
    <div className="flex flex-col gap-6">
      {QUESTIONS.map((q, i) => (
        <div key={i} className="card">
          <label className="label" htmlFor={`q${i}`}>
            <span className="text-xl mr-2">{EMOJIS[i]}</span>
            Question {i + 1}: {q}
          </label>
          <textarea
            id={`q${i}`}
            rows={4}
            className="input-field resize-none mt-1"
            placeholder="Write your answer here..."
            value={answers[i] ?? ""}
            onChange={(e) => setAnswer(i, e.target.value)}
          />
          {errors[i] && (
            <p className="text-red-500 text-sm mt-1">{errors[i]}</p>
          )}
        </div>
      ))}
    </div>
  );
}

export { QUESTIONS };
