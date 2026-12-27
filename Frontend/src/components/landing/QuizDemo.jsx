import React, { useState } from "react";
import { Check, X } from "lucide-react";

const OPTIONS = ["Salt", "Yeast", "Butter", "Cold water"];
const ANSWER = "Yeast";

const QuizDemo = () => {
  const [picked, setPicked] = useState(null);

  return (
    <div>
      <p className="lp-display text-xl font-semibold">
        Which ingredient makes bread dough rise?
      </p>
      <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
        {OPTIONS.map((option) => {
          const right = picked && option === ANSWER;
          const wrong = picked === option && option !== ANSWER;
          return (
            <button
              key={option}
              type="button"
              disabled={Boolean(picked)}
              onClick={() => setPicked(option)}
              className={`flex min-h-12 items-center justify-between rounded-lg border-2 px-4 text-left font-medium transition-colors ${
                right
                  ? "border-[var(--green)] bg-[var(--mint)]"
                  : wrong
                  ? "border-[var(--coral)] bg-[#ffe6df]"
                  : picked
                  ? "border-[var(--line)] text-[var(--muted)]"
                  : "cursor-pointer border-[var(--line)] bg-white hover:border-[var(--violet)]"
              }`}
            >
              {option}
              {right && <Check size={18} aria-hidden="true" />}
              {wrong && <X size={18} aria-hidden="true" />}
            </button>
          );
        })}
      </div>
      <div className="mt-4 min-h-12 text-[var(--muted)]" aria-live="polite">
        {picked && (
          <p>
            {picked === ANSWER ? "Correct. " : "Not quite: it's yeast. "}
            It makes gas bubbles that stretch the dough.{" "}
            <button
              type="button"
              onClick={() => setPicked(null)}
              className="cursor-pointer font-semibold text-[var(--violet)] underline underline-offset-4"
            >
              Try again
            </button>
          </p>
        )}
      </div>
    </div>
  );
};

export default QuizDemo;
