import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, FileText, Folder } from "lucide-react";
import { useLoop } from "./useLoop";

const pop = (shown) => ({
  initial: false,
  animate: { opacity: shown ? 1 : 0, y: shown ? 0 : 12, scale: shown ? 1 : 0.96 },
  transition: { duration: 0.35 },
});

const Stage = ({ stageRef, color, children }) => (
  <div
    ref={stageRef}
    aria-hidden="true"
    className="flex h-52 flex-col justify-center overflow-hidden rounded-xl p-5"
    style={{ background: color }}
  >
    {children}
  </div>
);

export const FormScene = () => {
  const [ref, frame] = useLoop(6, 900);
  return (
    <Stage stageRef={ref} color="var(--sky)">
      {[
        ["My goal", "Open a bakery"],
        ["I can already", "Bake at home"],
        ["Time I have", "5 hours a week"],
      ].map(([label, value], i) => (
        <div key={label} className="mb-2 flex h-11 items-center justify-between gap-2 rounded-lg bg-white px-3 text-sm">
          <span className="text-[var(--muted)]">{label}</span>
          <motion.span className="font-semibold" {...pop(frame > i)}>
            {value}
          </motion.span>
        </div>
      ))}
    </Stage>
  );
};

export const PathScene = () => {
  const [ref, frame] = useLoop(6, 900);
  const reached = Math.min(frame, 3);
  const path = "M20 135 C 75 135, 55 85, 105 85 S 150 30, 220 30";
  return (
    <Stage stageRef={ref} color="var(--violet-pale)">
      <svg viewBox="0 0 240 160" className="h-full w-full" fill="none" strokeLinecap="round">
        <path d={path} stroke="#fff" strokeWidth="10" />
        <motion.path
          d={path}
          stroke="var(--violet)"
          strokeWidth="10"
          initial={false}
          animate={{ pathLength: [0.02, 0.05, 0.5, 1][reached] }}
          transition={{ duration: 0.8 }}
        />
        {[
          [20, 135],
          [105, 85],
          [220, 30],
        ].map(([x, y], i) => (
          <motion.circle
            key={x}
            cx={x}
            cy={y}
            stroke="var(--violet)"
            strokeWidth="5"
            initial={false}
            animate={{ r: reached > i ? 13 : 8, fill: reached > i ? "#ffd75e" : "#ffffff" }}
            transition={{ type: "spring", stiffness: 300, damping: 14, delay: reached > i ? 0.3 : 0 }}
          />
        ))}
      </svg>
    </Stage>
  );
};

export const TickScene = () => {
  const [ref, frame] = useLoop(6, 900);
  return (
    <Stage stageRef={ref} color="var(--mint)">
      {["Master five breads", "Learn food safety", "Bake for ten friends"].map((step, i) => (
        <div key={step} className="mb-2 flex h-11 items-center gap-3 rounded-lg bg-white px-3 text-sm font-semibold">
          <motion.span
            className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-white"
            initial={false}
            animate={{
              backgroundColor: frame > i ? "#12a06b" : "#c9ddd4",
              scale: frame === i + 1 ? [1, 1.35, 1] : 1,
            }}
            transition={{ duration: 0.4 }}
          >
            <Check size={14} strokeWidth={3} />
          </motion.span>
          {step}
        </div>
      ))}
    </Stage>
  );
};

export const ScoreScene = () => {
  const [ref, frame] = useLoop(5, 1100);
  const score = [0, 4, 9, 9, 9][frame];
  return (
    <Stage stageRef={ref} color="var(--sun-pale)">
      <div className="relative mx-auto h-36 w-36">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" fill="none" strokeWidth="13" strokeLinecap="round">
          <circle cx="60" cy="60" r="50" stroke="#fff" />
          <motion.circle
            cx="60"
            cy="60"
            r="50"
            stroke="var(--coral)"
            initial={false}
            animate={{ pathLength: score / 10, opacity: score ? 1 : 0 }}
            transition={{ duration: 0.8 }}
          />
        </svg>
        <span className="lp-display absolute inset-0 grid place-items-center text-3xl font-bold">
          {score}/10
        </span>
      </div>
    </Stage>
  );
};

