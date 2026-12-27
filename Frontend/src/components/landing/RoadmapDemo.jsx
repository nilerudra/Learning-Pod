import React, { useState } from "react";
import { Check, Lock } from "lucide-react";
import { useLoop } from "./useLoop";

// Sample roadmaps in the same shape the app generates:
// three phases, each with steps, and a quiz that unlocks when they are done.
const SAMPLES = {
  "Open a bakery": [
    ["Beginner", "3 months", ["Master five basic breads", "Learn food safety", "Bake for ten friends"]],
    ["Intermediate", "6 months", ["Price your products", "Sell at a local market", "Find your best sellers"]],
    ["Expert", "12 months", ["Write a business plan", "Choose a location", "Hire your first helper"]],
  ],
  "Become a nurse": [
    ["Beginner", "3 months", ["Learn how the body works", "Take a first-aid class", "Talk to a working nurse"]],
    ["Intermediate", "6 months", ["Compare nursing courses", "Volunteer in care", "Prepare your application"]],
    ["Expert", "12 months", ["Practise clinical skills", "Study for your exams", "Pick a specialism"]],
  ],
  "Take better photos": [
    ["Beginner", "3 months", ["Understand light", "Learn your camera", "Take one photo a day"]],
    ["Intermediate", "6 months", ["Edit a full set", "Shoot a friend's event", "Find your style"]],
    ["Expert", "12 months", ["Build a portfolio", "Set your prices", "Book a paid shoot"]],
  ],
  "Coach a team": [
    ["Beginner", "3 months", ["Learn the rules inside out", "Plan a safe warm-up", "Watch a coach at work"]],
    ["Intermediate", "6 months", ["Run a full session", "Give useful feedback", "Get a coaching badge"]],
    ["Expert", "12 months", ["Plan a whole season", "Track player progress", "Mentor a new coach"]],
  ],
  "Build websites": [
    ["Beginner", "3 months", ["Make a page with HTML", "Style it with CSS", "Put it online"]],
    ["Intermediate", "6 months", ["Learn JavaScript", "Build a small app", "Share your code"]],
    ["Expert", "12 months", ["Learn a framework", "Build for a client", "Grow a portfolio"]],
  ],
};

const GOALS = Object.keys(SAMPLES);
const FRAMES = 6; // per goal: 0-3 steps ticked, then a pause on the unlocked quiz

const RoadmapDemo = () => {
  const [ref, frame] = useLoop(GOALS.length * FRAMES, 1100);
  // null while the demo plays by itself, then whatever the visitor chose
  const [own, setOwn] = useState(null);

  const auto = {
    goal: GOALS[Math.floor(frame / FRAMES)],
    open: 0,
    done: [[0, 1, 2].slice(0, frame % FRAMES), [], []],
  };
  const { goal, open, done } = own || auto;

  const phases = SAMPLES[goal];
  const total = phases.reduce((n, [, , steps]) => n + steps.length, 0);
  const percent = Math.round((done.flat().length / total) * 100);

  const toggle = (phase, step) =>
    setOwn({
      goal,
      open,
      done: done.map((list, i) => {
        if (i !== phase) return list;
        return list.includes(step)
          ? list.filter((s) => s !== step)
          : [...list, step];
      }),
    });

  return (
    <div ref={ref} className="min-w-0 rounded-xl bg-white p-5 shadow-[0_24px_60px_-24px_rgba(21,50,44,0.35)] sm:px-6">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-semibold" id="demo-goal">
          I want to…
        </p>
        <p className="text-sm text-[var(--muted)]">Sample roadmap. Try it!</p>
      </div>
      <div className="mt-2 flex flex-wrap gap-2 lg:gap-1.5" role="group" aria-labelledby="demo-goal">
        {GOALS.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={goal === name}
            onClick={() => setOwn({ goal: name, open: 0, done: [[], [], []] })}
            className={`cursor-pointer rounded-full px-3.5 py-2 text-sm font-semibold lg:px-3 lg:py-1.5 transition-colors ${
              goal === name
                ? "bg-[var(--violet)] text-white"
                : "bg-[var(--violet-pale)] hover:bg-[#d8cdff]"
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-4">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-[var(--mint)]">
          <div
            className="h-full rounded-full bg-[var(--green)] transition-[width] duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
        <span
          className="w-28 text-right text-sm font-semibold tabular-nums"
          aria-live={own ? "polite" : "off"}
        >
          {percent}% complete
        </span>
      </div>

      <ol className="mt-4">
        {phases.map(([name, length, steps], i) => {
          const complete = done[i].length === steps.length;
          const state = complete ? "done" : open === i ? "active" : "todo";
          return (
            <li
              key={name}
              className="lp-stop"
              style={{ "--fill": done[i].length / steps.length }}
            >
              <span className="lp-dot" data-state={state} aria-hidden="true">
                {complete ? <Check size={15} strokeWidth={3} /> : i + 1}
              </span>
              <button
                type="button"
                aria-expanded={open === i}
                onClick={() => setOwn({ goal, open: i, done })}
                className="flex w-full cursor-pointer items-baseline justify-between gap-3 text-left"
              >
                <span className="lp-display text-lg font-semibold">{name}</span>
                <span className="text-sm text-[var(--muted)]">{length}</span>
              </button>

              {open === i && (
                <div className="mt-1">
                  {steps.map((step, s) => {
                    const ticked = done[i].includes(s);
                    return (
                      <label key={s} className="flex cursor-pointer items-center gap-3 py-2 lg:py-1">
                        <input
                          type="checkbox"
                          checked={ticked}
                          onChange={() => toggle(i, s)}
                          className="h-5 w-5 shrink-0 cursor-pointer accent-[var(--green)]"
                        />
                        <span className={ticked ? "text-[var(--muted)] line-through" : ""}>
                          {step}
                        </span>
                      </label>
                    );
                  })}
                  {complete ? (
                    <a
                      href="#learn"
                      className="mt-1 inline-flex min-h-11 items-center lg:min-h-10 rounded-lg bg-[var(--sun)] px-4 text-sm font-semibold"
                    >
                      Quiz unlocked: try a question
                    </a>
                  ) : (
                    <p className="mt-1 flex min-h-11 items-center lg:min-h-10 gap-2 text-sm text-[var(--muted)]">
                      <Lock size={15} aria-hidden="true" />
                      Finish every step to unlock the quiz
                    </p>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default RoadmapDemo;
