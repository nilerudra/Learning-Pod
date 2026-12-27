import React from "react";
import { Check } from "lucide-react";
import PodProgress from "../../dashboard/PodProgress";

// `step` counts from 1; `reached` is the furthest step opened so far
const ProgressBar = ({ steps, step, reached, onPick }) => {
  const done = step - 1;
  // Six steps share the three peas of the logo, two steps each
  const peas = [0, 1, 2].map((i) => Math.min(1, Math.max(0, (done - i * 2) / 2)));

  return (
    <>
      <div className="lg:hidden">
        <p className="font-semibold">
          Step {step} of {steps.length}
        </p>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[var(--mint)]">
          <div
            className="h-full rounded-full bg-[var(--green)] transition-[width] duration-300"
            style={{ width: `${(step / steps.length) * 100}%` }}
          />
        </div>
      </div>

      <nav aria-label="Form steps" className="hidden lg:block">
        <PodProgress phases={peas} className="mb-4 h-36 w-36" />
        <ol className="space-y-1">
          {steps.map((title, i) => {
            const number = i + 1;
            const current = number === step;
            return (
              <li key={title}>
                <button
                  type="button"
                  onClick={() => onPick(number)}
                  disabled={number > reached}
                  aria-current={current ? "step" : undefined}
                  className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-2 text-left ${
                    current ? "bg-[var(--violet-pale)] font-semibold" : ""
                  } ${number > reached ? "text-[var(--muted)]" : "cursor-pointer hover:bg-[var(--mint)]"}`}
                >
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-semibold ${
                      current
                        ? "bg-[var(--violet)] text-white"
                        : number < reached
                        ? "bg-[var(--sun)] text-[var(--text)]"
                        : "bg-[var(--mint)]"
                    }`}
                  >
                    {number < reached && !current ? <Check size={16} aria-label="Done" /> : number}
                  </span>
                  {title}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
};

export default ProgressBar;