const QUESTIONS = [
  "Tell me about a time you learned something quickly.",
  "How would you handle an unhappy customer?",
  "What are you most proud of making?",
];

export const InterviewScene = () => {
  const [ref, frame] = useLoop(QUESTIONS.length, 2800);
  return (
    <div ref={ref} className="grid min-h-36 items-center overflow-hidden rounded-lg bg-white p-6 text-[var(--text)]">
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={frame}
          className="lp-display text-2xl font-semibold"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.3 }}
        >
          {QUESTIONS[frame]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
};

const LESSON = [
  "Yeast eats the sugar in flour and makes tiny bubbles of gas.",
  "Kneading builds a stretchy web that traps those bubbles.",
  "Warmth speeds it up. A cool kitchen just needs more time.",
];

export const LessonScene = () => {
  const [ref, frame] = useLoop(6, 1500);
  return (
    <div ref={ref}>
      <p className="lp-display text-xl font-semibold">Why bread rises</p>
      <ul className="mt-4 space-y-3">
        {LESSON.map((line, i) => (
          <li key={line} className="relative overflow-hidden rounded-lg bg-white p-3.5">
            <motion.span
              className="absolute inset-0 origin-left bg-[var(--sun)]"
              initial={false}
              animate={{ scaleX: frame === i + 1 ? 1 : 0 }}
              transition={{ duration: 0.5 }}
            />
            <span className="relative">{line}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export const PodScene = () => {
  // 1 question, 2 typing, 3 reply, 4 file is sorted, 5 thanks, then hold
  const [ref, frame] = useLoop(9, 1200);
  const sorted = frame >= 4;
  const bubble = "w-fit max-w-[85%] rounded-lg px-4 py-2.5";
  return (
    <div ref={ref} className="overflow-hidden rounded-xl bg-white shadow-[0_24px_60px_-24px_rgba(21,50,44,0.35)]">
      <div className="flex items-center justify-between gap-4 border-b border-[var(--line)] px-5 py-4">
        <div>
          <p className="lp-display text-lg font-semibold">Sunday bakers</p>
          <p className="text-sm text-[var(--muted)]">4 members</p>
        </div>
        <p className="rounded-lg border-2 border-dashed border-[var(--violet)] px-3 py-1.5 font-mono text-sm">
          k7m2qx9d
        </p>
      </div>
      <div className="space-y-3 px-5 py-6">
        <motion.p className={`${bubble} rounded-bl-sm bg-[var(--sky)]`} {...pop(frame >= 1)}>
          My loaf came out flat. Any tips?
        </motion.p>
        <div className="relative">
          <motion.p className={`${bubble} ml-auto rounded-br-sm bg-[var(--violet)] text-white`} {...pop(frame >= 3)}>
            Let it rise longer! I’ll share my notes.
          </motion.p>
          {frame === 2 && (
            <span className="lp-typing absolute right-0 top-2 rounded-lg bg-[var(--violet-pale)] px-4 py-2" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          )}
        </div>
        <motion.p className={`${bubble} rounded-bl-sm bg-[var(--sky)]`} {...pop(frame >= 5)}>
          Found them in the Bread folder. Thank you!
        </motion.p>
      </div>
      <div className="relative grid grid-cols-3 gap-3 border-t border-[var(--line)] p-5">
        {[
          ["Bread", sorted ? 6 : 5],
          ["Cakes", 3],
          ["Business", 4],
        ].map(([name, count], i) => (
          <motion.div
            key={name}
            className="min-w-0 rounded-lg bg-[var(--mint)] p-3"
            initial={false}
            animate={{ scale: i === 0 && frame === 4 ? [1, 1, 1.08, 1] : 1 }}
            transition={{ duration: 0.9 }}
          >
            <Folder size={20} className="text-[#0b7a50]" aria-hidden="true" />
            <p className="mt-2 truncate text-sm font-semibold">{name}</p>
            <p className="text-sm text-[var(--muted)]">{count} files</p>
          </motion.div>
        ))}
        {frame === 4 && (
          <motion.span
            aria-hidden="true"
            className="absolute left-8 top-6 flex items-center gap-1.5 rounded-lg bg-[var(--sun)] px-3 py-2 text-sm font-semibold"
            initial={{ x: 170, y: -150, opacity: 0 }}
            animate={{ x: 0, y: 0, opacity: [0, 1, 1, 0], scale: [1, 1, 1, 0.5] }}
            transition={{ duration: 0.9 }}
          >
            <FileText size={16} /> bread-notes.pdf
          </motion.span>
        )}
      </div>
    </div>
  );
};

export const SketchScene = () => {
  const [ref, frame] = useLoop(5, 1100);
  const draw = (on, delay = 0) => ({
    initial: false,
    animate: { pathLength: on ? 1 : 0, opacity: on ? 1 : 0 },
    transition: { duration: on ? 0.8 : 0, delay },
  });
  return (
    <Stage stageRef={ref} color="var(--sky)">
      <svg viewBox="0 0 240 150" className="h-full w-full" fill="none" stroke="var(--text)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <motion.path d="M25 125 H150 V65 H25 Z" {...draw(frame >= 1)} />
        <motion.path d="M15 65 L87 20 L160 65" stroke="var(--violet)" {...draw(frame >= 2)} />
        <motion.path d="M70 125 V90 H102 V125" {...draw(frame >= 2, 0.3)} />
        <motion.g {...pop(frame >= 3)}>
          <rect x="172" y="70" width="58" height="55" rx="4" fill="var(--sun)" stroke="none" />
          <path d="M182 88 H218 M182 103 H208" strokeWidth="4" />
        </motion.g>
      </svg>
    </Stage>
  );
};

export const ChatbotScene = () => {
  const [ref, frame] = useLoop(6, 1100);
  return (
    <Stage stageRef={ref} color="var(--violet-pale)">
      <motion.p className="ml-auto w-fit rounded-lg rounded-br-sm bg-[var(--violet)] px-4 py-2.5 text-white" {...pop(frame >= 1)}>
        What does “proof” mean?
      </motion.p>
      <div className="relative mt-3">
        <motion.p className="w-fit max-w-[90%] rounded-lg rounded-bl-sm bg-white px-4 py-2.5" {...pop(frame >= 3)}>
          It’s the last rest, when shaped dough rises before baking.
        </motion.p>
        {frame === 2 && (
          <span className="lp-typing absolute left-0 top-0 rounded-lg bg-white px-4 py-2">
            <span />
            <span />
            <span />
          </span>
        )}
      </div>
    </Stage>
  );
};

const FINDS = [
  ["Marine Biology", "Coral reefs"],
  ["Photography", "Portraits"],
  ["Psychology", "Child development"],
];

export const ExplorerScene = () => {
  const [ref, frame] = useLoop(FINDS.length, 1900);
  return (
    <Stage stageRef={ref} color="var(--mint)">
      {FINDS.map(([field, sub], i) => (
        <motion.div
          key={field}
          className="mb-2 flex h-11 items-center justify-between gap-2 rounded-lg px-4 text-sm font-semibold"
          initial={false}
          animate={{
            backgroundColor: frame === i ? "#ffd75e" : "#ffffff",
            x: frame === i ? 8 : 0,
          }}
          transition={{ duration: 0.35 }}
        >
          {field}
          <motion.span className="font-normal" {...pop(frame === i)}>
            {sub}
          </motion.span>
        </motion.div>
      ))}
    </Stage>
  );
};
